export const page = { title: 'UUID mint', icon: 'key', about: 'Prints fresh ids, and reads what is inside old ones', style: {
  dark: false, colors: { bg: '#d5dfd0', surface: '#eef3e6', raised: '#dbe6d2', line: '#9db596', text: '#16301f', muted: '#4c6a52', accent: '#1f5b3a', onAccent: '#eef3e6', bad: '#a13a1c' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 54 }, radius: { control: 2, card: 2 } } }
const CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-', rnd = (n, set) => Array.from({ length: n }, () => set[Math.floor(Math.random() * set.length)]).join(''), HEX = '0123456789abcdef'
const cut = h => `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`, stamp = t => Math.floor(t).toString(16).padStart(12, '0'), crock = t => { let s = '', v = Math.floor(t); for (let i = 0; i < 10; i++) { s = CROCK[v % 32] + s; v = Math.floor(v / 32) } return s }
const KINDS = {
  'UUID v4': [() => cut(`${rnd(12, HEX)}4${rnd(3, HEX)}${rnd(1, '89ab')}${rnd(15, HEX)}`), 'All chance. The usual choice, but it lands all over an index.', 122],
  'UUID v7': [t => cut(`${stamp(t)}7${rnd(3, HEX)}${rnd(1, '89ab')}${rnd(15, HEX)}`), 'The time first, then chance. New rows stand beside each other.', 74],
  ULID: [t => crock(t) + rnd(16, CROCK), 'The same idea in 26 signs, without I, L, O and U.', 80],
  'Nano id': [() => rnd(21, B64), 'As safe as v4 in 21 signs. Good in addresses.', 126] }
const when = t => { const d = new Date(t), p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}` }
// What an id says about itself: its kind, and the moment in it if it has one.
function read(w) {
  const t = w.trim(), h = t.toLowerCase().replace(/^urn:uuid:|[{}-]/g, '')
  if (/^[\da-f]{32}$/.test(h)) { if (/^0+$/.test(h)) return { say: 'The empty UUID, all noughts' }; if (/^f+$/.test(h)) return { say: 'The last UUID, all f' }; const v = parseInt(h[12], 16); if (!'89ab'.includes(h[16])) return { say: 'A UUID of an old or private family' }
    if (v === 7) return { say: 'UUID version 7', t: parseInt(h.slice(0, 12), 16) }; if (v === 1 || v === 6) { const s = v === 1 ? h.slice(13, 16) + h.slice(8, 12) + h.slice(0, 8) : h.slice(0, 12) + h.slice(13, 16); return { say: `UUID version ${v}, with the machine ${h.slice(20).match(/../g).join(':')}`, t: parseInt(s, 16) / 1e4 - 12219292800000 } }
    return { say: { 3: 'UUID version 3, made from a name with MD5', 4: 'UUID version 4, nothing but chance', 5: 'UUID version 5, made from a name with SHA-1', 8: 'UUID version 8, made to a private recipe' }[v] ?? `No known version: its digit is ${h[12]}` } }
  if (/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i.test(t)) return { say: 'ULID', t: [...t.toUpperCase().slice(0, 10)].reduce((a, c) => a * 32 + CROCK.indexOf(c), 0) }
  return /^[\w-]{21}$/.test(t) ? { say: 'Perhaps a Nano id. It says nothing about itself' } : null
}
// The rosette of a note is drawn from the id, so two ids never look alike.
function rosette(id, cx, cy, R, k) {
  const v = [...id].map(c => c.charCodeAt(0)), a = 5 + v[k] % 9, b = 11 + v[k + 3] % 14, p = v[k + 5] % 6; let d = ''
  for (let i = 0; i <= 420; i++) { const t = i / 420 * Math.PI * 2, r = R * (0.66 + 0.2 * Math.sin(a * t + p) + 0.14 * Math.cos(b * t)); d += `${i ? 'L' : 'M'}${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}` } return d
}

export default function UuidMint() {
  const n = screen.narrow
  const [kind, setKind] = useSaved('kind', 'UUID v7')
  const [many, setMany] = useSaved('many', 8)
  const [ids, setIds] = useSaved('ids', () => Array.from({ length: 8 }, () => KINDS['UUID v7'][0](now())))
  const [at, setAt] = useState(0)
  const [words, setWords] = useState('')
  const [caps, setCaps] = useSaved('caps', false)
  const [, about, bits] = KINDS[kind], first = useMemo(() => '019b4a7e-91d0-7c3a-a52e-6f0b8d41c7e9', []), id = ids[at] ?? first, got = read(words), show = s => caps && s.length === 36 ? s.toUpperCase() : s, info = read(id)
  const print = () => { const t = now(); setIds(Array.from({ length: many }, () => KINDS[kind][0](t))); setAt(0) }, H = n ? 250 : 350
  // With this many ids made, one chance in a million that two are the same.
  const safe = Math.sqrt(2 * 2 ** bits * 1e-6), big = safe >= 1e15 ? `${Math.round(safe / 1e15)} million billion` : safe >= 1e12 ? `${Math.round(safe / 1e12)} thousand billion` : `${Math.round(safe / 1e6)} million`
  const parts = id.length === 36 ? id.split('-') : id.match(/.{1,5}/g)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : [56, 34]} gap={n ? 18 : 28}>
      <Stack w="fill" h={H} bg="surface" border="line" clip align="center" justify="center" label="Copy this id" onPress={() => app.copy(show(id))}>
        <Draw w="fill" h={H - 2}>{({ w, h }) => (<>
          {Array.from({ length: 9 }, (_, k) => <Path key={k} d={Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(i / 60 * w).toFixed(1)} ${(h / 2 + Math.sin(i / 60 * Math.PI * (4 + id.charCodeAt(2) % 3) + k * 0.35) * h * 0.38).toFixed(1)}`).join('')} stroke="line" strokeW={0.8} opacity={0.55} />)}
          {[0, 1, 2].map(k => <Path key={'r' + k} d={rosette(id, n ? w / 2 : w * 0.5, h / 2, h * (0.52 - k * 0.1), k)} stroke="accent" strokeW={0.8} opacity={0.4} />)}{!n && [0.09, 0.91].map((x, i) => <Path key={x} d={rosette(id, w * x, h / 2, h * 0.27, 6 + i * 3)} stroke="accent" strokeW={0.9} opacity={0.75} />)}
          <Rect x={10} y={10} w={w - 20} h={h - 20} stroke="accent" strokeW={1.5} /><Rect x={15} y={15} w={w - 30} h={h - 30} stroke="accent" strokeW={0.6} /></>)}</Draw>
        <Col w="hug" align="center" gap={n ? 6 : 10} bg="surface/80" pad={[n ? 10 : 24, 12]}><Text size="sm" italic color="muted">{info?.say ?? kind}</Text>{n ? parts.map((p, i) => i % 2 === 0 && <Text key={i} font="mono" size={19} weight={600}>{show(parts.slice(i, i + 2).join(id.length === 36 ? '-' : ''))}</Text>) : <Text font="mono" size={id.length > 30 ? 29 : 36} weight={600}>{show(id)}</Text>}{info?.t && <Text size="sm" italic color="muted">made {when(info.t)}</Text>}</Col>
      </Stack>
      <Row w="fill" gap={n ? 18 : 48} align="start" wrap={n}>
        <Col w={n ? '100%' : 380} gap={16}><Row w="fill" gap={8} wrap>{Object.keys(KINDS).map(k => <Button key={k} size="sm" kind={k === kind ? 'primary' : 'outline'} onPress={() => setKind(k)}>{k}</Button>)}</Row><Text leading={1.5}>{about}</Text><Text size="sm" color="muted" leading={1.5}>After {big} of them{bits < 100 ? ' in one millisecond' : ''}, there is one chance in a million that two are the same.</Text>
          <Row w="fill" gap={14} wrap><Stepper value={many} min={1} max={50} onChange={setMany} /><Button kind="primary" onPress={print}>Print</Button><Switch checked={caps} onChange={setCaps}>Capitals</Switch></Row><Text size="xs" color="muted">Made with ordinary chance: right for rows, not for passwords or tokens.</Text></Col>
        <Col w={n ? '100%' : undefined} grow={!n} gap={0}>
          <Row w="fill" minH={36} border="text" borders="b" borderW={1.5}><Text grow font="title" weight={700}>The sheet</Text>{ids.length > 0 && <Text size="sm" underline label="Copy all" onPress={() => app.copy(ids.map(show).join('\n'))}>Copy all {ids.length}</Text>}</Row>
          {ids.slice(0, 50).map((x, i) => <Row key={x} w="fill" minH={n ? 38 : 30} gap={12} border="line" borders="b" bg={i === at ? 'raised' : undefined} label={x} onPress={() => setAt(i)}><Text w={24} size="xs" color="muted" align="end">{i + 1}</Text><Text grow font="mono" size={13} lines={1}>{show(x)}</Text></Row>)}{!ids.length && <Text color="muted" italic>Nothing has been printed yet. Press Print.</Text>}</Col>
        <Col w={n ? '100%' : 250} gap={10}><Row w="fill" minH={36} border="text" borders="b" borderW={1.5}><Text font="title" weight={700}>Read an old one</Text></Row><Entry w="fill" lines={2} font="mono" size={13} label="An id" placeholder="Paste an id here" value={words} onChange={setWords} bg="surface" border="line" pad={10} />{words.trim() ? <Text color={got ? 'text' : 'bad'} leading={1.5}>{got ? got.say : 'This is not an id of a kind known here'}.{got?.t ? ` Made ${when(got.t)}.` : ''}</Text> : <Text size="sm" color="muted">It shows the kind, and when it was made if the id says so.</Text>}</Col>
      </Row>
    </Col>
  )
}
