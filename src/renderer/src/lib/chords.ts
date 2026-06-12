import guitar from '@tombatossals/chords-db/lib/guitar.json'
import type { ParsedChord } from './chordParser'

export interface ChordPosition {
  frets: number[]
  fingers: number[]
  baseFret: number
  barres: number[]
  capo?: boolean
  midi?: number[]
}

export interface ChordEntry {
  key: string
  suffix: string
  positions: ChordPosition[]
}

const chords = guitar.chords as Record<string, ChordEntry[]>

export const TUNING = guitar.tunings.standard as string[]

export function lookupChord({ key, suffix }: ParsedChord): ChordEntry | null {
  return chords[key]?.find((c) => c.suffix === suffix) ?? null
}

/** Display name like "C#m7" from chords-db key/suffix. */
export function displayName({ key, suffix }: ParsedChord): string {
  const niceKey = key.replace('sharp', '#')
  if (suffix === 'major') return niceKey
  if (suffix === 'minor') return `${niceKey}m`
  return `${niceKey}${suffix}`
}
