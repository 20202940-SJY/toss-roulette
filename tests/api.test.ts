import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalyzer } from '../server/analyze';
import { MemoryStore } from '../server/store';
import {lossFixture,fixture} from './fixtures';
const valid={status:'typed',typeIds:['loss_chasing'],evidenceRefs:['loss_chasing:1-2:shaken','loss_chasing:2-3:shaken'],counterEvidenceRefs:[],momentRefs:{shaken:'loss_chasing:1-2:shaken',held:null},reasonCode:'observed_pattern'};
const request=(record=lossFixture())=>({requestKey:record.sessionId,consent:true,record});
test('concurrent identical requests call the provider once and return the same frozen result',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>{calls++;await new Promise(r=>setTimeout(r,20));return valid;}});
 const [a,b]=await Promise.all([run(request()),run(request())]);
 assert.equal(calls,1);assert.equal(a.status,'typed');assert.deepEqual(a,b);
 const changed=lossFixture();changed.endReason='time_limit';changed.endedAt=60000;
 await assert.rejects(run(request(changed)),/conflict/);
});
test('missing evidence and unsupported candidate never become a typed report',async()=>{
 for(const output of [{...valid,evidenceRefs:['invented']},{...valid,typeIds:['impulse_reaction']},{...valid,momentRefs:{shaken:null,held:'loss_chasing:1-2:shaken'}},null]){
  const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>output});
  const result=await run(request());assert.equal(result.status,'unavailable');assert.deepEqual(result.typeIds,[]);
 }
});
test('insufficient data and opting out never call an external provider',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>{calls++;return valid;}});
 assert.equal((await run(request(fixture([{}])))).status,'insufficient');
 const other=lossFixture();other.sessionId='b6ac928d-52a7-4df3-b580-0573a63da305';
 assert.equal((await run({...request(other),consent:false})).status,'unavailable');assert.equal(calls,0);
});
test('provider failure and timeout produce a cached neutral result without retrying',async()=>{
 let calls=0;const run=createAnalyzer({enabled:true,store:new MemoryStore(),timeoutMs:20,provider:async()=>{calls++;return new Promise(()=>{});}});
 assert.equal((await run(request())).reasonCode,'timeout');
 assert.equal((await run(request())).status,'unavailable');assert.equal(calls,1);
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
