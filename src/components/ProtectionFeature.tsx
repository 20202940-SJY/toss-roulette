import {getProtectionAction,protectionFeatures} from '../reportProtection';
export function ProtectionFeature({id,reason}:{id:keyof typeof protectionFeatures;reason?:string}){
 const feature=protectionFeatures[id],action=getProtectionAction(feature);
 return <section className="rounded-3xl border border-report-line bg-white p-4">
  <p className="text-xs font-semibold text-report-link">{reason?'나에게 맞는 토스 기능':'토스 · 토스뱅크 기능'}</p>
  <h2 className="mt-1 text-xl font-bold">{feature.name}</h2>
  <p className="mt-2 text-sm leading-6 text-report-muted">{reason||feature.detail}</p>
  <a className="report-primary mt-3" href={action.href} target="_blank" rel="noopener noreferrer">{action.label} ↗</a>
  {'path' in feature&&<p className="mt-2 text-xs leading-5 text-report-muted">앱에서 바로 보이지 않으면<br/>{feature.path}</p>}
  {'guide' in feature&&action.showGuide&&<a className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-report-link" href={feature.guide} target="_blank" rel="noopener noreferrer">앱이 열리지 않나요? 공식 안내 보기 ↗</a>}
  {id==='report'&&<p className="mt-2 text-xs text-report-muted">토스뱅크 계좌 신고에 해당해요.</p>}
 </section>;
}
