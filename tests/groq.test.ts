import test from 'node:test';
import assert from 'node:assert/strict';
import {groqProvider,DEFAULT_GROQ_MODEL} from '../server/groq';
import {createAnalyzer} from '../server/analyze';
import {MemoryStore} from '../server/store';
import {observe} from '../src/domain/analysis';
import {lossFixture} from './fixtures';
const record=lossFixture(),obs=observe(record);
const evidence=obs.evidence.find(e=>e.typeId==='loss_chasing'&&e.role==='shaken')!;
const answer={summary:'잃은 뒤 다음 회차에서 가상 금액을 두 번 높였어요. 마지막 두 회차에는 금액을 낮게 유지했어요.'};
const completion=(value:unknown,finish='stop')=>Response.json({choices:[{finish_reason:finish,message:{content:JSON.stringify(value)}}]});
test('Groq gets only the rule-chosen type and observation sentences, never raw records or identifiers',async()=>{
 let calls=0;
 const request:typeof fetch=async(url,init)=>{
  calls++;assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');
  assert.equal((init?.headers as Record<string,string>).Authorization,'Bearer test-key');
  const body=JSON.parse(init?.body as string);
  assert.equal(body.model,DEFAULT_GROQ_MODEL);assert.equal(body.response_format.json_schema.strict,true);
  assert.equal(body.response_format.json_schema.schema.additionalProperties,false);
  const input=JSON.parse(body.messages[1].content);
  assert.ok(!('sessionId' in input));assert.ok(!('events' in input));assert.ok(!('rounds' in input));
  assert.equal(input.type.name,'손실 추격형');assert.ok(!('matchingMoments' in input));assert.ok(!JSON.stringify(input).includes(evidence.text));
  assert.ok(input.typeFacts.some((t:string)=>t.startsWith('미당첨 직후 이어진 2번 중 2번')));
  assert.ok(!JSON.stringify(body).includes(record.sessionId));assert.ok(init?.signal);
  return completion(answer);
 };
 const analyze=createAnalyzer({enabled:true,store:new MemoryStore(),provider:groqProvider('test-key',undefined,request)});
 const result=await analyze({requestKey:record.sessionId,consent:true,record});
 assert.equal(result.source,'AI');assert.deepEqual(result.typeIds,['loss_chasing']);assert.equal(result.aiSummary,answer.summary);assert.equal(calls,1);
});
test('Groq quota errors fall back without retrying or exposing provider response',async()=>{
 let calls=0;
 const request:typeof fetch=async()=>{calls++;return new Response('private provider error',{status:429});};
 const analyze=createAnalyzer({enabled:true,store:new MemoryStore(),provider:groqProvider('test-key',undefined,request)});
 const result=await analyze({requestKey:record.sessionId,consent:true,record});
 assert.equal(result.source,'기본 기록 요약');assert.equal(result.status,'typed');assert.equal(result.aiSummary,null);assert.equal(calls,1);
 assert.ok(!JSON.stringify(result).includes('private provider'));
});
test('Groq truncated or invalid JSON is rejected',async()=>{
 for(const response of [completion(answer,'length'),Response.json({choices:[{finish_reason:'stop',message:{content:'not json'}}]})]){
  await assert.rejects(groqProvider('test-key',undefined,async()=>response)(obs,new AbortController().signal));
 }
});
test('Groq output cannot add fields or change the type',async()=>{
 const forged={...answer,typeIds:['impulse_reaction']};
 const analyze=createAnalyzer({enabled:true,store:new MemoryStore(),provider:groqProvider('test-key',undefined,async()=>completion(forged))});
 const result=await analyze({requestKey:record.sessionId,consent:true,record});
 assert.equal(result.aiSummary,null);assert.deepEqual(result.typeIds,['loss_chasing']);
});
