// Downloads the Vosk small English model used for offline speech recognition.
// vosk-browser consumes the .tar.gz archive directly, so we just store the file.
import { existsSync, mkdirSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const MODEL_URL =
  'https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dest = resolve(root, 'src/renderer/public/models/vosk-model-small-en-us-0.15.tar.gz')

if (existsSync(dest)) {
  console.log('Vosk model already present, skipping download.')
  process.exit(0)
}

console.log('Downloading Vosk model (~40 MB)...')
const res = await fetch(MODEL_URL)
if (!res.ok) {
  console.error(`Model download failed: ${res.status} ${res.statusText}`)
  process.exit(1)
}
mkdirSync(dirname(dest), { recursive: true })
await writeFile(dest, Buffer.from(await res.arrayBuffer()))
console.log(`Saved model to ${dest}`)
