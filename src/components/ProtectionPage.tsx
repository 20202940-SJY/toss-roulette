import type {Ref} from 'react';
import type {ReportRecommendation} from '../reportProtection';
import {ProtectionFeature} from './ProtectionFeature';
export function ProtectionPage({mainRecommendation,headingRef,onBack}:{mainRecommendation:ReportRecommendation['id'];headingRef:Ref<HTMLHeadingElement>;onBack:()=>void}){
 const alternative=mainRecommendation==='family'?'allowance':'family';
 return <main className="min-h-dvh bg-report-bg text-report-ink scheme-light"><div className="mx-auto w-full max-w-phone space-y-3 px-4 pb-8 pt-[max(12px,env(safe-area-inset-top))]">
  <button onClick={onBack} className="min-h-11 px-2 text-sm font-semibold text-report-link">← 결과로 돌아가기</button>
  <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">더 알아보기</h1>
  {(['alert','report',alternative] as const).map(id=><ProtectionFeature key={id} id={id}/>)}
 </div></main>;
}
