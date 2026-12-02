import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {act,createElement} from 'react';
import {createRoot} from 'react-dom/client';
import {StartScreen} from '../src/components/StartScreen';

async function withPage(run:(dom:JSDOM)=>Promise<void>){
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.test/?session=private#/protection'});
 const names=['window','document','navigator'] as const;
 const originals=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 for(const name of names)Object.defineProperty(globalThis,name,{value:dom.window[name],configurable:true});
 // The old modal path must fail the start assertion, not JSDOM's missing native dialog API.
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 (globalThis as any).IS_REACT_ACT_ENVIRONMENT=true;
 try{await run(dom);}finally{for(const name of names){const descriptor=originals.get(name);if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete (globalThis as any)[name];}dom.window.close();}
}

test('starting does not wait for configuration or a dialog and does not imply AI consent',async()=>{
 await withPage(async dom=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=()=>new Promise(()=>{});
  const root=createRoot(dom.window.document.getElementById('root')!),starts:boolean[]=[];
  try{
   await act(async()=>root.render(createElement(StartScreen,{onStart:consent=>starts.push(consent??false)})));
   const start=[...dom.window.document.querySelectorAll('button')].find(b=>b.textContent?.trim()==='테스트 시작하기')!;
   await act(async()=>start.click());
   assert.deepEqual(starts,[false],'One tap must immediately start the game without opting into AI');
   assert.equal(dom.window.document.querySelector('dialog[open]'),null);
  }finally{await act(async()=>root.unmount());globalThis.fetch=originalFetch;}
 });
});

test('AI-enabled starts require an explicit inline opt-in; an unchecked start still works',async()=>{
 await withPage(async dom=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async()=>new Response(JSON.stringify({aiEnabled:true}));
  const root=createRoot(dom.window.document.getElementById('root')!),starts:boolean[]=[];
  try{
   await act(async()=>root.render(createElement(StartScreen,{onStart:consent=>starts.push(consent??false)})));
   const checkbox=dom.window.document.querySelector<HTMLInputElement>('input[type="checkbox"]');
   assert.ok(checkbox,'AI consent must be available on the start screen without a modal');
   assert.equal(checkbox.checked,false);
   const start=[...dom.window.document.querySelectorAll('button')].find(b=>b.textContent?.trim()==='테스트 시작하기')!;
   await act(async()=>start.click());
   await act(async()=>checkbox.click());
   await act(async()=>start.click());
   assert.deepEqual(starts,[false,true]);
   assert.equal(dom.window.document.querySelector('dialog'),null);
  }finally{await act(async()=>root.unmount());globalThis.fetch=originalFetch;}
 });
});

const sharing=await import('../src/shareExperience').catch(()=>null);
test('native sharing sends only the experience link, without session query or result hash',async()=>{
 assert.ok(sharing,'Missing experience sharing');
 await withPage(async dom=>{
  let data:ShareData|undefined;
  Object.defineProperty(dom.window.navigator,'share',{value:async(value:ShareData)=>{data=value;},configurable:true});
  assert.equal(await sharing.shareExperience(),'shared');
  assert.deepEqual(data,{title:'나의 성향 테스트',text:'60초 동안의 선택을 돌아보는 도박 예방 교육 체험이에요.',url:'https://example.test/'});
 });
});

test('cancelling native sharing does not silently copy a link',async()=>{
 assert.ok(sharing,'Missing experience sharing');
 await withPage(async dom=>{
  let copied=false;
  Object.defineProperty(dom.window.navigator,'share',{value:async()=>{throw new DOMException('Cancelled','AbortError');},configurable:true});
  Object.defineProperty(dom.window.navigator,'clipboard',{value:{writeText:async()=>{copied=true;}},configurable:true});
  assert.equal(await sharing.shareExperience(),'cancelled');
  assert.equal(copied,false);
 });
});

test('unsupported sharing copies the clean link and blocked clipboard offers manual copying',async()=>{
 assert.ok(sharing,'Missing experience sharing');
 await withPage(async dom=>{
  let copied='';
  Object.defineProperty(dom.window.navigator,'clipboard',{value:{writeText:async(value:string)=>{copied=value;}},configurable:true});
  assert.equal(await sharing.shareExperience(),'copied');assert.equal(copied,'https://example.test/');
  Object.defineProperty(dom.window.navigator,'share',{value:async()=>{throw new DOMException('Denied','NotAllowedError');},configurable:true});
  Object.defineProperty(dom.window.navigator,'clipboard',{value:{writeText:async()=>{throw new Error('Blocked');}},configurable:true});
  assert.equal(await sharing.shareExperience(),'manual');
 });
});
