# Roulette Mobile Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 실제 피그마 소스로 독립 모바일 웹을 만들고, 여섯 행동 유형의 근거 기반 AI 분석과 토스 이동을 연결한다.

**Architecture:** 기존 React/Vite 화면과 효과를 보존한다. 공유 도메인 모듈이 기록 검증·관찰 빈도·후보를 계산하고 Node 서버만 OpenAI Responses API를 호출한다. 결과 화면은 검증된 ID를 검토된 한국어 템플릿으로 표현한다.

**Tech Stack:** React 19, Vite 8, TypeScript, Tailwind 4, Node 24, OpenAI SDK, Zod, node:test.

**Spec:** ../../../../docs/superpowers/specs/2026-12-01-roulette-mobile-web-design.md (workspace root)

## Global Constraints

- 60초, 초기 가상 잔액 10,000원. 숫자 ×6·색상 ×2는 24px.
- 360×640과 390×844에서 게임 주요 컨트롤은 스크롤 없이 보인다.
- 또래 동조형·감정 회피형과 추가 설문은 제외한다. 진단·동기 추정·도박 전략을 출력하지 않는다.
- API 키는 서버 전용. 개인정보/자유문장 전송 없이 상대 시간과 구조화된 기록만 보낸다.
- 최소 5회와 유형별 후보 조건이 충족된 경우만 AI 호출. AI 실패는 기본 기록 요약.
- 60라운드·600이벤트·128KB·10초 응답 제한. 최종 결과는 고정한다.
- 실제 사용자 AI 전송은 기능 활성화와 동의/정책 설정을 요구한다. 개발은 합성 기록으로 검증한다.

## Review Focus

- 종료·시간 만료·새로고침이 겹쳐도 동일 결과가 두 번 정산되지 않는다 (Task 1).
- 숨긴 결과나 입력 불가능 시간은 충동·연속 색상 관찰의 증거가 되지 않는다 (Task 2).
- 같은 요청 키로 다른 기록을 보내거나 동시 재요청해도 추가 AI 호출이 발생하지 않는다 (Task 3).
- AI가 존재하지 않는 근거나 후보 밖 유형을 출력하면 사용자에게 확정 성향으로 보이지 않는다 (Task 3).
- 보고서에서 더 알아보기/뒤로/새 체험 후 늦은 AI 응답이 다른 체험을 덮어쓰지 않는다 (Task 4).

### Task 1: Portable game and meaningful event record

**Files:** package.json, vite.config.ts, src/session.ts, src/components/SessionManager.ts, src/roulette.ts, tests/session.test.ts.
**Interfaces:** Produces `SessionState` with `sessionId`, `rulesVersion`, observations and visibility, `updateSession(state, action, now)`, `toRecord(state)`.
- [ ] Write tests: supplied random outcome is settled exactly once on exit/deadline; visible/hidden observations stay distinct; rejected repeated actions do not count.
- [ ] Run `npx tsx --test tests/session.test.ts`; expected FAIL for new event fields.
- [ ] Record relative timestamps, controls actually enabled, direct number changes, seen result, visibility. Sample crypto random outcome once on confirm. Keep existing animations and amount controls.
- [ ] Run `npm test && npm run build`; expected PASS; commit source import and tested game.

### Task 2: Six-type observation and validation

**Files:** src/domain/{record,analysis,catalog}.ts, tests/analysis.test.ts.
**Interfaces:** `parseRecord(input): AnalysisRecord`, `observe(record): Observations` (axes, candidates, evidence), `toRecord(state): AnalysisRecord`.
- [ ] Write boundary fixtures for all six candidates, <5 rounds, hidden sequences, fast timing after controls enabled, inconsistent balance and invalid enum rejection.
- [ ] Run `npx tsx --test tests/analysis.test.ts`; expected FAIL for missing module.
- [ ] Implement spec thresholds as counts/opportunities, null missing axes, typed evidence IDs and no psychological assertions.
- [ ] Run `npm test`; expected PASS; commit domain.

### Task 3: Server-only AI with bounded, deduplicated requests

**Files:** server/{index,analyze,store,openai}.ts, src/domain/result.ts, tests/api.test.ts.
**Interfaces:** `POST /api/analyze-session` consumes request key + record + consent, returns `AnalysisResult`; `GET /api/config` exposes boolean enabled only.
- [ ] Write tests for unavailable provider, refusal/bad evidence, concurrent dedupe, key conflict, insufficient skip and expired claim rejection.
- [ ] Run `npx tsx --test tests/api.test.ts`; expected FAIL.
- [ ] Implement Responses parse + strict Zod schema and semantic validation, timeout, bounded rate/concurrency/daily calls, dev memory/shared Redis atomic production adapter; serve built app.
- [ ] Run `npm test && npm run build`; expected PASS; commit API.

### Task 4: Report, consent and Toss connections

**Files:** src/components/{AnalysisReport,ConsentSheet,AnalysisRadar}.tsx, src/useAnalysis.ts, src/domain/protection.ts, public/personas/*, tests/result.test.ts.
**Interfaces:** `AnalysisReport(state,onRestart)` uses `useAnalysis(record,consent)` and validated result. Separate protection route retains report DOM and scroll.
- [ ] Test rendering neutral fallback, invalid late result binding, typed and mixed evidence summaries and protection mapping.
- [ ] Run `npx tsx --test tests/result.test.ts`; expected FAIL.
- [ ] Build type-specific static art, consent/opt-out, fallback summary, collapsed radar/moments, PNG save, all-protection page with official app links and navigation instructions.
- [ ] Run `npm run check`; expected PASS; commit integrated UI.

### Task 5: Verification and handoff

**Files:** README.md, docs/VERIFICATION.md, docs/ASSETS.md.
- [ ] Run local preview and directly exercise both selection modes, early exit/time expiry/restart, more/back and PNG save at both viewport sizes. Record actual results and physical-device limitations.
- [ ] If a server key is ready, run one synthetic live request without printing key; otherwise report that live API remains unverified.
- [ ] Run `npm run check`; expected PASS. Fresh final code review, fix important defects with reproducing tests, leave runnable local preview and exact setup instructions.
