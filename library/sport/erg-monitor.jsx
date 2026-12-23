export const page = { title: 'Rowing machine', icon: 'activity', about: 'Turn a split into a time, watts and a race', style: {
  dark: false, colors: { bg: '#8f9a8b', surface: '#b9c4a9', raised: '#a5b196', line: '#6f7a69', text: '#1b2118', muted: '#3e4839', accent: '#1b2118', onAccent: '#c6d1b4' },
  fonts: { body: 'mono', title: 'terminal' }, sizes: { sm: 13, md: 14 }, radius: { control: 6, card: 10 } } }
export const samples = { './pieces': [{ metres: 2000, secs: 447.2, day: '2026-12-19' }, { metres: 5000, secs: 1201.5, day: '2026-12-15' }, { metres: 2000, secs: 452.8, day: '2026-11-28' }, { metres: 6000, secs: 1452, day: '2026-11-21' }, { metres: 500, secs: 97.6, day: '2026-11-14' }] }
const DIST = [500, 1000, 2000, 5000, 6000, 10000]
const t = s => { const r = Math.round(s * 10) / 10, m = Math.floor(r / 60), x = (r - m * 60).toFixed(1).padStart(4, '0'); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${x}` : `${m}:${x}` }
const watts = split => 2.8 / (split / 500) ** 3

export default function Erg() {
  const pieces = useRecords('./pieces', { sort: '-day' })
  const [split, setSplit] = useSaved('split', 112)
  const [metres, setMetres] = useSaved('metres', 2000)
  const [rate, setRate] = useSaved('rate', 30)
  const small = screen.narrow, W0 = Math.min(1000, screen.width - (small ? 24 : 80)), secs = split * metres / 500, w = watts(split), set = v => setSplit(Math.max(75, Math.min(180, Math.round(v * 10) / 10)))
  useKey('left', () => set(split + 0.5)); useKey('right', () => set(split - 0.5))
  const best = pieces.filter(p => p.metres === metres).sort((a, b) => a.secs - b.secs)[0], gap = best ? (best.secs - secs) / secs * metres : 0
  // Paul's rule: five seconds a split for every time the distance doubles.
  const guess = d => (split + 5 * Math.log2(d / metres)) * d / 500
  const cell = (label, value, unit) => <Col gap={0} pad={small ? [10, 6] : [16, 10]} grow border="line" borders="r"><Text size="sm" color="muted">{label}</Text><Row align="baseline" gap={6}><Text font="title" size={small ? 38 : 60} leading={1}>{value}</Text><Text size="sm">{unit}</Text></Row></Col>
  const boat = ({ w: W, h }) => { const X = m => 20 + Math.max(0, Math.min(1, m / metres)) * (W - 100), lane = (y, m, dark, name) => <Fragment key={name}>
    <Path d={`M${X(m)} ${y}q24 -7 60 0q-36 7 -60 0Z`} fill={dark ? 'text' : undefined} stroke="text" strokeW={1.5} />{[14, 26, 38].map(o => <Line key={o} x1={X(m) + o} x2={X(m) + o - 7} y1={y - 12} y2={y + 12} stroke="text" strokeW={1.5} />)}
    <Label x={20} y={y - 16} size={12} color="muted">{name}</Label></Fragment>
    return <>{Array.from({ length: 9 }, (_, i) => <Line key={i} x1={20 + i * (W - 40) / 8} x2={20 + i * (W - 40) / 8} y1={h / 2 - 2} y2={h / 2 + 2} stroke="text" strokeW={2} />)}<Line x1={W - 20} x2={W - 20} y1={8} y2={h - 8} stroke="text" strokeW={3} dash={[4, 4]} cap="butt" />
      {lane(h * 0.3, gap >= 0 ? metres : metres + gap, true, 'This plan')}{lane(h * 0.8, gap >= 0 ? metres - gap : metres, false, best ? `Your best, ${t(best.secs)}` : 'No best yet')}</> }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={small ? [12, 18] : 40} gap={small ? 18 : 28}>
      <Col w={W0} gap={0} bg="#23291f" radius={small ? 16 : 26} pad={small ? 10 : 20} shadow={{ y: 20, blur: 50, color: '#2a332577' }}>
        <Col gap={0} bg="surface" radius={8} clip>
          <Row w="fill" gap={0} align="stretch" border="line" borders="b">{cell('Time', t(secs), '')}{!small && cell('Metres', metres, 'm')}{cell('Rate', rate, 'a min')}</Row>
          <Stack w="fill" h={small ? 170 : 236} onDrag={e => e.phase === 'move' && set(split - Math.sign(e.dx) * 0.2)} label="Drag to change the split" cursor="ew-resize">
            <Row w="fill" h="fill" justify="center" align="baseline" pad={[0, small ? 20 : 10]} gap={10}><Text font="title" size={small ? 112 : 236} leading={1} track={-2}>{t(split)}</Text>{!small && <Text>/500 m</Text>}</Row>
          </Stack>
          <Row w="fill" gap={0} align="stretch" border="line" borders="tb">{cell('Power', Math.round(w), 'W')}{cell('Energy', Math.round(w * 3.4416 + 300), 'cal/h')}{!small && cell('A stroke', (500 / split * 60 / rate).toFixed(1), 'm')}</Row>
          <Draw w="fill" h={small ? 96 : 110}>{boat}</Draw>
        </Col>
        <Row w="fill" gap={small ? 6 : 10} pad={[small ? 10 : 18, 0, 0, 0]} justify="center">
          {[[5, '−5'], [0.5, '−½'], [-0.5, '+½'], [-5, '+5']].map(([d, l]) => <Stack key={l} grow={small} w={small ? undefined : 110} h={48} radius={8} bg="#3b4435" align="center" justify="center" onPress={() => set(split - d)} label={`${l} seconds a split`}><Text size="lg" color="#e3ead6">{l}</Text></Stack>)}
        </Row>
      </Col>
      <Row w={W0} gap={8} wrap>{DIST.map(d => <Button key={d} size="sm" kind={d === metres ? 'primary' : 'outline'} onPress={() => setMetres(d)}>{d >= 1000 ? `${d / 1000} km` : `${d} m`}</Button>)}<Stepper value={rate} min={16} max={44} onChange={setRate} /><Button size="sm" onPress={() => pieces.add({ metres, secs: Math.round(secs * 10) / 10, day: today() })}>I rowed this</Button></Row>
      <Grid cols={small ? 1 : 2} gap={small ? 22 : 48} w={W0}>
        <Col gap={0}><Text weight={700}>The same effort elsewhere</Text>{DIST.filter(d => d !== metres).map(d => <Row key={d} w="fill" h={34} border="line" borders="b"><Text grow>{d} m</Text><Text w={90}>{t(guess(d) / d * 500)}</Text><Text w={90} align="end">{t(guess(d))}</Text></Row>)}</Col>
        <Col gap={0}><Text weight={700}>Logbook</Text>{pieces.slice(0, 5).map(p => <Row key={p.id} w="fill" h={34} gap={8} border="line" borders="b"><Text grow onPress={() => { setMetres(p.metres); set(p.secs / p.metres * 500) }}>{p.metres} m</Text><Text color="muted">{p.day.slice(5)}</Text><Text w={80} align="end">{t(p.secs)}</Text><Icon name="trash" size={15} label={`Remove ${p.metres} m`} onPress={() => pieces.remove(p.id)} /></Row>)}{!pieces.length && <Text color="muted">Nothing rowed yet.</Text>}</Col>
      </Grid>
    </Col>
  )
}
