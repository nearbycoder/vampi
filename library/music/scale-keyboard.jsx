export const page = { title: 'Scale keyboard', icon: 'keyboard', about: 'Every mode in every key, and which you have practised', style: {
  dark: true, colors: { bg: '#0e0d0f', surface: '#17161a', raised: '#232127', line: '#343139', text: '#f4efe4', muted: '#9b948a', accent: '#d2a856', onAccent: '#1b1408' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 999, card: 0 } } }
export const samples = { './played': [
  { root: 0, mode: 0, day: '2026-12-22' }, { root: 7, mode: 0, day: '2026-12-22' }, { root: 2, mode: 1, day: '2026-12-21' }, { root: 9, mode: 5, day: '2026-12-21' }, { root: 5, mode: 0, day: '2026-12-19' },
  { root: 7, mode: 4, day: '2026-12-17' }, { root: 4, mode: 5, day: '2026-12-12' }, { root: 10, mode: 0, day: '2026-12-09' }, { root: 2, mode: 0, day: '2026-12-02' }, { root: 9, mode: 1, day: '2026-11-28' } ] }
const MODES = [['Major', '0 2 4 5 7 9 11'], ['Dorian', '0 2 3 5 7 9 10'], ['Phrygian', '0 1 3 5 7 8 10'], ['Lydian', '0 2 4 6 7 9 11'], ['Mixolydian', '0 2 4 5 7 9 10'], ['Minor', '0 2 3 5 7 8 10'], ['Harmonic minor', '0 2 3 5 7 8 11'], ['Blues', '0 3 5 6 7 10']].map(([name, s]) => ({ name, steps: s.split(' ').map(Number) }))
const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], WHITE = [0, 2, 4, 5, 7, 9, 11], LETTERS = 'CDEFGAB'
// Seven-note scales take one letter for each step, so that F# major has an E# and not an F.
const spell = (root, steps) => steps.map((s, i) => {
  if (steps.length !== 7) return ROOTS[(root + s) % 12]
  const at = (LETTERS.indexOf(ROOTS[root][0]) + i) % 7, off = ((root + s - WHITE[at] + 18) % 12) - 6
  return LETTERS[at] + (off > 0 ? '#'.repeat(off) : 'b'.repeat(-off))
})
function Keys({ root, tones, names, lit, onRoot }) {
  const whites = screen.narrow ? 8 : 15, list = Array.from({ length: whites }, (_, i) => Math.floor(i / 7) * 12 + WHITE[i % 7]), high = screen.narrow ? 250 : 330
  const blacks = list.slice(0, -1).filter(k => ![4, 11].includes(k % 12)).map(k => k + 1)
  const press = e => {
    const kw = e.w / whites, b = e.y < e.h * 0.6 && blacks.find(k => Math.abs(e.x - (list.indexOf(k - 1) + 1) * kw) < kw * 0.31)
    onRoot((b || list[Math.max(0, Math.min(whites - 1, Math.floor(e.x / kw)))]) % 12)
  }
  return (
    <Draw w="fill" h={high} onPress={press} cursor="pointer" label="Keyboard">
      {({ w, h }) => {
        const kw = w / whites, dot = (k, x, y, dark) => {
          const i = tones.indexOf(k % 12); if (i < 0) return null
          const r = Math.min(17, kw * (dark ? 0.27 : 0.38)), first = k % 12 === root, on = lit.includes(k % 12)
          return <Fragment key={'d' + k}><Circle cx={x} cy={y} r={r} fill={first || on ? 'accent' : dark ? '#4b4650' : '#1c1a1e'} /><Label x={x} y={y} anchor="center" base="middle" size={screen.narrow ? 12 : 13} weight={600} color={first || on ? 'onAccent' : '#f4efe4'}>{names[i]}</Label></Fragment>
        }
        return (
          <>
            {list.map((k, i) => <Rect key={k} x={i * kw + 1} y={-8} w={kw - 2} h={h + 2} r={6} fill={{ from: '#e2dbcb', via: '#f6f1e6', to: tones.includes(k % 12) ? '#fbf7ee' : '#d8d1c0' }} />)}
            {list.map((k, i) => dot(k, (i + 0.5) * kw, h - 38, false))}
            {blacks.map(k => { const x = (list.indexOf(k - 1) + 1) * kw; return <Fragment key={k}><Rect x={x - kw * 0.31} y={-8} w={kw * 0.62} h={h * 0.6 + 8} r={5} fill="#0a090b" /><Rect x={x - kw * 0.24} y={-8} w={kw * 0.48} h={h * 0.6 - 4} r={4} fill={{ from: '#1d1b20', to: '#353239' }} />{dot(k, x, h * 0.6 - 34, true)}</Fragment> })}
            <Rect x={0} y={0} w={w} h={5} fill="#7c1f26" />
          </>
        )
      }}
    </Draw>
  )
}
export default function ScaleKeyboard() {
  const played = useRecords('./played'), n = screen.narrow
  const [root, setRoot] = useSaved('root', 2)
  const [mode, setMode] = useSaved('mode', 1)
  const [step, setStep] = useState(null)
  const m = MODES[mode], names = spell(root, m.steps), tones = m.steps.map(s => (root + s) % 12), done = played.find(p => p.root === root && p.mode === mode)
  const lit = step === null || m.steps.length !== 7 ? [] : [0, 2, 4].map(i => tones[(step + i) % 7]), known = new Set(played.map(p => p.root + ':' + p.mode)).size
  const heat = (r, k) => { const p = played.find(x => x.root === r && x.mode === k); return !p ? 'raised' : p.day >= today(-7) ? 'accent' : 'accent/45' }
  const mark = () => done?.day === today() ? played.remove(done.id) : done ? played.put(done.id, { day: today() }) : played.add({ root, mode, day: today() })
  const Box = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Box w="fill" grow={!n} align="center" pad={n ? [20, 24] : [56, 24]} gap={n ? 24 : 48}>
        <Col grow={!n} gap={n ? 16 : 24}>
          <Text size={n ? 46 : 84} weight={300} leading={1} track={-1}>{ROOTS[root]} <Text color="accent">{m.name}</Text></Text>
          <Row w="fill" gap={n ? 2 : 8}>
            {names.map((x, i) => (
              <Col key={i} w={n ? undefined : 62} grow={n} align="center" gap={2} pad={[0, 8]} radius={8} bg={step === i ? 'raised' : undefined} onPress={() => setStep(step === i ? null : i)} label={`Chord on ${x}`}>
                <Text size={n ? 18 : 24} weight={500} color={step === i ? 'accent' : 'text'}>{x}</Text><Text size="xs" color="muted">{i + 1}</Text>
              </Col>
            ))}
          </Row>
          <Row gap={12}>
            <Button kind={done?.day === today() ? 'outline' : 'primary'} icon="check" onPress={mark}>{done?.day === today() ? 'Practised today' : 'I practised this'}</Button>
            <Text size="sm" color="muted">{lit.length ? `Lit: ${lit.map(t => names[tones.indexOf(t)]).join(' ')}` : done ? `Last on ${done.day.slice(8)}.${done.day.slice(5, 7)}.` : 'Not practised yet'}</Text>
          </Row>
        </Col>
        <Col w={n ? 'fill' : 'hug'} gap={3}>
          <Text size="sm" color="muted">{known} of 96 practised</Text>
          {MODES.map((x, k) => (
            <Row key={k} w={n ? 'fill' : 'hug'} gap={8} h={n ? 30 : 32} onPress={() => { setMode(k); setStep(null) }} label={x.name}>
              <Text w={112} size="sm" weight={k === mode ? 600 : 400} color={k === mode ? 'text' : 'muted'}>{x.name}</Text>
              {ROOTS.map((r, i) => <Stack key={r} w={n ? undefined : 24} grow={n} h={24} align="center" justify="center" radius={4} border={i === root && k === mode ? 'text' : undefined} onPress={() => { setRoot(i); setMode(k); setStep(null) }} label={`${r} ${x.name}`}><Col w={11} h={11} radius={6} bg={heat(i, k)} /></Stack>)}
            </Row>
          ))}
        </Col>
      </Box>
      <Keys root={root} tones={tones} names={names} lit={lit} onRoot={r => { setRoot(r); setStep(null) }} />
    </Col>
  )
}
