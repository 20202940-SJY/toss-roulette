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
