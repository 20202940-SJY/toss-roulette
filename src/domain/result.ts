import { z } from 'zod';
import {TYPES,TYPE_IDS,type TypeId} from './catalog';
import type { Observations } from './analysis';

/** The AI only writes the card description for a type the scoring rules already chose. */
export const summarySchema=z.strictObject({summary:z.string()});
export const SUMMARY_MIN=20,SUMMARY_MAX=260;
const forbidden=/https?:|www\.|[<>{}]|중독|진단|치료|장애|환자|질환|확률|%/;
export function validateSummary(input:unknown):string {
 const text=z.string().parse(input).replace(/\s+/g,' ').trim();
 if(text.length<SUMMARY_MIN||text.length>SUMMARY_MAX||!/[가-힣]/.test(text)||forbidden.test(text))throw new Error('Invalid summary');
 return text;
}

export interface AnalysisResult {
 status:'typed'|'insufficient';typeIds:TypeId[];evidenceRefs:string[];
 momentRefs:{shaken:string|null;held:string|null};
 aiSummary:string|null;reasonCode:string;
 source:'AI'|'기본 기록 요약';sessionId:string;recordHash:string;model:string|null;
 rulesVersion:string;classificationVersion:'six-types-v2-scored';promptVersion:'type-summary-v1';
}

/** Everything except the AI description is derived from the observations, so client and server always agree. */
export function localResult(sessionId:string,recordHash:string,obs:Observations,reasonCode:string):AnalysisResult {
 const typeId=obs.typeId;
 const evidenceRefs=typeId?obs.evidence.filter(e=>e.typeId===typeId&&e.role==='shaken').slice(0,2).map(e=>e.id):[];
 return {
  status:typeId?'typed':'insufficient',typeIds:typeId?[typeId]:[],evidenceRefs,
  momentRefs:{shaken:evidenceRefs[0]??null,held:obs.evidence.find(e=>e.role==='held')?.id??null},
  aiSummary:null,reasonCode,source:'기본 기록 요약',sessionId,recordHash,model:null,
  rulesVersion:'roulette-independent-v1',classificationVersion:'six-types-v2-scored',promptVersion:'type-summary-v1',
 };
}
export function resultTitle(result:AnalysisResult){return result.typeIds.length?TYPES[result.typeIds[0]].name:'조금 더 살펴봐요';}
export function resultDescription(result:AnalysisResult,obs:Observations):string {
 if(result.aiSummary)return result.aiSummary;
 const id=result.typeIds[0];
 if(id){
  const texts=result.evidenceRefs.map(ref=>obs.evidence.find(e=>e.id===ref)?.text).filter(Boolean);
  // The closest type can win without a single strong moment; say so instead of inventing one.
  return texts.length?'이번 체험에서는 '+texts.join(' '):`이번 체험에서는 '${TYPES[id].axis}' 특징이 여섯 유형 중 가장 가깝게 나타났어요.`;
 }
 return `이번 체험에서는 ${obs.totalRounds}번의 선택을 남겼어요. 유형을 살펴보려면 선택 기록이 조금 더 필요해요.`;
}
export function stableJson(value:unknown):string {
 if(Array.isArray(value))return '['+value.map(stableJson).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,v])=>JSON.stringify(key)+':'+stableJson(v)).join(',')+'}';
 return JSON.stringify(value);
}
export function featureForType(id?:TypeId){return id?TYPES[id].feature:'spending';}

const resultSchema=z.strictObject({
 status:z.enum(['typed','insufficient']),typeIds:z.array(z.enum(TYPE_IDS)).max(1),evidenceRefs:z.array(z.string()).max(2),
 momentRefs:z.strictObject({shaken:z.string().nullable(),held:z.string().nullable()}),
 aiSummary:z.string().nullable(),reasonCode:z.string().max(80),source:z.enum(['AI','기본 기록 요약']),
 sessionId:z.string().uuid(),recordHash:z.string().regex(/^[a-f0-9]{64}$/),model:z.string().max(100).nullable(),
 rulesVersion:z.literal('roulette-independent-v1'),classificationVersion:z.literal('six-types-v2-scored'),promptVersion:z.literal('type-summary-v1'),
});
/** Accept a server or cached result only if its type and evidence match what this browser computes itself. */
export function bindResult(input:unknown,sessionId:string,recordHash:string,obs:Observations):AnalysisResult {
 const r=resultSchema.parse(input);
 if(r.sessionId!==sessionId||r.recordHash!==recordHash)throw new Error('Stale analysis');
 const expected=localResult(sessionId,recordHash,obs,r.reasonCode);
 if(stableJson([r.status,r.typeIds,r.evidenceRefs,r.momentRefs])!==stableJson([expected.status,expected.typeIds,expected.evidenceRefs,expected.momentRefs]))throw new Error('Type mismatch');
 if(r.aiSummary===null){if(r.source!=='기본 기록 요약')throw new Error('Invalid provenance');}
 else{
  if(r.status!=='typed'||r.source!=='AI'||!r.model)throw new Error('Invalid provenance');
  if(validateSummary(r.aiSummary)!==r.aiSummary)throw new Error('Invalid summary');
 }
 return r;
}
