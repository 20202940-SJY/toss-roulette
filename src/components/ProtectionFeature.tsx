import {TOSS_CATALOG,visitorPlatform,isOfficialTossUrl,type FeatureId} from '../toss/links';
import {resolveTossAction} from '../toss/resolveAction';
export function ProtectionFeature({id,reason,eyebrow,onNavigate}:{id:FeatureId;reason?:string;eyebrow?:string;onNavigate?:()=>void}){
 const feature=TOSS_CATALOG.features[id],action=resolveTossAction(id,visitorPlatform());
 const isApp=action.primary.kind==='app-feature';
 return <section className="rounded-3xl border border-report-line bg-white p-4">
  <p className="text-xs font-semibold text-report-link">{eyebrow??(reason?'나에게 맞는 토스 기능':'토스 · 토스뱅크 기능')}</p>
  <h2 className="mt-1 text-xl font-bold">{feature.name}</h2>
  <p className="mt-2 text-sm leading-6 text-report-muted">{reason||feature.detail}</p>
  {reason&&feature.usageNote&&<p className="mt-2 text-sm leading-6 text-report-muted">{feature.usageNote}</p>}
  {feature.eligibility&&<p className="mt-2 rounded-xl bg-report-bg px-3 py-2 text-xs leading-5 text-report-muted">{feature.eligibility.summary}</p>}
  {action.primary.kind==='web-guide'&&<p className="mt-2 text-xs leading-5 text-report-muted">{feature.app?.verified.ios?.destination==='app-feature'?'아이폰 Safari에서 이 페이지를 열면 기능으로 이동할 수 있어요. 여기서는 공식 안내를 볼 수 있어요.':'이 기능의 앱 화면 직접 연결은 아직 확인되지 않았어요. 아래에서 공식 설명을 볼 수 있어요.'}</p>}
  <a className="report-primary mt-3" href={action.primary.href} onClick={onNavigate} rel="noreferrer">{action.primary.label} ↗</a>
  {action.instructions.map(line=><p key={line} className="mt-2 text-xs leading-5 text-report-muted">{line}</p>)}
  {feature.eligibility&&feature.eligibility.sourceUrl!==action.primary.href&&isOfficialTossUrl(feature.eligibility.sourceUrl)&&<a href={feature.eligibility.sourceUrl} onClick={onNavigate} rel="noreferrer" className="mt-1 flex min-h-11 items-center text-xs text-report-link">이용 대상과 조건 확인 ↗</a>}
  {isApp&&<details className="mt-2 text-sm text-report-muted">
   <summary className="flex min-h-11 cursor-pointer items-center text-report-link">앱이 열리지 않나요? ⌄</summary>
   <p className="text-xs leading-5">토스 앱이 설치되어 있는지 확인해 주세요. 다른 앱 안에서 보고 있다면 메뉴에서 Safari 또는 Chrome으로 열어 주세요. 로그인이나 이용 조건에 따라 보이는 화면이 달라질 수 있어요.</p>
   {action.guideUrl!==action.primary.href&&<a className="flex min-h-11 items-center text-report-link" href={action.guideUrl} onClick={onNavigate} rel="noreferrer">{feature.name} 공식 안내 보기 ↗</a>}
  </details>}
  {id==='report'&&<p className="mt-2 text-xs text-report-muted">토스뱅크 계좌 신고에 해당해요.</p>}
 </section>;
}
