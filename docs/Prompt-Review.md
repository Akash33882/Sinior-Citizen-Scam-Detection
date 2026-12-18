# ScamSaathi master prompt review

The supplied prompt has a clear audience, a useful two-step journey, concrete visual guidance and testable scam scenarios. It already sets an appropriate expectation for a hackathon prototype by defining a rule-based quick check. It also asks for a useful explanation of each detected clue and practical reporting actions.

## Improvements

| Issue | Clarified requirement |
| --- | --- |
| Multiple typography and animation sections repeat earlier directions. | Consolidate the visual system, font fallbacks, motion requirements and responsive acceptance criteria. |
| The checker has several possible features competing for the 90-minute budget. | Make the bilingual checker, explanation, privacy and help flow mandatory. Treat OCR and local speech as conditional enhancements. |
| A rule-based verdict could appear more definitive than its evidence. | Define stable clue IDs, explicit severity logic, category guidance and the required qualifying text with every verdict. |
| Safety advice can appear in text submitted for checking. | Require a regression test for negated credential-sharing instructions and other ordinary messages. |
| Link handling, screenshots and copied summaries involve different privacy concerns. | Require inert URLs, validated local image previews, reset behavior, redacted excerpts and summaries generated exclusively from localized templates. |
| Visual verification could be skipped under time pressure. | Set a specific acceptance checklist covering responsive sizes, Kannada wrapping, keyboard controls, motion and feature states. |

The [refined prompt](Refined-Master-Prompt.md) preserves the original goals and prioritizes the work in a single place.
