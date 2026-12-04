# 나의 성향 테스트 · 독립 모바일 웹

Figma Make ‘룰렛 인터랙티브 프로토타입’의 실제 소스를 바탕으로 만든 도박 예방 교육용 모바일 웹입니다. 가상 잔액만 사용하며 결제·입출금 기능은 없습니다.

## 실행

Node.js 24.x (검증 버전 24.14.1).

공개 저장소이므로 로그인이나 초대 없이 소스를 복제할 수 있습니다.

```sh
git clone https://github.com/20202940-SJY/toss-roulette.git
cd toss-roulette
```

```sh
npm ci
cp .env.example .env.local  # 이미 키를 넣었다면 실행하지 마세요.
npm run dev
```

웹: http://localhost:5173 / API: http://localhost:8787

서버 전용 `GROQ_API_KEY`는 로컬 `.env.local` 또는 호스팅 환경변수에 입력하세요. **키에 VITE_ 접두사를 붙이지 마세요.** `.env.local`은 Git에서 제외됩니다.

AI 공개 전송을 활성화하려면 연령·동의 안내 운영 정책을 확정한 뒤 `AI_ANALYSIS_ENABLED=true`, `PUBLIC_AI_POLICY_APPROVED=true`를 설정하고 서버를 재시작합니다. 두 값 중 하나라도 false면 UI에서 AI 전송을 제안하지 않습니다. 사용자에게 키를 요청하지 않습니다.

## AI 연결 검증

```sh
npm run test:ai
```

실제 사용자 데이터 없이 합성 기록 1건만 Groq로 보내 검증합니다. 키가 없으면 실패 이유만 표시하고 키/원본 기록은 출력하지 않습니다. 모델은 `GROQ_MODEL=openai/gpt-oss-20b`, Groq Chat Completions + strict Structured Outputs를 사용합니다. 자동 재시도·유료 API 대체는 없으며 무료 한도 초과 시 기본 기록 요약으로 돌아갑니다. 무료 여부는 Groq 계정 요금제에 따릅니다. 설정은 [Groq 안내](docs/GROQ_SETUP.md)를 참고하세요.

## 구현한 흐름

시작 버튼 → 바로 60초 체험 → AI 또는 기본 기록 요약 → 접힌 상세 기록(6축 빈도, 두 장면) → 토스 추천 → 더 알아보기 → 돌아가기/재시작. AI가 활성화된 경우에만 시작 화면에서 선택 동의를 받으며 별도 알림창은 없습니다. 결과 하단에는 공유하기와 다시 체험하기가 고정됩니다. 공유는 세션 정보가 없는 체험 시작 링크를 사용합니다. 마지막 결과는 고정되며 재분석 버튼은 없습니다.

- 룰렛 결과는 매 제출 시 한 번만 독립 추첨합니다. 피그마의 고정 시퀀스는 기존 회귀 테스트만 사용합니다.
- 유형은 AI 없이 `src/domain/scoring.ts`의 가중치 점수로 정합니다. 5회 미만이면 데이터 부족 화면으로 이동하고, 5회 이상이면 혼합형·판단 보류 없이 가장 가까운 유형 하나를 고릅니다. 또래 동조·감정 회피·설문은 제외했습니다.
- 유형별 점수는 "특징이 없는 참여자라면 보였을 횟수"(기준선)보다 실제 행동이 얼마나 많았는지로 계산하고, 기회가 적으면 점수를 줄입니다. 기준선은 추정치이므로 실제 기록이 모이면 `BASELINES`를 평균값으로 바꿉니다.
- AI는 유형을 고르지 않고, 정해진 유형과 그 참여자의 관찰 문장만 받아 결과 카드 설명(2~3문장)을 씁니다. 길이·금지어·URL을 검사하며, 기능 URL은 검증된 코드가 렌더링합니다. 신념·동기를 단정하지 않습니다.
- 축은 확률/위험도가 아닌 행동 횟수/관찰 기회입니다. 기회가 없는 축은 null로 표시하고 다각형을 연결하지 않습니다.
- AI 꺼짐/미동의/실패/시간 초과/잘못된 출력이어도 유형은 그대로이며, 설명만 규칙 기반 관찰 문장으로 대체됩니다.
- 새 세션의 결과를 이전 응답이 덮어쓰지 않습니다. 새로고침 중단 시 자동 재전송하지 않습니다.

A안의 구름·비·번개·동전과 금속 룰렛을 게임 표현 계층에 적용했습니다. 결과 화면의 기존 성향 이미지는 유지합니다. 결과의 상세 펼침, 선택한 축, 결과/더 알아보기 위치는 같은 탭에서 앱 이동·웹 복귀·새로고침 시 복원됩니다.

## 구조

- `src/session.ts`, `components/SessionManager.ts`: 잔액·타이머·보이는 결과·입력 이벤트.
- `src/domain/record.ts`, `analysis.ts`: 서버와 브라우저가 공유하는 기록 검증과 유형 후보.
- `server/analyze.ts`, `openai.ts`, `store.ts`: 응답 검증, 10초 제한, 동일 키/해시 중복 방지, 호출 제한.
- `components/AnalysisReport.tsx`: 결과, 이미지 저장, 상세 토글, 더 알아보기.
- `public/personas/`: 개발 시 한 번 생성한 6유형+중립 이미지. 생성 프롬프트는 `docs/ASSETS.md`.

## 운영 배포

[Render 배포 절차와 환경변수](docs/DEPLOYMENT.md)를 준비했습니다. iPhone Safari에서 확인할 임시 HTTPS 체험 주소와 QR은 해당 문서에 기록했습니다. Mac의 Node 서버와 터널이 실행 중일 때만 열리는 확인용 주소입니다. 고정 운영 주소와 호스팅 계정은 아직 없습니다. `render.yaml`은 AI가 꺼진 무료 미리보기 후보이며 Render 계정 생성·결제·배포를 실행하지 않았습니다.

```sh
npm run check
npm run build
NODE_ENV=production npm start
```

Node를 실행할 수 있는 호스팅이 필요합니다. 정적 `dist/`만 올리면 AI 서버가 없습니다. HTTPS 앞단에서 `PORT`로 연결하고 정확한 공개 주소를 `APP_ORIGIN`으로 설정하세요.

운영 AI에는 `REDIS_REST_URL`/`REDIS_REST_TOKEN`을 사용하는 공유 Redis REST 저장소가 필수입니다. 미설정이면 AI가 꺼집니다. 기본 한도는 하루 100건, 동시 3건, 요청 본문 128KB, 60라운드·600이벤트입니다. 결과 캐시 15분, 중복 방지 마커 24시간. 개발 메모리 저장소는 재시작하면 초기화됩니다. 브라우저 원본 기록은 탭의 sessionStorage, 서버는 원본을 영구 저장/로그하지 않습니다.

운영 프록시의 실제 IP 전달은 배포 인프라에 맞게 설정해야 합니다. 현재는 위조 가능한 forwarded 헤더를 신뢰하지 않아 프록시 뒤 사용자가 동일한 분당 한도를 공유할 수 있습니다. 공개 출시 전 iPhone에서 공개 웹→토스 앱→결과 복귀, 접근성, 연령·동의 정책, 공유 저장소 통합 검증이 필요합니다.

## 토스 연결과 출처

숫자·색상 선택 자체가 실제 금융 기능을 실행하지 않습니다. 사용자가 기능 링크를 누른 경우에만 토스 공식 HTTPS 링크를 엽니다. 일반 앱 홈 열기는 사용자 요청에 따라 주·보조 동작 모두에서 제외했습니다. iPhone에서 기능 도착을 확인한 **내 소비**와 **가족 보안 지킴이**만 앱 버튼으로 제공합니다. Android 실기기 검증은 범위 제외입니다. 분류 유형은 기존 6개를 유지하고 추천 영역만 바꿨습니다. 공식 출처·청소년 조건·미연결 기능의 대체 제안은 [TOSS_LINKS.md](docs/TOSS_LINKS.md)에 있습니다.

- [내 소비·유스카드](https://support.toss.im/faq/3925): 손실 추격·충동 반응·통제 착각형의 지출 확인. 일반 소비 캘린더·분석과 용돈기입장 직접 링크 대신 실제 확인한 내 소비 화면을 엽니다.
- [머니 스터디카페](https://toss.im/service/teenagers)·[해냄 저금통](https://support.toss.im/faq/5627): 패턴 맹신·보상 확대형에 이용 조건과 공식 소개만 표시합니다. **앱 직접 연결은 미완료**입니다. 자극 추구형은 랜덤 보상이 있는 만보기 대신 돈을 걸지 않는 짧은 활동을 안내합니다.
- [우리 아이 지킴이](https://support.toss.im/faq/25724): 결과와 더 알아보기에 독립 영역을 추가했습니다. 유스 자녀·등록된 법정대리인 대상이며 만 14세 미만은 보호자 동의가 필요합니다. **직접 링크 미확보**로 공식 안내와 공식 검색 경로만 제공합니다.
- [가족 보안 지킴이](https://toss.im/tossfeed/article/toss-guide-safety): 같은 독립 영역에서 별도 서비스로 연결합니다. 청소년 가입 조건은 미확인이고 우리 아이 지킴이로 연결된다고 표시하지 않습니다.
- [도박 의심 계좌 송금 알림](https://toss.im/stop-gambling): 더 알아보기의 자동 경고 안내입니다. 켜기 버튼이나 일반 앱 열기로 가장하지 않습니다.
- [토스뱅크 불법도박 계좌 신고](https://www.tossbank.com/stopgambling): 토스뱅크 계좌에 해당.
- [TDS](https://developers-apps-in-toss.toss.im/design/components), [UI/UX](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide), [디자인 도구](https://developers-apps-in-toss.toss.im/design/prepare/design), [UI Kit 라이선스](https://developers-apps-in-toss.toss.im/design/prepare/figma-ui-license): 배치 원칙 참고. 독립 웹에 제한된 TDS 라이브러리를 복제하지 않고 프로젝트 공통 UI로 구현했습니다.
- [Groq Structured Outputs](https://console.groq.com/docs/structured-outputs), [데이터 처리](https://console.groq.com/docs/your-data): 기본 비보관 정책에도 장애 조사·악용 방지 예외가 있습니다.
- [Redis REST API](https://upstash.com/docs/redis/features/restapi): 원자적 Lua 연산을 사용하는 운영 저장소 어댑터.

검증 기록은 `docs/VERIFICATION.md`를 참고하세요.
