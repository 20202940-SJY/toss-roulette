import {useEffect,useMemo,useState} from 'react';
import type {SessionState} from './session';
import {parseRecord,toRecord,type AnalysisRecord} from './domain/record';
import {observe} from './domain/analysis';
import {bindResult,localResult,stableJson,type AnalysisResult} from './domain/result';
const requests=new Map<string,Promise<AnalysisResult>>();
async function requestAnalysis(record:AnalysisRecord,consent:boolean):Promise<AnalysisResult>{
 const obs=observe(record);
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(stableJson(record)));
 const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
 const key='roulette-report:'+record.sessionId;
 try{const saved=sessionStorage.getItem(key);if(saved)return bindResult(JSON.parse(saved),record.sessionId,hash,obs);}catch{/* Ignore corrupt or other-session cache. */}
 // The type is decided here without AI; the server call can only add the AI card description.
 let result=localResult(record.sessionId,hash,obs,obs.typeId?(consent?'network':'opt_out'):'insufficient_evidence');
 if(obs.typeId&&consent){
  // Save a terminal placeholder before dispatch: reloads never resubmit a paid request.
  try{sessionStorage.setItem(key,JSON.stringify(localResult(record.sessionId,hash,obs,'interrupted')));}catch{/* memory still works */}
  try{
   const response=await fetch('/api/analyze-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestKey:record.sessionId,consent,record}),signal:AbortSignal.timeout(11000)});
   if(!response.ok)throw new Error('Analysis unavailable');
   result=bindResult(await response.json(),record.sessionId,hash,obs);
  }catch{/* Keep the rule-based description; no automatic retry. */}
 }
 try{sessionStorage.setItem(key,JSON.stringify(result));}catch{/* memory still works */}
 return result;
}
export function useAnalysis(state:SessionState){
 const {record,valid}=useMemo(()=>{
  try{return {record:parseRecord(toRecord(state)),valid:true};}
  catch{return {record:{sessionId:state.sessionId,rulesVersion:'roulette-independent-v1',generation:'independent-v1',endedAt:0,endReason:'voluntary_exit',rounds:[],events:[]} as AnalysisRecord,valid:false};}
 },[state]);
 const observations=useMemo(()=>observe(record),[record]);
 const [result,setResult]=useState<AnalysisResult|null>(null);
 useEffect(()=>{
  let current=true;setResult(null);
  if(!valid){setResult(localResult(record.sessionId,'0'.repeat(64),observations,'invalid_record'));return;}
  const key=record.sessionId+':'+stableJson(record);
  let promise=requests.get(key);
  if(!promise){promise=requestAnalysis(record,state.aiConsent);requests.set(key,promise);if(requests.size>20)requests.delete(requests.keys().next().value!);}
  void promise.then(value=>{if(current)setResult(value);}).catch(()=>{if(current)setResult(localResult(record.sessionId,'0'.repeat(64),observations,'storage'));});
  return ()=>{current=false;};
 },[record,valid,observations,state.aiConsent]);
 return {result,observations,record};
}
