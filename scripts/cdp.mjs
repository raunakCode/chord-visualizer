// Dev helper: drive the running app over the Chrome DevTools Protocol.
// Usage: node scripts/cdp.mjs screenshot /tmp/app.png
//        node scripts/cdp.mjs eval "document.querySelector('.status').textContent"
const [, , command, arg] = process.argv

const targets = await (await fetch('http://127.0.0.1:9222/json')).json()
const page = targets.find((t) => t.type === 'page')
if (!page) {
  console.error('No page target found')
  process.exit(1)
}

const ws = new WebSocket(page.webSocketDebuggerUrl)
let id = 0
const pending = new Map()

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const msgId = ++id
    pending.set(msgId, { resolve, reject })
    ws.send(JSON.stringify({ id: msgId, method, params }))
  })
}

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)
  }
}

await new Promise((resolve) => (ws.onopen = resolve))

if (command === 'screenshot') {
  const { data } = await send('Page.captureScreenshot', { format: 'png' })
  const { writeFile } = await import('node:fs/promises')
  await writeFile(arg, Buffer.from(data, 'base64'))
  console.log(`saved ${arg}`)
} else if (command === 'eval') {
  const result = await send('Runtime.evaluate', {
    expression: arg,
    returnByValue: true,
    awaitPromise: true
  })
  console.log(JSON.stringify(result.result.value ?? result.result.description, null, 2))
}

ws.close()
