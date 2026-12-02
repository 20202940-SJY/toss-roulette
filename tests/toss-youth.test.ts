import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {TOSS_CATALOG,type TossCatalog} from '../src/toss/links';
import {resolveTossAction} from '../src/toss/resolveAction';

const spendingUrl='https://toss.onelink.me/3563614660?pid=tossfeed&c=tossfeed_total_brand&is_retargeting=true&af_adset=2019-10-28_timeline&af_dp=supertoss%3A%2F%2Ftimeline';
const recommendations=await import('../src/components/TypeRecommendations').catch(()=>null);
const guardian=await import('../src/components/GuardianFeatures').catch(()=>null);
function iphoneMarkup(element:Parameters<typeof renderToStaticMarkup>[0]){
 const original=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{value:{userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5},configurable:true});
 try{return new JSDOM(renderToStaticMarkup(element));}
 finally{if(original)Object.defineProperty(globalThis,'navigator',original);else delete (globalThis as any).navigator;}
}

test('youth spending recommendations reach the iPhone-verified feature and mixed results do not duplicate it',()=>{
 assert.ok(recommendations,'Missing type-specific recommendation UI');
 for(const id of ['loss_chasing','impulse_reaction','illusion_of_control'] as const){
  const dom=iphoneMarkup(createElement(recommendations.TypeRecommendations,{typeIds:[id]}));
  try{
   const link=dom.window.document.querySelector<HTMLAnchorElement>('a.report-primary');
   assert.equal(link?.href,spendingUrl);assert.match(link.textContent??'',/내 소비 열기/);
   assert.match(dom.window.document.body.textContent??'',/유스카드/);
   assert.notEqual(link.target,'_blank');
  }finally{dom.window.close();}
 }
 const mixed=iphoneMarkup(createElement(recommendations.TypeRecommendations,{typeIds:['loss_chasing','impulse_reaction']}));
 assert.equal(mixed.window.document.querySelectorAll('a.report-primary').length,1);mixed.window.close();
});

test('unverified recommendations do not invent feature links or recommend random-reward walking',()=>{
 assert.ok(recommendations);
 for(const id of ['pattern_belief','reward_escalation','sensation_seeking'] as const){
  const dom=iphoneMarkup(createElement(recommendations.TypeRecommendations,{typeIds:[id]}));
  const text=dom.window.document.body.textContent??'';
  assert.doesNotMatch(text,/토스에서 .* 열기|만보기|도박 의심 계좌 송금 알림/);
  assert.equal(dom.window.document.querySelectorAll('a[href*="onelink"],a[href*="/_m/"]').length,0);
  if(id==='sensation_seeking')assert.match(text,/걷|스트레칭/);
  else assert.match(text,/앱 화면 직접 연결/);
  dom.window.close();
 }
});

test('child and family guardians remain separate, with consent and official manual directions',()=>{
 assert.ok(guardian,'Missing separate guardian section');
 const dom=iphoneMarkup(createElement(guardian.GuardianFeatures,{}));
 try{
  const doc=dom.window.document;
  const child=doc.querySelector<HTMLAnchorElement>('a[href="https://support.toss.im/faq/25724"]');
  assert.ok(child);assert.match(child.textContent??'',/공식 안내/);
  const family=doc.querySelector<HTMLAnchorElement>('a[href="https://toss.im/_m/P1aoWlA"]');
  assert.ok(family);assert.match(family.textContent??'',/가족 보안 지킴이 열기/);
  assert.match(doc.body.textContent??'',/만 14세 미만/);
  assert.match(doc.body.textContent??'',/법정대리인/);
  assert.match(doc.body.textContent??'',/아이 지킴이.*검색/);
  assert.doesNotMatch(doc.body.textContent??'',/토스에서 우리 아이 지킴이 열기/);
 }finally{dom.window.close();}
});

test('the approved OneLink stays feature-specific and cannot grant trust to arbitrary redirects',()=>{
 const catalog:TossCatalog=structuredClone(TOSS_CATALOG);
 assert.ok('spending' in catalog.features,'Missing sourced spending feature');
 assert.equal(resolveTossAction('spending','ios',catalog).primary.href,spendingUrl);
 assert.equal(resolveTossAction('spending','android',catalog).appAction,null);
 assert.equal(resolveTossAction('spending','desktop',catalog).appAction,null);
 for(const bad of [spendingUrl.replace('timeline','dashboard'),spendingUrl+'&af_ios_url=https://evil.example',spendingUrl.replace('toss.onelink.me','evil.onelink.me')]){
  catalog.features.spending.app!.url=bad;
  assert.equal(resolveTossAction('spending','ios',catalog).appAction,null);
 }
 catalog.features.spending.app!.url=spendingUrl;
 catalog.features.spending.app!.verified.ios!.destination='app-home';
 assert.equal(resolveTossAction('spending','ios',catalog).appAction,null);
});
