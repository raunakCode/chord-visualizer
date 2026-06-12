// Vocabulary for the grammar-constrained Vosk recogniser. Restricting the
// decoder to these words makes recognition near-perfect for chord names and
// lets guitar noise fall into [unk], which the parser discards.
const GRAMMAR_WORDS = [
  'a',
  'b',
  'c',
  'd',
  'e',
  'f',
  'g',
  'sharp',
  'flat',
  'major',
  'minor',
  'seven',
  'six',
  'nine',
  'eleven',
  'thirteen',
  'two',
  'four',
  'five',
  'sus',
  'suspended',
  'add',
  'diminished',
  'augmented',
  'dominant',
  'half',
  '[unk]'
]

export function buildGrammar(): string {
  return JSON.stringify(GRAMMAR_WORDS)
}
