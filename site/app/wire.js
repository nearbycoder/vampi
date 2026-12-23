// Stands in for the network of the web client: this page's server is a worker next to it, and not a machine.
export function wire(port, env) {
  const waiting = new Map(), utf8 = new TextEncoder()
  let last = 0, live = null
  port.onmessage = ({ data }) => {
    if (data.event) return live?.enqueue(utf8.encode(`event: ${data.event}\nid: ${data.n ?? 0}\ndata: ${data.data}\n\n`))
    waiting.get(data.id)?.(data)
    waiting.delete(data.id)
  }
  const ask = message => new Promise(done => { waiting.set(++last, done); port.postMessage({ ...message, id: last }) })
  const json = (status, value) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })

  const outside = self.fetch.bind(self)
  self.fetch = async (url, init = {}) => {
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
}
// Says when what the page around wanted is on the screen.
export async function shows(view, path, style, frame) {
  for (const from = performance.now(); performance.now() - from < 15000;) {
    const t = view.core.told()
    if ((path === null || t.path === path) && !t.waits && (!style || t.style === style)) { await new Promise(frame); return true }
    await new Promise(done => setTimeout(done, 16))
  }
  return false
}
