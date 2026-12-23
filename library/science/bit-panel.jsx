export const page = { title: 'Bit panel', icon: 'cpu', about: 'Sixteen switches, and what they can mean', style: {
  dark: true, colors: { bg: '#262322', surface: '#312d2b', raised: '#3e3936', line: '#57504b', text: '#f3ebdf', muted: '#b3a89a', accent: '#e9a02c', onAccent: '#241803' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 92 }, radius: { control: 2, card: 0 } } }
export const samples = { './registers': [{ name: 'Pi, as a half float', v: 0x4248 }, { name: 'The letters OK', v: 0x4f4b }, { name: 'Port 8080', v: 8080 }, { name: 'Lowest signed number', v: 0x8000 }] }

const OCHRE = '#e9a02c', VIOLET = '#b8326f'
// How each reading cuts the sixteen bits, from the left.
const WAYS = { Unsigned: [16], Signed: [1, 15], Hex: [4, 4, 4, 4], Octal: [1, 3, 3, 3, 3, 3], Letters: [8, 8], 'Half float': [1, 5, 10] }
const NAMES = { Signed: ['sign', 'value'], Letters: ['first', 'second'], 'Half float': ['sign', 'exponent', 'fraction'] }
const signed = v => v > 32767 ? v - 65536 : v
const letter = c => c > 32 && c < 127 ? String.fromCharCode(c) : c === 32 ? '␣' : '·'
function half(v) {
  const s = v >> 15 ? -1 : 1, e = v >> 10 & 31, f = v & 1023
  return e === 31 ? (f ? NaN : s * Infinity) : e ? s * 2 ** (e - 15) * (1 + f / 1024) : s * 2 ** -14 * f / 1024
}
// The nearest half float; a tie goes to the even one.
function toHalf(x) {
  const s = x < 0 ? 0x8000 : 0, a = Math.abs(x)
  if (!a) return s
  const e = Math.max(-14, Math.floor(Math.log2(a))), q = a / 2 ** e * 1024, low = Math.floor(q), m = q - low > 0.5 || (q - low === 0.5 && low % 2) ? low + 1 : low
  return m < 1024 ? s | m : Math.min(0x7c00, (e + 15) * 1024 + m - 1024) | s
}
const READ = {
  Unsigned: v => String(v), Signed: v => String(signed(v)), Hex: v => v.toString(16).toUpperCase().padStart(4, '0'), Octal: v => v.toString(8).padStart(6, '0'), Letters: v => letter(v >> 8) + letter(v & 255),
  'Half float': v => { const x = half(v); return isNaN(x) ? 'not a number' : !isFinite(x) ? (x > 0 ? 'infinity' : '-infinity') : x === 0 ? (v ? '-0' : '0') : Math.abs(x) < 0.0001 ? `${(x * 1e6).toPrecision(4)} millionths` : String(+x.toPrecision(5)) },
}
// Turns typed words into bits, read the same way as the panel reads them.
function bits(way, w) {
  const t = w.trim(), n = Number(t.replace(',', '.'))
  if (!t) return null
  if (way === 'Hex') return /^[0-9a-f]{1,4}$/i.test(t) ? parseInt(t, 16) : null
  if (way === 'Octal') return /^[0-7]{1,6}$/.test(t) && parseInt(t, 8) < 65536 ? parseInt(t, 8) : null
  if (way === 'Letters') return t.length < 3 && [...t].every(c => c.charCodeAt(0) < 256) ? t.padStart(2, ' ').charCodeAt(0) * 256 + t.padStart(2, ' ').charCodeAt(1) : null
  if (way === 'Half float') return isNaN(n) ? null : toHalf(n)
  return Number.isInteger(n) && n >= (way === 'Signed' ? -32768 : 0) && n <= (way === 'Signed' ? 32767 : 65535) ? n & 65535 : null
}
const HINT = { Unsigned: '0 to 65535', Signed: '-32768 to 32767', Hex: '0 to FFFF', Octal: '0 to 177777', Letters: 'Two letters', 'Half float': 'Such as 0.1' }

export default function BitPanel() {
  const n = screen.narrow, regs = useRecords('./registers')
  const [v, setV] = useSaved('word', 0x4248)
  const [way, setWay] = useSaved('way', 'Half float')
  const [carry, setCarry] = useState(false)
  const [words, setWords] = useState('')
  const [name, setName] = useState('')
  const put = (x, out = false) => { setV(x & 65535); setCarry(out) }, typed = bits(way, words)
  const groups = WAYS[way].reduce((l, size) => { const from = l.length ? l.at(-1).to : 0; return [...l, { from, to: from + size }] }, []), group = i => groups.findIndex(g => i < g.to)
  const across = n ? 8 : 16, rowH = n ? 190 : 270
  const flip = e => { const i = Math.min(across - 1, Math.max(0, Math.floor(e.x / e.w * across))) + (n && e.y > rowH ? 8 : 0); put(v ^ (1 << (15 - i)), carry) }
  const panel = ({ w }) => {
    const u = w / across, lampR = n ? 9 : 15, sw = Math.min(u * 0.62, 42), sh = n ? 62 : 96
    return Array.from({ length: 16 }, (_, i) => {
      const on = v >> (15 - i) & 1, row = Math.floor(i / across), x = (i % across + 0.5) * u, y = row * rowH, g = group(i), ink = g % 2 ? VIOLET : OCHRE, first = groups[g].from === i || i % across === 0, end = Math.min(groups[g].to, (row + 1) * across), top = y + (n ? 74 : 116), tag = NAMES[way]?.[g] ?? (way === 'Hex' ? READ.Hex(v)[g] : way === 'Octal' ? READ.Octal(v)[g] : '')
      return (
        <Fragment key={i}>
          {first && <><Path d={`M${x - u / 2 + 5} ${y + 7}V${y + 1}H${x + (end - i - 0.5) * u - 5}V${y + 7}`} stroke={ink} strokeW={2} /><Label x={x + (end - i - 1) * u / 2} y={y + 24} anchor="center" size={n ? 13 : 16} weight={600} color="text">{tag}</Label></>}
          {!!on && <Circle cx={x} cy={y + (n ? 48 : 60)} r={lampR * 1.9} fill="#ff8a1f" opacity={0.2} />}
          <Circle cx={x} cy={y + (n ? 48 : 60)} r={lampR} fill={on ? '#ffc56b' : '#171413'} stroke={on ? '#ffe6bd' : '#57504b'} strokeW={2} />
          <Rect x={x - sw / 2} y={top} w={sw} h={sh} r={3} fill={ink} /><Rect x={x - sw / 2} y={on ? top + sh * 0.52 : top} w={sw} h={sh * 0.48} r={3} fill="#00000040" /><Rect x={x - sw / 2} y={on ? top : top + sh - 5} w={sw} h={5} r={2} fill="#ffffff60" />
          <Label x={x} y={top + sh + (n ? 20 : 27)} anchor="center" size={n ? 12 : 14} color="muted">{n || way === 'Hex' ? 15 - i : 2 ** (15 - i)}</Label>
        </Fragment>)
    })
  }
  const OPS = [['Add 1', () => put(v + 1, v === 65535)], ['Take 1', () => put(v - 1, v === 0)], ['Shift left', () => put(v << 1, v > 32767)], ['Shift right', () => put(v >> 1, v % 2 === 1)], ['Invert', () => put(~v)], ['Negate', () => put(-v)], ['Clear', () => put(0)]]
  const says = { Unsigned: 'Each lamp is worth twice the one to its right.', Signed: v > 32767 ? `The sign lamp is lit and counts as -32768. The rest adds ${v - 32768}.` : 'The sign lamp is dark. Lit, it would count as -32768.', Hex: 'Four lamps make one digit, 0 to F.', Octal: 'Three lamps make one digit. The first stands alone.', Letters: `Two bytes: ${v >> 8} and ${v & 255}.`,
    'Half float': (v >> 10 & 31) === 31 ? 'An exponent of 31 is kept for infinity and for what is not a number.' : (v >> 10 & 31) ? `2 to the power ${(v >> 10 & 31) - 15}, times ${(1 + (v & 1023) / 1024).toFixed(4)}.` : `2 to the power -14, times ${((v & 1023) / 1024).toFixed(4)}.` }[way]
  return (
    <Col w="fill" minH={screen.height} justify="between" pad={n ? [16, 18] : [48, 36]} gap={n ? 18 : 24}>
      <Row w="fill" gap={30} align="end" wrap={n}>
        <Col grow minW={n ? 340 : 0} gap={6}><Text size={n ? 54 : 104} weight={700} leading={1} track={-2} lines={1}>{READ[way](v)}</Text><Text size="lg" color="muted">{says}</Text></Col>
        <Row w={n ? '100%' : 250} gap={8}><Input placeholder={HINT[way]} label="Set to" value={words} onChange={setWords} onEnter={() => { if (typed !== null) { put(typed); setWords('') } }} /><Button kind="outline" off={typed === null} onPress={() => { put(typed); setWords('') }}>Set</Button></Row>
      </Row>
      <Scroll dir="x" w="fill" gap={n ? 18 : 30}>{Object.keys(WAYS).map(k => <Col key={k} gap={2} pad={[0, 10]} border={k === way ? 'accent' : 'line'} borders="t" borderW={2} minW={n ? 96 : 130} onPress={() => { setWay(k); setWords('') }}><Text size="sm" color={k === way ? 'accent' : 'muted'}>{k}</Text><Text size="lg" weight={600} lines={1}>{READ[k](v)}</Text></Col>)}</Scroll>
      <Draw w="fill" h={n ? rowH * 2 - 10 : rowH - 16} label="Switches: press one to flip it" cursor="pointer" onPress={flip}>{panel}</Draw>
      <Row w="fill" gap={8} wrap>{OPS.map(([k, f]) => <Button key={k} onPress={f}>{k}</Button>)}<Row gap={8} pad={[8, 0]}><Col w={14} h={14} radius={7} bg={carry ? '#ffc56b' : '#171413'} border="line" /><Text color="muted">Carry</Text></Row></Row>
      <Row w="fill" gap={n ? 0 : 26} align="start" wrap>
        {regs.map(r => <Row key={r.id} w={n ? '100%' : 236} minH={40} gap={8} border="line" borders="b" onPress={() => put(r.v)}><Text grow lines={1}>{r.name}</Text><Text mono size="sm" color="accent">{READ.Hex(r.v)}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => regs.remove(r.id)} /></Row>)}
        <Row w={n ? '100%' : 300} pad={[0, n ? 12 : 2]}><Input placeholder="Name this word to keep it" value={name} onChange={setName} onEnter={() => { if (name.trim()) regs.add({ name: name.trim(), v }); setName('') }} /></Row>
      </Row>
    </Col>
  )
}
