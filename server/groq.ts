import {z} from 'zod';
import {summarySchema} from '../src/domain/result';
import {TYPES} from '../src/domain/catalog';
import type {Provider} from './analyze';
export const DEFAULT_GROQ_MODEL='openai/gpt-oss-20b';
export function groqProvider(apiKey:string,model=DEFAULT_GROQ_MODEL,request:typeof fetch=fetch):Provider {
 return async (obs,signal)=>{
  const typeId=obs.typeId;
  if(!typeId)throw new Error('No type');
  // Send only the chosen type and reviewed observation sentences, never raw records or participant identifiers.
  const own=(role:'shaken'|'counter',limit:number)=>obs.evidence.filter(e=>e.typeId===typeId&&e.role===role).slice(0,limit).map(e=>e.text);
  const input={
   totalRounds:obs.totalRounds,
   type:{name:TYPES[typeId].name,trait:TYPES[typeId].axis,lesson:TYPES[typeId].lesson},
   observed:{count:obs.axes[typeId].count,opportunities:obs.axes[typeId].opportunities},
   matchingMoments:own('shaken',4),differentMoments:own('counter',2),
   steadyMoments:obs.evidence.filter(e=>e.role==='held').slice(0,2).map(e=>e.text),
  };
  const response=await request('https://api.groq.com/openai/v1/chat/completions',{
   method:'POST',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(10000)]),
   headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({model,stream:false,max_completion_tokens:1400,reasoning_effort:'low',
    messages:[{role:'system',content:'You write the description on an educational result card for a 60-second virtual-money roulette experience. The type was already chosen by fixed rules; do not question or change it. Write 2 or 3 short sentences in Korean, polite 해요체, at most 200 characters in total. Explain what this participant specifically did in this session that resembles the given type, using ONLY the provided moments and counts; you may also mention one steady moment. Describe choices, never feelings, beliefs, motives or personality. Never diagnose or mention addiction, disorders, treatment, probabilities or percentages. No advice, URLs, emoji, markdown or quotes. Return JSON {"summary": string}.'},
     {role:'user',content:JSON.stringify(input)}],
    response_format:{type:'json_schema',json_schema:{name:'roulette_type_summary',strict:true,schema:z.toJSONSchema(summarySchema)}},
   }),
  });
  // Do not log or propagate provider error bodies. No retry or paid-provider fallback.
  if(!response.ok)throw new Error(`Groq HTTP ${response.status}`);
  const data=await response.json() as {choices?:Array<{finish_reason?:string;message?:{content?:string|null;refusal?:string|null}}>};
  const choice=data.choices?.[0];
  if(choice?.finish_reason!=='stop'||choice.message?.refusal||!choice.message?.content)throw new Error('Incomplete or refused');
  return summarySchema.parse(JSON.parse(choice.message.content));
 };
}
