export const page = { title: 'Rain barrel', icon: 'rain', about: 'What is in the barrel, and how long it lasts', style: {
  dark: false, colors: { bg: '#dfe9ea', surface: '#f3f8f8', raised: '#cbdbdd', line: '#a9c0c3', text: '#12333b', muted: '#4a686f', accent: '#12333b', onAccent: '#f3f8f8', bad: '#a8321f' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 4 }, sizes: { sm: 15, md: 17, lg: 21 } } }
const CAN = 10
export const samples = { './log': [[-12, 'rain', 9], [-11, 'cans', 2], [-9, 'cans', 4], [-8, 'rain', 3], [-6, 'cans', 5], [-5, 'cans', 3], [-3, 'rain', 4], [-2, 'cans', 4], [-1, 'cans', 3]].map(([d, kind, n]) => ({ on: today(d), kind, n })) }
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], dayOf = d => DAY[new Date(d + 'T12:00:00Z').getUTCDay()], round = n => Math.round(n).toLocaleString('en')

export default function RainBarrel() {
  const log = useRecords('./log', { sort: 'on' })
  const [set, setSet] = useSaved('set', { size: 500, roof: 24, start: 90 })
  const [mm, setMm] = useState(5)
  const [drag, setDrag] = useState(null)
  // Nine tenths of the rain on the roof reaches the barrel. What does not fit runs away.
  let level = set.start, lost = 0
  const days = Array.from({ length: 14 }, (_, i) => today(i - 13)), caught = n => n * set.roof * 0.9, after = {}
  const old = log.filter(l => l.on < days[0]), put = l => { level += l.kind === 'rain' ? caught(l.n) : l.kind === 'cans' ? -l.n * CAN : l.n - level; if (level > set.size) { if (l.on >= days[0]) lost += level - set.size; level = set.size } level = Math.max(0, level) }
  old.forEach(put)
  days.forEach(d => { log.filter(l => l.on === d).forEach(put); after[d] = level })
  const used = log.filter(l => l.kind === 'cans' && l.on > today(-7)).reduce((a, l) => a + l.n * CAN, 0) / 7, left = used ? Math.floor(level / used) : null
  const now = drag ?? level, f = now / set.size, last = log.at(-1)
  const add = (kind, n) => { const same = log.find(l => l.on === today() && l.kind === kind); if (same && kind !== 'level') log.put(same.id, { n: same.n + n }); else log.add({ on: today(), kind, n }) }
  const BW = screen.narrow ? screen.width - 88 : 400, BH = screen.narrow ? 330 : Math.min(660, screen.height - 110), at = e => Math.max(0, Math.min(set.size, Math.round((1 - (e.y - 36) / (BH - 60)) * set.size / 10) * 10))
  const barrel = (
    <Draw w={BW + 56} h={BH} label="Water level, drag to correct it" cursor="ns-resize" onDrag={e => { if (e.phase === 'end') { add('level', at(e)); setDrag(null) } else setDrag(at(e)) }}>
      {(() => {
        const top = 36, h = BH - 60, y = top + h * (1 - f), side = `M20 ${top}Q-4 ${top + h / 2} 20 ${top + h}H${BW - 20}Q${BW + 4} ${top + h / 2} ${BW - 20} ${top}Z`, bulge = v => { const t = (v - top) / h; return 20 - 48 * t * (1 - t) }
        return (
          <>
            <Path d={side} fill="#f3f8f8" />
            {f > 0.01 && <Path d={`M${bulge(y)} ${y}Q${BW * 0.25} ${y - 7} ${BW * 0.5} ${y}T${BW - bulge(y)} ${y}Q${BW - bulge((y + top + h) / 2) * 0.5} ${(y + top + h) / 2} ${BW - 20} ${top + h}H20Q${bulge((y + top + h) / 2) * 0.5} ${(y + top + h) / 2} ${bulge(y)} ${y}Z`} fill={{ from: '#3f9db3', to: '#1b5e76' }} />}
            {[0.2, 0.4, 0.6, 0.8].map(t => <Path key={t} d={`M${20 + (BW - 40) * t} ${top}Q${20 + (BW - 40) * t + (t - 0.5) * 60} ${top + h / 2} ${20 + (BW - 40) * t} ${top + h}`} stroke="#12333b" strokeW={1} opacity={0.22} />)}
            {[0.16, 0.8].map(t => <Rect key={t} x={bulge(top + h * t) - 3} y={top + h * t} w={BW - 2 * bulge(top + h * t) + 6} h={16} fill="#12333b" />)}
            <Rect x={12} y={top - 12} w={BW - 24} h={14} fill="#12333b" /><Path d={`M${BW * 0.72} ${top - 12}V0H${BW + 56}`} stroke="#8aa4a9" strokeW={15} />
            <Path d={`M${BW * 0.5 - 12} ${top + h * 0.92}h24v14h-24Z`} fill="#c99a3c" />
            {[1, 2, 3, 4].map(q => <Fragment key={q}><Line x1={BW + 2} x2={BW + 14} y1={top + h * (1 - q / 4)} y2={top + h * (1 - q / 4)} stroke="#12333b" strokeW={2} />
              <Label x={BW + 18} y={top + h * (1 - q / 4) + (q === 4 ? 18 : 0)} base="middle" size={15} color="muted">{round(set.size * q / 4)}</Label></Fragment>)}
            <Label x={BW / 2} y={Math.max(top + 74, Math.min(top + h * 0.74, y + (f > 0.35 ? 90 : -26)))} anchor="center" size={screen.narrow ? 74 : 104} weight={700} color={f > 0.35 ? '#ffffff' : '#12333b'}>{`${round(now)} l`}</Label>
          </>
        )
      })()}
    </Draw>
  )
  const Flow = screen.narrow ? Col : Row, max = Math.max(60, ...days.flatMap(d => log.filter(l => l.on === d).map(l => l.kind === 'rain' ? caught(l.n) : l.n * CAN)))
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 22 : 80} pad={screen.narrow ? [16, 20] : [48, 36]}>
      {barrel}
      <Col w={screen.narrow ? 'fill' : 520} gap={screen.narrow ? 22 : 32}>
        <Text size={screen.narrow ? 38 : 60} weight={700} leading={1} track={-0.5}>{left === null ? 'Nobody has watered this week' : left < 1 ? 'Empty by tomorrow' : `Enough for ${left} ${left === 1 ? 'day' : 'days'} without rain`}</Text>
        <Row w="fill" gap={10}>{[1, 2, 4].map(n => <Button key={n} grow size="lg" kind="primary" off={level < CAN} onPress={() => add('cans', n)}>{n === 1 ? '1 can out' : `${n} cans`}</Button>)}</Row>
        <Row w="fill" gap={12}><Stepper value={mm} min={1} max={80} onChange={setMm} /><Text grow>mm of rain</Text><Button size="lg" icon="rain" onPress={() => add('rain', mm)}>{round(caught(mm))} l in</Button></Row>
        <Draw w="fill" h={170} label="The last two weeks">
          {({ w }) => { const s = w / 14;
            return <><Line x1={0} x2={w} y1={86} y2={86} stroke="text" strokeW={1.5} />{days.map((d, i) => { const r = log.filter(l => l.on === d && l.kind === 'rain').reduce((a, l) => a + caught(l.n), 0), c = log.filter(l => l.on === d && l.kind === 'cans').reduce((a, l) => a + l.n * CAN, 0)
            return <Fragment key={d}><Rect x={i * s + s * 0.2} y={85 - r / max * 74} w={s * 0.6} h={r / max * 74} fill="#2b7f98" motion="smooth" />
              <Rect x={i * s + s * 0.2} y={87} w={s * 0.6} h={c / max * 60} fill="#c99a3c" motion="smooth" /><Label x={(i + 0.5) * s} y={166} anchor="center" size={13} color={i === 13 ? 'text' : 'muted'}>{dayOf(d)[0]}</Label></Fragment> })}</> }}
        </Draw>
        <Row w="fill" gap={18} wrap><Text color="#1f6d84" weight={600}>Rain in</Text>
          <Text color="#7d5b14" weight={600}>Cans out</Text>{lost > 1 && <Text color="muted">{round(lost)} litres ran over.</Text>}<Space />{last && <Button size="sm" kind="quiet" icon="undo" onPress={() => log.remove(last.id)}>Undo {last.kind}</Button>}</Row>
        <Row w="fill" gap={12} wrap border="line" borders="t" pad={[0, 14]}><Text>Barrel, litres</Text><Stepper value={set.size} min={100} max={5000} step={50} onChange={size => setSet({ ...set, size })} />
          <Space /><Text>Roof, m²</Text><Stepper value={set.roof} min={2} max={300} step={2} onChange={roof => setSet({ ...set, roof })} /></Row>
      </Col>
    </Flow>
  )
}
