// Turns recognised speech (or typed text) into a chords-db lookup: { key, suffix }.
// chords-db uses a single enharmonic spelling per pitch: C Csharp D Eb E F Fsharp G Ab A Bb B.

export interface ParsedChord {
  key: string
  suffix: string
}

// letter + accidental ('', '#', 'b') -> chords-db key
const KEY_MAP: Record<string, string> = {
  C: 'C',
  'C#': 'Csharp',
  Cb: 'B',
  D: 'D',
  'D#': 'Eb',
  Db: 'Csharp',
  E: 'E',
  'E#': 'F',
  Eb: 'Eb',
  F: 'F',
  'F#': 'Fsharp',
  Fb: 'E',
  G: 'G',
  'G#': 'Ab',
  Gb: 'Fsharp',
  A: 'A',
  'A#': 'Bb',
  Ab: 'Ab',
  B: 'B',
  'B#': 'C',
  Bb: 'Bb'
}

// Spoken quality phrase (normalised, space-joined) -> chords-db suffix.
// Order doesn't matter; lookup is exact on the full remaining phrase.
export const SPOKEN_SUFFIXES: Record<string, string> = {
  '': 'major',
  major: 'major',
  minor: 'minor',
  seven: '7',
  'dominant seven': '7',
  'minor seven': 'm7',
  'major seven': 'maj7',
  six: '6',
  'minor six': 'm6',
  'six nine': '69',
  'minor six nine': 'm69',
  nine: '9',
  'minor nine': 'm9',
  'major nine': 'maj9',
  'add nine': 'add9',
  'minor add nine': 'madd9',
  eleven: '11',
  'minor eleven': 'm11',
  'major eleven': 'maj11',
  thirteen: '13',
  'major thirteen': 'maj13',
  'sus two': 'sus2',
  'suspended two': 'sus2',
  sus: 'sus4',
  suspended: 'sus4',
  'sus four': 'sus4',
  'suspended four': 'sus4',
  'seven sus': '7sus4',
  'seven sus four': '7sus4',
  'seven suspended four': '7sus4',
  diminished: 'dim',
  'diminished seven': 'dim7',
  augmented: 'aug',
  'augmented seven': 'aug7',
  'augmented nine': 'aug9',
  'seven flat five': '7b5',
  'seven flat nine': '7b9',
  'seven sharp nine': '7#9',
  'nine flat five': '9b5',
  'minor seven flat five': 'm7b5',
  'half diminished': 'm7b5',
  'minor major seven': 'mmaj7',
  'major seven flat five': 'maj7b5',
  'major seven sharp five': 'maj7#5'
}

// Words the recogniser may emit that we fold into canonical tokens.
// With a grammar-constrained recogniser most of these never occur, but they
// make the parser robust to unconstrained input and typed words.
const TOKEN_ALIASES: Record<string, string> = {
  ay: 'a',
  be: 'b',
  bee: 'b',
  see: 'c',
  sea: 'c',
  dee: 'd',
  ee: 'e',
  ef: 'f',
  eff: 'f',
  gee: 'g',
  seventh: 'seven',
  sixth: 'six',
  ninth: 'nine',
  eleventh: 'eleven',
  thirteenth: 'thirteen',
  '7': 'seven',
  '6': 'six',
  '9': 'nine',
  '2': 'two',
  '4': 'four',
  '5': 'five',
  '11': 'eleven',
  '13': 'thirteen'
}

const NOTE_LETTERS = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g'])

/** Parse a sequence of spoken words, e.g. "e minor seven" or "c sharp major". */
export function parseSpoken(text: string): ParsedChord | null {
  const tokens = text
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t && t !== '[unk]')
    .map((t) => TOKEN_ALIASES[t] ?? t)

  if (tokens.length === 0) return null

  const letter = tokens.shift()!
  if (!NOTE_LETTERS.has(letter)) return null

  let accidental = ''
  if (tokens[0] === 'sharp') {
    accidental = '#'
    tokens.shift()
  } else if (tokens[0] === 'flat') {
    accidental = 'b'
    tokens.shift()
  }

  const key = KEY_MAP[letter.toUpperCase() + accidental]
  const suffix = SPOKEN_SUFFIXES[tokens.join(' ')]
  if (!key || !suffix) return null
  return { key, suffix }
}

// Typed shorthand -> chords-db suffix (lowercased before lookup, so "Maj7" works).
const TYPED_SUFFIXES: Record<string, string> = {
  '': 'major',
  major: 'major',
  maj: 'major',
  m: 'minor',
  min: 'minor',
  minor: 'minor',
  '-': 'minor',
  '7': '7',
  dom7: '7',
  m7: 'm7',
  min7: 'm7',
  '-7': 'm7',
  maj7: 'maj7',
  ma7: 'maj7',
  Δ7: 'maj7',
  '6': '6',
  m6: 'm6',
  '69': '69',
  '6/9': '69',
  m69: 'm69',
  '9': '9',
  m9: 'm9',
  min9: 'm9',
  maj9: 'maj9',
  add9: 'add9',
  madd9: 'madd9',
  '11': '11',
  m11: 'm11',
  maj11: 'maj11',
  '13': '13',
  maj13: 'maj13',
  sus: 'sus4',
  sus4: 'sus4',
  sus2: 'sus2',
  '7sus4': '7sus4',
  '7sus': '7sus4',
  dim: 'dim',
  o: 'dim',
  dim7: 'dim7',
  o7: 'dim7',
  aug: 'aug',
  '+': 'aug',
  aug7: 'aug7',
  '+7': 'aug7',
  aug9: 'aug9',
  '7b5': '7b5',
  '7b9': '7b9',
  '7#9': '7#9',
  '9b5': '9b5',
  m7b5: 'm7b5',
  ø: 'm7b5',
  ø7: 'm7b5',
  mmaj7: 'mmaj7',
  minmaj7: 'mmaj7',
  maj7b5: 'maj7b5',
  'maj7#5': 'maj7#5'
}

/** Parse typed input, e.g. "Em7", "C#maj7", "Bb", "F#m". */
export function parseTyped(text: string): ParsedChord | null {
  const match = text.trim().match(/^([A-Ga-g])\s*([#b♯♭]?)\s*(.*)$/)
  if (!match) return null

  const [, letter, accidentalRaw, rest] = match
  const accidental = accidentalRaw === '♯' ? '#' : accidentalRaw === '♭' ? 'b' : accidentalRaw
  const key = KEY_MAP[letter.toUpperCase() + accidental]
  const suffix = TYPED_SUFFIXES[rest.trim().toLowerCase()] ?? TYPED_SUFFIXES[rest.trim()]
  if (!key || !suffix) return null
  return { key, suffix }
}
