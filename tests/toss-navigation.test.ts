import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {JSDOM} from 'jsdom';
import {act,createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {AnalysisReport} from '../src/components/AnalysisReport';
import {createSession,updateSession} from '../src/session';
import {toRecord} from '../src/domain/record';
import {observe} from '../src/domain/analysis';
import {localResult,stableJson} from '../src/domain/result';
import {ProtectionFeature} from '../src/components/ProtectionFeature';
import {TOSS_CATALOG} from '../src/toss/links';
import {renderToStaticMarkup} from 'react-dom/server';

const storageModule=await import('../src/toss/reportViewState').catch(()=>null);
test('an iPhone recommendation without a feature destination has no generic app-open substitute',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5},configurable:true});
 const dom=new JSDOM(renderToStaticMarkup(createElement(ProtectionFeature,{id:'alert',reason:'이번 선택에서 잠시 멈춰 보는 데 도움이 돼요.'})));
 try{
  const doc=dom.window.document,primary=doc.querySelector<HTMLAnchorElement>('a.report-primary');
  assert.equal(primary?.href,'https://toss.im/stop-gambling');
  assert.equal(doc.querySelectorAll('a[href*="/_m/"]').length,0);
  assert.doesNotMatch(doc.body.textContent??'',/토스 앱 열기/);
  const guide=doc.querySelector<HTMLAnchorElement>('a[href="https://toss.im/stop-gambling"]');
  assert.ok(guide);assert.equal(guide.closest('details'),null,'Guide must remain visible beside the app action');
  assert.match(guide.textContent??'',/안내 보기/);
  assert.match(doc.body.textContent??'',/송금하려 할 때/,'Recommendation reasons must not hide when the automatic alert appears');
  assert.match(doc.body.textContent??'',/앱 화면 직접 연결/,'Missing feature navigation must be explicit');
  assert.notEqual(primary?.target,'_blank');
 }finally{
  dom.window.close();if(original)Object.defineProperty(globalThis,'navigator',original);else delete (globalThis as any).navigator;
 }
});
test('only a verified feature gets an app link; home proof never creates a primary or secondary button',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 const familyProof=TOSS_CATALOG.features.family.app!.verified,homeProof=TOSS_CATALOG.home.verified;
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5},configurable:true});
 const proof={checkedAt:'2026-12-02',evidence:'test-only',destination:'app-home' as const};
 TOSS_CATALOG.home.verified={ios:proof};TOSS_CATALOG.features.family.app!.verified={ios:{...proof,destination:'app-feature'}};
 try{
  for(const id of ['family','allowance','alert','report'] as const){
   const doc=new JSDOM(renderToStaticMarkup(createElement(ProtectionFeature,{id}))).window.document;
   const links=[...doc.querySelectorAll('a')];
   const app=links.filter(a=>a.href.includes('/_m/'));
   assert.equal(app.length,id==='family'?1:0);
   if(id==='family'){
    assert.notEqual(app[0].target,'_blank');
    assert.match(app[0].textContent!,/토스에서 가족 보안 지킴이 열기/);
    assert.match(doc.querySelector('summary')!.textContent!,/앱이 열리지 않나요/);
   }
   assert.doesNotMatch(doc.body.textContent??'',/토스 앱 열기/);
   if(id==='report')assert.match(links[0].textContent!,/신고 페이지 열기/);
  }
 }finally{
  TOSS_CATALOG.features.family.app!.verified=familyProof;TOSS_CATALOG.home.verified=homeProof;
  if(original)Object.defineProperty(globalThis,'navigator',original);else delete (globalThis as any).navigator;
 }
});
test('report UI storage rejects stale, corrupt and invalid state; storage failure is harmless',()=>{
 assert.ok(storageModule,'Missing report UI storage');
 const dom=new JSDOM('',{url:'https://example.test'});
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{value:dom.window.sessionStorage,configurable:true});
 const id=crypto.randomUUID();
 const view={version:1 as const,sessionId:id,page:'more' as const,details:true,selectedAxis:'pattern_belief' as const,scrollY:800,resultScrollY:420};
 try{
  storageModule.saveReportView(view);
  assert.deepEqual(storageModule.loadReportView(id),view);
  assert.equal(storageModule.loadReportView(crypto.randomUUID()),null);
  const key=dom.window.sessionStorage.key(0)!;
  for(const bad of ['{',JSON.stringify({...view,sessionId:crypto.randomUUID()}),JSON.stringify({...view,scrollY:-1}),JSON.stringify({...view,selectedAxis:'invented'}),JSON.stringify({...view,details:'true'})]){
   dom.window.sessionStorage.setItem(key,bad);assert.equal(storageModule.loadReportView(id),null);
  }
  storageModule.saveReportView(view);storageModule.clearReportView(id);assert.equal(storageModule.loadReportView(id),null);
  Object.defineProperty(globalThis,'sessionStorage',{get(){throw new Error('Blocked');},configurable:true});
  assert.doesNotThrow(()=>storageModule.saveReportView(view));assert.equal(storageModule.loadReportView(id),null);
  assert.doesNotThrow(()=>storageModule.clearReportView(id));
 }finally{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete (globalThis as any).sessionStorage;dom.window.close();}
});

function completedSession(){
 let state=createSession(1000,true);
 for(let i=0;i<5;i++){
  const at=state.readyAt;
  for(const [j,n] of [1,2,3].entries())state=updateSession(state,{type:'select',selection:{mode:'number',option:n as 1|2|3}},at+100+j*100);
  state=updateSession(state,{type:'amount',input:'500'},at+400);
  state=updateSession(state,{type:'confirm',reducedMotion:false,outcome:1},at+1000);
  state=updateSession(state,{type:'tick'},state.pending!.revealAt);
  state=updateSession(state,{type:'result_seen'},state.rounds.at(-1)!.settledAtMs!+10);
  state=updateSession(state,{type:'tick'},state.noticeUntil!+1);
 }
 return updateSession(state,{type:'exit'},state.readyAt+100);
}
test('external navigation saves synchronously; report remount, history and restart preserve the right state without another AI call',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test'});
 const globals=['window','document','navigator','HTMLElement','history','location','sessionStorage'] as const;
 const original=new Map(globals.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 for(const k of globals)Object.defineProperty(globalThis,k,{value:(dom.window as any)[k],configurable:true,writable:true});
 (globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
 let scroll=0;Object.defineProperty(dom.window,'scrollY',{get:()=>scroll});dom.window.scrollTo=((_x:number,y:number)=>{scroll=y;}) as any;
 const state=completedSession(),record=toRecord(state),obs=observe(record);
 assert.ok(obs.candidates.includes('illusion_of_control'));
 const hash=createHash('sha256').update(stableJson(record)).digest('hex');
 const result={...localResult(state.sessionId,hash,'insufficient','observed_pattern'),status:'typed',typeIds:['illusion_of_control'],source:'AI',model:'test-model',evidenceRefs:obs.evidence.filter(e=>e.typeId==='illusion_of_control'&&e.role==='shaken').map(e=>e.id)};
 let requests=0,restarted=false;
 const fetchBefore=globalThis.fetch;globalThis.fetch=async()=>{requests++;return new Response(JSON.stringify(result));};
 let root=createRoot(dom.window.document.getElementById('root')!);
 const button=(name:string)=>[...dom.window.document.querySelectorAll('button')].find(b=>b.textContent?.includes(name))!;
 const mount=async()=>{await act(async()=>{root.render(createElement(AnalysisReport,{state,onRestart:()=>{restarted=true;}}));});for(let i=0;i<20&&!button('내 선택 자세히 보기');i++)await act(async()=>{await new Promise(r=>setTimeout(r,5));});};
 try{
  await mount();assert.equal(requests,1);assert.ok(dom.window.sessionStorage.getItem('roulette-report:'+state.sessionId));
  await act(async()=>{button('내 선택 자세히 보기').click();button('연속 색상에 반응').click();});
  scroll=420;
  await act(async()=>{dom.window.document.querySelector<HTMLAnchorElement>('a[href="#/protection"]')!.click();});
  assert.equal(scroll,0);scroll=800;
  const external=[...dom.window.document.querySelectorAll<HTMLAnchorElement>('main:not([hidden]) a')].find(a=>a.href.startsWith('https://toss.im'))!;
  assert.ok(external);assert.notEqual(external.target,'_blank');
  // Inspect defaultPrevented before cancelling only in the test to avoid JSDOM navigation.
  let prevented=true;const cancel=(e:Event)=>{prevented=e.defaultPrevented;e.preventDefault();};
  dom.window.document.addEventListener('click',cancel,{once:true});
  await act(async()=>external.click());assert.equal(prevented,false);
  assert.equal(storageModule?.loadReportView(state.sessionId)?.scrollY,800);
  await act(async()=>root.unmount());scroll=0;
  root=createRoot(dom.window.document.getElementById('root')!);await mount();
  assert.equal(requests,1);assert.equal(scroll,800);assert.equal(button('내 선택 자세히 보기').getAttribute('aria-expanded'),'true');
  assert.equal(button('연속 색상에 반응').getAttribute('aria-pressed'),'true');
  dom.window.history.replaceState(null,'','/');
  await act(async()=>dom.window.dispatchEvent(new dom.window.PopStateEvent('popstate')));
  assert.equal(scroll,420);
  scroll=0;await act(async()=>dom.window.dispatchEvent(new dom.window.PageTransitionEvent('pageshow',{persisted:true})));
  assert.equal(scroll,420);
  await act(async()=>button('다시 체험하기').click());assert.equal(restarted,true);assert.equal(storageModule?.loadReportView(state.sessionId),null);
 }finally{await act(async()=>root.unmount());globalThis.fetch=fetchBefore;for(const k of globals){const d=original.get(k);if(d)Object.defineProperty(globalThis,k,d);else delete (globalThis as any)[k];}dom.window.close();}
});
