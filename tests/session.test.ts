import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession, updateSession, advanceSession } from '../src/session';
function chosen(at = 1000) {
 let s = createSession(1000);
 s = updateSession(s, {type:'select',selection:{mode:'number',option:4}},at);
 s = updateSession(s, {type:'amount',input:'500'},at);
 return s;
}
test('supplied independent draw settles once when exit and expiry overlap',()=>{
 const s=updateSession(chosen(),{type:'confirm',reducedMotion:false,outcome:2},1100);
 const exited=updateSession(s,{type:'exit'},1200);
 assert.equal(exited.balance,9500);
 assert.equal(exited.rounds.length,1);
 assert.equal(advanceSession(exited,61000),exited);
 assert.equal(exited.rounds[0].displayedOutcome.number,2);
});
test('result observation is distinct from settlement and visibility changes are recorded',()=>{
 let s=updateSession(chosen(),{type:'confirm',reducedMotion:false,outcome:4},1100);
 s=updateSession(s,{type:'visibility',visible:false},1500);
 s=advanceSession(s,2050);
 assert.equal(s.rounds[0].resultSeenAtMs,null);
 s=updateSession(s,{type:'result_seen'},2100);
 assert.equal(s.rounds[0].resultSeenAtMs,null);
 s=updateSession(s,{type:'visibility',visible:true},2150);
 s=updateSession(s,{type:'result_seen'},2160);
 assert.equal(s.rounds[0].resultSeenAtMs,2160);
 assert.equal(s.events.filter(e=>e.kind==='visibility').length,2);
});
test('duplicate choices do not inflate behavior evidence and controls use actual enable time',()=>{
 let s=chosen();
 s=updateSession(s,{type:'select',selection:{mode:'number',option:4}},1010);
 assert.equal(s.events.filter(e=>e.kind==='number').length,1);
 s=updateSession(s,{type:'confirm',reducedMotion:true,outcome:4},1100);
 s=advanceSession(s,7000);
 assert.equal(s.readyAt,7000);
});
