# Junior Cycle Spanish · Personalised Learning Programme

Browser-based learning pilot for Junior Cycle Spanish. The module library contains the full curriculum map. All eleven modules have a five-stage sequence.

- Run `python3 -m http.server 8765` from this directory for local preview.
- Run `npm test` for catalogue, routing, scoring, privacy and audio checks. When installed, ffprobe adds an MP3 verification.
- `js/catalogue.mjs` defines generic modules and variants. `js/journey.mjs` validates the ordered route and computes progress. `js/lesson.mjs` renders the five lesson stages. `js/l01.mjs` and `js/clips.mjs` supply the pilot content.
- Personal journey fragments use `#/journey?plan=module~variant,module~variant`. Each identifier must exist in the catalogue. Keep any distribution list in the institution’s private workspace.
- Sixteen static audio packs hold original MP3s generated with ElevenLabs. Clips play locally from the downloaded site assets without a provider call.
- Progress is per browser. The journey uses tab storage first and can be saved on a personally used device. The progress panel can copy or download a plain-text summary for private submission.

## Add a module

Add its objectives and variants to the catalogue, then register a renderer with its own activity bank, checkpoints and progress rules. Test that checkpoint items are separate from practice, keep real personal plans out of test fixtures, and publish only generic materials.
