# Groq 무료 플랜 설정

2026-12-04: OpenAI 제공업체에서 Groq로 변경. 6종 관찰 기준과 JSON 결과의 근거 검증, 동의, 중복 방지, 타임아웃, Redis 한도, 토스 기능 연결은 유지한다. 제공업체가 달라져 기존 세션 동의를 재사용하지 않도록 브라우저 세션 키를 v6-groq로 변경했다.

1. https://console.groq.com/keys 에서 가입/로그인하고 Create API Key를 선택한다. 이름은 toss-roulette. Free 플랜에서 모델별 한도를 확인한다. 코드는 계정의 유료 전환을 막는 기능이 없으므로 무료 사용은 계정 요금제에 달려 있다.
2. 로컬 `.env.local`의 GROQ_API_KEY 빈칸에 키를 입력하고 저장한다. VITE_ 접두사를 쓰거나 GitHub/채팅에 키를 올리지 않는다.
3. GROQ_MODEL=openai/gpt-oss-20b 를 유지한다. 모델 이름에 openai가 있지만 호출 대상은 Groq이며 OpenAI 키를 사용하지 않는다.
4. 기존 REDIS_REST_URL과 REDIS_REST_TOKEN도 필요하다. Upstash Connect → REST에서 HTTPS 주소와 일반 Token을 복사한다. Read-only Token은 사용하지 않는다.
5. `npm run test:ai`는 합성 기록 한 건으로 실제 모델 접근과 결과 계약을 검사한다. 무료 호출 한도를 사용한다. 실제 사용자 기록은 보내지 않는다. 키가 없으면 명시적으로 실패한다.
6. 연결 확인 후 기존 동의/운영 조건에 맞춰 AI_ANALYSIS_ENABLED=true와 PUBLIC_AI_POLICY_APPROVED=true를 설정한다. 공개 미리보기는 NODE_ENV=production, 정확한 APP_ORIGIN 및 공유 Redis가 필요하다. .env.local을 읽도록 서버를 재시작해야 한다. 기존 서버는 환경변수를 자동 재로딩하지 않는다.
7. GET /api/config의 aiEnabled가 true인지 확인하고 아이폰에서 새로고침 → AI 분석 선택 동의 → 체험. 기록은 5회 이상이어도 적격 근거가 없으면 유형을 확정하지 않는다.

기본 요청은 strict JSON Schema, 10초 제한, 자동 재시도 없음. 429/실패/거부/불완전 응답은 기본 기록 요약. 유료 모델이나 OpenAI로 자동 전환하지 않는다. 키 미설정 상태에서 46개 테스트와 빌드 통과; 실 API 성공을 의미하지 않는다.

공식 자료:
- https://console.groq.com/docs/quickstart
- https://console.groq.com/docs/structured-outputs
- https://console.groq.com/docs/rate-limits
- https://console.groq.com/docs/your-data
- https://upstash.com/docs/redis/features/restapi
