import type { JSX } from 'react'
import type { ChordPosition } from '../lib/chords'

// chords-db position data: frets/fingers are low E (index 0) to high E (index 5),
// fret -1 = muted, 0 = open; fret numbers are relative to baseFret.

const STRINGS = 6
const FRETS = 4
const LEFT = 18
const TOP = 22
const STRING_GAP = 13
const FRET_GAP = 17
const RIGHT = LEFT + (STRINGS - 1) * STRING_GAP

interface Props {
  position: ChordPosition
}

export function ChordDiagram({ position }: Props): JSX.Element {
  const { frets, fingers, baseFret, barres } = position

  const stringX = (i: number): number => LEFT + i * STRING_GAP
  const fretY = (fret: number): number => TOP + (fret - 0.5) * FRET_GAP

  const dots: JSX.Element[] = []
  frets.forEach((fret, i) => {
    if (fret > 0 && !barres.includes(fret)) {
      dots.push(
        <g key={i}>
          <circle cx={stringX(i)} cy={fretY(fret)} r={5.2} className="dot" />
          {fingers[i] > 0 && (
            <text x={stringX(i)} y={fretY(fret)} dy={2.6} className="dot-label">
              {fingers[i]}
            </text>
          )}
        </g>
      )
    }
  })

  const barreBars = barres.map((fret) => {
    const onBarre = frets
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f === fret)
      .map(({ i }) => i)
    const from = Math.min(...onBarre)
    const to = Math.max(...onBarre)
    return (
      <rect
        key={`barre-${fret}`}
        x={stringX(from) - 5.2}
        y={fretY(fret) - 5.2}
        width={stringX(to) - stringX(from) + 10.4}
        height={10.4}
        rx={5.2}
        className="dot"
      />
    )
  })

  return (
    <svg viewBox="0 0 100 102" className="chord-diagram" role="img">
      {/* nut or base-fret label */}
      {baseFret === 1 ? (
        <rect
          x={LEFT - 0.75}
          y={TOP - 2.5}
          width={RIGHT - LEFT + 1.5}
          height={2.5}
          className="nut"
        />
      ) : (
        <text x={LEFT - 7} y={fretY(1)} dy={2.6} className="base-fret">
          {baseFret}
        </text>
      )}

      {/* frets */}
      {Array.from({ length: FRETS + 1 }, (_, f) => (
        <line
          key={f}
          x1={LEFT}
          y1={TOP + f * FRET_GAP}
          x2={RIGHT}
          y2={TOP + f * FRET_GAP}
          className="grid"
        />
      ))}

      {/* strings */}
      {Array.from({ length: STRINGS }, (_, i) => (
        <line
          key={i}
          x1={stringX(i)}
          y1={TOP}
          x2={stringX(i)}
          y2={TOP + FRETS * FRET_GAP}
          className="grid"
        />
      ))}

      {/* open / muted markers */}
      {frets.map((fret, i) =>
        fret === 0 ? (
          <circle key={i} cx={stringX(i)} cy={TOP - 9} r={3.2} className="open" />
        ) : fret === -1 ? (
          <text key={i} x={stringX(i)} y={TOP - 9} dy={2.8} className="muted">
            ×
          </text>
        ) : null
      )}

      {barreBars}
      {dots}
    </svg>
  )
}
