import {useLayoutEffect,useRef,useState} from 'react';
import {experienceUrl,shareExperience} from '../shareExperience';

export function ReportActions({onRestart}:{onRestart:()=>void}){
 const footer=useRef<HTMLElement>(null);
 const [height,setHeight]=useState(132),[sharing,setSharing]=useState(false);
 const [status,setStatus]=useState<'idle'|'copied'|'manual'>('idle');
 useLayoutEffect(()=>{
  const element=footer.current;
  if(!element)return;
  const measure=()=>{const next=Math.ceil(element.getBoundingClientRect().height);if(next>0)setHeight(next);};
  measure();
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  observer?.observe(element);
  return()=>observer?.disconnect();
 },[status]);
 async function share(){
  if(sharing)return;
  setSharing(true);setStatus('idle');
  try{const result=await shareExperience();setStatus(result==='copied'||result==='manual'?result:'idle');}
  finally{setSharing(false);}
 }
 return <>
  <div aria-hidden="true" className="bg-report-bg" style={{height}}/>
  <footer ref={footer} aria-label="결과 화면 동작" className="y2k-report-actions fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-phone space-y-2 border-t border-report-line bg-report-bg px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] text-report-ink scheme-light">
   <p role="status" className={status==='idle'?'sr-only':'px-1 text-xs leading-5 text-report-muted'}>{status==='copied'?'체험 링크를 복사했어요. 원하는 곳에 붙여 넣어 주세요.':status==='manual'?'아래 체험 링크를 길게 눌러 복사해 주세요.':''}</p>
   {status==='manual'&&<input readOnly aria-label="공유할 체험 링크" value={experienceUrl()} onFocus={event=>event.currentTarget.select()} className="min-h-11 w-full rounded-xl border border-report-line bg-white px-3 text-xs"/>}
   <div className="grid grid-cols-2 gap-2">
   <button type="button" disabled={sharing} onClick={()=>void share()} className="report-secondary min-h-12 border border-report-line bg-white text-report-ink">{sharing?'공유 준비 중…':'공유하기'}</button>
   <button type="button" onClick={onRestart} className="report-primary bg-[#3182F6]">다시 체험하기</button>
   </div>
  </footer>
 </>;
}
