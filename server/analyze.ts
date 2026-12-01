import {createHash} from 'node:crypto';
import {z} from 'zod';
import {parseRecord} from '../src/domain/record';
import {observe,type Observations} from '../src/domain/analysis';
import {localResult,stableJson,validateModelResult,type AnalysisResult} from '../src/domain/result';
import type {AnalysisStore} from './store';
export type Provider=(observations:Observations,signal:AbortSignal)=>Promise<unknown>;
const envelope=z.strictObject({requestKey:z.string().uuid(),consent:z.boolean(),record:z.unknown()});
export function createAnalyzer({enabled,store,provider,model='gpt-6.2-sol',timeoutMs=10000}:{enabled:boolean;store:AnalysisStore;provider:Provider;model?:string;timeoutMs?:number}){
 return async function analyze(input:unknown):Promise<AnalysisResult>{
  const req=envelope.parse(input),record=parseRecord(req.record);
  if(record.sessionId!==req.requestKey)throw new Error('key conflict');
  const hash=createHash('sha256').update(stableJson(record)).digest('hex'),obs=observe(record);
  const fallback=(status:'insufficient'|'unavailable',reason:string)=>localResult(record.sessionId,hash,status,reason);
  if(obs.totalRounds<5||!obs.candidates.length)return fallback('insufficient','insufficient_evidence');
  if(!req.consent||!enabled)return fallback('unavailable',!req.consent?'opt_out':'disabled');
  let claim=await store.claim(req.requestKey,hash);
  const waitEnd=Date.now()+Math.min(timeoutMs+500,10500);
  while(claim.status==='pending'&&Date.now()<waitEnd){await new Promise(r=>setTimeout(r,30));claim=await store.claim(req.requestKey,hash);}
  if(claim.status==='conflict')throw new Error('key conflict');
  if(claim.status==='cached')return claim.result;
  if(claim.status!=='acquired')return fallback('unavailable',claim.status);
  let result:AnalysisResult;
  if(!await store.budget(req.requestKey)){result=fallback('unavailable','budget');await store.finish(req.requestKey,result);return result;}
  const controller=new AbortController();let timer:ReturnType<typeof setTimeout>|undefined;
  try{
   const raw=await Promise.race([provider(obs,controller.signal),new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('timeout'));},Math.min(timeoutMs,10000));})]);
   const checked=validateModelResult(raw,obs);
   result={...fallback('unavailable',''),...checked,source:'AI',model};
  }catch(error){result={...fallback('unavailable',error instanceof Error&&error.message==='timeout'?'timeout':'provider_or_validation'),model};}
  finally{if(timer)clearTimeout(timer);await store.release(req.requestKey).catch(()=>{});}
  await store.finish(req.requestKey,result);
  return result;
 };
}
