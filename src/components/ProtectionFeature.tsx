import {TOSS_CATALOG,visitorPlatform,type FeatureId} from '../toss/links';
import {resolveTossAction} from '../toss/resolveAction';
export function ProtectionFeature({id,reason,onNavigate}:{id:FeatureId;reason?:string;onNavigate?:()=>void}){
 const feature=TOSS_CATALOG.features[id],action=resolveTossAction(id,visitorPlatform());
 const isApp=action.primary.kind.startsWith('app-');
 const extraApp=action.appAction&&action.appAction.href!==action.primary.href?action.appAction:null;
 const showAlertGuide=id==='alert'&&isApp&&action.guideUrl!==action.primary.href;
 return <section className="rounded-3xl border border-report-line bg-white p-4">
  <p className="text-xs font-semibold text-report-link">{reason?'나에게 맞는 토스 기능':'토스 · 토스뱅크 기능'}</p>
  <h2 className="mt-1 text-xl font-bold">{feature.name}</h2>
  <p className="mt-2 text-sm leading-6 text-report-muted">{reason||feature.detail}</p>
  {reason&&feature.usageNote&&<p className="mt-2 text-sm leading-6 text-report-muted">{feature.usageNote}</p>}
  <a className="report-primary mt-3" href={action.primary.href} onClick={onNavigate} rel="noreferrer">{action.primary.label} ↗</a>
  {showAlertGuide&&<><p className="mt-2 text-xs leading-5 text-report-muted">토스 앱 또는 설치 안내로 이동해요. 송금 알림 설정 화면을 바로 여는 링크는 아니에요.</p><a className="report-secondary mt-2" href={action.guideUrl} onClick={onNavigate} rel="noreferrer">{feature.guideLabel} ↗</a></>}
  {extraApp&&<a className="report-secondary mt-2" href={extraApp.href} onClick={onNavigate} rel="noreferrer">{extraApp.label} ↗</a>}
  {action.instructions.map(line=><p key={line} className="mt-2 text-xs leading-5 text-report-muted">{line}</p>)}
  {(isApp||extraApp)&&<details className="mt-2 text-sm text-report-muted">
   <summary className="flex min-h-11 cursor-pointer items-center text-report-link">앱이 열리지 않나요? ⌄</summary>
   <p className="text-xs leading-5">토스 앱이 설치되어 있는지 확인해 주세요. 다른 앱 안에서 보고 있다면 메뉴에서 Safari 또는 Chrome으로 열어 주세요. 로그인이나 이용 조건에 따라 보이는 화면이 달라질 수 있어요.</p>
   {!showAlertGuide&&action.guideUrl!==action.primary.href&&<a className="flex min-h-11 items-center text-report-link" href={action.guideUrl} onClick={onNavigate} rel="noreferrer">{feature.name} 공식 안내 보기 ↗</a>}
   <a className="flex min-h-11 items-center text-report-link" href="https://toss.im/" onClick={onNavigate} rel="noreferrer">토스 공식 사이트에서 설치 안내 보기 ↗</a>
  </details>}
  {id==='report'&&<p className="mt-2 text-xs text-report-muted">토스뱅크 계좌 신고에 해당해요.</p>}
 </section>;
}
