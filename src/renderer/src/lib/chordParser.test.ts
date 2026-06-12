import { describe, expect, it } from 'vitest'
import guitar from '@tombatossals/chords-db/lib/guitar.json'
import { parseSpoken, parseTyped, SPOKEN_SUFFIXES } from './chordParser'
import { lookupChord, displayName } from './chords'

describe('parseSpoken', () => {
  it.each([
    ['e minor seven', { key: 'E', suffix: 'm7' }],
    ['e minor', { key: 'E', suffix: 'minor' }],
    ['c sharp major', { key: 'Csharp', suffix: 'major' }],
    ['g', { key: 'G', suffix: 'major' }],
    ['a sus four', { key: 'A', suffix: 'sus4' }],
    ['a suspended four', { key: 'A', suffix: 'sus4' }],
    ['d flat major seven', { key: 'Csharp', suffix: 'maj7' }],
    ['b flat minor', { key: 'Bb', suffix: 'minor' }],
    ['f sharp minor seven flat five', { key: 'Fsharp', suffix: 'm7b5' }],
    ['b half diminished', { key: 'B', suffix: 'm7b5' }],
    ['e dominant seven', { key: 'E', suffix: '7' }],
    ['c add nine', { key: 'C', suffix: 'add9' }],
    ['a minor add nine', { key: 'A', suffix: 'madd9' }],
    ['g sharp diminished seven', { key: 'Ab', suffix: 'dim7' }],
    ['d augmented', { key: 'D', suffix: 'aug' }],
    ['c six nine', { key: 'C', suffix: '69' }],
    ['e seven sharp nine', { key: 'E', suffix: '7#9' }],
    ['f thirteen', { key: 'F', suffix: '13' }]
  ])('parses "%s"', (spoken, expected) => {
    expect(parseSpoken(spoken)).toEqual(expected)
  })

  it('folds homophones and ordinals', () => {
    expect(parseSpoken('bee minor seventh')).toEqual({ key: 'B', suffix: 'm7' })
    expect(parseSpoken('see sharp minor')).toEqual({ key: 'Csharp', suffix: 'minor' })
  })

  it('ignores [unk] noise tokens', () => {
    expect(parseSpoken('[unk] e minor seven [unk]')).toEqual({ key: 'E', suffix: 'm7' })
  })

  it('rejects non-chords', () => {
    expect(parseSpoken('')).toBeNull()
    expect(parseSpoken('[unk]')).toBeNull()
    expect(parseSpoken('hello world')).toBeNull()
    expect(parseSpoken('e banana')).toBeNull()
  })
})

describe('parseTyped', () => {
  it.each([
    ['Em7', { key: 'E', suffix: 'm7' }],
    ['C#maj7', { key: 'Csharp', suffix: 'maj7' }],
    ['Bb', { key: 'Bb', suffix: 'major' }],
    ['F#m', { key: 'Fsharp', suffix: 'minor' }],
    ['Asus4', { key: 'A', suffix: 'sus4' }],
    ['Ddim7', { key: 'D', suffix: 'dim7' }],
    ['g7', { key: 'G', suffix: '7' }],
    ['Db', { key: 'Csharp', suffix: 'major' }],
    ['E♭m', { key: 'Eb', suffix: 'minor' }],
    ['Cadd9', { key: 'C', suffix: 'add9' }]
  ])('parses "%s"', (typed, expected) => {
    expect(parseTyped(typed)).toEqual(expected)
  })

  it('rejects garbage', () => {
    expect(parseTyped('Hxyz')).toBeNull()
    expect(parseTyped('')).toBeNull()
  })
})

describe('chords-db integration', () => {
  it('every spoken suffix maps to a real chords-db suffix', () => {
    const dbSuffixes = new Set(guitar.suffixes)
    for (const suffix of Object.values(SPOKEN_SUFFIXES)) {
      expect(dbSuffixes.has(suffix), `"${suffix}" missing from chords-db`).toBe(true)
    }
  })

  it('looks up positions for parsed chords', () => {
    const parsed = parseSpoken('e minor seven')!
    const entry = lookupChord(parsed)
    expect(entry).not.toBeNull()
    expect(entry!.positions.length).toBeGreaterThan(0)
    expect(entry!.positions[0].frets).toHaveLength(6)
    expect(displayName(parsed)).toBe('Em7')
  })

  it('every key parses from speech', () => {
    for (const spoken of [
      'c',
      'c sharp',
      'd',
      'e flat',
      'e',
      'f',
      'f sharp',
      'g',
      'a flat',
      'a',
      'b flat',
      'b'
    ]) {
      const parsed = parseSpoken(spoken)
      expect(parsed, spoken).not.toBeNull()
      expect(lookupChord(parsed!), spoken).not.toBeNull()
    }
  })
})
