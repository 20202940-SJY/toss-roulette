import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalyzer } from '../server/analyze';
import { MemoryStore } from '../server/store';
import {lossFixture,fixture} from './fixtures';
const valid={summary:'잃은 뒤 다음 회차에서 가상 금액을 두 번 높였어요. 마지막 두 회차에는 금액을 낮게 유지했어요.'};
const request=(record=lossFixture())=>({requestKey:record.sessionId,consent:true,record});
test('concurrent identical requests call the provider once and return the same frozen result',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>{calls++;await new Promise(r=>setTimeout(r,20));return valid;}});
 const [a,b]=await Promise.all([run(request()),run(request())]);
 assert.equal(calls,1);assert.equal(a.status,'typed');assert.equal(a.source,'AI');assert.deepEqual(a,b);
 const changed=lossFixture();changed.endReason='time_limit';changed.endedAt=60000;
 await assert.rejects(run(request(changed)),/conflict/);
});
test('the AI cannot change the type; invalid summaries fall back to the rule-based description',async()=>{
 for(const output of [{...valid,typeIds:['impulse_reaction']},{summary:'진단 결과 중독 위험이 높아요. 상담을 받아 보세요.'},{summary:''},null]){
  const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>output});
  const result=await run(request());assert.equal(result.status,'typed');assert.deepEqual(result.typeIds,['loss_chasing']);
  assert.equal(result.aiSummary,null);assert.equal(result.source,'기본 기록 요약');
 }
});
test('insufficient data and opting out never call an external provider',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>{calls++;return valid;}});
 assert.equal((await run(request(fixture([{}])))).status,'insufficient');
 const other=lossFixture();other.sessionId='b6ac928d-52a7-4df3-b580-0573a63da305';
 const optOut=await run({...request(other),consent:false});assert.equal(optOut.status,'typed');assert.equal(optOut.aiSummary,null);assert.equal(calls,0);
});
test('provider failure and timeout produce a cached neutral result without retrying',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),timeoutMs:20,provider:async()=>{calls++;return new Promise(()=>{});}});
 assert.equal((await run(request())).reasonCode,'timeout');
 assert.equal((await run(request())).aiSummary,null);assert.equal(calls,1);
});
test('expired keys cannot spend again and daily limit is enforced before calls',async()=>{
 let now=0,calls=0;const store=new MemoryStore(()=>now,1,1);
 const run=createAnalyzer({enabled:true,store,provider:async()=>{calls++;return valid;}});
 await run(request());now=901000;
 assert.equal((await run(request())).reasonCode,'expired');
 const r=lossFixture();r.sessionId='b6ac928d-52a7-4df3-b580-0573a63da305';
 assert.equal((await run(request(r))).reasonCode,'budget');assert.equal(calls,1);
});

test('every terminal path binds the key before insufficient, opt-out or disabled results',async()=>{
 for(const scenario of ['insufficient','opt_out','disabled']){
  let calls=0;const run=createAnalyzer({enabled:scenario!=='disabled',store:new MemoryStore(),provider:async()=>{calls++;return valid;}});
  const first=scenario==='insufficient'?request(fixture([{}])):{...request(),consent:scenario!=='opt_out'};
  await run(first);
  const changed=lossFixture();changed.endedAt=60000;changed.endReason='time_limit';
  await assert.rejects(run(request(changed)),/conflict/);assert.equal(calls,0);
 }
});
