# 모바일 웹 공개와 토스 앱 연결 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 선택한 A안 화면을 기존 독립 모바일 웹에 반영하고, 60초 체험과 6유형 분석을 거쳐 실제 토스 앱 이동 및 웹 결과 복귀까지 검증한 HTTPS 웹을 제공한다.

**Architecture:** 기존 `roulette-web`의 React 화면과 Node 분석 서버를 유지한다. `roulette-figma-arcade`에서 게임 표현 계층만 옮기고, 토스 연결은 공식 출처와 OS별 검증 상태를 가진 고정 링크 목록으로 관리한다. AI는 유형과 근거만 반환하며 URL을 만들지 않는다.

**Tech Stack:** 기존 React 19, TypeScript, Vite 8, Tailwind 4, Node 24, OpenAI SDK, Zod, Redis REST, node:test. 배포 제안은 Node Web Service 한 개에서 정적 화면과 API를 같은 HTTPS 주소로 제공하는 방식이다.

**Spec:** `../../../../docs/superpowers/specs/2026-12-01-roulette-mobile-web-design.md` 및 사용자의 2026-12-02 A안 선택과 모바일 웹·실제 토스 앱 연결 요청. 이번 문서는 남은 구현 계획이며 제품 코드와 배포 설정은 변경하지 않는다.

## 실행 중 사용자 범위 변경 · 2026-12-02

**최신 우선 조건:** 사용자가 일반 토스 앱 열기를 명시적으로 거부했다. 아래 최초 계획의 앱 홈 + 이용 경로 대안은 폐기한다. 해당 추천 기능 화면에 직접 도착하는 링크만 연결 완료로 인정한다. 사용자는 6유형별 제안을 승인하고 청소년 조건과 공식 링크를 확인해 적용하도록 요청했다. 확인된 링크만 연결하고 미확인 기능에는 대체 후보를 제안한다.

최신 실행 범위: 공식 FAQ로 확인한 유스카드 소비 내역 + 사용자가 iPhone 도착을 확인한 **내 소비**를 손실 추격·충동 반응·통제 착각형에 적용한다. 패턴 맹신형 머니 스터디카페·보상 확대형 해냄 저금통은 공식 소개만 표시하며 기능 직접 연결은 미완료다. 만보기는 현재 랜덤 보상이 있어 교육용 추천에서 제외하고 자극 추구형에는 걷기·스트레칭을 안내한다. 우리 아이 지킴이(청소년용, 링크 미확보)와 가족 보안 지킴이(기존 iPhone 링크 확인)를 별도 지킴이 영역에서 명확히 구분한다. 남은 대체 후보·근거는 `docs/TOSS_LINKS.md`에 기록한다. 6유형·AI·게임·이미지는 유지한다.

사용자가 “안드로이드는 배제하고 진행”으로 변경했다. 이하 최초 계획의 양 OS 실기기 완료 조건은 iPhone 기준으로 대체한다. Android 검증은 대기 과제가 아니라 이번 범위에서 제외한다. 미검증 플랫폼에는 공식 웹 안내를 제공하는 기존 코드 구조를 유지한다. iPhone 가족 기능 링크는 사용자 확인을 반영했지만, 공개 HTTPS에서의 이동·복귀, 미설치·비로그인·인앱 브라우저 조건은 별도로 남는다.

## 현재 상태와 구현 방향

- `roulette-web`에는 독립 추첨, 기록 수집, 6유형 분석 API, 고정 이미지 7장, 결과 저장, 더 알아보기, 기본 토스 링크가 있다. 이전 검증 기록은 `docs/VERIFICATION.md`에 있다. 이번 계획 작성에서 테스트를 재실행한 것은 아니다.
- A안의 금속 룰렛, 네온 버튼, 구름·번개·비·동전은 별도 `roulette-figma-arcade`와 Figma에 반영돼 있다. 웹의 `App.tsx` 전체를 Figma 버전으로 덮어쓰면 새 AI 분석과 독립 추첨 흐름을 잃을 수 있으므로 표현 변경만 이식한다.
- 현재 토스 이동은 모바일 사용자 에이전트를 보고 후보 링크를 선택한다. 사용자 에이전트는 앱 설치 여부나 도착 화면을 증명하지 않는다. 실제 iOS/Android 앱 이동은 아직 확인되지 않았다.
- 일부 유형은 웹 안내만 추천하므로, 모든 결과에서 검증된 일반 토스 앱 열기 경로에 접근할 수 있게 보완한다.

기존 React/Vite와 Node를 유지하는 안을 기본으로 한다. Next.js 등으로 전환하는 안은 같은 화면·API를 다시 옮기는 작업을 추가하며, 앱인토스 미니앱은 사용자가 선택한 독립 웹 배포 방식과 다르므로 이번 계획에 포함하지 않는다. 호스팅은 기존 Node 서버를 실행하는 Render Web Service를 우선 후보로 제안한다. 계정·요금제·도메인은 배포 단계에서 선택하며 이번 문서가 계정 생성이나 결제 승인을 뜻하지 않는다. [Render Web Services](https://render.com/docs/web-services)

## Global Constraints

- 시작 제목은 ‘나의 성향 테스트’. 버튼을 누른 시점부터 60초, 가상 잔액 10,000원으로 시작한다.
- 숫자 ×6·색상 ×2는 24px. 320×640, 360×640, 390×844에서 룰렛 전체·선택·금액·결과 버튼을 스크롤 없이 조작한다.
- A안 이식은 게임 표현 계층에 한정한다. 독립 추첨·확률·정산·타이머·행동 기록·AI 분류·기존 성향 이미지는 유지한다.
- 새 6종과 질문 없는 기록 분석을 유지한다. 또래 동조형·감정 회피형은 제외한다. 기록만으로 신념·의도·중독 위험을 진단하지 않는다.
- AI 호출 조건은 최소 5회와 기존 유형별 관찰 조건이다. 서버의 10초 제한, 실패 시 기본 기록 요약, 동일 세션 재호출 방지를 유지한다.
- API 키는 서버 환경변수로만 사용한다. 체험 기록·성향·세션 ID를 토스 링크, QR, 리퍼러에 넣지 않는다.
- 토스 연결은 사용자가 링크를 눌렀을 때만 실행한다. 앱 설치 여부나 기능 설정 완료 여부를 웹이 확인했다고 표시하지 않는다.
- 기능 직접 연결이 확인되면 기능 이름을 버튼에 쓴다. 앱 홈만 열리면 ‘토스 앱 열기’와 실제 확인한 이용 경로를 제공한다. 웹 안내·신고 링크는 그 동작을 그대로 표시한다.
- iOS 또는 Android에서 웹 안내만 확인한 상태는 ‘실제 토스 앱 연결 완료’가 아니다. 일반 앱 열기 경로라도 두 OS의 실기기 검증을 통과해야 공개 완료로 판정한다.

## Review Focus

- Figma 소스를 옮기면서 독립 추첨·AI 결과를 이전 고정 시퀀스·옛 유형으로 되돌리는 문제: Task 1에서 기존 회귀 검사와 변경 파일 범위를 확인한다.
- Android에서만 동작하는 링크를 iOS에서도 기능 직접 연결로 표시하는 문제: Task 2에서 OS별 판정과 미검증 링크 테스트를 한다.
- 토스에서 돌아오거나 결과 페이지를 새로고침했을 때 결과가 사라지거나 AI가 다시 호출되는 문제: Task 3에서 복원·네트워크 호출 수를 확인한다.
- 앱 미설치·링크 차단·앱 내부 브라우저에서 빈 화면이나 자동 이동이 반복되는 문제: Task 3과 Task 5에서 명시적인 복구 경로를 확인한다.
- 로컬에서는 실행되지만 공개 주소에서 배경 이미지·API·공유 저장소가 실패하는 문제: Task 1의 MIME 확인 및 Task 4의 HTTPS 통합 검사로 확인한다.

## 토스 링크 정책과 확인 상태

2026-12-02 공식 페이지 확인 기준이다. 아래 후보 주소를 실기기 검증 완료 주소로 취급하지 않는다.

| 대상 | 확인한 사실 | 구현 정책 |
| --- | --- | --- |
| 일반 토스 앱 열기 | 기존 코드 후보는 `https://toss.im/_m/zdUgXycm`. 이번 조사에서는 공식 페이지상의 출처와 실기기 도착 화면을 재확인하지 못했다. | 공식 토스 페이지의 앱 열기·다운로드 버튼에서 출처를 확보하고 iOS/Android에서 확인한다. 확인 전에는 공개용 앱 열기 주소로 승인하지 않는다. |
| 용돈기입장 | 공식 청소년 서비스 페이지에서 지출 확인 기능을 설명한다. 기능 직접 실행 주소는 확인되지 않았다. | 기능 링크가 확인되면 직접 열기. 그렇지 않으면 검증된 일반 앱 링크와 앱 내 이용 방법을 제공한다. ‘전체 → 용돈기입장 검색’은 현재 코드의 안내 후보이며 실제 대상 계정에서 확인한다. [공식 서비스 안내](https://toss.im/service/teenagers) |
| 가족 보안 지킴이 | 공식 안내의 신청 버튼이 `https://toss.im/_m/P1aoWlA`를 가리킨다. ‘전체 → 가족 보안 지킴이 검색’ 경로가 안내돼 있다. | 기능 도착을 OS별로 검증한다. 부모님의 의심 거래를 자녀에게 알리는 설명과 캠페인의 가족 보호 설명을 구분하고, 청소년 본인 보호의 기본 추천으로 단정하지 않는다. 더 알아보기에서 이용 조건과 함께 제공한다. [공식 안내](https://toss.im/tossfeed/article/toss-guide-safety) |
| 도박 의심 계좌 송금 알림 | 의심 계좌에 송금하려 할 때 알림을 표시하는 기능이다. 별도 설정 화면을 여는 공개 링크는 확인되지 않았다. | ‘송금 알림 알아보기’로 공식 캠페인을 연다. ‘알림 설정 켜기’처럼 존재를 확인하지 않은 동작을 만들지 않는다. 일반 토스 앱 열기는 별도 제공한다. [공식 캠페인](https://toss.im/stop-gambling) |
| 불법도박 계좌 신고 | 공식 캠페인은 토스뱅크 계좌만 신고할 수 있다고 안내하며 신고 웹으로 연결한다. | ‘신고 페이지 열기’로 `https://www.tossbank.com/stopgambling`을 연다. 자동 신고나 금융 거래는 구현하지 않는다. [공식 캠페인](https://toss.im/stop-gambling) |

공식 HTTPS 주소를 우선 사용한다. Universal Links와 Android App Links의 앱 연결 설정은 앱 소유자와 해당 도메인이 제공하는 것이므로, 우리 웹에 임의의 경로를 만들었다고 토스 세부 화면이 열리지는 않는다. 토스가 제공한 경로를 소비하고 실제 도착을 검증한다. 임의의 `supertoss://` 경로나 `intent://` 주소를 추측해서 배포하지 않는다. [Apple 공식 설명](https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content), [Android 공식 설명](https://developer.android.com/training/app-links/about)

## 사용자 흐름

`링크·QR → 시작 → 60초 체험 → AI 분석 또는 기본 기록 요약 → 유형·근거·추천 → 토스 앱 → 웹 결과로 복귀`

결과 카드와 기존 이미지, 기본으로 접힌 상세 기록은 유지한다. 추천 기능 아래에 이동 버튼과 짧은 이용 방법을 둔다. 더 알아보기는 별도 웹 화면에서 전체 기능을 설명하고 같은 링크 정책을 사용한다.

| 확인된 이동 결과 | 버튼과 안내 |
| --- | --- |
| 해당 기능에 직접 도착 | ‘토스에서 용돈기입장 열기’ 등 검증한 기능명 |
| 토스 앱 홈에 도착 | ‘토스 앱 열기’ + ‘앱에서 [확인된 경로]로 이동해 주세요’ |
| 웹 설명 페이지 | ‘송금 알림 알아보기’, ‘공식 안내 보기’ |
| 신고 웹 | ‘신고 페이지 열기’ + 토스뱅크 계좌 대상 표시 |
| 앱이 열리지 않는 상황 | ‘앱이 열리지 않나요?’ 아래 공식 설치·안내 링크와 ‘Safari/Chrome에서 열어 주세요’ 설명 |

앱 이동 링크는 사용자 탭에서 동기적으로 작동하는 일반 `<a>`를 기본으로 하며 같은 탭에서 연다. 분석 요청·통계 요청을 기다린 뒤 `window.open`을 호출하지 않는다. 설치 유무를 타이머로 단정하지 않고, 자동으로 앱스토어를 반복해서 열지 않는다. 기능 직접 열기 버튼 옆에도 복구 안내를 접근 가능하게 둔다. 데스크톱·환경 미확인에서는 공식 안내를 제공한다.

### Task 1: 기존 웹에 A안 게임 화면 이식

**Files:** Modify `src/App.tsx`, `src/components/RouletteWheel.tsx`, `server/index.ts`; create `src/components/ArcadeAtmosphere.tsx`, `src/arcade.css`, `public/arcade-clouds.jpg`, `tests/arcade-motion.test.ts`; extend `tests/http.smoke.ts`.

**Interfaces:** 기존 `SessionState`, `dispatch`, `AnalysisReport`를 소비한다. `ArcadeAtmosphere()`와 `RouletteWheel`의 선택적 `arcade?: boolean` prop만 추가한다. 효과는 `pending` 상태를 읽고 게임 상태를 쓰지 않는다.

- [x] `npm run check`로 현재 웹 기준 상태를 확인한다. 실패가 있으면 이번 디자인 변경과 구분해 기록한다.
- [x] 별도 A안 저장소의 라이프사이클 검사를 웹 테스트 경로로 옮겨, 모션 감소 전환·탭 숨김·언마운트 시 효과와 리스너가 종료되는지 확인한다. 컴포넌트를 넣기 전 실패를 확인한다.
- [x] A안의 표현 코드·JPEG를 이식한다. `App.tsx`는 import, 게임 main의 클래스·spinning 속성, 효과 컴포넌트, wheel prop만 바꾼다. `server/index.ts`의 MIME 목록에 `.jpg`와 `.jpeg`의 `image/jpeg`를 추가하고 HTTP 검사에 배경 파일의 상태·MIME·이미지 바이트 확인을 추가한다.
- [x] `npm run check`와 실행 중 서버의 HTTP 검사를 통과시킨다. 3개 크기에서 숫자·색상·금액·결과를 직접 누르고, 체크 아이콘 12px 및 ×6·×2 24px을 확인한다. 디자인 변경에 맞춘 별도 스냅샷 테스트는 만들지 않는다.
- [x] 게임 표현 변경만 커밋한다. `session.ts`, `src/domain/*`, 기존 성향 이미지에 의도하지 않은 차이가 없는지 diff를 확인한다.

### Task 2: 공식 링크 목록과 이동 판정 분리

**Files:** Create `src/toss/links.ts`, `src/toss/resolveAction.ts`, `tests/toss-links.test.ts`, `docs/TOSS_LINKS.md`; modify `src/reportProtection.ts`.

**Interfaces:** `Platform = 'ios' | 'android' | 'desktop' | 'unknown'`, `FeatureId = 'family' | 'allowance' | 'alert' | 'report'`. `resolveTossAction(featureId, platform, catalog)`는 `{ primary: { href, label, kind }, appAction: { href, label, kind } | null, guideUrl, instructions: string[] }`를 반환한다. `kind`는 `'app-home' | 'app-feature' | 'web-guide' | 'web-report'`다.

목록에는 각 주소의 공식 출처 URL, 기대 목적지, iOS/Android 검증 상태, 확인 날짜, 실제 도착 화면, 검증 기록 경로를 저장한다. 일반 앱 링크와 기능 링크를 구분한다. 현재 후보는 미검증으로 시작한다. Task 5에서 통과한 OS의 상태만 바꾼다.

- [x] 테스트를 먼저 추가한다: 미검증 앱 링크는 primary로 선택되지 않음; iOS만 확인된 기능 링크를 Android에서 기능 열기로 표시하지 않음; 기능 링크가 없어도 검증된 일반 앱 링크가 있으면 앱 열기+경로를 제공; alert/report는 웹 목적지 문구를 유지; 외부 입력으로 URL을 교체할 수 없음.
- [x] `node --import tsx --test tests/toss-links.test.ts`에서 실패를 확인한 뒤 고정 목록과 순수 판정 함수를 구현한다. HTTPS와 정확한 허용 호스트 `toss.im`, `www.tossbank.com`, `tossbank.com`를 검증한다. 다른 공식 설치 도메인이 필요하면 출처 확인 후 명시적으로 추가한다.
- [x] 기존 `getProtectionAction(feature)`은 새 판정 함수를 호출하는 호환 어댑터로 남겨 기존 참조가 깨지지 않게 한다. 모바일 판별은 UI 분기용이며 설치 감지로 쓰지 않는다.
- [x] 공식 페이지의 링크 출처를 기록한다. 확보하지 못한 기능 링크는 일반 앱 이동 방식으로 계획을 충족하되, 일반 앱 실행 자체가 미검증이면 출시 준비 미완료로 유지한다.
- [x] 링크 단위 검사와 `npm run check`를 통과시킨 뒤 커밋한다.

### Task 3: 결과에서 토스로 이동하고 복귀하기

**Files:** Modify `src/components/ProtectionFeature.tsx`, `src/components/AnalysisReport.tsx`, `src/components/AnalysisRadar.tsx`, `src/components/TossProtectionAction.tsx`, `src/components/ProtectionPage.tsx`; create `src/toss/reportViewState.ts`, `tests/toss-navigation.test.ts`.

**Interfaces:** Task 2의 판정 결과를 사용한다. `ReportViewState = { version: 1, sessionId: string, page: 'result' | 'more', details: boolean, selectedAxis: TypeId | null, scrollY: number }`. `loadReportView(sessionId): ReportViewState | null`, `saveReportView(state): void`, `clearReportView(sessionId): void`가 sessionStorage에서 이 UI 상태만 관리한다. `AnalysisRadar`는 `observations`와 함께 `selectedAxis: TypeId`, `onSelectAxis: (id: TypeId) => void`를 받아 선택을 상위 결과 화면에서 관리한다. 저장된 축이 없으면 기존 첫 축을 쓴다. 분석 결과·원본 세션은 기존 저장 경로를 사용한다.

- [x] 테스트를 추가한다: 다른 세션/손상된 UI 상태 거부; 저장소 사용 불가 시 링크 자체는 계속 동작; 웹 복귀·새로고침 후 기존 결과 유지 및 AI 중복 호출 0회; 재시작 시 새 세션에 이전 토글·스크롤이 섞이지 않음.
- [ ] 모든 결과에서 적어도 하나의 검증된 일반 앱 열기 또는 기능 직접 열기 버튼에 접근하게 한다. alert/report가 추천된 결과에도 일반 앱 열기를 보조 버튼으로 제공한다. 동일한 URL 버튼을 한 카드에 중복 배치하지 않는다.
- [x] 앱 링크 클릭 직전 UI 상태를 동기적으로 저장한다. 일반 링크의 기본 이동은 차단하지 않는다. `pageshow`/복귀 시 현재 세션에 맞는 결과와 위치를 복원하고, 앱이 열렸다고 성공 메시지를 추정하지 않는다.
- [ ] ‘앱이 열리지 않나요?’의 펼침 안내, 공식 설치·서비스 안내, 기본 브라우저 열기 설명을 제공한다. 인앱 브라우저에서는 외부 브라우저 메뉴의 명칭 차이를 감안해 플랫폼별 실제 안내를 검증한다.
- [x] 결과→더 알아보기→토스 이동→복귀→결과로 돌아가기, 새로고침, 카드 저장을 직접 확인하고 `npm run check`를 통과시켜 커밋한다.

### Task 4: HTTPS 배포 후보와 AI 운영 연결

**Files:** Modify `package.json` only if runtime version pin is needed, `.env.example`, `README.md`, `tests/http.smoke.ts`; create `docs/DEPLOYMENT.md`. 프록시별 변경이 필요하면 별도 작은 서버 작업으로 범위를 기록한다.

**Interfaces:** 기존 `GET /api/health`, `GET /api/config`, `POST /api/analyze-session`과 같은 출처의 정적 자산 제공을 유지한다. 공개 주소는 `APP_ORIGIN`, 포트는 호스팅의 `PORT`를 사용한다.

- [x] 우선 Node Web Service 한 개의 배포안을 준비한다. build는 `npm ci && npm run build`, start는 `npm start`, Node 24, `NODE_ENV=production`, health 경로는 `/api/health`다. 기존 start 명령이 `tsx`를 사용하므로 시작 환경에 해당 패키지가 설치돼 있어야 한다. 정적 dist만 배포하지 않는다. [Render Node 배포 설명](https://render.com/docs/deploy-node-express-app)
- [ ] 배포 계정·요금제·공개 주소·공유 Redis를 확정한 뒤 서버 전용 환경변수를 설정한다. OpenAI 키, 모델 ID, `APP_ORIGIN`, Redis REST 주소·토큰, 기존 호출 상한을 사용하고 값을 문서/클라이언트에 쓰지 않는다. `AI_ANALYSIS_ENABLED`와 `PUBLIC_AI_POLICY_APPROVED`는 기존 데이터 안내와 운영 조건이 준비된 상태에서만 켠다.
- [ ] 합성 기록 1건으로 `npm run test:ai`를 실행해 실제 모델 권한·응답 형식·제한 시간을 확인한다. 원본 기록이나 키를 출력하지 않는다. 모델 미사용 가능 시 같은 응답 계약을 만족하는 모델을 별도 평가하고 임의로 실패를 숨기지 않는다.
- [ ] HTTP smoke의 base URL·Origin을 환경변수로 받을 수 있게 하여 공개 후보 주소에서 실행한다. 헬스·정적 JPEG·동의 없는 기본 요약·잘못된 Origin 거부·본문 제한·AI 장애 요약을 확인한다.
- [ ] 공유 Redis에서 중복 요청·예산/동시 호출 상한을 확인한다. 현재 서버는 forwarded 헤더를 신뢰하지 않으므로 프록시 뒤 여러 사용자가 같은 제한을 공유할 수 있다. 선택한 호스팅의 공식 원격 IP 전달 계약을 확인한 뒤 신뢰 경계와 위조 헤더 검사를 구현하거나, 공개 모집 전에 동시 사용자 수를 제한한 검증 단계로 유지한다.
- [ ] HTTPS 후보 URL, 환경변수 이름, 롤백 커밋, 서버 시작·검증 결과를 문서화한다. 공개 계정/유료 서비스 생성은 별도 실행 단계에서 처리한다.

### Task 5: 실제 휴대폰으로 앱 이동 승인 및 공개

**Files:** Update `src/toss/links.ts`, `docs/TOSS_LINKS.md`, `docs/VERIFICATION.md`, `README.md`.

**Interfaces:** HTTPS 후보 URL과 Task 2의 링크 목록을 소비한다. OS별 증거가 있는 앱 열기 주소와 최종 공유 URL을 산출한다.

- [ ] iPhone Safari와 Android Chrome에서 토스 설치·로그인 상태로 공식 후보 링크를 직접 누른다. 앱 버전, OS, 브라우저, 계정의 기능 이용 가능 조건, 실제 도착 화면을 기록한다. 기능 화면이 아니라 홈으로 이동하면 판정을 `app-home`으로 낮춘다. 실계좌 송금·설정 변경·신고 제출은 하지 않는다.
- [ ] 토스 미설치 조건과 비로그인 조건을 검증한다. 미설치는 테스트 기기에서 확인하며 사용자의 금융 앱을 임의로 삭제하지 않는다. 공식 설치 안내가 보이거나 복구 링크를 사용할 수 있어야 한다.
- [ ] 카카오톡·인스타그램 내부 브라우저에서 앱 실행 또는 기본 브라우저로 이어지는 안내를 확인한다. 강제 우회 주소는 만들지 않는다.
- [ ] 각 환경에서 웹 결과로 돌아와 유형·그림·상세 토글·더 알아보기 위치가 유지되는지, AI 추가 호출이 발생하지 않는지 확인한다. 공식 경로가 노출되지 않는 기능은 검증된 앱 홈+수동 이용 안내를 유지한다.
- [ ] 통과한 링크만 OS별 검증 상태를 올리고 단위 검사·`npm run check`를 실행한다. 최종 도메인이 후보 주소와 달라지면 그 도메인에서 Origin·앱 이동·복귀를 다시 확인한다.
- [ ] 최종 HTTPS URL과 해당 웹의 시작 URL을 담은 QR, 설치/미설치 실기기 표, 검증 기록, 소스를 전달한다. 링크 클릭 수를 앱 실행 성공이나 보호 설정 완료로 표현하지 않는다.

## 완료 기준과 실행 전 준비

완료는 A안이 반영된 실제 웹에서 시작·두 선택 모드·종료·6유형/기본 요약·더 알아보기·재시작이 이어지고, iOS와 Android에서 토스 앱 진입 및 웹 결과 복귀를 확인한 상태다. 데스크톱 에뮬레이션만 통과하거나 안내 페이지만 열린 상태는 앱 연결 완료가 아니다.

앱 내부 기능 주소나 이용 조건은 토스가 관리한다. 기능 직접 진입이 제공되지 않아도 사용자가 허용한 ‘앱 홈 열기+이용 경로 안내’로 완료할 수 있다. 일반 앱 실행 링크조차 검증하지 못하면 웹 개발과 배포 후보는 마치되 앱 연결 항목을 미완료로 명시한다.

실행 전 준비물은 사용할 호스팅 계정·예산 범위, 공개 주소, 서버의 유효한 API 자격 증명과 Redis, 실제 iPhone/Android 검증 환경이다. 이번 단계는 계획 작성이므로 계정 생성·결제·배포·금융 앱 설정 변경을 수행하지 않는다.

## 2026-12-02 실행 상태

A안 이식, 공식 출처 목록과 OS 판정, 결과 상태 복원, Render 준비 파일을 구현했다. 31개 자동 테스트·빌드·로컬 운영 HTTP 검사는 통과했다. 공식 홈페이지 QR에서 일반 앱 후보 출처도 확보했다. iPhone 가족 기능 링크는 사용자 확인을 반영했다. Android 검증은 사용자 요청으로 제외했다. 일반 앱 홈·공개 HTTPS·실제 AI·공유 Redis는 미확인 상태이며 출시 완료로 판정하지 않는다. 세부 증거는 `docs/VERIFICATION.md`, `docs/TOSS_LINKS.md`, `docs/DEPLOYMENT.md`를 따른다.
