export const page = { title: 'Request telegrams', icon: 'send', about: 'API requests written down, with their blanks filled in', style: {
  dark: false, colors: { bg: '#d9cdb4', surface: '#f7e27b', raised: '#fbefb0', line: '#8d7a2b', text: '#231d08', muted: '#66591f', accent: '#1f3f8f', onAccent: '#ffffff', bad: '#a3271b' },
  fonts: { body: 'type', title: 'black' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 28, hero: 40 }, radius: { control: 0, card: 0 } } }
export const samples = {
  './requests': [
    { name: 'List open orders', method: 'GET', path: '{{host}}/v2/orders', query: 'status=open\nlimit={{limit}}', heads: 'Authorization: Bearer {{token}}\nAccept: application/json', body: '', note: 'Pages of 50. Follow “next” until it is empty.' },
    { name: 'Refund one order', method: 'POST', path: '{{host}}/v2/orders/{{order}}/refund', query: '', heads: 'Authorization: Bearer {{token}}\nContent-Type: application/json', body: '{\n  "amount": 12.5,\n  "reason": "damaged"\n}', note: 'Safe to repeat: the server keeps one refund for each order.' },
    { name: 'Change an address', method: 'PATCH', path: '{{host}}/v2/customers/{{customer}}', query: '', heads: 'Content-Type: application/json', body: '{ "city": "Bergen" }', note: '' }],
  './blanks': [{ name: 'host', value: 'https://api.example.com' }, { name: 'token', value: 'test_4f8a' }, { name: 'limit', value: '50' }, { name: 'order', value: '8841' }] }
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
const bytes = s => { const o = []; for (const ch of s) { const c = ch.codePointAt(0); if (c < 128) o.push(c); else if (c < 2048) o.push(192 | c >> 6, 128 | c & 63); else if (c < 65536) o.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63); else o.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63) } return o }
const enc = s => bytes(s).map(b => /[\w.~-]/.test(String.fromCharCode(b)) && b < 128 ? String.fromCharCode(b) : '%' + b.toString(16).toUpperCase().padStart(2, '0')).join('')
const q1 = s => `'${s.replaceAll("'", "'\\''")}'`
function build(r, fill) {
  const pairs = (r.query ?? '').split('\n').filter(l => l.trim()).map(l => { const [k, ...v] = l.split('='); return `${enc(fill(k.trim()))}=${enc(fill(v.join('=').trim()))}` })
  const base = fill(r.path ?? ''), heads = (r.heads ?? '').split('\n').filter(l => l.trim()).map(l => { const i = l.indexOf(':'); return [l.slice(0, i < 0 ? l.length : i).trim(), i < 0 ? '' : fill(l.slice(i + 1).trim())] })
  return { url: base + (pairs.length ? (base.includes('?') ? '&' : '?') + pairs.join('&') : ''), heads, body: ['GET', 'DELETE'].includes(r.method) ? '' : fill(r.body ?? '') }
}
const AS = {
  curl: (m, { url, heads, body }) => [`curl ${m === 'GET' ? '' : `-X ${m} `}${q1(url)}`, ...heads.map(([k, v]) => `  -H ${q1(`${k}: ${v}`)}`), ...(body ? [`  --data ${q1(body)}`] : [])].join(' \\\n'),
  JavaScript: (m, { url, heads, body }) => `const answer = await fetch(${JSON.stringify(url)}, {\n  method: '${m}',\n  headers: ${JSON.stringify(Object.fromEntries(heads), null, 2).replaceAll('\n', '\n  ')},${body ? `\n  body: ${JSON.stringify(body)},` : ''}\n})`,
  Python: (m, { url, heads, body }) => `import requests\n\nanswer = requests.${m.toLowerCase()}(\n    ${JSON.stringify(url)},\n    headers=${JSON.stringify(Object.fromEntries(heads))},${body ? `\n    data=${JSON.stringify(body)},` : ''}\n)`,
  HTTP: (m, { url, heads, body }) => { const p = url.match(/^\w+:\/\/([^/?]+)(.*)$/); return `${m} ${(p?.[2] || '/').replace(/^\?/, '/?')} HTTP/1.1\nHost: ${p?.[1] ?? ''}\n${heads.map(h => h.join(': ')).join('\n')}${body ? `\nContent-Length: ${bytes(body).length}\n\n${body}` : ''}` } }
const Box = ({ label, children, ...o }) => <Col border="line" pad={[10, 7]} gap={2} {...o}><Text size="xs" color="muted">{label}</Text>{children}</Col>

export default function RequestTelegrams() {
  const n = screen.narrow, list = useRecords('./requests'), blanks = useRecords('./blanks')
  const [at, setAt] = useSaved('at', 's1')
  const [as, setAs] = useSaved('as', 'curl')
  const [name, setName] = useState('')
  const r = list.get(at) ?? list[0], set = f => list.put(r.id, f), used = r ? [...new Set([...`${r.path} ${r.query} ${r.heads} ${r.body}`.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map(m => m[1]))] : []
  const val = k => blanks.find(b => b.name === k)?.value ?? '', fill = s => s.replace(/\{\{\s*(\w+)\s*\}\}/g, (all, k) => val(k) || all), missing = used.filter(k => !val(k)), made = r && build(r, fill)
  const put = (k, value) => { const b = blanks.find(x => x.name === k); if (b) blanks.put(b.id, { value }); else blanks.add({ name: k, value }) }
  const badBody = r?.body && /json/i.test(r.heads ?? '') && (() => { try { JSON.parse(fill(r.body)); return false } catch { return true } })()
  const add = () => { if (name.trim()) setAt(list.add({ name: name.trim(), method: 'GET', path: '{{host}}/', query: '', heads: 'Accept: application/json', body: '', note: '' })); setName('') }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 10 : [32, 30]} gap={n ? 14 : 28} align="start" wrap={n}>
      <Col w={n ? '100%' : 230} gap={0}>
        {list.map(q => <Row key={q.id} w="fill" minH={44} gap={10} pad={[8, 6]} border="muted" borders="b" bg={q.id === r?.id ? 'surface' : undefined} label={q.name} onPress={() => setAt(q.id)}><Text w={52} size="xs" weight={700} color="accent">{q.method}</Text><Text grow size="sm" lines={2} weight={q.id === r?.id ? 700 : 400}>{q.name}</Text></Row>)}
        <Entry w="fill" h={44} size="sm" label="New request" placeholder="Name a new request" value={name} onChange={setName} onEnter={add} pad={[8, 0]} />
      </Col>
      {r ? <Col w={n ? '100%' : undefined} grow={!n} bg="surface" pad={n ? 12 : 24} gap={n ? 12 : 16} shadow={{ y: 5, blur: 16, color: '#4b3f1a55' }}>
        <Row w="fill" gap={12} border="text" borders="b" borderW={3} pad={[0, 0, 10, 0]}><Entry grow label="Name" font="black" size={n ? 20 : 28} value={r.name} onChange={v => set({ name: v })} pad={0} /><Button kind="quiet" icon="trash" label="Remove this request" onPress={() => list.remove(r.id)} /></Row>
        <Row w="fill" gap={0} align="stretch" wrap={n}><Box label="Method" w={n ? '100%' : 330}><Row gap={n ? 14 : 12} minH={n ? 40 : 28}>{METHODS.map(m => <Text key={m} size="sm" weight={m === r.method ? 700 : 400} color={m === r.method ? 'accent' : 'muted'} underline={m === r.method} label={m} onPress={() => set({ method: m })}>{m}</Text>)}</Row></Box>
          <Box label="To" w={n ? '100%' : undefined} grow={!n}><Entry w="fill" label="Address" value={r.path} onChange={v => set({ path: v })} weight={700} pad={[0, 4]} /></Box></Row>
        <Row w="fill" gap={n ? 12 : 16} align="stretch" wrap={n}>
          <Box label="Query, one to a line" w={n ? '100%' : undefined} grow={!n}><Entry w="fill" lines={3} size="sm" label="Query" placeholder="status=open" value={r.query} onChange={v => set({ query: v })} pad={0} /></Box>
          <Box label="Headers, one to a line" w={n ? '100%' : undefined} grow={!n}><Entry w="fill" lines={3} size="sm" label="Headers" placeholder="Accept: application/json" value={r.heads} onChange={v => set({ heads: v })} pad={0} /></Box></Row>
        {!['GET', 'DELETE'].includes(r.method) && <Box label={badBody ? 'Message: this is not JSON yet' : 'Message'} w="fill" border={badBody ? 'bad' : 'line'}><Entry w="fill" lines={4} size="sm" label="Body" value={r.body} onChange={v => set({ body: v })} pad={0} /></Box>}
        {used.length > 0 && <Col w="fill" gap={8}><Text size="sm" weight={700} color={missing.length ? 'bad' : 'text'}>{missing.length ? `Still blank: ${missing.join(', ')}` : 'Blanks, the same for every request'}</Text>
          <Grid minCol={n ? 150 : 200} gap={10}>{used.map(k => <Box key={k} label={k} w="fill" bg="raised" border={val(k) ? 'line' : 'bad'}><Entry w="fill" size="sm" label={`Value of ${k}`} placeholder="fill in" value={val(k)} onChange={v => put(k, v)} pad={0} /></Box>)}</Grid></Col>}
        <Row w="fill" gap={8} wrap>{Object.keys(AS).map(k => <Button key={k} size="sm" kind={k === as ? 'primary' : 'outline'} onPress={() => setAs(k)}>{k}</Button>)}<Button size="sm" kind="quiet" icon="copy" onPress={() => app.copy(AS[as](r.method, made))}>Copy</Button></Row>
        <Text w="fill" size="sm" weight={700} leading={1.6} select>{AS[as](r.method, made)}</Text>
        <Entry w="fill" lines={2} size="sm" label="Note" placeholder="Anything to remember about it" value={r.note} onChange={v => set({ note: v })} pad={0} color="muted" />
      </Col> : <Col w={n ? '100%' : undefined} grow={!n}><Empty icon="send" title="No requests written down">Name one on the left to start a form.</Empty></Col>}
    </Row>
  )
}
