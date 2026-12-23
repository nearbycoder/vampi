export const page = { title: 'Avalanche', icon: 'hash', about: 'Hashes of any text, bit by bit, beside a second text', style: {
  dark: true, colors: { bg: '#000000', surface: '#111111', raised: '#1d1d1d', line: '#3a3a3a', text: '#ffffff', muted: '#a0a0a0', accent: '#ff2d20', onAccent: '#ffffff' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 14, lg: 16, xl: 22, title: 28, hero: 60 }, radius: { control: 0, card: 0 } } }
const bytes = s => { const o = []; for (const ch of s) { const c = ch.codePointAt(0); if (c < 128) o.push(c); else if (c < 2048) o.push(192 | c >> 6, 128 | c & 63); else if (c < 65536) o.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63); else o.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63) } return o }
const PRIMES = []; for (let i = 2; PRIMES.length < 64; i++) if (PRIMES.every(p => i % p)) PRIMES.push(i)
const part = v => Math.floor((v - Math.floor(v)) * 4294967296) | 0, K = PRIMES.map(p => part(Math.cbrt(p))), H0 = PRIMES.slice(0, 8).map(p => part(Math.sqrt(p)))
// The text, one bit, noughts, and its length in the last eight bytes: whole blocks of 64.
const blocks = b => { const l = [...b, 128]; while (l.length % 64 !== 56) l.push(0); const n = b.length * 8; for (const v of [Math.floor(n / 4294967296), n >>> 0]) l.push(v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255); return l }
const word = (m, i) => m[i] << 24 | m[i + 1] << 16 | m[i + 2] << 8 | m[i + 3], turn = (x, n) => x >>> n | x << 32 - n, hex = v => (v >>> 0).toString(16).padStart(8, '0')
function sha256(b) {
  const m = blocks(b), h = [...H0]
  for (let at = 0; at < m.length; at += 64) {
    const w = Array.from({ length: 16 }, (_, i) => word(m, at + i * 4)); for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (turn(x, 7) ^ turn(x, 18) ^ x >>> 3) + w[i - 7] + (turn(y, 17) ^ turn(y, 19) ^ y >>> 10) | 0 }
    let [a, c, d, e, f, g, j, k] = h
    for (let i = 0; i < 64; i++) { const t = k + (turn(f, 6) ^ turn(f, 11) ^ turn(f, 25)) + (f & g ^ ~f & j) + K[i] + w[i] | 0, u = (turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + (a & c ^ a & d ^ c & d) | 0; k = j; j = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0 }
    [a, c, d, e, f, g, j, k].forEach((v, i) => { h[i] = h[i] + v | 0 })
  } return h.map(hex).join('')
}
function sha1(b) {
  const m = blocks(b), h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0].map(v => v | 0)
  for (let at = 0; at < m.length; at += 64) { const w = Array.from({ length: 16 }, (_, i) => word(m, at + i * 4)); for (let i = 16; i < 80; i++) w[i] = turn(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 31); let [a, c, d, e, f] = h
    for (let i = 0; i < 80; i++) { const q = i < 20 ? c & d | ~c & e : i < 40 || i > 59 ? c ^ d ^ e : c & d | c & e | d & e, t = turn(a, 27) + q + f + [0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xca62c1d6][Math.floor(i / 20)] + w[i] | 0; f = e; e = d; d = turn(c, 2); c = a; a = t }
    [a, c, d, e, f].forEach((v, i) => { h[i] = h[i] + v | 0 }) } return h.map(hex).join('')
}
const crc = b => { let c = -1; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1 } return hex(~c) }
const fnv = b => { let h = 0x811c9dc5; for (const x of b) { h ^= x; h = h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24) >>> 0 } return hex(h) }
const WAYS = { 'SHA-256': [sha256, 'For seals and downloads. Not for passwords: it is too fast.'], 'SHA-1': [sha1, 'Broken for seals since 2017. Git still names its objects with it.'], 'CRC-32': [crc, 'Finds damage on the way. Anyone can make a match on purpose.'], 'FNV-1a': [fnv, 'Small and quick, for tables in memory. Not for safety.'] }
const bitsOf = h => [...h].flatMap(c => [8, 4, 2, 1].map(b => parseInt(c, 16) & b ? 1 : 0))

export default function Avalanche() {
  const n = screen.narrow
  const [a, setA] = useSaved('first', 'The invoice is 100 euro.')
  const [b, setB] = useSaved('second', 'The invoice is 900 euro.')
  const [way, setWay] = useSaved('way', 'SHA-256')
  const [sum, setSum] = useState('')
  const f = WAYS[way][0], h = useMemo(() => f(bytes(a)), [a, way]), g = useMemo(() => f(bytes(b)), [b, way]), x = bitsOf(h), y = bitsOf(g), diff = x.map((v, i) => v !== y[i]), many = diff.filter(Boolean).length
  const across = x.length > 200 ? 32 : x.length > 100 ? 20 : 16, cols = n && across === 32 ? 16 : across, down = Math.ceil(x.length / cols), want = sum.toLowerCase().replace(/[^\da-f]/g, ''), ok = want === h
  const Side = ({ v, set, h: k, label }) => <Col w={n ? '100%' : undefined} grow={!n} gap={10}><Entry w="fill" lines={2} label={label} placeholder={label} size={n ? 16 : 20} value={v} onChange={set} pad={0} /><Row w="fill" gap={10} align="start" border="line" borders="t" pad={[0, 10]}><Text grow size={n ? 12 : 13} color="muted" leading={1.6}>{(k.match(/.{8}/g) ?? []).map((p, i) => <Text key={i} mono size={n ? 12 : 13} color={p === (label === 'One text' ? g : h).slice(i * 8, i * 8 + 8) ? 'text' : 'muted'}>{p} </Text>)}</Text><Icon name="copy" size={15} color="muted" label={`Copy the hash of ${label.toLowerCase()}`} onPress={() => app.copy(k)} /></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [44, 32]} gap={n ? 20 : 28} justify="between">
      <Row w="fill" gap={n ? 20 : 48} align="start" wrap={n}><Side v={a} set={setA} h={h} label="One text" /><Side v={b} set={setB} h={g} label="Another text" /></Row>
      <Draw w="fill" h={n ? down * (358 / cols) : Math.min(420, down * (1112 / cols))} label="The bits of the first hash; red ones differ in the second">{({ w, h: H }) => { const u = w / cols, v = H / down, sq = want1 => x.map((bit, i) => want1(bit, i) ? `M${(i % cols * u + 1.5).toFixed(1)} ${(Math.floor(i / cols) * v + 1.5).toFixed(1)}h${(u - 3).toFixed(1)}v${(v - 3).toFixed(1)}h${(3 - u).toFixed(1)}Z` : '').join('') || 'M0 0'
        return <><Path d={sq(bit => !bit)} fill="raised" /><Path d={sq(bit => bit)} fill="text" /><Path d={sq((bit, i) => diff[i] && bit)} fill="accent" /><Path d={sq((bit, i) => diff[i] && !bit)} fill="#7a120c" /></> }}</Draw>
      <Row w="fill" gap={n ? 16 : 48} align="end" wrap={n}>
        <Col w={n ? '100%' : 400} gap={6}><Text size={n ? 34 : 52} weight={700} leading={1} color={many ? 'accent' : 'text'}>{Math.round(many / x.length * 100)} %</Text><Text color="muted">{many ? `${many} of ${x.length} bits turned over. A good hash turns about half, however small the change.` : 'The two texts have the same hash.'}</Text></Col>
        <Col grow gap={12} minW={n ? 340 : 0}><Row w="fill" gap={8} wrap>{Object.keys(WAYS).map(k => <Button key={k} size="sm" kind={k === way ? 'primary' : 'outline'} onPress={() => setWay(k)}>{k}</Button>)}</Row><Text size="sm" color="muted">{WAYS[way][1]}</Text>
          <Entry w="fill" label="A hash to compare" placeholder="Paste a hash to compare it with the first text" size="sm" value={sum} onChange={setSum} border={want ? (ok ? 'text' : 'accent') : 'line'} pad={[12, 9]} />{!!want && <Text size="sm" weight={700} color={ok ? 'text' : 'accent'}>{ok ? 'It is the same.' : want.length !== h.length ? `It has ${want.length} signs, and ${way} gives ${h.length}.` : 'It is another hash.'}</Text>}</Col>
      </Row>
    </Col>
  )
}
