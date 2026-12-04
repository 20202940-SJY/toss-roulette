import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRecord} from '../src/domain/record';
import {observe} from '../src/domain/analysis';
import {fixture,lossFixture} from './fixtures';
test('loss increases are counted per observed opportunity and short sessions never get a type',()=>{
 const a=observe(parseRecord(lossFixture()));
 assert.equal(a.axes.loss_chasing.count,2);assert.equal(a.axes.loss_chasing.opportunities,2);
 assert.equal(a.typeId,'loss_chasing');
 assert.equal(observe(fixture([{},{}])).typeId,null);
});
test('hidden outcomes cannot form loss evidence or a color streak',()=>{
 const r=lossFixture();r.rounds[0].resultSeenAt=null;
 assert.equal(observe(r).axes.loss_chasing.opportunities,1);assert.ok(!observe(r).evidence.some(e=>e.id==='loss_chasing:1-2:shaken'));
 const pattern=fixture(Array.from({length:5},()=>({outcome:4})));
 assert.equal(observe(pattern).typeId,'pattern_belief');
 pattern.rounds[1].resultSeenAt=null;
 assert.ok(observe(pattern).axes.pattern_belief.opportunities<3);
});
test('rapid reactions use available controls and exclude late-session or hidden input windows',()=>{
 const r=fixture(Array.from({length:6},()=>({delay:1000})));
 assert.equal(observe(r).typeId,'impulse_reaction');
 r.events.push({round:3,at:r.rounds[2].controlsEnabledAt,kind:'visibility',value:false},{round:3,at:r.rounds[2].submittedAt,kind:'visibility',value:true});
 r.events.sort((a,b)=>a.at-b.at);
 assert.equal(observe(r).axes.impulse_reaction.opportunities,4);
 assert.equal(observe(r).axes.impulse_reaction.count,4);
});
test('direct number changes, post-win increases and high stakes each lead to their own type',()=>{
 const changes=fixture(Array.from({length:5},()=>({mode:'number',choice:4,outcome:4,changes:2})));
 assert.equal(observe(changes).typeId,'illusion_of_control');
 const rewards=fixture([{stake:500,choice:'red',outcome:4},{stake:1000,choice:'black',outcome:2},{stake:2500,choice:'red',outcome:4},{stake:5000,choice:'black',outcome:2},{stake:5000,choice:'red',outcome:4}]);
 assert.equal(observe(rewards).typeId,'reward_escalation');
 const high=fixture([5000,2500,1000,500,500].map(stake=>({mode:'number',choice:4,stake,outcome:2})));
 parseRecord(high);
 assert.equal(observe(high).typeId,'sensation_seeking');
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

test('five or more rounds always produce exactly one deterministic type, even without a clear trait',async()=>{
 const {MIN_ROUNDS}=await import('../src/domain/scoring');
 assert.equal(observe(fixture(Array.from({length:MIN_ROUNDS-1},()=>({})))).typeId,null);
 const plain=fixture(Array.from({length:MIN_ROUNDS},()=>({})));
 const first=observe(plain).typeId;
 assert.ok(first);assert.equal(observe(plain).typeId,first);
});
test('the top preset counts as the boldest number stake once the balance exceeds 10,000',()=>{
 const r=fixture([{mode:'number',choice:4,stake:5000,outcome:4},...Array.from({length:4},()=>({mode:'number' as const,choice:4,stake:5000,outcome:2}))]);
 parseRecord(r);
 const obs=observe(r);
 assert.ok(r.rounds[1].before>10000);
 assert.equal(obs.axes.sensation_seeking.count,5);assert.equal(obs.typeId,'sensation_seeking');
});
test('a few opportunities cannot outrank many consistent ones',async()=>{
 const {typeScores}=await import('../src/domain/scoring');
 const axes=observe(fixture(Array.from({length:5},()=>({})))).axes;
 const one={...axes,loss_chasing:{count:1,opportunities:1,value:1}};
 const many={...axes,loss_chasing:{count:7,opportunities:10,value:.7}};
 assert.ok(typeScores(many).loss_chasing>typeScores(one).loss_chasing);
});
