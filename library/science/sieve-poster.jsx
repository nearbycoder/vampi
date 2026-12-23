export const page = { title: 'Sieve poster', icon: 'hash', about: 'Strike out multiples until only primes are left', style: {
  dark: true, colors: { bg: '#101010', surface: '#1b1b1b', raised: '#262626', line: '#3a3a3a', text: '#ffffff', muted: '#a3a3a3', accent: '#ffe14d', onAccent: '#101010' },
  fonts: { body: 'grotesk', title: 'display' }, radius: { control: 0, card: 0 } } }

const LAST = 240, INKS = { 2: '#ff5a4f', 3: '#38b6ff', 5: '#4fd18b', 7: '#ff9f2e', 11: '#d58bff', 13: '#ff8fc4' }, SIEVE = [2, 3, 5, 7, 11, 13]
const prime = v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return false; return v > 1 }
const split = v => { const out = []; for (let d = 2; v > 1; d++) while (v % d === 0) { out.push(d); v /= d } return out }

export default function SievePoster() {
  const n = screen.narrow
  const [struck, setStruck] = useSaved('struck', [2, 3, 5])
  const [cols, setCols] = useSaved('cols', 20)
  const [picked, setPicked] = useState(91)
  const [wrong, setWrong] = useState(null)
  const wide = n ? Math.min(cols, 12) : cols, rows = Math.ceil(LAST / wide), next = SIEVE.find(p => !struck.includes(p)), done = !next
  const by = v => struck.find(p => v % p === 0 && v !== p), high = n ? rows * 27 : screen.height - 72
  const open = Array.from({ length: LAST }, (_, i) => i + 1).filter(v => v > 1 && !by(v))
  const press = e => {
    const v = Math.floor(e.y / e.h * rows) * wide + Math.floor(e.x / e.w * wide) + 1
    if (v > LAST) return
    setPicked(v)
    setWrong(null)
    if (v === next) setStruck([...struck, v].sort((a, b) => a - b))
    else if (SIEVE.includes(v) && struck.at(-1) === v) setStruck(struck.filter(p => p !== v))
    else if (!done && !by(v) && v > 1 && !struck.includes(v)) setWrong(v)
  }
  const sheet = ({ w, h }) => {
    const u = w / wide, k = h / rows, size = Math.max(11, Math.min(u * 0.46, k * 0.62, 30)), X = v => ((v - 1) % wide + 0.5) * u, Y = v => (Math.floor((v - 1) / wide) + 0.5) * k
    return (
      <>
        {SIEVE.map(p => { const list = Array.from({ length: LAST }, (_, i) => i + 1).filter(v => by(v) === p); return <Path key={p} d={list.map(v => `M${(X(v) - u * 0.5 + 0.5).toFixed(1)} ${(Y(v) - k * 0.5 + 0.5).toFixed(1)}h${(u - 1).toFixed(1)}v${(k - 1).toFixed(1)}h${(1 - u).toFixed(1)}Z`).join('') || 'M0 0'} fill={INKS[p]} opacity={0.94} /> })}
        <Rect x={X(picked) - u / 2 + 1.5} y={Y(picked) - k / 2 + 1.5} w={u - 3} h={k - 3} stroke="text" strokeW={3} />
        {Array.from({ length: LAST }, (_, i) => i + 1).map(v => { const p = by(v); return (
          <Label key={v} x={X(v)} y={Y(v)} anchor="center" base="middle" size={p ? size * 0.72 < 11 ? 11 : size * 0.72 : size} font="grotesk" weight={p ? 500 : 700} opacity={v === 1 ? 0.4 : 1}
            color={p ? '#101010' : struck.includes(v) ? INKS[v] : done ? 'accent' : 'text'}>{v}</Label>) })}
      </>
    )
  }
  const parts = split(picked), word = picked === 1 ? 'Neither prime nor composite' : parts.length === 1 ? 'Prime' : parts.join(' × ')
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : [36, 36]} gap={n ? 22 : 44} align="start" wrap={n}>
      {n && <Text size={64} font="display" leading={1} upper>{done ? `${open.length} primes` : `Strike ${next}`}</Text>}
      <Col w={n ? '100%' : undefined} grow={!n}><Draw w="fill" h={high} label="Numbers from 1 to 240: press the next prime" cursor="pointer" onPress={press}>{sheet}</Draw></Col>
      <Col w={n ? '100%' : 300} h={n ? undefined : screen.height - 72} gap={24} justify="between">
        <Col gap={16} w="fill">
          {!n && <Text size={104} font="display" leading={0.98} upper>{done ? `${open.length} primes` : `Strike ${next}`}</Text>}
          <Text size="lg" leading={1.5} color={wrong ? 'warn' : 'text'}>{wrong ? `${wrong} is open, but ${next} comes first.` : done ? `17 × 17 is 289, past the end of the sheet. So whatever no smaller prime has struck is prime.` : `${next} is the first number still open. Press it to strike its multiples.`}</Text>
          <Row gap={6} wrap>{SIEVE.map(p => <Row key={p} minW={38} h={32} justify="center" bg={struck.includes(p) ? INKS[p] : 'surface'} label={`Strike by ${p}`} onPress={() => setStruck(struck.includes(p) ? struck.filter(q => q !== p) : [...struck, p].sort((a, b) => a - b))}><Text weight={700} color={struck.includes(p) ? '#101010' : 'muted'}>{p}</Text></Row>)}</Row>
        </Col>
        <Col gap={4} w="fill" pad={[14, 0, 0, 0]} border="text" borders="t" borderW={3}>
          <Text size={72} font="display" leading={1}>{picked}</Text><Text size="xl" weight={600}>{word}</Text>
        </Col>
        <Col gap={12} w="fill">
          <Row w="fill"><Text grow color="muted">Numbers in a row</Text><Stepper value={wide} min={6} max={n ? 12 : 30} onChange={setCols} /></Row>
          <Text size="sm" color="muted">Try 6 or 12 in a row: beyond 3, every prime falls in the same few columns.</Text>
          <Button wide kind="outline" onPress={() => { setStruck([]); setWrong(null) }}>Clear the sheet</Button>
        </Col>
      </Col>
    </Row>
  )
}
