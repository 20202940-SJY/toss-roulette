import test from 'node:test';
import assert from 'node:assert/strict';
import {createSession,updateSession,advanceSession} from '../src/session';
import {restoreSession,observeDocument} from '../src/sessionStorage';
function settled(){let s=createSession(1000,true);s=updateSession(s,{type:'select',selection:{mode:'number',option:4}},1100);s=updateSession(s,{type:'amount',input:'500'},1100);s=updateSession(s,{type:'confirm',reducedMotion:false,outcome:4},1200);return advanceSession(s,2150);}
test('restoring a hidden cache into a visible document resumes observation',()=>{
 let s=updateSession(settled(),{type:'visibility',visible:false},2200);
 const restored=restoreSession(JSON.stringify(s),2250,true)!;
 assert.equal(restored.visible,true);
 assert.equal(observeDocument(restored,2260,true).rounds[0].resultSeenAtMs,2260);
});
test('hidden document cannot mark a result seen even with stale visible=true',()=>{
 const s=observeDocument(settled(),2200,false);
 assert.equal(s.visible,false);assert.equal(s.rounds[0].resultSeenAtMs,null);
});
test('corrupt session cache is discarded rather than crashing the report',()=>{
 const ended=updateSession(settled(),{type:'exit'},2300);
 for(const mutate of [(s:any)=>s.rounds=[null],(s:any)=>s.balance=-1,(s:any)=>s.pending={bad:true},(s:any)=>s.ended={reason:'unknown',at:2300}]){
  const bad=structuredClone(ended);mutate(bad);assert.equal(restoreSession(JSON.stringify(bad),2400,true),null);
 }
 assert.equal(restoreSession('broken',2400,true),null);
});
