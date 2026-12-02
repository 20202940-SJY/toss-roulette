import {TYPES,type TypeId} from '../domain/catalog';
import {featureForType} from '../domain/result';
import {ProtectionFeature} from './ProtectionFeature';

export function TypeRecommendations({typeIds,onNavigate}:{typeIds:TypeId[];onNavigate?:()=>void}){
 const items=typeIds.map(typeId=>({
  typeId,id:featureForType(typeId),reason:TYPES[typeId].reason,
 })).filter((item,index,all)=>item.id===null||all.findIndex(other=>other.id===item.id)===index);
 return <>{items.map(item=>item.id
  ?<ProtectionFeature key={item.id} id={item.id} reason={item.reason} onNavigate={onNavigate}/>
  :<section key={item.typeId} className="rounded-3xl border border-report-line bg-white p-4"><p className="text-xs font-semibold text-report-link">지금 해볼 수 있는 일</p><h2 className="mt-1 text-xl font-bold">잠깐 쉬어 가요</h2><p className="mt-2 text-sm leading-6 text-report-muted">{item.reason}</p></section>
 )}</>;
}
