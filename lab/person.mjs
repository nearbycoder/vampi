// One paired client, as far as a check of the server needs it: the rows it asks for, and presses on the buttons that only a person presses.
//
//   const p = await person(s); await p.want({ kind: 'cards' }); await p.act({ do: [...] }); await p.press({ copy: true })
const sleep = ms => new Promise(d => setTimeout(d, ms))
let made = 0

export async function person(s, client = `abcdefghijkl${++made}`) {
  const rows = {}, over = new AbortController(), headers = { Authorization: `Bearer ${s.token}` }; let step = Date.now(), asked = 0
  const line = await fetch(`${s.url}/api/live?client=${client}`, { headers, signal: over.signal }), utf8 = new TextDecoder()
  if (!line.ok) throw Error(`no line: ${line.status}`)
  const ended = (async () => {
    let text = ''
    for await (const b of line.body) {
      text += utf8.decode(b, { stream: true })
      for (let k; (k = text.indexOf('\n\n')) >= 0; text = text.slice(k + 2)) {
        const f = n => text.slice(0, k).split('\n').filter(l => l.startsWith(n + ':')).map(l => l.slice(n.length + 1).trim()).join('')
        if (f('event') !== 'news') continue
        const m = JSON.parse(f('data'))
        if (m.ack) s.post('/api/act', { client, seen: +f('id') }).catch(() => {})
        for (const e of m.rows ?? []) if (e.rows || e.error) rows[e.q] = e.rows ?? e.error
      }
    }
  })().catch(() => {})
  const p = {
    client, ended, close: () => over.abort(), next: () => ++step,
    async want(query) { const q = `q${++asked}`; await s.post('/api/act', { client, want: { [q]: query } }); for (let i = 0; !rows[q] && i < 500; i++) await sleep(10); await s.post('/api/act', { client, drop: [q] }); return rows[q] },
    // Why it was refused, or blank.
    act: async o => (await (await s.post('/api/act', { client, steps: [{ n: ++step, press: true, ...o }] })).json()).refused?.[0]?.why ?? '',
    press: async (action, given) => { const w = (await p.want({ words: action }))[0]; return w.off ?? p.act({ trusted: action, proof: w.proof, given }) },
  }
  return p
}
