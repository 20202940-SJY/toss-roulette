# Verification · 2026-12-02 · A안 웹 이식과 토스 연결 준비

현재 검증 결과는 로컬 웹과 링크 선택 코드에 해당한다. 공개 HTTPS, 실제 OpenAI/Redis, iPhone 전체 조건의 토스 앱 이동 검증은 아직 완료되지 않았다. iPhone 가족 기능 링크는 이후 사용자 확인을 반영했다. Android 실기기 검증은 사용자 요청으로 제외했다. 기존의 2026-12-01 검증은 아래에 보존했다.

## 자동 검사와 운영 실행

- `npm run check`: 31개 테스트, TypeScript, Vite 빌드 통과. 기존 추첨·6유형·AI 검사는 유지했고 모션 종료, OS별 링크, 결과 UI 복원, 동일 세션 AI 1회, 초기화, 저장소 실패, 기능/홈 버튼·복구 안내 검사를 추가했다.
- `npm run test:http`: 로컬 production 8789에서 HTML/번들/JPEG MIME·바이트, no-referrer, API/config, opt-out·기록 부족·AI disabled 요약, Origin/본문 제한 통과. 외부 AI 호출 없음.
- 별도 임시 디렉터리에서 `npm ci --omit=dev --offline`로 런타임 의존성 9개만 설치, `NODE_ENV=production npm start`로 8790 시작 및 같은 HTTP 검사 통과. `.env.local`은 복사하지 않았다.
- `npm run test:ai`: 키가 없다는 메시지로 종료. 실제 모델 호출은 하지 않았다. 공유 Redis도 미설정이다.
- `src/session.ts`, `src/domain/*`, `public/personas/*`의 변경 없음.

## Chrome 직접 조작

뷰포트 에뮬레이션이며 iOS/Android 앱 실행을 대신하지 않는다.

| 항목 | 320×640 | 360×640 | 390×844 |
|---|---|---|---|
| 문서 크기 / scrollY | 320×640 / 0 | 360×640 / 0 | 390×844 / 0 |
| 룰렛 크기 | 190×190 | 190×190 | 310×310 |
| 결과 버튼 아래 끝 | 628px | 628px | 830px |
| 숫자→500원→결과 확인 | 통과 | 통과 | 통과 |
| 색상→500원→결과 확인 | 통과 | 통과 | 통과 |
| ×6·×2 | 24px | 24px | 24px |

360px에서 선택 체크 12px 확인. 숫자 불일치/색상 일치 뒤 잔액 변화, 중간 종료, 재시작, 60초 자동 종료를 확인했다. 그림은 360px에서 224×150, 390px에서 232×155로 중앙 배치되고 설명과 12px 간격이다. 기존 이미지 파일은 교체하지 않았다.

결과 상세 펼치기 → ‘연속 색상에 반응’ 선택 → 더 알아보기 → 외부 공식 안내/신고 페이지 → 브라우저 뒤로 → 새로고침 → 결과 복귀를 직접 확인했다. 더 알아보기 scrollY 396이 외부 복귀와 새로고침 뒤 유지되고, 결과 복귀 후 기존 선택 축·펼침과 scrollY 1121.5가 유지됐다. 이 복귀 검사는 실제 계산상 320px 뷰포트에서 수행됐다. 이후 새 탭에서 360×640·390×844 실측을 각각 확인하여 이미지 겹침 검사를 별도로 마쳤다.

카드 저장 클릭 후 성공 안내와 새 PNG `나의-도박-성향-조금 더 살펴봐요 (2).png`(780×733, 278,930 bytes)를 확인했다. 로컬 웹의 독립 새 탭 콘솔 경고/오류는 0개였다. 이동한 토스 외부 페이지의 자체 경고는 로컬 앱 오류로 집계하지 않았다.

## 기능별 연결

결과/더 알아보기에서 가족 안내, 용돈기입장 안내, 송금 알림 캠페인, 토스뱅크 신고 페이지 네 곳을 직접 열어 제목·URL을 확인했다. 신고를 제출하거나 금융 설정을 바꾸지 않았다. 공식 가족 신청 버튼은 `https://toss.im/_m/P1aoWlA`, 공식 홈페이지 앱 QR은 `https://toss.im/_m/zdUgXycm`이다. 용돈기입장 서비스 페이지에는 기능 전용 실행 링크가 노출되지 않았다. 사용자의 iPhone 가족 기능 이동 확인을 [TOSS_LINKS.md](TOSS_LINKS.md)에 기록해 iOS 가족 기능만 활성화했다. 일반 홈·용돈기입장 직접 실행은 미확인이다. Android는 이번 실기기 검증 범위에서 제외했다.

## 준비한 산출물

`render.yaml`, [DEPLOYMENT.md](DEPLOYMENT.md), [TOSS_LINKS.md](TOSS_LINKS.md). 스크린샷은 `artifacts/mobile-web/390-game.jpg`, `320-game.jpg`, `360-report.jpg`, `390-report.jpg`에 있다. 배포 승인과 실기기 확인을 기다리는 동안 브랜치와 작업 디렉터리를 보존한다.

---

# Verification · 2026-12-01

## Automated domain and server checks

`npm run check`: 24 tests passed, TypeScript type check passed, Vite production build passed. Cases cover exact-once settlement, hidden result observations, real controls-available timing, six-type eligibility, insufficient evidence, invalid balance/events/enums, duplicated concurrent AI requests, key/hash conflict, invented model evidence, opt-out, timeout, expired cache keys, budget cap and stale response binding. Legacy Figma regression checks remain included.

Real HTTP checks: `node --import tsx tests/http.smoke.ts` against port 8787. Config, insufficient and opt-out responses, invalid request 400, foreign Origin 403, oversized body 413. No external AI request is made.

## Mobile layout and direct interactions

Chrome viewport emulation; actual device OS/app handoff is not emulated.

| Check | 360×640 | 390×844 |
|---|---|---|
| Start button visible | passed | passed |
| Whole wheel and submit button | passed, wheel 176×176 | passed, wheel 256×256 |
| Submit button bounds | y=576–628 | y=780–832 |
| Multiplier typography | ×6/×2 24px | ×6/×2 24px |
| Number → amount → result, no scroll | passed | passed |
| Color → amount → result, no scroll | passed | passed |
| Body height / scroll | 640 / 0 | 844 / 0 |
| Early exit / restart | passed | passed |
| Time expiry → report | passed | unit coverage |

Result image is centered without clipping or overlapping text. Five-round neutral report verified at 390×844. A spinning round survived reload and produced exactly two total rounds after the second submission. Details default closed; opening shows six observation axes and two moments. Selecting an axis, opening More, and returning preserves expanded state, selected axis and scroll position. New session resets these and returns to the start screen for fresh consent.

## PNG save

Clicked Save in real browser. Download file exists at `/Users/jaeyeong/Downloads/나의-도박-성향-조금 더 살펴봐요.png`. Browser download event listener timed out, but on-screen success and actual PNG file were confirmed independently.

## Toss links

Clicked four links in the app. Confirmed resulting browser tab titles and URLs:
- Family guide: https://toss.im/tossfeed/article/toss-guide-safety
- Teen/allowance guide: https://toss.im/service/teenagers
- Suspicious-account warning: https://toss.im/stop-gambling
- Toss Bank reporting: https://www.tossbank.com/stopgambling

Official family guide exposes https://toss.im/_m/P1aoWlA and the exact search route. Generic app-open link for allowance is https://toss.im/_m/zdUgXycm. Actual iOS/Android app opening / installed-vs-uninstalled behavior remains device QA work. No settings, reports or financial transactions were submitted.

## External integration limits

Live OpenAI call is pending server key configuration. Structured output/provider failures were tested with a controlled provider double around the real analyzer and record validation. Live smoke command is `npm run test:ai` and sends one synthetic record only. Production Redis REST adapter has not been exercised against a configured external Redis instance. Public hosting and youth consent policy are not configured; AI remains disabled by default.

## Screenshots

Local artifacts are under `artifacts/` (not committed): result report and mobile flow captures. Browser viewport screenshots from this Chrome setup sometimes showed a scaled frame; full-page captures and DOM bounding boxes were used to confirm actual viewport layout.

## Final code review

A fresh reviewer identified five behavioral issues and one mixed-card mismatch. All six were fixed in one pass: all terminal requests bind UUID/hash, restored visibility is synchronized before observations, held moments require available alternatives, each new participant gets fresh consent, corrupt caches return to start, and mixed cards use neutral artwork with both lessons in PNG output. Regression suite now has 24 passing tests. No deferred minor findings.

Final post-fix browser pass: repeated both number and color amount→result paths at both sizes, confirmed restart returns to the start/consent flow. Verified final JPEG dimensions: game-360.jpg 360×640, game-390.jpg 390×844.


## 2026-12-02 변경분 최종 코드 검토

별도 fresh reviewer가 5e60680..6a6b6ca를 읽기 전용으로 검토했다. Important 1건: 용돈기입장 이용 경로가 없는데 앱 홈을 기본 버튼으로 선택하는 문제. 재현 테스트에서 app-home/web-guide 불일치를 확인한 뒤, 기능 직접 도착 또는 안내 경로가 있을 때만 앱을 기본으로 선택하도록 수정했다. 경로가 없으면 공식 기능 설명을 기본으로, 검증된 앱 홈을 보조로 제공한다.

Minor 1건 보류: 더 알아보기 하단에서 브라우저 뒤로→앞으로를 누르면 해당 페이지의 맨 위로 돌아온다. 외부 앱/웹 복귀와 새로고침 위치 복원에는 영향이 없다. 공개 배포 전 개선 후보로 남겼다. 별도 범위 밖으로 제외한 검토 항목은 없다.

리뷰 수정 후 `npm run check`: 31개 테스트·TypeScript·Vite 빌드 통과. Important 재현은 RED→GREEN으로 확인했다.

## 2026-12-02 iPhone용 공개 HTTPS 미리보기

코드 `d74fcd33651d962374ae6c58878f6060841240d3`를 변경 없이 Node 8791 포트에서 실행하고 Cloudflare Quick Tunnel로 연결했다. 주소와 운영 한계는 `DEPLOYMENT.md`에 기록했다. AI/Redis/API 키 없이 기본 기록 요약을 제공한다.

- 공개 원점을 대상으로 `npm run test:http` 통과: HTML·번들·JPEG, 설정, 기록 부족·옵트아웃·AI 비활성 응답, 잘못된 Origin·본문 크기 차단. 실제 AI 호출 없음.
- 공개 주소를 브라우저에서 직접 열어 시작 → 숫자 3/500원/결과 → 색상 빨강/500원/결과 → 중간 종료를 실행했다. 결과에 실제 2회 기록이 표시됐다.
- 390×844: 문서 높이 844, scrollY 0, 룰렛 310×310, CTA 하단 830. 360×640: 문서 높이 640, scrollY 0, 룰렛 190×190, CTA 하단 628, ×6/×2 각각 24px. 이는 데스크톱 브라우저의 크기 검증이며 실제 iPhone Safari 측정은 아니다.
- 결과 → 더 알아보기 → 토스 공식 가족 보안 안내 → 브라우저 뒤로 → 새로고침 → 결과로 돌아가기에서 2회 기록과 결과가 유지됐다. 다시 체험하기는 시작 화면으로 복귀했다. 브라우저 오류 로그 없음.
- 실제 iPhone Safari에서 이번 HTTPS 웹 → 토스 앱 → Safari 왕복은 사용자 확인 대기. 기존 iPhone에서 가족 기능 링크가 열렸다는 확인은 유지한다. Android는 범위 제외.

## 2026-12-02 송금 알림의 iOS 앱 진입 버튼

이 절의 일반 앱 진입 대안은 이후 사용자 요구로 폐기했다. 현재 정책은 아래 ‘기능 직접 연결만 허용’ 검증을 따른다.

사용자 보고의 원인은 버튼이 앱 주소가 아닌 캠페인 웹 주소만 가리킨 것이었다. 공식 캠페인에서 알림이 의심 계좌로 송금하려 할 때 표시됨을 재확인했다. 별도 설정 화면으로 이동하는 링크는 확인하지 못했다. iOS 송금 알림에 한해 공식 앱/설치 진입과 안내 버튼을 분리했으며, 기기별 기능 도착 검증값은 변경하지 않았다.

- 회귀 재현: iOS resolver가 `web-guide`와 캠페인 URL을 반환해 새 기대값 `app-entry`와 공식 앱 진입 URL을 충족하지 못했다. 실제 `ProtectionFeature` 렌더링에서도 같은 실패를 확인한 뒤 수정했다.
- 최종 `npm run check` 통과: 테스트 33/33, TypeScript, Vite 빌드. 초기 검사에서 발견한 새 테스트의 TypeScript 추론 오류도 수정 후 통과했다.
- 검증: 추천 이유가 있어도 자동 알림의 표시 조건을 보여 주고, 앱 진입과 캠페인 안내를 각각 같은 탭 링크로 제공한다. 안내는 접힌 도움말 밖에 표시한다. 잘못된 URL·출처·예상 목적지는 안내로 돌아가며, Android와 기존 가족 기능 증거는 유지한다.
- 공개 HTTPS HTML이 참조하는 `/assets/index-BIy6TTNU.js`의 SHA-256을 로컬 빌드와 비교해 일치를 확인했다. 서버 재시작이나 새 URL 발급 없이 같은 체험 주소에 반영했다.
- 공개 주소에서 시작 → 중간 종료 → 결과를 직접 눌러 수정된 표시 조건과 ‘송금 알림 안내 보기’를 확인했고 브라우저 오류는 없었다. 데스크톱은 계속 안내를 사용한다. iOS 분기는 실제 컴포넌트 렌더링 테스트로 검사했다.
- 별도 읽기 전용 리뷰에서 Critical/Important/Minor 지적 없음. 일반 토스 앱 진입 링크의 실제 iPhone 도착, 설치·로그인에 따른 차이, 실제 송금 알림 표시는 아직 확인하지 못했다. HTTP 302나 iPhone UA 컴포넌트 테스트를 실기기 성공으로 기록하지 않는다.

## 2026-12-02 기능 직접 연결만 허용

사용자가 일반 앱 열기를 거부하여 `app-entry`와 `app-home` 주·보조 동작을 제거했다. 앱 링크는 기대 목적지와 해당 OS의 실제 확인이 모두 `app-feature`일 때만 선택한다. 일반 홈에 확인 기록과 이용 경로가 있어도 동작으로 사용하지 않는다. 기능 링크 자체가 홈에 도착한 기록도 거부한다. 직접 연결이 없는 기능에는 미확인 설명을 표시한다.

- 기존 구현에서 5개 회귀 검증 실패를 확인한 뒤 수정했다. 최종 `npm run check`: 테스트 33/33, TypeScript, Vite 빌드 통과.
- iPhone 컴포넌트 렌더링에서 일반 앱 링크가 없어지고 공식 안내 및 직접 연결 미확인 문구가 표시됨을 확인했다. 가족 기능의 기존 검증, 같은 탭 이동·기록 저장은 유지한다.
- 별도 읽기 전용 검토: Critical/Important/Minor 없음. 실제 iPhone 기능 도착과 새 유형별 추천 제안은 코드 검토로 입증하지 않는다.
- 6유형 분류 enum·AI 응답 검증·현재 추천 매핑은 변경하지 않았다. 혼합 결과는 기존 6유형 중 2개를 조합하며, 근거 부족은 추가 유형이 아니다. 새로운 추천 기능은 사용자 요청에 따라 제안부터 진행한다.

## 2026-12-02 청소년 기능 확인과 지킴이 분리

공식 고객센터 FAQ를 실제 브라우저에서 읽어 유스카드 ‘내 소비’ 조회, 미성년자 해냄 저금통, 우리 아이 지킴이의 법정대리인·만 14세 미만 동의 조건을 확인했다. 공식 웹 검색이 FAQ 본문을 반환하지 않는 경우도 있어 실제 렌더링된 안내를 근거로 했다. 사용자가 이번 턴에 공식 내 소비 링크/QR의 iPhone 도착을 ‘내 소비 또는 소비 내역 화면’으로 확인했다. OS·앱 버전, 계정 연령·로그인, 웹 왕복은 이 확인에 포함하지 않는다.

- 손실 추격·충동 반응·통제 착각형은 확인된 내 소비 링크로 교체했다. 머니 스터디카페·해냄 저금통은 공식 소개만, 자극 추구형은 돈을 걸지 않는 활동을 안내한다. 자동 송금 경고는 유형별 추천에서 빠지고 더 알아보기에 남는다. 6유형·AI 분류 로직·기존 이미지·게임은 변경하지 않았다.
- 결과와 더 알아보기에 도박 예방 지킴이를 별도로 배치했다. 우리 아이 지킴이의 안내·공식 경로와 가족 보안 지킴이의 기존 iPhone 앱 링크를 구분한다. 청소년 서비스 직접 연결을 가족 서비스 확인으로 대체하지 않는다.
- 새 4개 검증 RED → GREEN. `npm run check`는 **37/37**, TypeScript와 Vite 빌드 통과. 실제 컴포넌트의 iPhone 링크·유스 조건·혼합 결과 중복 제거·미연결 기능 표시·지킴이 구분·임의 OneLink 목적지와 추가 리다이렉트 차단을 확인했다. 기존 결과 저장·외부 이동·복원·AI 중복 호출 방지 회귀 검사도 통과했다.
- 기존 공개 HTTPS 원점에서 `npm run test:http` 통과. 실제 AI 호출 없음. 공개 `/assets/index-V3KlV5TP.js`와 로컬 파일이 바이트 단위로 같았다. SHA-256 `c0d3cebc42e49c7d4a05f2dc0f055d9e048426dfd414fc9d029e26a58963a842`.
- 실제 브라우저에서 시작 → 숫자 1/500원/결과 → 종료 → 1회 기록 리포트 → 더 알아보기 → 우리 아이 지킴이 공식 FAQ → 뒤로 → 새로고침 → 결과 복귀 → 재시작을 눌렀다. FAQ 제목·동의 조건이 실제로 나타났고, 더 알아보기 스크롤 1445px와 기록이 유지됐다. 오류 로그 없음.
- 데스크톱 브라우저의 390×844와 360×640에서 가로 넘침 없음. 링크 너비는 각각 x33–357, x33–327 안에 들어왔고 주 버튼 높이 48px. 기존 그림은 232×155 / 224×150, 설명 간격 12px 유지. 이는 모바일 화면 크기 검사이며 기기의 앱 전환 검사를 대신하지 않는다. 임시 viewport를 원복하고 시작 화면으로 정리했다.
- 미완료: 머니 스터디카페·해냄 저금통·우리 아이 지킴이의 공식 기능 직접 URL, 가족 보안 지킴이 청소년 정확한 가입 조건, 새 HTTPS 웹에서 iPhone 앱 왕복·미설치/비로그인. 대체 후보는 `TOSS_LINKS.md`에 제안으로 기록했다. 공식 안내 페이지를 기능 직접 연결 완료로 계산하지 않는다.
- 별도 읽기 전용 코드 리뷰: Critical/Important/Minor 없음. 검토자가 관련 15개 테스트·TypeScript·diff 공백 검사를 독립 실행해 통과했다. 실제 기기 실행·계정별 이용 자격은 사용자 증거 이상의 확인으로 취급하지 않았으며, 전체 6유형 연결 완료로 확대하지 않았다.

## 2026-12-02 기본 결과의 내 소비 카드 제거

- 후속 요청에 따라 유형이 정해지지 않은 기본 기록 요약에서 ‘돈 관리 돌아보기 · 내 소비’ 박스를 제거했다. 유형별 추천과 더 알아보기의 내 소비 항목은 유지한다.
- `npm run check`: 기존 테스트 37/37, TypeScript, Vite 빌드 통과. 현재 번들은 `/assets/index-Ckf1boXK.js`다.
- 공개 미리보기를 새로고침하고 시작 → 중간 종료 → 결과 → 더 알아보기 → 결과 복귀를 직접 눌렀다. 기본 결과에 해당 박스가 없고 지킴이 영역이 이어지며, 더 알아보기에는 내 소비 항목이 남아 있음을 확인했다.

## 2026-12-02 결과 하단 버튼 복원과 바로 시작

- 현재 결과 컴포넌트에는 공유하기가 없었고 재시작은 긴 본문 끝에 배치되어 있었다. 공유하기·다시 체험하기를 하단에 고정하고 실제 바 높이만큼 스크롤 여백을 확보했다. 더 알아보기에서는 고정 바를 숨긴다.
- 시작 전 `ConsentSheet`를 제거했다. 테스트 시작 버튼은 설정 응답을 기다리지 않고 바로 새 세션을 시작한다. AI 활성화 환경에서는 첫 화면의 기본 해제된 선택 동의로 전송 여부를 결정하며, 새 참가자가 이전 동의를 이어받지 않는다.
- 공유하기는 체험 시작 URL만 전달한다. 쿼리·리포트 해시·개인 선택 기록은 포함하지 않는다. [Web Share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) 호출을 우선하고, 지원되지 않거나 실패하면 [클립보드 복사](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText), 그마저 실패하면 직접 복사할 수 있는 입력란을 표시한다. 취소 시에는 복사하지 않는다.
- 새 동작 5개 테스트의 실패를 먼저 확인했다. 기존 재시작 테스트를 모달 대신 인라인 동의 흐름으로 갱신한 뒤 최종 `npm run check`: **42/42**, TypeScript와 Vite 빌드 통과. 공유 페이로드·취소·실패·직접 시작·동의 기본값과 기존 토스 이동/기록 복원 회귀 검사를 포함한다.
- 공개 웹에서 재시작 → 시작 버튼 1회 → 즉시 60초/10,000원 게임 → 숫자 1/500원/결과 확인 → 중간 종료 → 리포트 → 더 알아보기 → 결과 복귀 → 재시작을 눌렀다. 알림창 없음, 브라우저 오류 로그 없음.
- 360×640에서 공유 버튼 y524–572, 재시작 y580–628. 390×844에서 공유 y728–776, 재시작 y784–832. 두 크기 모두 가로 넘침 없음. 맨 아래까지 스크롤하면 본문 마지막 줄과 고정 바 사이에 약 32px가 남아 가려지지 않는다. 임시 viewport를 원복했다.
- 브라우저에서 공유 버튼의 시스템 공유 API 호출은 확인했지만, 인앱 브라우저의 네이티브 공유 선택창은 자동화로 검사할 수 없었다. 실제 iPhone 공유창과 대상 앱 전달은 미검증이며, 자동 테스트의 API 경계 검증과 구분한다. 공유 대상에게 메시지는 보내지 않았다.
