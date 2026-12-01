import OpenAI from 'openai';
import {zodTextFormat} from 'openai/helpers/zod';
import {modelResultSchema} from '../src/domain/result';
import {TYPE_IDS,TYPES} from '../src/domain/catalog';
import type {Provider} from './analyze';
export function openAIProvider(apiKey:string,model:string):Provider {
 const client=new OpenAI({apiKey,maxRetries:0,timeout:10000});
 return async (obs,signal)=>{
  // Only reviewed facts leave this server. No timestamps, visitor ID, IP, or free text.
  const evidence=TYPE_IDS.flatMap(id=>[
   ...obs.evidence.filter(e=>e.typeId===id&&e.role==='shaken').slice(0,4),
   ...obs.evidence.filter(e=>e.typeId===id&&e.role==='counter').slice(0,2),
  ]).concat(obs.evidence.filter(e=>e.role==='held').slice(0,3));
  const response=await client.responses.parse({
   model,store:false,max_output_tokens:1400,reasoning:{effort:'low'},
   input:[{role:'system',content:'You choose an educational observed-choice pattern from validated roulette observations, never a diagnosis or inference of beliefs/motives. Use ONLY eligible candidate IDs and provided evidence IDs. typed=1 type, mixed=2 distinct types when both patterns are supported, insufficient=0 when uncertain. Every selected type needs supporting evidence. Counter evidence must refer to that type and counter role. shaken moment must be supporting evidence; held must have held role. Unknown moments are null. reasonCode must match status (observed_pattern/overlapping_patterns/insufficient_evidence). Do not produce text, advice, URLs, probabilities or scores. The Korean names illusion of control and pattern belief are analogies to observations, not established internal beliefs.'},
    {role:'user',content:JSON.stringify({totalRounds:obs.totalRounds,axes:obs.axes,eligibleCandidates:obs.candidates.map(id=>({id,label:TYPES[id].name})),evidence})}],
   text:{format:zodTextFormat(modelResultSchema,'roulette_pattern')},
  },{signal});
  if(response.status!=='completed'||!response.output_parsed)throw new Error('Incomplete or refused');
  return response.output_parsed;
 };
}
