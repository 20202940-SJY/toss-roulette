import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createElement,act} from 'react';
import {createRoot} from 'react-dom/client';
import App from '../src/App';
import {createSession,updateSession} from '../src/session';
test('a new participant can opt out instead of inheriting the previous AI consent',async()=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'http://localhost:5173'});
 const globals=['window','document','navigator','HTMLElement','HTMLImageElement','HTMLDialogElement','history','location','sessionStorage'] as const;
 const original=new Map(globals.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 for(const k of globals)Object.defineProperty(globalThis,k,{value:(dom.window as any)[k],configurable:true,writable:true});
 (globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
 const getEntries=performance.getEntriesByType;
 performance.getEntriesByType=(()=>[{type:'reload'}]) as any;
 dom.window.scrollTo=()=>{};
 Object.defineProperty(dom.window,'matchMedia',{value:()=>({matches:false,addEventListener(){},removeEventListener(){}})});
 const realFetch=globalThis.fetch;globalThis.fetch=async()=>new Response(JSON.stringify({aiEnabled:true}),{headers:{'Content-Type':'application/json'}});
 const now=Date.now();let state=createSession(now-1000,true);state=updateSession(state,{type:'exit'},now);
 dom.window.sessionStorage.setItem('roulette-education-session-v6-groq',JSON.stringify(state));
 const root=createRoot(dom.window.document.getElementById('root')!);
 const button=(text:string)=>[...dom.window.document.querySelectorAll('button')].find(b=>b.textContent===text);
 try{
  await act(async()=>{root.render(createElement(App));});
  for(let i=0;i<10&&!button('다시 체험하기');i++)await act(async()=>{await new Promise(r=>setTimeout(r,10));});
  assert.ok(button('다시 체험하기'));
  await act(async()=>{button('다시 체험하기')!.click();});
  assert.ok(button('테스트 시작하기'),'new session must offer a fresh start/consent choice');
  const consent=dom.window.document.querySelector<HTMLInputElement>('input[type="checkbox"]');
  assert.ok(consent);assert.equal(consent.checked,false,'a new participant must choose their own AI consent');
  await act(async()=>{button('테스트 시작하기')!.click();});
  assert.equal(dom.window.document.querySelector('dialog'),null);
  assert.ok(button('체험 종료하기'),'one start tap must enter the game');
  const saved=JSON.parse(dom.window.sessionStorage.getItem('roulette-education-session-v6-groq')!);
  assert.equal(saved.aiConsent,false);assert.notEqual(saved.sessionId,state.sessionId);
 }finally{
  await act(async()=>root.unmount());globalThis.fetch=realFetch;performance.getEntriesByType=getEntries;
  for(const k of globals){const desc=original.get(k);if(desc)Object.defineProperty(globalThis,k,desc);else delete (globalThis as any)[k];}
  dom.window.close();
 }
});
