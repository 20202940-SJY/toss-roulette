import {z} from 'zod';
import {advanceSession,updateSession,type SessionState} from './session';
import {parseRecord,toRecord} from './domain/record';
const finite=z.number().finite().min(0),integer=finite.int(),color=z.enum(['red','black']);
const selection=z.discriminatedUnion('mode',[z.object({mode:z.literal('number'),option:integer.min(1).max(6)}),z.object({mode:z.literal('color'),option:color})]);
const cell=z.object({number:integer.min(1).max(6),color});
const round=z.object({roundId:z.string(),scenarioId:z.string(),selectionMode:z.enum(['number','color']),selectedOption:z.union([integer.min(1).max(6),color]),balanceBefore:integer.positive(),hypotheticalAmount:integer.positive(),amountToBalanceRatio:finite.max(1),balanceAfter:integer,displayedOutcome:cell,previousOutcome:cell.nullable(),responseTimeMs:finite,amountChangeCount:integer,selectionChangeCount:integer,timestamp:z.string().datetime(),submittedAtMs:finite,controlsEnabledAtMs:finite,resultSeenAtMs:finite.nullable(),settledAtMs:finite}).passthrough();
const schema=z.object({sessionId:z.string().uuid(),rulesVersion:z.literal('roulette-independent-v1'),aiConsent:z.boolean(),visible:z.boolean(),events:z.array(z.object({round:integer.min(1).max(61),at:integer.max(60000),kind:z.enum(['number','color','mode','amount','visibility']),value:z.union([z.number(),z.string(),z.boolean()])})).max(600),startedAt:finite,readyAt:finite,amountInput:z.string().max(10),amountChangeCount:integer,selectionChangeCount:integer,mode:z.enum(['number','color']),selection:selection.nullable(),lastSelection:selection.nullable(),balance:integer,rounds:z.array(round).max(60),pending:z.object({round,revealAt:finite,duration:finite.max(950)}).nullable(),noticeUntil:finite.nullable(),ended:z.object({reason:z.enum(['time_limit','zero_balance','voluntary_exit']),at:finite}).nullable()});
export function restoreSession(raw:string,now:number,visible:boolean):SessionState|null {
 try{
  const s=schema.parse(JSON.parse(raw)) as SessionState;
  if(s.startedAt>now||s.readyAt<s.startedAt||s.readyAt>now||s.ended&&s.pending) return null;
  const settled=s.ended?s:updateSession(s,{type:'exit'},now);
  parseRecord(toRecord(settled));
  if(s.balance!==(s.rounds.at(-1)?.balanceAfter??10000))return null;
  return updateSession(advanceSession(s,now),{type:'visibility',visible},now);
 }catch{return null;}
}
/** Synchronize actual document visibility before accepting any observation. */
export function observeDocument(state:SessionState,now:number,visible:boolean):SessionState {
 const synchronized=updateSession(state,{type:'visibility',visible},now);
 return visible?updateSession(synchronized,{type:'result_seen'},now):synchronized;
}
