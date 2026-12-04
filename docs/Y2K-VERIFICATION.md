# Y2K web presentation — 2026-12-04

Reference: Figma Make `20HLH9gdVUAJp3lOAoI0lV`, Y2K v3. Port the navy/star backdrop, pink/blue wheel and choices, pale cards, periwinkle primary actions and side-by-side report actions into the existing web. Preserve its educational copy, 24px multipliers, analysis evidence/consent rules and feature-specific Toss navigation rather than importing the prototype's classification or links.

Implementation is a presentation stylesheet plus component styling and artwork palette updates. Internal red/black selection IDs and probabilities remain unchanged; displayed color names now match pink/blue. Miss clouds/rain/lightning remain; the full-screen rectangular tint is removed. Existing reduced-motion rules remain effective. Fixed report actions keep the ResizeObserver-measured content spacer.

Browser checks on the actual local web (not the Figma preview):

| Viewport | Start button | Game confirmation | Report share/restart |
| --- | --- | --- | --- |
| 360×640 | y568–624 | y578.5–628 | y580–628 |
| 390×844 | y772–828 | y778–830 | y784–832 |

Both sizes: full wheel visible; game document height equals viewport height; no scroll needed for number/color + amount + confirmation. Executed both modes at each size. Report More → back → restart worked. Report buttons have equal widths and 48px height. No horizontal overflow detected. These are browser viewport checks, not a new physical iPhone app-link verification.

Existing 42-test suite and TypeScript/Vite build pass, covering analysis evidence, opt-in, unavailable results, session settlement and verified Toss destinations. No changes to server, domain analysis, session logic, or Toss modules. Live paid AI requests and external app launches were not needed for this presentation change.
