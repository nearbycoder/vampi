export const page = { title: 'Spiral Savings', icon: 'target', about: 'Fifty-two weeks, each a little more than the last', style: {
  dark: true, colors: { bg: '#141210', surface: '#1f1c18', raised: '#2b2721', line: '#3f392f', text: '#fbf3df', muted: '#a99c80', accent: '#f4c542', onAccent: '#141210', gold: '#f4c542', bronze: '#b0772b' },
  fonts: { body: 'grotesk', title: 'didone' }, radius: { control: 999, card: 0 } } }
export const samples = { './paid': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 24, 31].map(w => ({ id: 'w' + w, week: w })) }
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

export default function SpiralSavings() {
  const paid = useRecords('./paid')
  const [step, setStep] = useSaved('step', 2)
  const [what, setWhat] = useSaved('what', 'Lisbon in spring')
  const [at, setAt] = useState(19)
  const narrow = screen.narrow, size = narrow ? 358 : Math.min(720, screen.height - 70), C = size / 2, has = w => !!paid.get('w' + w), sum = w => w * step
  const got = paid.reduce((a, p) => a + sum(p.week), 0), all = sum(52 * 53 / 2), count = paid.length, next = Array.from({ length: 52 }, (_, i) => i + 1).find(w => !has(w))
  const flip = w => has(w) ? paid.remove('w' + w) : paid.put('w' + w, { week: w })
  // Coins lie like the seeds of a sunflower, the small weeks in the middle.
  const spots = Array.from({ length: 52 }, (_, i) => { const k = (i + 1) / 52, r = Math.sqrt((i + 0.6) / 52) ** 1.06 * (C - size * 0.075), a = i * GOLDEN; return { w: i + 1, x: C + Math.cos(a) * r, y: C + Math.sin(a) * r, r: size * (0.031 + 0.024 * k) } })
  const press = e => { const hit = spots.map(s => ({ ...s, d: Math.hypot(e.x - s.x, e.y - s.y) - s.r })).sort((a, b) => a.d - b.d)[0]; if (hit.d < 10) { flip(hit.w); setAt(hit.w) } }
  const wheel = (
    <Draw w={size} h={size} label={`${count} of 52 weeks saved`} onPress={press} cursor="pointer">
      {spots.map(s => { const on = has(s.w); return (
        <Fragment key={s.w}>
          <Circle cx={s.x} cy={s.y} r={s.r} fill={on ? { from: '#ffe08a', to: '#c98a1e', angle: 150 } : 'surface'} stroke={s.w === at ? 'text' : on ? 'bronze' : 'line'} strokeW={s.w === at ? 2.5 : 1.5} motion="spring" />
          {on && s.r > 15 && <Circle cx={s.x} cy={s.y} r={s.r - 4} stroke="#7a4d0c" strokeW={0.8} opacity={0.6} />}
          {(s.r > 14 || !narrow) && <Label x={s.x} y={s.y} anchor="center" base="middle" size={Math.max(11, Math.round(s.r * 0.62))} weight={600} color={on ? '#3a2404' : 'muted'}>{sum(s.w)}</Label>}
        </Fragment>) })}
    </Draw>
  )
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [60, 34]} justify={narrow ? 'start' : 'center'}>
      <Grid cols={narrow ? 1 : ['fill', size]} gap={narrow ? 18 : 40} align="center">
        <Col gap={narrow ? 8 : 20}>
          <Entry w="fill" label="What it is for" size={narrow ? 17 : 22} color="muted" value={what} onChange={setWhat} />
          <Text font="title" size={narrow ? 72 : 136} leading={0.95} track={-2} color="gold" lines={1}>{got.toLocaleString('en-US')}</Text>
          <Text size={narrow ? 16 : 20}>of {all.toLocaleString('en-US')} euro, after {count} of 52 weeks.</Text>
          {!narrow && <Text color="muted" maxW={330}>{next ? `Week ${next} is the first one open and asks for ${sum(next)} euro. A coin counts for its week in any order, so take a big one in a good month.` : 'Every week is in. The year is done.'}</Text>}
          <Row gap={10} wrap>
            <Button kind="primary" size="lg" off={!next} onPress={() => { flip(next); setAt(next) }}>{next ? `Put in ${sum(next)}` : 'Complete'}</Button>
            <Button size="lg" onPress={() => { const w = [...Array(52).keys()].map(i => 52 - i).find(x => !has(x)); if (w) { flip(w); setAt(w) } }}>The largest</Button>
          </Row>
          {!narrow && <Row gap={12}><Text color="muted">Each week adds</Text><Stepper value={step} min={1} max={20} onChange={setStep} /></Row>}
        </Col>
        {wheel}
        {narrow && <Row w="fill" gap={12}><Text color="muted" grow>Each week adds</Text><Stepper value={step} min={1} max={20} onChange={setStep} /></Row>}
      </Grid>
    </Col>
  )
}
