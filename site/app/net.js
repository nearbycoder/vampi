// Stands in for the network of the web client: this page's server is a worker next to it, and not
// a machine. The client itself is the one Vampi ships, unchanged.
const { port, env } = await new Promise(done => {
  addEventListener('message', function on(ev) {
    if (ev.source !== parent || !ev.ports[0]) return
    removeEventListener('message', on)
    done({ port: ev.ports[0], env: ev.data })
  })
  parent.postMessage('vampi', location.origin)
})

const waiting = new Map(), utf8 = new TextEncoder()
let last = 0, live = null
port.onmessage = ({ data }) => {
  if (data.event) return live?.enqueue(utf8.encode(`event: ${data.event}\nid: ${data.n ?? 0}\ndata: ${data.data}\n\n`))
  waiting.get(data.id)?.(data)
  waiting.delete(data.id)
}
const ask = message => new Promise(done => { waiting.set(++last, done); port.postMessage({ ...message, id: last }) })
const json = (status, value) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })

const outside = window.fetch.bind(window)
window.fetch = async (url, init = {}) => {
  const at = new URL(typeof url === 'string' ? url : url.url ?? url, location.href)
  if (at.origin !== env.url) return outside(url, init)
  if (at.pathname === '/api/environment') return json(200, { id: env.id, name: env.name, protocol: 2 })
  if (at.pathname === '/api/live') {
    const body = new ReadableStream({ start(c) { live = c }, cancel() { live = null; port.postMessage({ t: 'left' }) } }), said = at.searchParams
    await ask({ t: 'live', client: said.get('client'), width: +said.get('width'), height: +said.get('height'), last: +(said.get('last') || 0), have: (said.get('have') || '').split('.').filter(Boolean) })
    return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } })
  }
  if (at.pathname === '/api/act') {
    const { answer, away, trouble } = await ask({ t: 'act', body: JSON.parse(init.body) })
    return trouble ? json(400, { error: trouble }) : away ? json(409, { error: 'Connect first.' }) : json(200, answer)
  }
  return json(404, { error: 'This page has no more than one environment.' })
}

// Nothing is kept, and a reload starts over. The client finds itself paired.
self.kept = new Map([['homes', JSON.stringify({ front: env.id, homes: [env] })]])

// The address of the page around stays its own: where this client is does not go into the history of the browser.
history.pushState = history.replaceState.bind(history)
history.back = () => {}

// A screen in a page must not take the focus, scroll the page, or stop its wheel until it is used.
let used = false
addEventListener('pointerdown', () => { used = true }, true)
addEventListener('blur', () => { if (document.activeElement?.tagName !== 'IFRAME') used = false })
self.use = () => { used = true }
const focus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function () { if (used) focus.call(this, { preventScroll: true }) }
addEventListener('wheel', ev => { if (!used && !self.whole) ev.stopImmediatePropagation() }, { capture: true, passive: true })

await import('./client.js')
// Tells the page around when what it wanted is on the screen: `await self.shows(path)`.
const view = await self.vampi
self.shows = async (path, style) => {
  for (const from = performance.now(); performance.now() - from < 15000;) {
    const t = view.core.told()
    if ((path === null || t.path === path) && !t.waits && (!style || t.style === style)) { await new Promise(requestAnimationFrame); return true }
    await new Promise(done => setTimeout(done, 16))
  }
  return false
}
// A key, as if it was pressed here: 'j' with the key for commands.
self.key = key => document.getElementById('screen').dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true }))
parent.postMessage('vampi shows', location.origin)
