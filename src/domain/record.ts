import { z } from 'zod';
import { amountChoices, NOTICE_MS, WHEEL } from '../roulette';
import type { SessionState } from '../session';
const time=z.number().int().min(0).max(60000);
const money=z.number().int().min(0).max(2_000_000);
const recordSchema=z.strictObject({
 sessionId:z.string().uuid(), rulesVersion:z.literal('roulette-independent-v1'), generation:z.literal('independent-v1'),
 endedAt:time,endReason:z.enum(['time_limit','zero_balance','voluntary_exit']),
 rounds:z.array(z.strictObject({id:z.number().int().min(1).max(60),mode:z.enum(['number','color']),choice:z.union([z.number().int().min(1).max(6),z.enum(['red','black'])]),stake:money.positive(),before:money.positive(),after:money,outcome:z.number().int().min(1).max(6),controlsEnabledAt:time,submittedAt:time,settledAt:time,resultSeenAt:time.nullable()})).max(60),
 events:z.array(z.strictObject({round:z.number().int().min(1).max(61),at:time,kind:z.enum(['number','color','mode','amount','visibility']),value:z.union([z.number(),z.string().max(8),z.boolean()])})).max(600),
});
export type AnalysisRecord=z.infer<typeof recordSchema>;
export function parseRecord(input:unknown):AnalysisRecord {
 const r=recordSchema.parse(input);
 let balance=10000,previousEnd=-NOTICE_MS;
 for(const [i,round] of r.rounds.entries()) {
  const {mode,choice,stake,before,after,outcome,controlsEnabledAt,submittedAt,settledAt,resultSeenAt}=round;
  if(round.id!==i+1 || before!==balance || stake>before || !amountChoices(before).includes(stake) || (mode==='number')!==(typeof choice==='number')) throw new Error('Invalid round');
  if(controlsEnabledAt<previousEnd+NOTICE_MS || submittedAt<controlsEnabledAt || submittedAt>=60000 || settledAt<submittedAt || settledAt>Math.min(submittedAt+950,r.endedAt)) throw new Error('Invalid timing');
  if(resultSeenAt!==null && (resultSeenAt<settledAt || resultSeenAt>=settledAt+NOTICE_MS || resultSeenAt>r.endedAt)) throw new Error('Invalid observation');
  const won=mode==='number'?choice===outcome:choice===WHEEL[outcome-1].color;
  if(after!==before-stake+(won?stake*(mode==='number'?6:2):0)) throw new Error('Invalid balance');
  balance=after;previousEnd=settledAt;
 }
 if(r.endReason==='time_limit' && r.endedAt!==60000 || r.endReason==='zero_balance' && balance!==0) throw new Error('Invalid ending');
 let previousAt=-1;
 for(const e of r.events){
  if(e.at<previousAt || e.at>r.endedAt || e.round>r.rounds.length+1) throw new Error('Invalid event order');
  previousAt=e.at;
  const good=e.kind==='visibility'?typeof e.value==='boolean':e.kind==='mode'?['number','color'].includes(String(e.value)):e.kind==='color'?['red','black'].includes(String(e.value)):typeof e.value==='number' && Number.isInteger(e.value) && (e.kind==='number'?e.value>=1&&e.value<=6:e.value>0&&e.value<=5000);
  if(!good) throw new Error('Invalid event value');
  if(e.kind!=='visibility'){
   const round=r.rounds[e.round-1];
   const start=round?.controlsEnabledAt??((r.rounds.at(-1)?.settledAt??-NOTICE_MS)+NOTICE_MS);
   if(e.at<start || round && e.at>round.submittedAt) throw new Error('Event outside controls');
  }
 }
 for(const round of r.rounds){
  const events=r.events.filter(e=>e.round===round.id && e.kind!=='visibility');
  let mode:string='number', choice:number|string|boolean|null=null,stake:number|string|boolean|null=null;
  for(const e of events){
   if(e.kind==='mode'){mode=String(e.value);choice=null;}
   else if(e.kind==='number'||e.kind==='color'){mode=e.kind;choice=e.value;}
   else if(e.kind==='amount')stake=e.value;
  }
  if(mode!==round.mode||choice!==round.choice||stake!==round.stake) throw new Error('Events disagree with submission');
  if(round.resultSeenAt!==null && !visibleThroughout(r,round.resultSeenAt,round.resultSeenAt)) throw new Error('Observed while hidden');
 }
 return r;
}
export function visibleThroughout(r:AnalysisRecord,start:number,end:number):boolean {
 let visible=true;
 for(const e of r.events){
  if(e.kind!=='visibility')continue;
  if(e.at<=start)visible=e.value===true;
  if(e.at>start&&e.at<=end&&e.value===false)return false;
 }
 return visible;
}
export function toRecord(s:SessionState):AnalysisRecord {
 if(!s.ended)throw new Error('Session not ended');
 const relative=(at:number)=>Math.max(0,Math.min(60000,Math.round(at-s.startedAt)));
 return {
  sessionId:s.sessionId,rulesVersion:s.rulesVersion,generation:'independent-v1',endedAt:relative(s.ended.at),endReason:s.ended.reason,events:s.events,
  rounds:s.rounds.map((r,i)=>({id:i+1,mode:r.selectionMode,choice:r.selectedOption,stake:r.hypotheticalAmount,before:r.balanceBefore,after:r.balanceAfter,outcome:r.displayedOutcome.number,controlsEnabledAt:relative(r.controlsEnabledAtMs??s.startedAt),submittedAt:relative(r.submittedAtMs??Date.parse(r.timestamp)),settledAt:relative(r.settledAtMs??s.ended!.at),resultSeenAt:r.resultSeenAtMs==null?null:relative(r.resultSeenAtMs)})),
 };
}
