import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRecord} from '../src/domain/record';
import {observe} from '../src/domain/analysis';
import {fixture,lossFixture} from './fixtures';
test('loss increases need two observed opportunities and insufficient sessions never get candidates',()=>{
 const a=observe(parseRecord(lossFixture()));
 assert.equal(a.axes.loss_chasing.count,2);assert.equal(a.axes.loss_chasing.opportunities,2);
 assert.ok(a.candidates.includes('loss_chasing'));
 assert.deepEqual(observe(fixture([{},{}])).candidates,[]);
});
test('hidden outcomes cannot form loss evidence or a color streak',()=>{
 const r=lossFixture();r.rounds[0].resultSeenAt=null;
 assert.ok(!observe(r).candidates.includes('loss_chasing'));
 const pattern=fixture(Array.from({length:5},()=>({outcome:4})));
 assert.ok(observe(pattern).candidates.includes('pattern_belief'));
 pattern.rounds[1].resultSeenAt=null;
 assert.ok(!observe(pattern).candidates.includes('pattern_belief'));
});
test('rapid reactions use available controls and exclude late-session or hidden input windows',()=>{
 const r=fixture(Array.from({length:6},()=>({delay:1000})));
 assert.ok(observe(r).candidates.includes('impulse_reaction'));
 r.events.push({round:3,at:r.rounds[2].controlsEnabledAt,kind:'visibility',value:false},{round:3,at:r.rounds[2].submittedAt,kind:'visibility',value:true});
 r.events.sort((a,b)=>a.at-b.at);
 assert.equal(observe(r).axes.impulse_reaction.opportunities,4);
 assert.ok(!observe(r).candidates.includes('impulse_reaction'));
});
test('direct number changes, post-win increases and high stakes have distinct candidates',()=>{
 const changes=fixture(Array.from({length:5},()=>({mode:'number',choice:4,outcome:4,changes:2})));
 assert.ok(observe(changes).candidates.includes('illusion_of_control'));
 const rewards=fixture([{stake:500},{stake:1000},{stake:2500},{stake:500},{stake:500}]);
 assert.ok(observe(rewards).candidates.includes('reward_escalation'));
 const high=fixture([5000,2500,1000,500,500].map(stake=>({mode:'number',choice:4,stake,outcome:2})));
 parseRecord(high);
 assert.ok(observe(high).candidates.includes('sensation_seeking'));
});
test('inconsistent balance, unknown choices, excess events and extra personal fields are rejected',()=>{
 for(const mutate of [
  (r:any)=>r.rounds[1].before++, (r:any)=>r.rounds[0].choice='blue',
  (r:any)=>r.name='person', (r:any)=>r.events=Array(601).fill(r.events[0]),
  (r:any)=>r.rounds[0].submittedAt=70000,
 ]){const r=lossFixture();mutate(r);assert.throws(()=>parseRecord(r));}
 assert.doesNotThrow(()=>parseRecord(lossFixture()));
});

test('no self-control praise when raising the stake was unavailable',()=>{
 const r=fixture([{stake:5000,outcome:2},{stake:5000,outcome:4}]);
 const obs=observe(parseRecord(r));
 assert.equal(obs.axes.loss_chasing.opportunities,0);
 assert.ok(!obs.evidence.some(e=>e.id==='general:1-2:held'));
});
