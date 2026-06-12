import { useEffect, useRef, useState } from 'react'
import { createModel, type KaldiRecognizer, type Model } from 'vosk-browser'
import { buildGrammar } from '../lib/grammar'

const MODEL_URL = '/models/vosk-model-small-en-us-0.15.tar.gz'
const SAMPLE_RATE = 16000

// Captures mono audio and ships ~128ms Float32 chunks to the main thread.
const WORKLET_SOURCE = `
class PcmForwarder extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(2048)
    this.offset = 0
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    if (!channel) return true
    let i = 0
    while (i < channel.length) {
      const n = Math.min(channel.length - i, this.buffer.length - this.offset)
      this.buffer.set(channel.subarray(i, i + n), this.offset)
      this.offset += n
      i += n
      if (this.offset === this.buffer.length) {
        this.port.postMessage(this.buffer.slice(0))
        this.offset = 0
      }
    }
    return true
  }
}
registerProcessor('pcm-forwarder', PcmForwarder)
`

export type SpeechStatus = 'loading-model' | 'listening' | 'mic-denied' | 'error'

export function useSpeech(onPhrase: (text: string) => void): SpeechStatus {
  const [status, setStatus] = useState<SpeechStatus>('loading-model')
  const onPhraseRef = useRef(onPhrase)

  useEffect(() => {
    onPhraseRef.current = onPhrase
  }, [onPhrase])

  useEffect(() => {
    let cancelled = false
    let model: Model | undefined
    let recognizer: KaldiRecognizer | undefined
    let context: AudioContext | undefined
    let stream: MediaStream | undefined

    async function start(): Promise<void> {
      try {
        model = await createModel(MODEL_URL)
        if (cancelled) return

        recognizer = new model.KaldiRecognizer(SAMPLE_RATE, buildGrammar())
        recognizer.on('result', (message) => {
          const text = (message as { result?: { text?: string } }).result?.text?.trim() ?? ''
          if (text && text !== '[unk]') onPhraseRef.current(text)
        })
      } catch (err) {
        console.error('Failed to load Vosk model', err)
        if (!cancelled) setStatus('error')
        return
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            channelCount: 1
          }
        })
      } catch (err) {
        console.error('Microphone access denied', err)
        if (!cancelled) setStatus('mic-denied')
        return
      }
      if (cancelled) return

      context = new AudioContext({ sampleRate: SAMPLE_RATE })
      const workletUrl = URL.createObjectURL(
        new Blob([WORKLET_SOURCE], { type: 'application/javascript' })
      )
      await context.audioWorklet.addModule(workletUrl)
      URL.revokeObjectURL(workletUrl)
      if (cancelled) return

      const source = context.createMediaStreamSource(stream)
      const worklet = new AudioWorkletNode(context, 'pcm-forwarder')
      worklet.port.onmessage = (event: MessageEvent<Float32Array>) => {
        recognizer?.acceptWaveformFloat(event.data, SAMPLE_RATE)
      }
      source.connect(worklet)
      setStatus('listening')
    }

    void start()

    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
      void context?.close()
      recognizer?.remove()
      model?.terminate()
    }
  }, [])

  return status
}
