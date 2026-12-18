# ScamSaathi

An offline bilingual scam-warning companion for senior citizens and new smartphone or UPI users in India.

## Launch

Run the local server with Node.js to enable screenshot recognition and offline speech.

```sh
npm ci
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). The initial dependency setup downloads the OCR and speech packages. Subsequent launches work offline. The app uses local assets and memory-only state. Opening [index.html](index.html) directly still supports the basic checker.

## Verify

```sh
npm test
npm run build
```

## Demonstrate

1. Check “Enter your UPI PIN to receive your refund.” Select the warning sign to inspect the highlighted, redacted excerpt and safe next step.
2. Switch to ಕನ್ನಡ while the result is visible. Try the relative impersonation and ordinary-message examples to compare outcomes.
3. Copy the trusted-person summary, then open the help section and choose “I paid or shared details.”

Screenshot mode automatically extracts English and Kannada text from local PNG/JPG images using [Tesseract.js](https://github.com/naptha/tesseract.js). Review or correct the recognized text before checking. The read-aloud button uses a matching local browser voice when available and otherwise uses the bundled [eSpeak NG engine](https://github.com/ianmarmour/espeak-ng.js) for English or Kannada. Stop reading at any time. All submitted data stays in memory and clears on reset. The site uses system fonts.

## Project documents

- [Master prompt review](docs/Prompt-Review.md)
- [Refined master prompt](docs/Refined-Master-Prompt.md)
- [Technical implementation plan](docs/Implementation-Plan.md)
