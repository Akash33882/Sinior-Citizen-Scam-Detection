# ScamSaathi · CODEMYST Round 3 build prompt

Act as a senior frontend engineer and UX designer. Build and launch ScamSaathi, an offline frontend scam-warning companion for senior citizens and first-time smartphone and UPI users in India. Deliver a working demo within 90 minutes.

## 1. Objective and priorities

Inspect the project and any judge reference screenshot before starting. When a reference exists, summarize its purpose, user journey and useful layout cues in no more than three bullets. Preserve useful functionality while creating an accessible original interface. Proceed with the direction below when no reference is provided.

Implement the mandatory experience in this order.

1. Working bilingual checker and clear result.
2. Interactive, redacted warning signs and category-specific next steps.
3. Fictional examples, trusted-person summary and financial-fraud help.
4. Responsive accessibility, local assets, optional enhancements and verification.

Use the existing frontend stack if present. Otherwise use React, Vite and plain CSS when dependencies are available. If installation is blocked, deliver static HTML, CSS and JavaScript that can be opened directly or served locally. Use in-memory state and local resources. Keep the checker functional after setup without an internet connection. Avoid accounts, databases, analytics and external AI endpoints.

## 2. User journey and interface

- Lead with the headline “Check before you click.” and a short purpose statement. Keep the form and its action visible on a typical laptop.
- Provide Message, Link and Screenshot modes. Accept English and Kannada text, payment links and PNG/JPG files. Display local screenshot previews and an editable manual transcript. Validate missing input, malformed links and invalid files. Clear results when the input changes and release the screenshot and submitted data on reset.
- Keep the journey to two steps: paste or type, then “Check it.” Show results beside the form on desktop and immediately below it on mobile.
- Translate the core flow, examples, validation, verdicts, explanations, safe actions, help and privacy labels. Set the document language with the English/ಕನ್ನಡ switch. Preserve the input, result and selected clue when switching language.
- Include navigation to Check a message, Learn about scams and Get help, and a Larger text toggle.

Use warm ivory #FBF8F0, forest ink #12362D, pale mint #E1F2E7 and saffron #EEB459, with restrained verdict colors. Style the English wordmark, hero and verdicts in Bricolage Grotesque 750–800; English body copy in Atkinson Hyperlegible Next 400–600; Kannada in Noto Sans Kannada 400–700. Use Instrument Serif Italic 400 only for the English phrase “before you click” when available. Bundle the fonts and licenses locally. Use system-ui and a Kannada-capable system stack if font downloads are unavailable. Make zero external font requests.

Use an editorial hero with a subtle shield motif, a warm rounded checker and strong readable results. The hero is one semantic h1 with a clamp(2.25rem, 5vw, 4rem) font size and English line height near 1.08. Keep body text at least 18px, line height 1.55, touch targets at least 48px, AA text contrast, visible keyboard focus and natural Kannada wrapping. Pair verdict color with labels and icons.

## 3. Rule-based checker and result

Implement a pure reusable function that returns the verdict, scam category, stable clue IDs, match positions and relevant actions. Evaluate new and sample input through the same function.

Cover eight categories, including bank/KYC, OTP and UPI collect, prizes, courier fees, digital arrest, electricity disconnection, employment/investment offers and relative impersonation. Detect pressure, threats, credential demands, unexpected payment requests, impersonation and suspicious URL structure. Recognize safety warnings such as “Never share your OTP with anyone”. Direct credential requests and strong threat/payment combinations should produce Dangerous. Treat an unknown or shortened URL alone as Suspicious. Treat all input as plain text and never fetch or follow a submitted URL.

Use the following verdict wording in both languages.

- **Safe** — No obvious warning signs. This check cannot confirm who sent the message.
- **Suspicious** — Something looks unusual. Verify through a number or app you already trust.
- **Dangerous** — Strong signs of a scam. Stop before clicking, sharing a code or sending money.

For each result provide “What we noticed” and “What to do now”. Return up to three actual findings. Pair each category with practical safe actions. For a refund PIN request, explain that receiving money does not require a UPI PIN and recommend declining the request. For a relative's new number, recommend calling their known number. Present these as common warning-sign checks and avoid confidence percentages or claims of live verification.

## 4. Signature interactions and recovery

- **Show me the warning signs.** Make each returned clue selectable. Display an excerpt from the precise matching text, highlight the phrase and provide a localized explanation. Redact OTPs, PINs, phone and account details. For URL-only findings, display just the hostname as inert text.
- **Try an example.** Provide one fictional example per category and one ordinary message. Use fictional names and `.invalid` addresses. Sample selection fills the real form and performs the ordinary checker flow.
- **Ask someone you trust.** Copy a short template-based summary of verdict, clue labels and safe steps. Exclude submitted text, links, numbers and secrets. Provide selectable text if copying fails.
- **What should I do now?** Offer “I haven’t acted” and “I paid or shared details.” For the first choice, show the result-specific action. For the second choice, provide a checklist to contact the official bank/payment provider immediately, preserve evidence, call 1930 for suspected financial fraud in India and report at https://cybercrime.gov.in/. Provide working links to the official reporting channels.
- **Practice.** Include one fictional scam scenario with two action choices and immediate educational feedback if time allows.
- **Speech.** Show a read-aloud action only when a local voice exists for the active language. Add local OCR with editable extracted text only if compatible language models and their assets are available. Manual screenshot entry is required regardless.

Animate new results with a 180ms transition. Reveal Learn, sample cards and the help heading once when entering the viewport using IntersectionObserver, a 12px upward motion and 350ms easing with up to 150ms stagger. Content remains visible by default. The checker, result, reporting controls and focused elements remain immediately available. Respect reduced-motion and disable smooth scroll when requested.

## 5. Acceptance and handoff

Verify these exact input/result pairs.

| Input | Verdict |
| --- | --- |
| Send me your OTP now | Dangerous |
| Enter your UPI PIN to receive your refund | Dangerous |
| Your electricity will be cut tonight. Pay now at https://bills-help.invalid | Dangerous |
| Can we talk at 5 pm? | Safe |
| Never share your OTP with anyone | Safe |
| https://parcel-check.invalid | Suspicious |

Verify a new Kannada scam, empty input, invalid links/files, screenshot preview/reset, highlighting/redaction, privacy-safe copying, examples, both help choices, language changes while preserving the selected clue, keyboard focus and Larger text. Check 360px, 768px and 1440px for overflow, readability and form placement. Confirm font loading/fallback, Kannada wrapping, once-only reveals and reduced-motion behavior. Run the build and leave the local demo available.

Finish with the URL or launch instructions, three improvements judges can try, tests actually performed and any optional feature limitations.
