import {useEffect,useRef,useState} from 'react';
export function ConsentSheet({onStart,onClose}:{onStart:(consent:boolean)=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [enabled,setEnabled]=useState(false);
 useEffect(()=>{dialog.current?.showModal();void fetch('/api/config').then(r=>r.json()).then(v=>setEnabled(v.aiEnabled===true)).catch(()=>{});},[]);
 return <dialog ref={dialog} onCancel={onClose} onClose={onClose} className="consent-sheet bg-white text-report-ink">
  <div className="flex items-start justify-between gap-3"><h2 className="text-xl font-bold">내 선택 기록을 돌아봐요</h2><button onClick={onClose} className="size-11 -mr-2 -mt-2" aria-label="안내 닫기">✕</button></div>
  <p className="mt-3 text-sm leading-6">60초 동안의 선택으로 이번 체험에서 보인 패턴을 살펴봐요. 실제 성격이나 중독 위험을 진단하지 않아요.</p>
  {enabled?<><p className="mt-3 text-sm leading-6 text-report-muted">AI 분석을 선택하면 가상 금액·숫자·색상·선택 간격에서 계산한 관찰 기록이 OpenAI에 전달돼요. 이름·연락처는 받지 않아요. 분석을 원하지 않아도 체험할 수 있어요.</p><details className="mt-3 text-xs leading-5 text-report-muted"><summary className="py-2 cursor-pointer">기록 처리 자세히 보기</summary><p>서버는 분석 결과를 15분, 중복 요청 방지용 식별자와 해시를 24시간 보관해요. 원본 선택 기록은 서버 로그에 남기지 않아요. 이 브라우저 탭에는 다시 보기용 기록이 남아요. OpenAI의 기본 악용 모니터링 로그는 최대 30일 보관될 수 있어요.</p><a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noreferrer" className="underline">OpenAI 데이터 처리 안내</a></details><button className="report-primary mt-4" onClick={()=>onStart(true)}>동의하고 AI 분석으로 시작하기</button><button className="report-secondary mt-2" onClick={()=>onStart(false)}>AI 없이 체험하기</button></>:<><p className="mt-3 text-sm leading-6 text-report-muted">현재는 기기 안에서 기본 기록 요약을 제공해요. 체험 기록을 외부 AI에 보내지 않아요.</p><button className="report-primary mt-4" onClick={()=>onStart(false)}>체험 시작하기</button></>}
 </dialog>;
}
