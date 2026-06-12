# Chord Visualiser

A voice-controlled guitar chord viewer to keep open while you play. Say a chord name out loud — "E minor seven", "C sharp major", or just "G" — and it instantly shows the main fingerings for that chord. Hands never leave the guitar.

Everything runs locally: speech recognition is an offline WASM build of Vosk constrained to a chord-name vocabulary, so it's fast, accurate for this domain, and ignores guitar noise.

## How it works

- **Speech**: [vosk-browser](https://github.com/ccoreilly/vosk-browser) (WebAssembly Vosk) with the small English model, running in the renderer. The recogniser is grammar-constrained to chord words only (`a`–`g`, `sharp`, `flat`, `minor`, `seven`, `sus`, …), with `[unk]` absorbing everything else.
- **Chords**: [@tombatossals/chords-db](https://github.com/tombatossals/chords-db) provides voicings (frets, fingers, barres) for 2069 guitar chords, rendered with a small custom SVG component.
- **App**: Electron + React + TypeScript via electron-vite.

You can also type a chord (e.g. `Em7`, `C#maj7`) in the box at the bottom right, and click recent chords to recall them.

## Development

```bash
npm install     # also downloads the Vosk model (~40 MB) into src/renderer/public/models/
npm run dev     # launch the app (grant mic access when prompted)
npm test        # chord-parser unit tests
npm run lint
npm run typecheck
```

`scripts/cdp.mjs` is a dev helper for driving the app over the Chrome DevTools Protocol when started with `npm run dev -- -- --remote-debugging-port=9222` (`screenshot <path>` / `eval <expr>`).

## Packaging

```bash
npm run build:mac
```

The mic usage description for macOS is configured in `electron-builder.yml`.
