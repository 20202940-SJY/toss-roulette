import type {AnalysisResult} from '../src/domain/result';
export type Claim={status:'acquired'|'pending'|'expired'|'conflict'}|{status:'cached';result:AnalysisResult};
export interface AnalysisStore {
 claim(key:string,hash:string):Promise<Claim>;
 finish(key:string,result:AnalysisResult):Promise<void>;
 budget(key:string):Promise<boolean>;
 release(key:string):Promise<void>;
 rate(key:string):Promise<boolean>;
}
export class MemoryStore implements AnalysisStore {
 private entries=new Map<string,{hash:string;at:number;result?:AnalysisResult}>();
 private active=new Map<string,number>();private daily={day:'',count:0};private rates=new Map<string,{at:number;count:number}>();
 constructor(private now=Date.now,private dailyLimit=100,private maxConcurrent=3){}
 async claim(key:string,hash:string):Promise<Claim>{
  const now=this.now();
  for(const [k,v] of this.entries)if(now-v.at>=86400000)this.entries.delete(k);
  const e=this.entries.get(key);
  if(e){if(e.hash!==hash)return {status:'conflict'};if(now-e.at>=900000){delete e.result;return {status:'expired'};}return e.result?{status:'cached',result:e.result}:{status:'pending'};}
  if(this.entries.size>=10000)throw new Error('Store capacity');
  this.entries.set(key,{hash,at:now});return {status:'acquired'};
 }
 async finish(key:string,result:AnalysisResult){const e=this.entries.get(key);if(e)e.result=result;}
 async budget(key:string){
  const now=this.now(),day=new Date(now).toISOString().slice(0,10);
  if(this.daily.day!==day)this.daily={day,count:0};
  for(const [k,expiry] of this.active)if(expiry<=now)this.active.delete(k);
  if(this.daily.count>=this.dailyLimit||this.active.size>=this.maxConcurrent)return false;
  this.daily.count++;this.active.set(key,now+20000);return true;
 }
 async release(key:string){this.active.delete(key);}
 async rate(key:string){const now=this.now();for(const [k,v] of this.rates)if(now-v.at>=60000)this.rates.delete(k);const e=this.rates.get(key)??{at:now,count:0};e.count++;this.rates.set(key,e);return e.count<=10;}
}
/** Redis REST commands and Lua keep claims, budget and concurrency atomic across instances. */
export class RedisStore implements AnalysisStore {
 constructor(private url:string,private token:string,private dailyLimit=100,private maxConcurrent=3){}
 private async command(args:unknown[]):Promise<any>{
  const r=await fetch(this.url,{method:'POST',headers:{Authorization:`Bearer ${this.token}`,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(1500)});
  if(!r.ok)throw new Error('Shared store unavailable');
  const data=await r.json() as {result?:unknown;error?:string};if(data.error)throw new Error('Shared store rejected');return data.result;
 }
 async claim(key:string,hash:string):Promise<Claim>{
  const out=await this.command(['EVAL',`local h=redis.call('GET',KEYS[1]); if h then if h~=ARGV[1] then return {'conflict'} end; local r=redis.call('GET',KEYS[2]); if r then return {'cached',r} end; if redis.call('EXISTS',KEYS[3])==1 then return {'pending'} end; return {'expired'} end; redis.call('SET',KEYS[1],ARGV[1],'EX',86400); redis.call('SET',KEYS[3],'1','EX',15); return {'acquired'}`,3,`roulette:claim:${key}`,`roulette:result:${key}`,`roulette:pending:${key}`,hash]);
  return out[0]==='cached'?{status:'cached',result:JSON.parse(out[1])}:{status:out[0]};
 }
 async finish(key:string,result:AnalysisResult){await this.command(['EVAL',`redis.call('SET',KEYS[1],ARGV[1],'EX',900); redis.call('DEL',KEYS[2]); return 1`,2,`roulette:result:${key}`,`roulette:pending:${key}`,JSON.stringify(result)]);}
 async budget(key:string){
  const now=Date.now(),day=new Date(now).toISOString().slice(0,10);
  return await this.command(['EVAL',`redis.call('ZREMRANGEBYSCORE',KEYS[1],'-inf',ARGV[1]); if redis.call('ZCARD',KEYS[1])>=tonumber(ARGV[3]) or tonumber(redis.call('GET',KEYS[2]) or '0')>=tonumber(ARGV[4]) then return 0 end; redis.call('ZADD',KEYS[1],ARGV[2],ARGV[5]); redis.call('EXPIRE',KEYS[1],30); redis.call('INCR',KEYS[2]); redis.call('EXPIRE',KEYS[2],172800); return 1`,2,'roulette:active',`roulette:daily:${day}`,now,now+20000,this.maxConcurrent,this.dailyLimit,key])===1;
 }
 async release(key:string){await this.command(['ZREM','roulette:active',key]);}
 async rate(key:string){return await this.command(['EVAL',`local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n`,1,`roulette:rate:${key}`])<=10;}
}
