import { z } from 'zod';
import {TYPE_IDS,TYPES,type TypeId} from './catalog';
import type { Observations } from './analysis';
export const modelResultSchema=z.strictObject({
 status:z.enum(['typed','mixed','insufficient']),typeIds:z.array(z.enum(TYPE_IDS)).max(2),
 evidenceRefs:z.array(z.string()).max(8),counterEvidenceRefs:z.array(z.string()).max(8),
 momentRefs:z.strictObject({shaken:z.string().nullable(),held:z.string().nullable()}),
 reasonCode:z.enum(['observed_pattern','overlapping_patterns','insufficient_evidence']),
});
export type ModelResult=z.infer<typeof modelResultSchema>;
export interface AnalysisResult extends Omit<ModelResult,'status'|'reasonCode'> {
 status:ModelResult['status']|'unavailable';reasonCode:string;
 source:'AI'|'기본 기록 요약';sessionId:string;recordHash:string;model:string|null;
 rulesVersion:string;classificationVersion:'six-types-v1';promptVersion:'evidence-only-v1';
}
export function validateModelResult(input:unknown,obs:Observations):ModelResult {
 const v=modelResultSchema.parse(input);
 if(v.typeIds.length!==({typed:1,mixed:2,insufficient:0}[v.status])||new Set(v.typeIds).size!==v.typeIds.length)throw new Error('Type count');
 if(v.reasonCode!==({typed:'observed_pattern',mixed:'overlapping_patterns',insufficient:'insufficient_evidence'}[v.status]))throw new Error('Reason mismatch');
 if(v.typeIds.some(id=>!obs.candidates.includes(id)))throw new Error('Ineligible type');
 if(new Set(v.evidenceRefs).size!==v.evidenceRefs.length||new Set(v.counterEvidenceRefs).size!==v.counterEvidenceRefs.length)throw new Error('Duplicate evidence');
 for(const [refs,role] of [[v.evidenceRefs,'shaken'],[v.counterEvidenceRefs,'counter']] as const){
  for(const ref of refs){const e=obs.evidence.find(e=>e.id===ref);if(!e||e.role!==role||!e.typeId||!v.typeIds.includes(e.typeId))throw new Error('Invalid evidence');}
 }
 if(v.typeIds.some(id=>!v.evidenceRefs.some(ref=>obs.evidence.find(e=>e.id===ref)?.typeId===id)))throw new Error('Unsupported type');
 for(const role of ['shaken','held'] as const){const ref=v.momentRefs[role];if(ref!==null){const e=obs.evidence.find(e=>e.id===ref);if(!e||e.role!==role||role==='shaken'&&!v.evidenceRefs.includes(ref))throw new Error('Invalid moment');}}
 if(v.status==='insufficient'&&(v.evidenceRefs.length||v.counterEvidenceRefs.length||v.momentRefs.shaken))throw new Error('Abstention evidence');
 return v;
}
export function localResult(sessionId:string,recordHash:string,status:'insufficient'|'unavailable',reasonCode:string):AnalysisResult {
 return {status,reasonCode,typeIds:[],evidenceRefs:[],counterEvidenceRefs:[],momentRefs:{shaken:null,held:null},source:'기본 기록 요약',sessionId,recordHash,model:null,rulesVersion:'roulette-independent-v1',classificationVersion:'six-types-v1',promptVersion:'evidence-only-v1'};
}
export function resultTitle(result:AnalysisResult){return result.typeIds.length?result.typeIds.map(id=>TYPES[id].name).join(' · '):result.status==='insufficient'?'조금 더 살펴봐요':'내 선택 돌아보기';}
export function resultDescription(result:AnalysisResult,obs:Observations):string {
 if(result.typeIds.length){return '이번 체험에서는 '+result.typeIds.map(id=>obs.evidence.find(e=>e.typeId===id&&result.evidenceRefs.includes(e.id))?.text).filter(Boolean).join(' ');}
 return `이번 체험에서는 ${obs.totalRounds}번의 선택을 남겼어요. ${result.status==='insufficient'?'한 유형으로 정리할 관찰 근거가 충분하지 않았어요.':'AI 유형 분석 대신 선택 기록을 함께 돌아볼 수 있어요.'}`;
}
export function stableJson(value:unknown):string {
 if(Array.isArray(value))return '['+value.map(stableJson).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,v])=>JSON.stringify(key)+':'+stableJson(v)).join(',')+'}';
 return JSON.stringify(value);
}
export function featureForType(id?:TypeId){return id?TYPES[id].feature:'spending';}

export function bindResult(input:unknown,sessionId:string,recordHash:string,obs:Observations):AnalysisResult {
 const schema=modelResultSchema.extend({status:z.enum(['typed','mixed','insufficient','unavailable']),reasonCode:z.string().max(80),source:z.enum(['AI','기본 기록 요약']),sessionId:z.string().uuid(),recordHash:z.string().regex(/^[a-f0-9]{64}$/),model:z.string().max(100).nullable(),rulesVersion:z.literal('roulette-independent-v1'),classificationVersion:z.literal('six-types-v1'),promptVersion:z.literal('evidence-only-v1')});
 const r=schema.parse(input);
 if(r.sessionId!==sessionId||r.recordHash!==recordHash)throw new Error('Stale analysis');
 if(r.status==='unavailable'){
  if(r.typeIds.length||r.evidenceRefs.length||r.counterEvidenceRefs.length||r.momentRefs.shaken||r.momentRefs.held||r.source!=='기본 기록 요약')throw new Error('Invalid fallback');
 }else{
  validateModelResult({status:r.status,typeIds:r.typeIds,evidenceRefs:r.evidenceRefs,counterEvidenceRefs:r.counterEvidenceRefs,momentRefs:r.momentRefs,reasonCode:r.reasonCode},obs);
  if(r.typeIds.length&&(r.source!=='AI'||!r.model))throw new Error('Invalid provenance');
 }
 return r;
}
