import {useEffect,useLayoutEffect,useRef,useState,type MouseEvent} from 'react';
import {TYPE_IDS,type TypeId} from '../domain/catalog';
import {clearReportView,loadReportView,saveReportView,type ReportViewState} from './reportViewState';
const pageFromUrl=()=>window.location.hash==='#/protection'?'more':'result';
export function useReportNavigation(sessionId:string,ready:boolean){
 const [view,setView]=useState<ReportViewState>(()=>{
  const saved=loadReportView(sessionId),page=pageFromUrl();
  return saved?{...saved,page,scrollY:saved.page===page?saved.scrollY:page==='result'?saved.resultScrollY:0}
   :{version:1,sessionId,page,details:false,selectedAxis:TYPE_IDS[0],scrollY:0,resultScrollY:0};
 });
 const latest=useRef(view),canSave=useRef(true),isReady=useRef(ready);
 latest.current=view;isReady.current=ready;
 function snapshot(){const y=Math.min(100000,Math.max(0,window.scrollY));return {...latest.current,scrollY:y,resultScrollY:latest.current.page==='result'?y:latest.current.resultScrollY};}
 function persist(){if(isReady.current&&canSave.current){latest.current=snapshot();saveReportView(latest.current);}}
 function commit(next:ReportViewState){latest.current=next;setView(next);if(canSave.current)saveReportView(next);}
 useLayoutEffect(()=>{
  if(!ready)return;
  window.scrollTo(0,latest.current.scrollY);
  saveReportView(latest.current);
 },[ready,view.page]);
 useEffect(()=>{
  const sync=()=>{
   const page=pageFromUrl(),current=snapshot();
   if(page!==current.page)commit({...current,page,scrollY:page==='result'?current.resultScrollY:0});
  };
  const restore=()=>{
   if(!isReady.current||!canSave.current)return;
   const saved=loadReportView(sessionId);
   if(saved&&saved.page===pageFromUrl()){latest.current=saved;setView(saved);window.scrollTo(0,saved.scrollY);}
  };
  const visibility=()=>{if(document.hidden)persist();else restore();};
  const original=history.scrollRestoration;history.scrollRestoration='manual';
  window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);
  window.addEventListener('pagehide',persist);window.addEventListener('pageshow',restore);
  document.addEventListener('visibilitychange',visibility);
  return()=>{persist();history.scrollRestoration=original;window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync);window.removeEventListener('pagehide',persist);window.removeEventListener('pageshow',restore);document.removeEventListener('visibilitychange',visibility);};
 },[sessionId]);
 function openMore(e:MouseEvent<HTMLAnchorElement>){
  if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const current=snapshot();history.pushState({rouletteProtection:true},'','#/protection');commit({...current,page:'more',scrollY:0});
 }
 function back(){if(history.state?.rouletteProtection)history.back();else{history.replaceState(null,'',location.pathname+location.search);commit({...snapshot(),page:'result',scrollY:latest.current.resultScrollY});}}
 function restart(){canSave.current=false;clearReportView(sessionId);history.replaceState(null,'',location.pathname);}
 return {view,persist,openMore,back,restart,
  toggleDetails:()=>commit({...snapshot(),details:!latest.current.details}),
  selectAxis:(selectedAxis:TypeId)=>commit({...snapshot(),selectedAxis})};
}
