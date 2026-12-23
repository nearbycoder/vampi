export const page = { title: 'Safelight tank', icon: 'timer', about: 'Film times by temperature, and a clock you can read in the dark', style: {
  dark: true, colors: { bg: '#0e0000', surface: '#1f0302', raised: '#380805', line: '#6e170f', text: '#ff4a35', muted: '#cf4030', accent: '#ff3a24', onAccent: '#160000', good: '#ff4a35', bad: '#ff8a70' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 4 }, sizes: { sm: 15, md: 18, lg: 22 } } }
// Seconds at 20 °C in a small tank, turned over by hand: starting points from the makers' sheets.
const TIMES = {
  'HP5 Plus 400': { 'ID-11': 450, 'ID-11 1+1': 780, 'Rodinal 1+25': 360 }, 'FP4 Plus 125': { 'ID-11': 510, 'ID-11 1+1': 660, 'Rodinal 1+25': 540 },
  'Delta 100': { 'ID-11': 510, 'ID-11 1+1': 660, 'Rodinal 1+25': 540 }, 'Tri-X 400': { 'D-76': 405, 'D-76 1+1': 585, 'Rodinal 1+25': 420 }, 'T-Max 100': { 'D-76': 390, 'D-76 1+1': 570 },
}
const REST = [{ name: 'Stop', s: 30, say: 'Pour in the stop bath and keep it moving.' }, { name: 'Fix', s: 300, say: 'Fixer in. Turn it over like the developer.' }, { name: 'Wash', s: 600, say: 'Running water, near the same temperature.' }]
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const samples = { './rolls': [{ what: 'Harbour, fog', film: 'HP5 Plus 400', dev: 'ID-11 1+1', s: 713, t: 21, day: today(-4) }, { what: 'Ilse at the lake', film: 'FP4 Plus 125', dev: 'ID-11', s: 510, t: 20, day: today(-11) }, { what: 'Night market, pushed one', film: 'Tri-X 400', dev: 'D-76', s: 518, t: 21, day: today(-19) }] }

export default function SafelightTank() {
  const n = screen.narrow, rolls = useRecords('./rolls'), [film, setFilm] = useSaved('film', 'HP5 Plus 400'),
    [dev, setDev] = useSaved('dev', 'ID-11 1+1'), [t, setT] = useSaved('temp', 20), [push, setPush] = useSaved('push', 0)
  const [step, setStep] = useState(0), [began, setBegan] = useState(null), [held, setHeld] = useState(0), [what, setWhat] = useState(''),
    time = useNow(250)
  const devs = TIMES[film] ?? TIMES['HP5 Plus 400'], bath = devs[dev] ? dev : Object.keys(devs)[0]
  // Warmer is faster, by some nine per cent a degree. Each stop pushed adds about two fifths.
  const dose = Math.round(devs[bath] * Math.exp(-.09 * (t - 20)) * 1.4 ** push / 5) * 5
  const steps = [{ name: 'Develop', s: dose, say: 'Developer in.' }, ...REST], now_ = steps[step],
    gone = held + (began ? Math.max(0, time - began) / 1000 : 0), left = Math.max(0, now_.s - gone), over = left <= 0
  const turns = step === 0 || step === 2, shake = began && !over && turns && (gone < 30 && step === 0 || gone % 60 < 10),
    next = Math.ceil(60 - gone % 60)
  const tell = over ? (step < 3 ? `Pour out. ${steps[step + 1].say}` : 'Hang it up to dry, away from dust.') : !began ? (gone ? 'Held.' : now_.say) : shake ? 'Turn it over, slowly' : turns ? (next < left ? `Stand still. Turn again in ${next} s` : 'Stand still, then pour out') : now_.say
  const go = () => { if (over) { if (step < 3) { setStep(step + 1); setHeld(0); setBegan(now()) } else { rolls.add({ what: what.trim() || 'Without a name', film, dev: bath, s: dose, t, day: today() }); setWhat(''); reset() } } else if (began) { setHeld(gone); setBegan(null) } else setBegan(now()) }
  const reset = () => { setStep(0); setHeld(0); setBegan(null) }, fresh = step === 0 && !began && !held
  useKey('space', go)

  const total = steps.reduce((s, x) => s + x.s, 0), W = n ? screen.width - 32 : screen.width - 96
  return (
    <Col w="fill" minH={screen.height} gap={0} bg={shake ? 'raised' : 'bg'}>
      <Col w="fill" gap={n ? 4 : 0} pad={n ? [18, 16, 16, 16] : [28, 48, 20, 48]}>
        <Row w="fill" wrap={n} align="end" gap={n ? 4 : 40}>
          <Text size={n ? 168 : 330} weight={700} leading={.84} track={n ? -4 : -10} label="Time left">{clock(Math.ceil(left))}</Text>
          <Col grow minW={280} gap={n ? 10 : 18} pad={[0, n ? 10 : 24]}>
            <Text size={n ? 30 : 46} weight={700} leading={1}>{now_.name}</Text><Text size={n ? 20 : 25} leading={1.25}>{tell}</Text>
            <Row gap={10} wrap><Button kind="primary" size="lg" icon={began && !over ? 'pause' : 'play'} onPress={go}>{over ? (step < 3 ? `Start: ${steps[step + 1].name}` : 'Done, keep a note') : began ? 'Hold' : gone ? 'Go on' : 'Start'}</Button>{!fresh && <Button size="lg" kind="outline" onPress={reset}>From the start</Button>}</Row>
          </Col>
        </Row>
        <Draw w={W} h={62} label="The whole run">
          {steps.map((s, i) => { const x = steps.slice(0, i).reduce((a, q) => a + q.s, 0) / total * W, w = s.s / total * W, part = i < step ? 1 : i === step ? Math.min(1, gone / s.s) : 0; return <Fragment key={s.name}>
            <Rect x={x} y={8} w={Math.max(2, w - 3)} h={20} fill="line" /><Rect x={x} y={8} w={Math.max(0, (w - 3) * part)} h={20} fill="accent" />
            {(i === 0 || i === 2) && <Path d={Array.from({ length: Math.ceil(s.s / 60) }, (_, k) => `M${x + k * 60 / total * W + 1} 3h${Math.max(2, (k || i ? 10 : 30) / total * W)}`).join('')} stroke="text" strokeW={4} cap="butt" />}
            {(w > 40) && <Label x={x} y={50} size={15} color={i === step ? 'text' : 'muted'} weight={i === step ? 700 : 400}>{`${s.name} ${clock(s.s)}`}</Label>}</Fragment> })}
        </Draw>
      </Col>
      <Row w="fill" grow wrap={n} align="stretch" gap={n ? 22 : 56} pad={n ? 16 : [48, 28]} bg="surface">
        <Col w={n ? 'fill' : 420} minW={280} gap={14}>
          <Row w="fill" gap={10}><Col grow><Select w="fill" label="Film" value={film} options={Object.keys(TIMES)} onChange={v => { setFilm(v); reset() }} /></Col><Col grow><Select w="fill" label="Developer" value={bath} options={Object.keys(devs)} onChange={v => { setDev(v); reset() }} /></Col></Row>
          <Row w="fill"><Text grow>Developer, °C</Text><Stepper value={t} min={18} max={26} step={.5} onChange={v => { setT(v); reset() }} /></Row>
          <Row w="fill"><Text grow>Pushed, stops</Text><Stepper value={push} min={0} max={3} onChange={v => { setPush(v); reset() }} /></Row>
          <Text color="muted" size={16} leading={1.4}>A starting point, not a law: try it on a roll that does not matter, and trust the sheet in the box over this page.{dose < 300 ? ' Under five minutes it is hard to get an even tone.' : ''}</Text>
        </Col>
        <Col grow minW={280} gap={0}>
          <Row w="fill" gap={10} pad={[0, 0, 8, 0]} border="line" borders="b"><Text size={22} weight={700} grow>Rolls</Text><Input w={n ? 210 : 260} label="Name of this roll" placeholder="What is on this one" value={what} onChange={setWhat} /></Row>
          {rolls.by('-day').slice(0, 7).map(r => <Row key={r.id} w="fill" minH={44} gap={12} border="line" borders="b"><Col grow gap={0}><Text size={18}>{r.what}</Text><Text size={14} color="muted">{r.film}, {r.dev}</Text></Col><Text size={18} color="muted">{r.t}°</Text><Text size={20} weight={700}>{clock(r.s)}</Text><Icon name="close" size={14} color="muted" label={`Remove ${r.what}`} onPress={() => rolls.remove(r.id)} /></Row>)}
          {!rolls.length && <Text color="muted">A roll is noted here after its wash.</Text>}
        </Col>
      </Row>
    </Col>
  )
}
