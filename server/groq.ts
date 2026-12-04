import {z} from 'zod';
import {modelResultSchema} from '../src/domain/result';
import {TYPE_IDS,TYPES} from '../src/domain/catalog';
import type {Provider} from './analyze';
export const DEFAULT_GROQ_MODEL='openai/gpt-oss-20b';
export function groqProvider(apiKey:string,model=DEFAULT_GROQ_MODEL,request:typeof fetch=fetch):Provider {
 return async (obs,signal)=>{
  // Send only reviewed observations, never raw records or participant identifiers.
  const evidence=TYPE_IDS.flatMap(id=>[
   ...obs.evidence.filter(e=>e.typeId===id&&e.role==='shaken').slice(0,4),
   ...obs.evidence.filter(e=>e.typeId===id&&e.role==='counter').slice(0,2),
  ]).concat(obs.evidence.filter(e=>e.role==='held').slice(0,3));

  const response=await request('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(10000)]),
   headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({model,stream:false,max_completion_tokens:1400,reasoning_effort:'low',
    messages:[{role:'system',content:'You choose an educational observed-choice pattern from validated roulette observations, never a diagnosis or inference of beliefs/motives. Use ONLY eligible candidate IDs and provided evidence IDs. typed=1 type, mixed=2 distinct types when both patterns are supported, insufficient=0 when uncertain. Every selected type needs supporting evidence. Counter evidence must refer to that type and counter role. shaken moment must be supporting evidence; held must have held role. Unknown moments are null. reasonCode must match status (observed_pattern/overlapping_patterns/insufficient_evidence). Do not produce text, advice, URLs, probabilities or scores. The Korean names illusion of control and pattern belief are analogies to observations, not established internal beliefs.'},
     {role:'user',content:JSON.stringify({totalRounds:obs.totalRounds,axes:obs.axes,eligibleCandidates:obs.candidates.map(id=>({id,label:TYPES[id].name})),evidence})}],
    response_format:{type:'json_schema',json_schema:{name:'roulette_pattern',strict:true,schema:z.toJSONSchema(modelResultSchema)}},
   }),
  });
  // Do not log or propagate provider error bodies. No retry or paid-provider fallback.
  if(!response.ok)throw new Error(`Groq HTTP ${response.status}`);
  const data=await response.json() as {choices?:Array<{finish_reason?:string;message?:{content?:string|null;refusal?:string|null}}>};
  const choice=data.choices?.[0];
  if(choice?.finish_reason!=='stop'||choice.message?.refusal||!choice.message?.content)throw new Error('Incomplete or refused');
  return modelResultSchema.parse(JSON.parse(choice.message.content));
 };
}
