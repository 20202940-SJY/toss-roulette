import test from 'node:test';
import assert from 'node:assert/strict';
import {bindResult,localResult,resultDescription,resultTitle,featureForType} from '../src/domain/result';
import {observe} from '../src/domain/analysis';
import {lossFixture} from './fixtures';
const obs=observe(lossFixture()),hash='a'.repeat(64);
const base=localResult(lossFixture().sessionId,hash,'unavailable','disabled');
test('late results cannot bind to another session or changed records',()=>{
 assert.throws(()=>bindResult(base,'different',hash,obs));assert.throws(()=>bindResult(base,base.sessionId,'b'.repeat(64),obs));
 assert.equal(bindResult(base,base.sessionId,hash,obs).status,'unavailable');
});
test('neutral reports never invent a type; summaries use observed records only',()=>{
 assert.equal(resultTitle(base),'내 선택 돌아보기');assert.match(resultDescription(base,obs),/^이번 체험에서는 5번/);
 const typed={...base,status:'typed' as const,typeIds:['loss_chasing' as const],evidenceRefs:['loss_chasing:1-2:shaken'],source:'AI' as const,model:'gpt-6.2-sol',reasonCode:'observed_pattern'};
 const valid=bindResult(typed,base.sessionId,hash,obs);
 assert.match(resultDescription(valid,obs),/^이번 체험에서는 1회 불일치 뒤 2회에 가상 금액을 높였어요/);
 assert.equal(featureForType('loss_chasing'),'allowance');assert.equal(featureForType('pattern_belief'),'alert');assert.equal(featureForType('sensation_seeking'),'alert');
});

test('mixed report has neutral art and both lessons in presentation',async()=>{
 const {presentation}=await import('../src/domain/presentation');
 const mixed={...base,status:'mixed' as const,typeIds:['loss_chasing' as const,'reward_escalation' as const]};
 const view=presentation(mixed,obs);assert.equal(view.imageId,'neutral');assert.equal(view.lessons.length,2);assert.match(view.lessons[1],/지속적인 성공/);
});
