# ScamSaathi implementation plan

## Product scope

ScamSaathi helps older adults and new digital-payment users in India pause, check suspicious messages and choose a practical next action. The demo prioritizes comprehension, privacy and safe behavior. The initial implementation used the static fallback authorized in the master prompt. The subsequent update added locally installed OCR and speech engines while retaining the static frontend.

## Technical design

| Area | Approach |
| --- | --- |
| App shell | Semantic HTML, local CSS, system fallback fonts and responsive grid. |
| Input | Dedicated message, link and screenshot modes with memory-only state, automatic English/Kannada OCR, editable recognized text and explicit reset. |
| Detection | `src/checker.js` exports deterministic English/Kannada pattern rules, link parsing, severity, category selection and redacted excerpts. |
| Content | `src/content.js` contains bilingual interface text, explanations, eight scam categories, prevention tips and examples. |
| Interaction | `src/app.js` coordinates language, input, result, screenshot, safe copy, practice, help, speech and scroll reveals. `src/local-media.js` manages cancellable browser workers for OCR and speech. |
| Launch | `server.js` serves the static assets and local OCR/speech dependencies on loopback. `index.html` also supports basic checks when opened directly. |
| Validation | Node's built-in test runner executes verdicts, Kannada cases, examples, link validation, redaction, actual OCR of both languages and Kannada speech generation. |

## Implementation sequence

| Stage | Deliverable | Target time |
| --- | --- | --- |
| 1 | Offline shell, typography and accessible checker | 15 min |
| 2 | Reusable detector, result layout and redacted clues | 25 min |
| 3 | Kannada localization, fictional examples and trust summary | 15 min |
| 4 | Screenshot preview, help flow, practice and motion | 15 min |
| 5 | Regression tests, responsive browser verification, documentation | 20 min |

## Verification targets

- Exact requested verdicts, additional Kannada scam and safety messages, all 18 sample variants.
- Malformed URLs and missing input, local screenshot recognition and reset, no network requests to submitted content.
- Actual rule-based highlights, masked details, localized explanations and safe summaries.
- Both help choices, official fraud-reporting links, a practice challenge and local speech playback.
- Keyboard access, visible focus, Larger text, narrow/mobile/tablet/wide layouts and reduced motion.

## Intentional implementation choices

- The static frontend requires no bundler. Initial dependency installation provides Tesseract.js, English and Kannada language models, and eSpeak NG. `npm run build` checks syntax. After setup all assets are served locally.
- System font fallbacks are used because the font source could not be reached. Kannada uses the installed Kannada-capable font stack. No third-party font requests occur.
- Screenshot OCR automatically extracts both languages using Tesseract.js. The editable transcript remains available for corrections and OCR failures. The speech feature selects a local browser voice or synthesizes offline audio with eSpeak NG.
- The checker has a limited rule vocabulary. Free-form input can be checked, but a warning-sign result cannot authenticate the sender or prove that a message is legitimate.

## Safety references

- [NPCI fraud awareness guidance](https://www.npci.org.in/fraud-awareness) for UPI PIN use when authorizing payments.
- [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/) for reporting and 1930 financial fraud support.

## Verification results

- `npm test` passed all 19 tests, including all six specified verdicts, Kannada text, the English and Kannada versions of all nine fictional samples, URL validation, UPI payment links, privacy redaction, the bank-lock screenshot scenario, actual bilingual OCR and Kannada WAV synthesis.
- `npm run build` passed all JavaScript syntax checks. The app launched successfully in Brave from the local loopback server and directly from `index.html`.
- Browser checks confirmed the 360px English and Kannada layouts, the 768px tablet layout and the 1440px desktop grid. The short-height desktop view showed the complete Check it action without scrolling.
- Verified a dangerous electricity message, interactive clue selection, masked excerpts, a live language switch preserving the result and clue, a fictional refund sample, unknown-link verdict, UPI payment-link verdict with the payee omitted from the excerpt, empty and malformed input, invalid file feedback, local PNG preview and transcript, reset, summary copy, larger text, both help choices and practice feedback.
- Observed scroll reveals and immediate visibility with reduced-motion emulation enabled. In the updated browser demo, Kannada playback showed the active audio indicator and was stopped using the localized read-aloud control.
- The automatic OCR workflow was verified in Brave with the user's example bank scam image and a synthetic Kannada OTP screenshot. Replacing the image cleared the previous result and read the new image. The bank example produced Dangerous with a shortened-link and account-lock finding.
- Font downloads were unavailable. Brave's rendered-font inspection confirmed local Segoe UI Black for the English hero and Nirmala UI Bold for the Kannada hero. The app permits connections only to its own origin for packaged models and workers. Uploaded images and generated speech remain inside the browser.
