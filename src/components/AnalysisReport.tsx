import {useEffect,useLayoutEffect,useRef,useState,type MouseEvent} from 'react';
import type {SessionState} from '../session';
import {useAnalysis} from '../useAnalysis';
import {TYPES,type TypeId} from '../domain/catalog';
import {featureForType,resultTitle,resultDescription} from '../domain/result';
import {AnalysisRadar} from './AnalysisRadar';
import {ProtectionFeature} from './ProtectionFeature';
import {savePersonaCard} from '../savePersonaCard';
import {PersonaIllustration} from './PersonaIllustration';
export function AnalysisReport({state,onRestart}:{state:SessionState;onRestart:()=>void}){
 const {result,observations}=useAnalysis(state);
 const [details,setDetails]=useState(false),[more,setMore]=useState(()=>window.location.hash==='#/protection');
 const [saveStatus,setSaveStatus]=useState(''),[saving,setSaving]=useState(false),[imageFailed,setImageFailed]=useState(false);
 const card=useRef<HTMLDivElement>(null),heading=useRef<HTMLHeadingElement>(null),moreLink=useRef<HTMLAnchorElement>(null),savedScroll=useRef(0),previous=useRef(more);
 useEffect(()=>{const sync=()=>setMore(window.location.hash==='#/protection');window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);const original=history.scrollRestoration;history.scrollRestoration='manual';return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync);history.scrollRestoration=original;};},[]);
 useLayoutEffect(()=>{if(more){window.scrollTo(0,0);heading.current?.focus({preventScroll:true});}else if(previous.current){window.scrollTo(0,savedScroll.current);moreLink.current?.focus({preventScroll:true});}previous.current=more;},[more]);
 function openMore(e:MouseEvent<HTMLAnchorElement>){if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();savedScroll.current=window.scrollY;history.pushState({rouletteProtection:true},'','#/protection');setMore(true);}
 function back(){if(history.state?.rouletteProtection)history.back();else{history.replaceState(null,'',location.pathname+location.search);setMore(false);}}
 function restart(){history.replaceState(null,'',location.pathname);onRestart();}
 if(!result)return <main className="grid min-h-dvh place-items-center bg-report-bg px-6 text-report-ink scheme-light"><div role="status" className="text-center"><div className="mx-auto mb-4 size-9 animate-spin motion-reduce:animate-none rounded-full border-2 border-report-line border-t-report-link"/><h1 className="text-xl font-bold">선택 기록을 살펴보고 있어요</h1><p className="mt-2 text-sm text-report-muted">잠시만 기다려 주세요.</p></div></main>;
 const title=resultTitle(result),description=resultDescription(result,observations),primary=result.typeIds[0],feature=featureForType(primary);
 const reason=primary?TYPES[primary].reason:'송금 전에 도박 의심 계좌 알림을 확인하는 방법을 알아보세요.';
 const moment=(role:'shaken'|'held')=>observations.evidence.find(e=>e.id===result.momentRefs[role])??observations.evidence.find(e=>e.role===role);
 const save=async()=>{if(!card.current||saving)return;setSaving(true);try{await savePersonaCard(card.current,title);setSaveStatus('이미지를 저장했어요. 다운로드 항목을 확인해 주세요.');}catch{setSaveStatus('이미지를 저장하지 못했어요. 다시 눌러 주세요.');}finally{setSaving(false);}};
 return <>
  <main hidden={more} className="min-h-dvh bg-report-bg text-report-ink scheme-light result-enter">
   <div className="mx-auto w-full max-w-phone space-y-2 min-[375px]:space-y-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-8">
    <header className="flex min-h-8 items-center px-3 text-sm font-bold">행동 관찰 리포트</header>
    <section className="rounded-3xl border border-report-line bg-white px-4 pt-4 pb-3">
     <div ref={card}><p className="text-xs font-semibold text-report-link">이번 체험에서 닮은 유형</p><h1 className="mt-1 text-[25px] font-bold leading-tight tracking-tight">{title}</h1>
      <div className="mx-auto my-3 flex h-[150px] w-[224px] min-[375px]:h-[155px] min-[375px]:w-[232px] max-w-full items-center justify-center">
       {imageFailed?<PersonaIllustration persona="observer"/>:<img src={`/personas/${primary??'neutral'}.png`} width="1024" height="683" className="h-full w-full object-contain" onError={()=>setImageFailed(true)} alt={primary?`${TYPES[primary].name}을 표현한 둥근 캐릭터`:'기록을 차분하게 돌아보는 캐릭터'}/>}
      </div>
      <p data-card-description className="text-sm leading-[1.7] break-keep">{description}</p>
      {result.typeIds.map((id:TypeId)=><p key={id} data-card-metaphor className="mt-2 text-sm font-semibold leading-6 text-report-link">{TYPES[id].lesson}</p>)}
      <p className="mt-3 text-[11px] leading-5 text-report-muted">이번 선택 기록으로 살펴본 교육용 결과예요.<br/>실제 성향이나 중독 위험을 진단하지 않아요.</p>
     </div>
     <button className="report-secondary mt-3" disabled={saving} onClick={()=>void save()}>{saving?'이미지 준비 중…':'↓ 성향 카드 이미지 저장'}</button>
     {saveStatus&&<p role="status" className="mt-2 text-xs leading-5 text-report-muted">{saveStatus}</p>}
     <p className="mt-2 text-center text-[10px] text-report-muted">{result.source}</p>
    </section>
    <section className="rounded-2xl border border-report-line bg-white">
     <button onClick={()=>setDetails(v=>!v)} aria-expanded={details} aria-controls="analysis-details" className="flex min-h-12 w-full items-center justify-between px-4 text-sm font-semibold">내 선택 자세히 보기 <span aria-hidden="true">{details?'⌃':'⌄'}</span></button>
     <div className="interaction-disclosure grid" style={{gridTemplateRows:details?'1fr':'0fr'}}><div className="overflow-hidden" inert={!details}><div id="analysis-details" className="px-4 pb-4">
      <AnalysisRadar observations={observations}/>
      {(['shaken','held'] as const).map(role=><section key={role} className="mt-4 rounded-2xl bg-report-bg p-3"><h3 className="text-sm font-bold">{role==='shaken'?'흔들렸던 순간':'잘 버텨낸 순간'}</h3><p className="mt-1 text-sm leading-6 text-report-muted">{moment(role)?.text??'이번 기록에서는 이 장면을 확인하기 어려웠어요.'}</p></section>)}
      <p className="mt-3 text-xs leading-5 text-report-muted">선택 이유나 마음까지는 기록만으로 알 수 없어요. 관찰할 기회가 없는 축은 연결하지 않았어요.</p>
     </div></div></div>
    </section>
    <ProtectionFeature id={feature} reason={reason}/>
    {result.typeIds[1]&&featureForType(result.typeIds[1])!==feature&&<ProtectionFeature id={featureForType(result.typeIds[1])} reason={TYPES[result.typeIds[1]].reason}/>}
    <a ref={moreLink} href="#/protection" onClick={openMore} className="report-secondary border border-report-line bg-white">더 알아보기 <span aria-hidden="true">→</span></a>
    <button onClick={restart} className="report-secondary">다시 체험하기</button>
    <p className="px-3 text-[11px] leading-5 text-report-muted">토스의 공식 진단 서비스가 아닌 독립 교육용 체험이에요. 서비스 제공 조건에 따라 기능 이용이 달라질 수 있어요.</p>
   </div>
  </main>
  {more&&<main className="min-h-dvh bg-report-bg text-report-ink scheme-light page-enter"><div className="mx-auto max-w-phone space-y-3 px-4 pt-3 pb-8"><button onClick={back} className="min-h-11 px-2 text-sm font-semibold text-report-link">← 결과로 돌아가기</button><header className="px-2 pb-2"><h1 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">더 알아보기</h1><p className="mt-2 text-sm leading-6 text-report-muted">확인하고, 기록하고, 함께 살펴봐요.</p></header>{(['family','allowance','alert','report'] as const).map(id=><ProtectionFeature key={id} id={id}/>)}</div></main>}
 </>;
}
