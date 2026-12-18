# ScamSaathi implementation plan

## Product scope

ScamSaathi helps older adults and new digital-payment users in India pause, check suspicious messages and choose a practical next action. The demo prioritizes comprehension, privacy and safe behavior. The current workspace was empty and the package registry and font host were unreachable, so the implementation uses the static fallback authorized in the master prompt.

## Technical design

| Area | Approach |
| --- | --- |
| App shell | Semantic HTML, local CSS, system fallback fonts and responsive grid. |
| Input | Dedicated message, link and screenshot modes with memory-only state and explicit reset. |
| Detection | `src/checker.js` exports deterministic English/Kannada pattern rules, link parsing, severity, category selection and redacted excerpts. |
| Content | `src/content.js` contains bilingual interface text, explanations, eight scam categories, prevention tips and examples. |
| Interaction | `src/app.js` coordinates language, input, result, screenshot, safe copy, practice, help, speech and scroll reveals. |
| Launch | `server.js` serves only the static assets on loopback. The same `index.html` also works directly. |
| Validation | Node's built-in test runner executes the specified verdicts, Kannada cases, examples, link validation and redaction regressions. |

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
- Malformed URLs and missing input, local screenshot preview and reset, no network requests to submitted content.
- Actual rule-based highlights, masked details, localized explanations and safe summaries.
- Both help choices, official fraud-reporting links, a practice challenge and local-voice availability.
- Keyboard access, visible focus, Larger text, narrow/mobile/tablet/wide layouts and reduced motion.

## Intentional implementation choices

- The static build has zero package dependencies and requires no bundler. `npm run build` performs the syntax checks needed for the shipped assets.
- System font fallbacks are used because the font source could not be reached. Kannada uses the installed Kannada-capable font stack. No third-party font requests occur.
- Screenshot OCR is a conditional feature. The required editable manual transcript and local preview provide the full checker flow without a network or model download.
- The checker has a limited rule vocabulary. Free-form input can be checked, but a warning-sign result cannot authenticate the sender or prove that a message is legitimate.

## Safety references

- [NPCI fraud awareness guidance](https://www.npci.org.in/fraud-awareness) for UPI PIN use when authorizing payments.
- [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/) for reporting and 1930 financial fraud support.

## Verification results

- `npm test` passed all 16 tests, including all six specified verdicts, Kannada text, the English and Kannada versions of all nine fictional samples, URL validation, UPI payment links and privacy redaction.
- `npm run build` passed all JavaScript syntax checks. The app launched successfully in Brave from the local loopback server and directly from `index.html`.
- Browser checks confirmed the 360px English and Kannada layouts, the 768px tablet layout and the 1440px desktop grid. The short-height desktop view showed the complete Check it action without scrolling.
- Verified a dangerous electricity message, interactive clue selection, masked excerpts, a live language switch preserving the result and clue, a fictional refund sample, unknown-link verdict, UPI payment-link verdict with the payee omitted from the excerpt, empty and malformed input, invalid file feedback, local PNG preview and transcript, reset, summary copy, larger text, both help choices and practice feedback.
- Observed scroll reveals and immediate visibility with reduced-motion emulation enabled. The local English speech action was available in the test browser; the Kannada action was hidden because no matching offline voice was exposed. Speech playback itself was not exercised.
- Font downloads were unavailable. Brave's rendered-font inspection confirmed local Segoe UI Black for the English hero and Nirmala UI Bold for the Kannada hero. OCR is deferred in favor of manual transcription. The app uses a no-connect content security policy; a developer-tools discovery request was blocked by that policy as intended.
