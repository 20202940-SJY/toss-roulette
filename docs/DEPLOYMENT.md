# 2026-12-04 Groq 전환

현재 제공업체는 Groq입니다. `GROQ_API_KEY`, `GROQ_MODEL=openai/gpt-oss-20b`를 사용합니다. 아래 OpenAI 관련 내용은 이전 배포 기록입니다. 현재 설정 및 활성화 절차는 [GROQ_SETUP.md](GROQ_SETUP.md)를 따릅니다.

# Render 배포 준비

현재는 배포 설정과 로컬 검증을 준비한 상태다. 2026-12-02에 iPhone Safari 접속을 위한 임시 HTTPS 미리보기를 열었다. Git 원격 저장소는 [20202940-SJY/toss-roulette](https://github.com/20202940-SJY/toss-roulette)의 공개 `main` 브랜치로 연결했다. 정식 호스팅 계정, 고정 공개 주소, 운영 OpenAI 키, 공유 Redis는 아직 연결되지 않았다. 공개 출시와 공개 웹에서의 iPhone 앱 복귀 검증은 미완료다. Android 실기기 검증은 사용자 요청으로 제외했다.

## iPhone 임시 HTTPS 체험

- 체험 주소: https://governor-voting-castle-bunny.trycloudflare.com/
- 최초 연결 소스: `d74fcd33651d962374ae6c58878f6060841240d3`. 이후 사용자 요구에 따라 일반 앱 진입을 제거하고 기능 직접 연결만 허용했다. 현재 제공 번들은 `/assets/index-D8wLp9TN.js`다. 후속 코드와 검증은 Git 이력 및 `VERIFICATION.md`에 기록한다.
- Cloudflare Quick Tunnel이 로컬 8791 포트의 Node 서버만 연결한다. 기존 Mac 미리보기 8789 포트는 유지한다.
- 미리보기 서버의 `APP_ORIGIN`은 위 HTTPS 원점과 정확히 일치한다. `.env.local`을 읽지 않으며 AI·공개 전송 플래그는 false, API 키·Redis 환경변수는 비워서 실행했다.
- Mac의 인터넷 연결, Node 서버와 터널 프로세스가 실행 중일 때만 사용할 수 있다. 터널을 다시 만들면 주소가 바뀌므로 기존 QR도 교체한다. 상시 공개 배포 주소가 아니다.
- `artifacts/mobile-web/iphone-web-qr.png`는 체험 시작 주소의 QR이다. 기존 `toss-family-qr.png`는 토스 가족 보안 지킴이 직접 연결용으로 용도가 다르다.
- 실제 iPhone에서는 Safari로 열어 체험 → 결과 → 더 알아보기 → 가족 보안 지킴이 → Safari 복귀를 확인한다. 토스 기능 링크 자체의 기존 iPhone 성공 확인과 이번 HTTPS 체험의 왕복 확인은 별도다.

[Cloudflare Quick Tunnels 공식 문서](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)에 따라 계정 없는 테스트용 연결을 사용했다. Node 서버와 분석 API를 유지하며 정식 배포는 아래 Render 절차로 진행한다.

## 첫 HTTPS 미리보기

1. 사용자의 GitHub 저장소에 이 프로젝트 소스를 올리고 Render 계정에서 연결한다. `.env.local`이나 키를 업로드하지 않는다. 저장소 루트는 `roulette-web` 프로젝트 파일이 있는 위치여야 한다.
2. Render의 New → Blueprint에서 저장소의 `render.yaml`을 선택하거나, New → Web Service에서 아래 설정을 입력한다. 계정 생성·약관·요금제 선택은 사용자가 진행한다.
3. `APP_ORIGIN`에 생성될 서비스의 정확한 HTTPS 원점을 입력한다. 예: `https://실제서비스명.onrender.com` (끝의 `/` 없음). 임의의 예시 주소를 그대로 쓰지 않는다.
4. 배포가 끝나면 `/api/health`와 아래 HTTP 검사를 확인한다. 공유할 URL/QR에는 루트 HTTPS 주소만 넣고 세션·유형·기록을 넣지 않는다.

| 설정 | 값 |
|---|---|
| Runtime | Node 24.14.1 (로컬 검증 버전) |
| Build | `npm ci --include=dev && npm run build` |
| Start | `npm start` |
| Health check | `/api/health` |
| Plan | `free` 미리보기 후보. 유료 자원 생성 없음 |
| Region | Singapore |
| Auto deploy | off — 검증한 버전을 수동 배포 |
| `NODE_ENV` | `production` |
| `APP_ORIGIN` | 실제 HTTPS 원점 |
| `PORT` | Render가 제공한 값 사용 |

`tsx`는 시작 시 필요한 런타임 의존성으로 포함했다. 빌드에는 TypeScript/Vite 등 개발 의존성이 필요해 `--include=dev`를 명시했다. 정적 `dist/`만 올리는 Static Site로 배포하면 분석 API가 없다. 미리보기 기본값은 AI 꺼짐이며, 체험과 기본 기록 요약·이미지·웹 안내는 사용할 수 있다. 무료 서비스의 콜드 스타트는 실기기 테스트에서 확인한다.

[Render Node 배포 문서](https://render.com/docs/deploy-node-express-app), [Blueprint 설정](https://render.com/docs/blueprint-spec)

## AI를 연결할 때

서버 환경변수에만 `OPENAI_API_KEY`, `OPENAI_MODEL`, `REDIS_REST_URL`, `REDIS_REST_TOKEN`을 설정한다. 현재 저장소의 모델 기본값은 `gpt-6.2-sol`이며 실제 프로젝트 접근 권한과 응답 계약은 아직 검증하지 않았다. 모델이 제공되지 않으면 실제 사용 가능한 모델을 계약 테스트로 평가한 뒤 설정한다.

Redis는 현재 어댑터가 사용하는 HTTPS REST + Lua 명령을 지원해야 한다. Render Key Value의 Redis 접속 URL을 REST 주소 대신 넣으면 안 된다. 예시는 [Upstash REST](https://upstash.com/docs/redis/features/restapi)이며, 계정·요금제는 별도로 결정한다.

1. 서버 환경에서 `npm run test:ai`를 실행한다. 합성 기록 한 건으로 모델 권한, Structured Outputs, 10초 제한을 확인한다. 실제 사용자 기록·키는 출력하지 않는다.
2. 별도 검증 Redis에서 동시 동일 키 요청의 중복 방지, 결과 15분·중복 마커 24시간, 하루/동시 상한을 확인한다. 운영 저장소의 키를 임의로 삭제하거나 운영 예산을 소진해 검사하지 않는다.
3. 연령·동의 및 데이터 처리 안내의 운영 조건이 준비되면 `AI_ANALYSIS_ENABLED=true`, `PUBLIC_AI_POLICY_APPROVED=true`로 켠다. 키·동의 플래그·공유 저장소 중 하나라도 없으면 운영 서버는 AI를 비활성화한다.

호출 상한 기본값: `AI_DAILY_REQUEST_LIMIT=100`, `AI_MAX_CONCURRENCY=3`. 프록시 IP 전달 계약을 아직 검증하지 않아 서버는 forwarded 헤더를 신뢰하지 않는다. 여러 방문자가 같은 분당 제한을 공유할 수 있으므로 소수 검증용 미리보기로 유지한다. 공개 모집 전 실제 프록시 계약과 위조 헤더 방어를 별도 확인한다.

## 검증과 롤백

```sh
npm run check
# 아래 두 값은 실제 배포 원점으로 바꾸세요.
SMOKE_BASE_URL=https://실제서비스명.onrender.com SMOKE_APP_ORIGIN=https://실제서비스명.onrender.com npm run test:http
```

HTTP 검사는 HTML/번들/JPEG, 리퍼러 비전송, 설정, 기록 부족·옵트아웃·AI 비활성 기본 요약, 잘못된 Origin·본문 제한을 확인한다. 외부 AI는 호출하지 않는다. 실제 모델 오류·시간 초과는 분석기 단위 테스트에서 제어된 provider로 확인하고, 실제 OpenAI 연결은 `test:ai`로 별도 확인한다.

첫 배포 전 기준 커밋은 `5e6068010b65b1584120fd536b6c7db7dfac2e28`이다. 이는 A안·새 링크 정책 적용 전 버전이므로 공개 앱 연결을 검증한 릴리스로 취급하지 않는다. 첫 HTTPS 검증을 통과하면 그 커밋 SHA와 주소를 아래에 기록하고 Render의 해당 배포로 롤백한다. AI 문제는 플래그를 false로 바꿔 기본 요약으로 운영할 수 있다.

| 배포 기록 | 상태 |
|---|---|
| 공개 URL | 위 임시 HTTPS 주소 발급, 고정 운영 주소는 미발급 |
| 검증한 릴리스 SHA | 최초 임시 미리보기 `d74fcd33651d962374ae6c58878f6060841240d3`, 후속 송금 알림 수정은 Git 이력 참조. 정식 배포는 없음 |
| OpenAI 실제 호출 | 키 미설정으로 미실행 |
| Redis 실제 통합 | 미연결 |
| iPhone 실제 앱 이동 | `TOSS_LINKS.md`에서 관리 |

소스 전달용 ZIP은 검증 커밋에서 `git archive --format=zip --output=artifacts/roulette-web-source.zip HEAD`로 만든다. Git 추적 파일만 포함되며 `.env.local`, `node_modules`, 다운로드·브라우저 기록은 포함하지 않는다. 배포 승인 전에는 자동으로 원격에 푸시하지 않는다.
