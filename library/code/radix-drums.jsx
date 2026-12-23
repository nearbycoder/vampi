export const page = { title: 'Radix drums', icon: 'hash', about: 'One number on the drums of any base', style: {
  dark: true, colors: { bg: '#34383b', surface: '#3f4447', raised: '#4b5154', line: '#5d6467', text: '#f1efe8', muted: '#b7bcbb', accent: '#e8442e', onAccent: '#ffffff', bad: '#ff9a85' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, title: 34, hero: 70 }, radius: { control: 4, card: 4 } } }
const MAX = Number.MAX_SAFE_INTEGER, NAME = { 2: 'binary', 3: 'ternary', 8: 'octal', 10: 'decimal', 12: 'dozens', 16: 'hexadecimal', 20: 'scores', 36: 'all digits and letters', 60: 'sixties' }
const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ', show = (v, b) => v.toString(b).toUpperCase()
const group = (s, b) => { const k = b === 10 ? 3 : b === 2 || b === 16 ? 4 : b === 8 ? 3 : 0; return k ? s.replace(new RegExp(`(?=(.{${k}})+$)`, 'g'), ' ').trim() : s }
// 0x, 0b and 0o say their base; so does 36#zz. Anything else is read in the base of the drums.
function read(t, b) {
  let s = t.trim().toLowerCase().replace(/[\s_,']/g, ''), base = b; const m = s.match(/^0([xbo])(.+)$/), k = s.match(/^(\d+)#(.+)$/)
  if (k && +k[1] >= 2 && +k[1] <= 36) { base = +k[1]; s = k[2] } else if (m && !(m[1] === 'b' && b > 11) && !(m[1] === 'x' && b > 33) && !(m[1] === 'o' && b > 24)) { base = { x: 16, b: 2, o: 8 }[m[1]]; s = m[2] }
  let v = 0; if (!s) return { v: 0, base }
  for (const c of s) { const d = digits.indexOf(c.toUpperCase()); if (d < 0 || d >= base) return { why: `“${c.toUpperCase()}” is no digit in base ${base}` }; v = v * base + d; if (v > MAX) return { why: 'This is more than 53 bits, too large to hold exactly' } }
  return { v, base }
}
const signed = (v, bits) => { const m = 2 ** bits, x = v % m; return x >= m / 2 ? x - m : x }
function Drum({ d, base, w, last, onTurn }) {
  const h = Math.round(w * 1.75), big = w >= 44, a = digits[(d + 1) % base], c = digits[(d + base - 1) % base], ink = last ? '#ffffff' : '#f4f1e6'
  return <Stack w={w} h={h} clip radius={3} bg={{ from: last ? '#7d1c10' : '#08090a', to: last ? '#d8402b' : '#33373a', angle: 180 }} align="center" justify="center" label={`Digit ${digits[d]}. Press above to add, below to take away`} onPress={e => onTurn(e.y < e.h / 2 ? 1 : -1)}>
    <Draw w={w} h={h}><Rect x={0} y={h / 2} w={w} h={h / 2} fill={last ? '#5f150b' : '#000000'} opacity={0.35} /><Rect x={0} y={0} w={w} h={h * 0.12} fill="#000000" opacity={0.3} />
      {big && <><Label x={w / 2} y={h * 0.07} size={w * 0.62} anchor="center" base="middle" weight={600} color="#ffffff66">{a}</Label><Label x={w / 2} y={h * 0.93} size={w * 0.62} anchor="center" base="middle" weight={600} color="#ffffff66">{c}</Label></>}
      <Label x={w / 2} y={h / 2} size={w * (big ? 0.86 : 0.95)} anchor="center" base="middle" weight={600} color={ink}>{digits[d]}</Label><Line x1={0} x2={w} y1={h / 2} y2={h / 2} stroke="#000000" strokeW={1} opacity={0.35} /></Draw></Stack>
}

export default function RadixDrums() {
  const n = screen.narrow
  const [v, setV] = useSaved('number', 48879)
  const [base, setBase] = useSaved('base', 16)
  const [words, setWords] = useState('')
  const got = words ? read(words, base) : null, s = show(v, base), room = n ? 358 : 1096, slots = Math.max(base === 2 ? 16 : base < 9 ? 8 : 6, s.length), cells = [...s.padStart(slots, '0')].map(c => digits.indexOf(c))
  const rows = slots > 32 ? (n ? 5 : 2) : slots > 20 ? (n ? 3 : 1) : slots > 10 && n ? 2 : 1, per = Math.ceil(slots / rows / 4) * 4, wide = Math.min(n ? 84 : 148, Math.floor((room - (Math.min(slots, per) - 1) * 4) / Math.min(slots, per)))
  const turn = (i, by) => { const x = v + by * base ** (slots - 1 - i); if (x >= 0 && x <= MAX) setV(x) }, bits = v ? show(v, 2).length : 1, ones = [...show(v, 2)].filter(c => c === '1').length, lines = []; for (let i = cells.length; i > 0; i -= per) lines.unshift([Math.max(0, i - per), i])
  const put = () => { if (got && !got.why) { setV(got.v); setBase(got.base); setWords('') } }
  const facts = [['Bits', `${bits}, ${ones} of them set`], ['Room', bits <= 8 ? 'one byte' : `${Math.ceil(bits / 8)} bytes`], ['As int8', signed(v, 8)], ['As int16', signed(v, 16)], ['As int32', signed(v, 32)], ['As a sign', v > 32 && v < 0x110000 && !(v >= 0xd800 && v < 0xe000) && !(v >= 0xe000 && v < 0xf900) && v !== 127 ? String.fromCodePoint(v) : 'none']]
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [52, 40]} gap={n ? 22 : 34} justify="between">
      <Row w="fill" gap={n ? 12 : 24} align="end" wrap={n}>
        <Col gap={2} w={n ? '100%' : undefined} grow={!n}><Text size={n ? 28 : 40} weight={600} leading={1}>Base {base}{NAME[base] ? `, ${NAME[base]}` : ''}</Text><Text color={got?.why ? 'bad' : 'muted'}>{got?.why ?? (got ? `${group(show(got.v, 10), 10)} in decimal. Press Enter to set it.` : 'Press the upper or lower half of a drum to turn it. The next one carries.')}</Text></Col>
        <Row w={n ? '100%' : 420} gap={8}><Input grow value={words} onChange={setWords} onEnter={put} placeholder={`0xFF, 0b1010, 36#ZZ or base ${base}`} /><Button kind="primary" off={!got || !!got.why} onPress={put}>Set</Button></Row></Row>
      <Col w="fill" bg="#1b1d1f" radius={8} pad={n ? 0 : [14, 18]} gap={n ? 0 : 14} align="center" border="#5d6467">{lines.map(([a, b]) => <Row key={a} gap={4} justify="center" pad={n ? [0, 6] : 0}>{cells.slice(a, b).map((d, i) => <Drum key={a + i} d={d} base={base} w={wide} last={a + i === cells.length - 1} onTurn={by => turn(a + i, by)} />)}</Row>)}</Col>
      <Row w="fill" gap={16}><Text w={24} size="lg" weight={600}>2</Text><Col grow><Slider label="Base" value={base} min={2} max={36} onChange={setBase} /></Col><Text w={30} size="lg" weight={600}>36</Text><Button kind="outline" onPress={() => setV(0)}>To zero</Button></Row>
      <Row w="fill" gap={n ? 22 : 56} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={0}>{[...new Set([2, 8, 10, 16, 36, base])].sort((a, b) => a - b).map(b => <Row key={b} w="fill" minH={n ? 44 : 36} gap={14} border="line" borders="b"><Text w={26} align="end" weight={600} color={b === base ? 'bad' : 'muted'}>{b}</Text><Text grow size={b === 2 ? (n ? 14 : 16) : 20} weight={500} label={`Show base ${b}`} onPress={() => setBase(b)}>{group(show(v, b), b)}</Text><Icon name="copy" size={15} color="muted" label={`Copy in base ${b}`} onPress={() => app.copy(show(v, b))} /></Row>)}</Col>
        <Col w={n ? '100%' : 330} gap={0}>{facts.map(([k, x]) => <Row key={k} w="fill" minH={30} gap={12}><Text w={90} color="muted">{k}</Text><Text weight={500}>{String(x)}</Text></Row>)}</Col>
      </Row>
    </Col>
  )
}
