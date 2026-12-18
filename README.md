# ScamSaathi

An offline bilingual scam-warning companion for senior citizens and new smartphone or UPI users in India.

## Launch

Open [index.html](index.html) directly in a browser, or run the local server with Node.js.

```sh
npm start
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). No installation or package download is required. The app uses local assets and memory-only state.

## Verify

```sh
npm test
npm run build
```

## Demonstrate

1. Check “Enter your UPI PIN to receive your refund.” Select the warning sign to inspect the highlighted, redacted excerpt and safe next step.
2. Switch to ಕನ್ನಡ while the result is visible. Try the relative impersonation and ordinary-message examples to compare outcomes.
3. Copy the trusted-person summary, then open the help section and choose “I paid or shared details.”

Screenshot mode supports local PNG/JPG previews and manual transcription. Local read-aloud support is shown when the browser exposes a matching offline voice. The site uses system fonts because font downloads were unavailable. All submitted data stays in memory and clears on reset.

## Project documents

- [Master prompt review](docs/Prompt-Review.md)
- [Refined master prompt](docs/Refined-Master-Prompt.md)
- [Technical implementation plan](docs/Implementation-Plan.md)
