import {z} from 'zod';
import {TYPE_IDS} from '../domain/catalog';
const schema=z.object({
 version:z.literal(1),sessionId:z.string().uuid(),page:z.enum(['result','more']),details:z.boolean(),
 selectedAxis:z.enum(TYPE_IDS).nullable(),scrollY:z.number().finite().min(0).max(100000),
 resultScrollY:z.number().finite().min(0).max(100000),
});
export type ReportViewState=z.infer<typeof schema>;
const key=(id:string)=>'roulette-report-view:'+id;
export function loadReportView(sessionId:string):ReportViewState|null {
 try{const raw=sessionStorage.getItem(key(sessionId));if(!raw)return null;const value=schema.parse(JSON.parse(raw));return value.sessionId===sessionId?value:null;}catch{return null;}
}
export function saveReportView(state:ReportViewState):void {
 try{sessionStorage.setItem(key(state.sessionId),JSON.stringify(schema.parse(state)));}catch{/* Navigation must work when storage is blocked. */}
}
export function clearReportView(sessionId:string):void {
 try{sessionStorage.removeItem(key(sessionId));}catch{/* Storage may be blocked. */}
}
