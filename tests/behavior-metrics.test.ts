import test from 'node:test';
import assert from 'node:assert/strict';
import {observe} from '../src/domain/analysis';
import {bindResult,localResult,resultDescription,summaryFacts,validateSummary} from '../src/domain/result';
import {createAnalyzer} from '../server/analyze';
import {MemoryStore} from '../server/store';
import {fixture,lossFixture} from './fixtures';
const hash='a'.repeat(64);

test('stake trend, post-win/post-loss reactions and peak stake are aggregated from rounds',()=>{
 const {metrics:m,facts}=observe(lossFixture());
 assert.deepEqual([m.stake.earlyAverage,m.stake.lateAverage,m.stake.raised,m.stake.max,m.stake.maxRoundId],[750,500,2,2500,3]);
 assert.deepEqual(m.afterLoss,{cases:2,raised:2,kept:0,lowered:0});
 assert.deepEqual(m.afterWin,{cases:2,raised:0,kept:1,lowered:1});
 assert.match(facts.find(f=>f.id==='metric:stake_raises')!.text,/4번 중 2번.*3회의 2,500원/);
 assert.match(facts.find(f=>f.id==='metric:after_win')!.text,/나머지는 유지 1번, 낮춤 1번/);
 assert.ok(facts.every(f=>!f.text.includes('%')));
});

test('quick confirmations count streaks, break on slower transitions and match the impulse axis',()=>{
 const all=observe(fixture(Array.from({length:6},()=>({delay:1000}))));
 assert.deepEqual(all.metrics.quick,{opportunities:5,count:5,longestStreak:5,longestStreakRounds:[2,6],streakSegments:1});
 assert.equal(all.axes.impulse_reaction.count,5);
 const mixed=observe(fixture([1000,1000,1000,3000,1000,1000].map(delay=>({delay})))).metrics.quick;
 assert.deepEqual(mixed,{opportunities:5,count:4,longestStreak:2,longestStreakRounds:[2,3],streakSegments:2});
 assert.equal(all.typeId,'impulse_reaction');
 const text=resultDescription(localResult(lossFixture().sessionId,hash,all,'disabled'),all);
 assert.match(text,/^이번 체험에서 충동 반응형으로 정리된/);
 assert.match(text,/5번 중 5번은 선택이 가능해진 뒤 1\.5초 안에.*2회부터 6회까지 5번 연속/);
});

test('AI summaries must only use numbers that were actually aggregated or sent',()=>{
 const obs=observe(lossFixture()),facts=summaryFacts(obs);
 const ok='미당첨 직후 이어진 2번 중 2번 다음 금액을 올렸어요. 가장 큰 금액은 3회의 2,500원이었어요.';
 assert.equal(validateSummary(ok,facts),ok);
 assert.throws(()=>validateSummary('미당첨 직후 7번 중 7번 금액을 올렸고 평균 1,700원을 사용했어요.',facts));
 assert.throws(()=>validateSummary('미당첨 직후 2번 중 2번 금액을 올려 도박 성향이 확정된 패턴이에요.',facts));
 const base=localResult(lossFixture().sessionId,hash,obs,'ai_summary');
 assert.equal(resultDescription(bindResult({...base,aiSummary:ok,source:'AI',model:'m'},base.sessionId,hash,obs),obs),ok);
 assert.throws(()=>bindResult({...base,aiSummary:'미당첨 직후 9번 중 9번 금액을 올렸어요. 그래서 이 유형이 나왔어요.',source:'AI',model:'m'},base.sessionId,hash,obs));
});

test('server falls back to the numeric template when the AI invents a count',async()=>{
 const record=lossFixture(),obs=observe(record);
 const run=createAnalyzer({enabled:true,store:new MemoryStore(),provider:async()=>({summary:'미당첨 직후 9번 중 9번 금액을 올렸어요. 그래서 이 유형이 나왔어요.'})});
 const result=await run({requestKey:record.sessionId,consent:true,record});
 assert.equal(result.aiSummary,null);assert.deepEqual(result.typeIds,['loss_chasing']);
 assert.match(resultDescription(result,obs),/미당첨 직후 이어진 2번 중 2번/);
});
