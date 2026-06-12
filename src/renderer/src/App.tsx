import { useCallback, useState, type JSX } from 'react'
import { parseSpoken, parseTyped, type ParsedChord } from './lib/chordParser'
import { lookupChord, displayName } from './lib/chords'
import { useSpeech, type SpeechStatus } from './hooks/useSpeech'
import { ChordDiagram } from './components/ChordDiagram'

const STATUS_LABEL: Record<SpeechStatus, string> = {
  'loading-model': 'Loading speech model…',
  listening: 'Listening',
  'mic-denied': 'Microphone access denied — use the text box below',
  error: 'Speech engine failed to load — use the text box below'
}

function App(): JSX.Element {
  const [chord, setChord] = useState<ParsedChord | null>(null)
  const [history, setHistory] = useState<ParsedChord[]>([])
  const [missed, setMissed] = useState<string | null>(null)
  const [typed, setTyped] = useState('')

  const showChord = useCallback((parsed: ParsedChord): void => {
    setMissed(null)
    setChord(parsed)
    setHistory((prev) => {
      const name = displayName(parsed)
      const rest = prev.filter((c) => displayName(c) !== name)
      return [parsed, ...rest].slice(0, 8)
    })
  }, [])

  const onPhrase = useCallback(
    (text: string): void => {
      const parsed = parseSpoken(text)
      if (parsed && lookupChord(parsed)) {
        showChord(parsed)
      } else {
        setMissed(text)
      }
    },
    [showChord]
  )

  const status = useSpeech(onPhrase)

  const onSubmitTyped = (event: React.FormEvent): void => {
    event.preventDefault()
    const parsed = parseTyped(typed)
    if (parsed && lookupChord(parsed)) {
      showChord(parsed)
      setTyped('')
    } else {
      setMissed(typed)
    }
  }

  const entry = chord ? lookupChord(chord) : null
  const positions = entry?.positions.slice(0, 6) ?? []

  return (
    <div className="app">
      <header className="topbar">
        <span className="app-title">Chord Visualiser</span>
        <span className={`status status-${status}`}>
          {status === 'listening' && <span className="pulse" />}
          {STATUS_LABEL[status]}
        </span>
      </header>

      <main className="content">
        {chord ? (
          <>
            <h1 className="chord-name">{displayName(chord)}</h1>
            {missed && <p className="missed">Didn’t catch “{missed}” — showing last chord</p>}
            <div className="diagrams">
              {positions.map((position, i) => (
                <figure key={i} className="voicing">
                  <ChordDiagram position={position} />
                  <figcaption>
                    {position.baseFret === 1 ? 'open position' : `fret ${position.baseFret}`}
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        ) : (
          <div className="empty">
            <h1>Say a chord</h1>
            <p>Try “E minor seven”, “C sharp major” or just “G”.</p>
            {missed && <p className="missed">Didn’t catch “{missed}” — try again</p>}
          </div>
        )}
      </main>

      <footer className="bottombar">
        <div className="history">
          {history.map((item) => (
            <button
              key={displayName(item)}
              className={chord && displayName(chord) === displayName(item) ? 'chip active' : 'chip'}
              onClick={() => showChord(item)}
            >
              {displayName(item)}
            </button>
          ))}
        </div>
        <form className="typed" onSubmit={onSubmitTyped}>
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Type a chord, e.g. Em7"
            spellCheck={false}
          />
        </form>
      </footer>
    </div>
  )
}

export default App
