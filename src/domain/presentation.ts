import {TYPES} from './catalog';
import {resultTitle,resultDescription,type AnalysisResult} from './result';
import type {Observations} from './analysis';
export function presentation(result:AnalysisResult,observations:Observations){
 return {title:resultTitle(result),description:resultDescription(result,observations),imageId:result.status==='typed'?result.typeIds[0]:'neutral',lessons:result.typeIds.map(id=>TYPES[id].lesson)};
}
