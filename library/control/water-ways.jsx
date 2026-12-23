export const page = { title: 'Water ways', icon: 'drop', about: 'From river to tap, and what leaks on the way. Sample data', style: {
  dark: false, colors: { bg: '#e9f1f4', surface: '#f7fbfc', raised: '#d3e2e8', line: '#a9c3ce', text: '#10324a', muted: '#4b6b7d', accent: '#0b6fa4', onAccent: '#ffffff', good: '#1f7a5a', warn: '#a85c00', bad: '#c2402a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 30, hero: 60 }, radius: { control: 18, card: 6 } } }
const SOURCES = [['river', 'River intake', 180, '#0b6fa4'], ['lake', 'High lake', 120, '#3f97c0'], ['wells', 'Wells', 60, '#7dbcd4']]
// People's own use in litres a second, and the share lost to leaks at the start.
const TOWNS = [['Old Town', 62, 0.22], ['Mills', 48, 0.08], ['Harbour', 41, 0.31], ['Northfield', 74, 0.11], ['Upper Lea', 33, 0.05]]
const sway = h => 0.62 + 0.55 * Math.exp(-(((h - 7.5) / 1.8) ** 2)) + 0.5 * Math.exp(-(((h - 19) / 2.4) ** 2)) + 0.12 * Math.exp(-(((h - 13) / 2.5) ** 2))
const FIRST = { h: 5.5, tank: 2600, river: 130, lake: 90, wells: 40, leaks: TOWNS.map(t => t[2]), crew: null, open: TOWNS.map(() => true), saved: 0 }
const flows = s => { const towns = TOWNS.map(([name, q], i) => { const use = s.open[i] ? q * sway(s.h) * (s.tank > 0 ? 1 : 0.4) : 0, leak = s.open[i] ? q * s.leaks[i] : 0; return { name, use, leak, all: use + leak } }); return { towns, out: towns.reduce((a, t) => a + t.all, 0), in: s.river + s.lake + s.wells, lost: towns.reduce((a, t) => a + t.leak, 0) } }
const step = s => { const f = flows(s), crew = s.crew && s.crew.left > 1 ? { ...s.crew, left: s.crew.left - 1 } : null, fixed = s.crew && !crew ? s.crew.i : -1
  return { ...s, h: (s.h + 0.1) % 24, tank: Math.max(0, Math.min(4000, s.tank + (f.in - f.out) * 0.36)), crew, leaks: s.leaks.map((l, i) => i === fixed ? 0.03 : Math.min(0.45, l + 0.0004 * (i + 1))) } }
const clock = h => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`

export default function Water() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [run, setRun] = useState(true)
  const [pick, setPick] = useState(2)
  useInterval(() => setS(step), run ? 800 : null)
  const f = flows(s), net = f.in - f.out, hours = net < -1 ? s.tank / -net / 3.6 : 0, town = f.towns[pick]
  const send = () => setS(q => ({ ...q, crew: { i: pick, left: 12 } })), shut = i => setS(q => ({ ...q, open: q.open.map((o, k) => k === i ? !o : o) }))
  // Ribbons as wide as the water in them: sources, the tank, the towns, and what each of them loses.
  const chart = ({ w, h }) => {
    const k = (h - 70) / 330, bar = n ? 9 : 14, x = [n ? 0 : 0, w * (n ? 0.3 : 0.38), w * (n ? 0.7 : 0.85)], rib = (x1, y1, x2, y2, t) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}v${t}C${(x1 + x2) / 2} ${y2 + t} ${(x1 + x2) / 2} ${y1 + t} ${x1} ${y1 + t}Z`
    const tankH = Math.max(f.in, f.out) * k + 30, ty = (h - tankH) / 2, fill = s.tank / 4000
    let a = 26, b = ty + (tankH - f.in * k) / 2, c = 16, d = ty + (tankH - f.out * k) / 2
    return (<>
      {SOURCES.map(([id, name, , ink]) => { const t = Math.max(1, s[id] * k), y = a, j = b; a += t + (n ? 40 : 46); b += t; return <Fragment key={id}><Path d={rib(x[0] + bar, y, x[1], j, t)} fill={ink} opacity={0.5} /><Rect x={x[0]} y={y} w={bar} h={t} fill={ink} /><Label x={x[0]} y={y - 8} size={n ? 13 : 15} weight={600} color="text">{n ? name.replace(/ in.*/, '').replace('High lake', 'Lake') : name}, {s[id]}</Label></Fragment> })}
      <Rect x={x[1]} y={ty} w={n ? 34 : 64} h={tankH} fill="surface" stroke="text" strokeW={2} /><Rect x={x[1] + 2} y={ty + 2 + (tankH - 4) * (1 - fill)} w={(n ? 34 : 64) - 4} h={(tankH - 4) * fill} fill="accent" opacity={0.85} motion="smooth" />
      <Label x={x[1] + (n ? 17 : 32)} y={ty - 9} anchor="center" size={n ? 13 : 15} weight={600} color="text">Tank {Math.round(fill * 100)}%</Label>
      {f.towns.map((t, i) => { const T = Math.max(1, t.all * k), L = t.leak * k, y = c, j = d, on = i === pick; c += T + (n ? 34 : 30); d += T; return (
        <Fragment key={t.name}>
          <Path d={rib(x[1] + (n ? 34 : 64), j, x[2], y, T)} fill="accent" opacity={on ? 0.6 : 0.3} onPress={() => setPick(i)} />
          <Rect x={x[2]} y={y} w={bar} h={T - L} fill="text" onPress={() => setPick(i)} /><Rect x={x[2]} y={y + T - L} w={bar} h={L} fill="bad" />
          <Label x={x[2] + bar + 8} y={y + 13} size={n ? 13 : 16} weight={on ? 700 : 500} color="text">{t.name}</Label>
          <Label x={x[2] + bar + 8} y={y + 30} size={n ? 12 : 13} color="muted">{s.open[i] ? `${Math.round(t.all)}${n ? '' : ` l/s, ${Math.round(t.leak)} lost`}` : 'shut'}</Label>
        </Fragment>) })}
    </>)
  }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [48, 36]} gap={n ? 18 : 26} justify="center">
      <Row w="fill" wrap={n} gap={16} align="end">
        <Text grow minW={280} size={n ? 28 : 40} leading={1.12} weight={500}>{Math.round(f.lost / Math.max(1, f.out) * 100)}% of the water never reaches a tap.</Text>
        <Row gap={12}><Text size={22}>{clock(s.h)}</Text><Button kind="outline" icon={run ? 'pause' : 'play'} onPress={() => setRun(!run)}>{run ? 'Pause' : 'Run'}</Button></Row>
      </Row>
      <Draw w="fill" h={n ? 440 : 430} label="Flow from sources to towns">{chart}</Draw>
      <Row w="fill" wrap={n} gap={n ? 24 : 56} align="start">
        <Col grow minW={300} gap={10}>
          <Text weight={600} size="lg">{hours ? `More goes out than in. The tank is dry in ${hours.toFixed(1)} hours.` : s.tank >= 3999 ? 'The tank is full and runs over. Pump less.' : `${Math.round(net)} litres a second more in than out.`}</Text>
          {SOURCES.map(([id, name, max, ink]) => <Row key={id} w="fill" gap={14}><Text w={96}>{name}</Text><Col grow><Slider label={name} min={0} max={max} step={5} value={s[id]} color={ink} onChange={v => setS(q => ({ ...q, [id]: v }))} /></Col><Text w={62} align="end">{s[id]} l/s</Text></Row>)}
        </Col>
        <Col w={n ? '100%' : 380} gap={10} border="text" borders="t" borderW={2} pad={[12, 0, 0, 0]}>
          <Row w="fill"><Text grow size="xl" weight={600}>{town.name}</Text><Text color="bad" weight={600}>{Math.round(town.leak)} l/s lost</Text></Row>
          <Text color="muted">At night, when nobody draws water, {Math.round(TOWNS[pick][1] * s.leaks[pick])} litres a second still run. {s.leaks[pick] > 0.15 ? 'That is a burst pipe, not a dripping tap.' : 'That is about what old joints lose.'}</Text>
          <Row gap={8} wrap><Button kind="primary" icon="wrench" off={!!s.crew || !s.open[pick]} onPress={send}>{s.crew ? `Crew in ${TOWNS[s.crew.i][0]}` : 'Send the crew'}</Button><Button kind="outline" onPress={() => shut(pick)}>{s.open[pick] ? 'Shut the valve' : 'Open the valve'}</Button></Row>
          <Row gap={4} h={6}>{Array.from({ length: 12 }, (_, i) => <Col key={i} w={18} h={5} bg={s.crew && i >= s.crew.left ? 'good' : 'raised'} />)}</Row>
        </Col>
      </Row>
    </Col>
  )
}
