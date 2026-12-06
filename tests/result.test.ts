import test from 'node:test';
import assert from 'node:assert/strict';
import {bindResult,localResult,resultDescription,resultTitle,featureForType,validateSummary} from '../src/domain/result';
import {observe} from '../src/domain/analysis';
import {fixture,lossFixture} from './fixtures';
const obs=observe(lossFixture()),hash='a'.repeat(64);
const base=localResult(lossFixture().sessionId,hash,obs,'disabled');
const summary='잃은 뒤 다음 회차에서 가상 금액을 두 번 높였어요. 마지막 두 회차에는 금액을 낮게 유지했어요.';
test('late results cannot bind to another session or changed records',()=>{
 assert.throws(()=>bindResult(base,'different',hash,obs));assert.throws(()=>bindResult(base,base.sessionId,'b'.repeat(64),obs));
 assert.equal(bindResult(base,base.sessionId,hash,obs).status,'typed');
});
test('the type comes from the rules even without AI, and the description uses observed records',()=>{
 assert.deepEqual(base.typeIds,['loss_chasing']);assert.equal(resultTitle(base),'손실 추격형');
 assert.match(resultDescription(base,obs),/^이번 체험에서 손실 추격형으로 정리된 건 이런 기록 때문이에요\. 미당첨 직후 이어진 2번 중 2번 다음 금액을 올렸어요\./);
 assert.equal(featureForType('loss_chasing'),'spending');assert.equal(featureForType('pattern_belief'),'study');assert.equal(featureForType('sensation_seeking'),null);
});
test('a valid AI summary replaces only the description',()=>{
 const withAi={...base,aiSummary:summary,source:'AI' as const,model:'test-model',reasonCode:'ai_summary'};
 const bound=bindResult(withAi,base.sessionId,hash,obs);
 assert.equal(resultDescription(bound,obs),summary);assert.equal(resultTitle(bound),'손실 추격형');
});
test('a server or cache cannot change the type or smuggle unsafe text',()=>{
 for(const forged of [
  {...base,typeIds:['impulse_reaction']},
  {...base,aiSummary:summary,source:'기본 기록 요약'},
  {...base,aiSummary:summary,source:'AI',model:null},
  {...base,aiSummary:'도박 중독 위험이 높은 편이에요. 진단을 받아 보세요.',source:'AI',model:'m'},
  {...base,aiSummary:'자세한 내용은 https://example.com 에서 확인해 보세요.',source:'AI',model:'m'},
 ])assert.throws(()=>bindResult(forged,base.sessionId,hash,obs));
 assert.throws(()=>validateSummary('짧아요'));
});
test('short sessions are insufficient and show no type or art',async()=>{
 const {presentation}=await import('../src/domain/presentation');
 const short=observe(fixture([{},{}])),r=localResult(lossFixture().sessionId,hash,short,'insufficient_evidence');
 assert.equal(r.status,'insufficient');assert.deepEqual(r.typeIds,[]);
 assert.equal(presentation(r,short).imageId,'neutral');
});
