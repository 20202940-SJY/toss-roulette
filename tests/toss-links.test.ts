import test from 'node:test';
import assert from 'node:assert/strict';
import type {TossCatalog} from '../src/toss/links';
// Catches claiming a destination that was never verified for the visitor's OS.
const module = await import('../src/toss/resolveAction').catch(() => null);
const data = await import('../src/toss/links').catch(() => null);
test('unverified app candidates never become public app actions', () => {
  assert.ok(module && data, 'Missing Toss link resolver');
  const catalog:TossCatalog=structuredClone(data.TOSS_CATALOG);
  catalog.home.verified={};
  for(const feature of Object.values(catalog.features))if(feature.app)feature.app.verified={};
  for (const os of ['ios','android','desktop','unknown'] as const) {
    for (const id of ['family','allowance','alert','report'] as const) {
      const result = module.resolveTossAction(id, os, catalog);
      assert.match(result.primary.kind, /^web-/);
      assert.equal(result.appAction, null);
    }
  }
});
test('OS-specific verification and home fallback determine truthful buttons', () => {
  assert.ok(module && data, 'Missing Toss link resolver');
  const catalog:TossCatalog = structuredClone(data.TOSS_CATALOG);
  const proof = {checkedAt:'2026-12-02',evidence:'docs/test-evidence.md',destination:'app-home' as const};
  catalog.home.sourceUrl='https://toss.im/';
  catalog.home.verified.ios=proof;
  catalog.home.verified.android=proof;
  catalog.features.family.app!.verified.ios={...proof,destination:'app-feature'};
  assert.equal(module.resolveTossAction('family','ios',catalog).primary.kind,'app-feature');
  assert.equal(module.resolveTossAction('family','android',catalog).primary.kind,'app-home');
  const allowance=module.resolveTossAction('allowance','ios',catalog);
  assert.equal(allowance.primary.kind,'web-guide','Home arrival without directions must not replace feature guidance');
  assert.equal(allowance.appAction?.label,'토스 앱 열기');
  catalog.features.allowance.instructions=['토스 앱 → 실기기로 확인한 용돈기입장 경로'];
  assert.equal(module.resolveTossAction('allowance','ios',catalog).primary.label,'토스 앱 열기');
  for(const id of ['alert','report'] as const){
    const result=module.resolveTossAction(id,'android',catalog);
    assert.match(result.primary.kind,/^web-/);
    assert.equal(result.appAction?.kind,'app-home');
  }
  assert.equal(module.resolveTossAction('family','desktop',catalog).appAction,null);
});
test('untrusted URL and incomplete proof cannot produce a navigation action', () => {
  assert.ok(module && data, 'Missing Toss link resolver');
  for(const href of ['javascript:alert(1)','http://toss.im/','https://toss.im.evil.example/','https://toss.im@evil.example/']){
    const catalog:TossCatalog=structuredClone(data.TOSS_CATALOG);
    catalog.home.url=href;
    catalog.home.sourceUrl='https://toss.im/';
    catalog.home.verified.ios={checkedAt:'2026-12-02',evidence:'test.md',destination:'app-home'};
    assert.equal(module.resolveTossAction('allowance','ios',catalog).appAction,null);
  }
  for(const proof of [{checkedAt:'',evidence:'test.md',destination:'app-home' as const},{checkedAt:'2026-12-02',evidence:' ',destination:'app-home' as const}]){
    const catalog:TossCatalog=structuredClone(data.TOSS_CATALOG);catalog.home.verified.ios=proof;
    assert.equal(module.resolveTossAction('allowance','ios',catalog).appAction,null);
  }
  assert.throws(()=>module.resolveTossAction('https://evil.example' as never,'ios',data.TOSS_CATALOG));
});
