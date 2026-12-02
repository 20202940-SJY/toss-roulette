import {ProtectionFeature} from './ProtectionFeature';

export function GuardianFeatures({onNavigate}:{onNavigate?:()=>void}){
 return <section aria-label="도박 예방 지킴이" className="space-y-2">
  <header className="px-2 pt-3 pb-1"><h2 className="text-lg font-bold">도박 예방 지킴이</h2><p className="mt-1 text-xs leading-5 text-report-muted">유형과 관계없이 보호자와 함께 살펴봐요.</p></header>
  <ProtectionFeature id="child_guardian" eyebrow="청소년 · 법정대리인" onNavigate={onNavigate}/>
  <ProtectionFeature id="family" eyebrow="별도 서비스 · 가족 연결" onNavigate={onNavigate}/>
 </section>;
}
