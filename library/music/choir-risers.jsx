export const page = { title: 'Choir risers', icon: 'users', about: 'Who stands where, so that everyone can be seen', style: {
  dark: false, colors: { bg: '#f3cfd0', surface: '#fbe6e4', raised: '#e8b6b9', line: '#cf8f97', text: '#33111f', muted: '#7c4354', accent: '#33111f', onAccent: '#fbe6e4', bad: '#b3122e' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { md: 15, sm: 13 }, radius: { control: 18, card: 16 } } }
const VOICES = { S: ['Soprano', '#d9304f'], A: ['Alto', '#ef8a2c'], T: ['Tenor', '#2c6e8f'], B: ['Bass', '#3a2a63'] }, COLS = 8
export const samples = { './singers': 'Ada S 162,Bea S 168,Carla S 171,Dora S 158,Elin S 166,Fay S 174,Gwen S 163,Hana A 169,Ines A 160,Jude A 176,Kaya A 165,Lena A 172,Mona A 167,Nora A 163,Omar T 178,Paul T 171,Quinn T 183,Remy T 175,Sami T 180,Tom B 186,Uli B 179,Vic B 174,Will B 190,Yan B 182'.split(',').map((x, at) => { const [name, voice, cm] = x.split(' '); return { name, voice, cm: +cm, spot: at } }) }

// Blocks: each voice takes whole files from left to right, its tallest at the back. Mixed: tall at the back, voices taking turns.
function arrange(list, way) {
  const rows = Math.max(1, Math.ceil(list.length / COLS)), spots = {}
  if (way === 'Blocks') { const files = [...'SATB'].flatMap(v => list.filter(s => s.voice === v)), out = Array.from({ length: COLS }, () => []); files.forEach((s, i) => out[Math.min(COLS - 1, Math.floor(i / rows))].push(s)); out.forEach((f, c) => f.sort((a, b) => a.cm - b.cm).forEach((s, r) => { spots[s.id] = r * COLS + c })) }
  else { const tall = [...list].sort((a, b) => a.cm - b.cm); for (let r = 0; r < rows; r++) { const left = tall.slice(r * COLS, r * COLS + COLS), turn = []; while (left.length) for (const v of 'SBAT') { const i = left.findIndex(s => s.voice === v); if (i >= 0) turn.push(left.splice(i, 1)[0]) } turn.forEach((s, c) => { spots[s.id] = r * COLS + c }) } }
  return spots
}
export default function ChoirRisers() {
  const singers = useRecords('./singers', { sort: 'spot' }), n = screen.narrow
  const [way, setWay] = useSaved('way', '')
  const [step, setStep] = useSaved('step', 20)
  const [pick, setPick] = useState(null)
  const [name, setName] = useState('')
  const at = useMemo(() => { const m = {}; singers.forEach(s => { m[s.spot] = s }); return m }, [singers]), rows = Math.max(2, Math.ceil((Math.max(0, ...singers.map(s => s.spot)) + 1) / COLS)), one = singers.get(pick)
  // A face is hidden when the singer in front, standing one step lower, still reaches past the chin.
  const hidden = singers.filter(s => { const f = at[s.spot - COLS]; return f && f.cm > s.cm + step - 22 }), hid = new Set(hidden.map(s => s.id))
  const place = w => { const spots = arrange([...singers], w); singers.forEach(s => singers.put(s.id, { spot: spots[s.id] })); setWay(w); setPick(null) }
  const swap = spot => { const o = at[spot]; if (one) { if (o?.id !== one.id) { if (o) singers.put(o.id, { spot: one.spot }); singers.put(one.id, { spot }); setWay('') } setPick(null) } else if (o) setPick(o.id) }
  const add = () => { if (name.trim()) { let s = 0; while (at[s]) s++; setPick(singers.add({ name: name.trim(), voice: 'S', cm: 170, spot: s })); setName('') } }
  const H = n ? 420 : 520, W = n ? 362 : Math.min(1080, screen.width - 100)
  const where = (r, c, w, h) => { const bow = ((c - (COLS - 1) / 2) / 3.5) ** 2, wide = w * (0.86 + r * 0.14 / Math.max(1, rows - 1)); return [w / 2 + (c - (COLS - 1) / 2) * wide / COLS, h - (n ? 26 : 34) - r * (h - (n ? 120 : 176)) / Math.max(1, rows - 1) * 0.92 - bow * (n ? 16 : 34)] }
  const press = e => { let best = null; for (let r = 0; r < rows; r++) for (let c = 0; c < COLS; c++) { const [x, y] = where(r, c, e.w, e.h), d = Math.hypot(e.x - x, e.y - (y - (n ? 34 : 56))); if (!best || d < best[0]) best = [d, r * COLS + c] } if (best[0] < 60) swap(best[1]) }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 12 : 16} pad={n ? [14, 18] : [50, 34]} align="center" justify="center">
      <Row w="fill" align="end" wrap={n}><Col grow gap={0}><Text size={n ? 30 : 46} weight={800} leading={1.1}>{hidden.length ? `${hidden.length} hidden` : singers.length ? 'Every face shows' : 'An empty stage'}</Text><Text color="muted">{hidden.length ? `${hidden.slice(0, 3).map(s => s.name).join(', ')}${hidden.length > 3 ? ' and more' : ''} cannot see past the row in front` : `${singers.length} singers on ${rows} rows`}</Text></Col>
        <Row gap={8}>{['Blocks', 'Mixed'].map(w => <Button key={w} kind={way === w ? 'primary' : 'plain'} onPress={() => place(w)}>{w}</Button>)}</Row></Row>
      <Draw w={W} h={H} onPress={press} cursor="pointer" label="The risers">{({ w, h }) => <>
        {Array.from({ length: rows }, (_, i) => rows - 1 - i).map(r => { const pts = Array.from({ length: 17 }, (_, k) => where(r, k / 16 * 8.2 - 0.6, w, h)), T = n ? 10 : 15; return <Fragment key={r}>
          <Poly closed points={[...pts.map(([x, y]) => [x, y + 2]), ...pts.map(([x, y]) => [x, y + T + 2]).reverse()]} fill={r % 2 ? '#d79aa2' : '#cf8f97'} />
          {Array.from({ length: COLS }, (_, c) => { const s = at[r * COLS + c], [x, y] = where(r, c, w, h), on = s?.id === pick, k = n ? 0.7 : 1.25; if (!s) return <Circle key={c} cx={x} cy={y - 6} r={n ? 5 : 7} fill="#fbe6e4" opacity={0.8} />
            const t = (s.cm - 95) * k, half = 27 * k, head = 13.5 * k; return <Fragment key={c}>
              <Path d={`M${x - half} ${y + 3}V${y - t + head * 2.6 + half * 0.7}Q${x - half} ${y - t + head * 2.2} ${x} ${y - t + head * 2.2}Q${x + half} ${y - t + head * 2.2} ${x + half} ${y - t + head * 2.6 + half * 0.7}V${y + 3}Z`} fill={VOICES[s.voice][1]} stroke={on ? 'text' : 'bg'} strokeW={on ? 3.5 : 1.5} />
              <Circle cx={x} cy={y - t + head} r={head} fill={hid.has(s.id) ? '#a8606c' : '#fbe6e4'} stroke={on ? 'text' : 'bg'} strokeW={on ? 3 : 1.5} /><Label x={x} y={y - (n ? 4 : 8)} anchor="center" size={n ? 11 : 14} weight={700} color="#ffffff">{s.name.slice(0, 6)}</Label></Fragment> })}
        </Fragment> })}</>}</Draw>
      {one ? <Row w="fill" gap={8} wrap enter="fade" justify="center"><Input w={130} label="Name" value={one.name} onChange={v => singers.put(one.id, { name: v })} />{Object.entries(VOICES).map(([v, [l, c]]) => <Button key={v} kind={one.voice === v ? 'primary' : 'plain'} onPress={() => singers.put(one.id, { voice: v })}>{n ? v : l}</Button>)}<Row gap={6}><Stepper value={one.cm} min={130} max={210} onChange={cm => singers.put(one.id, { cm })} /><Text color="muted">cm</Text></Row><Button icon="trash" label="Remove singer" onPress={() => { singers.remove(one.id); setPick(null) }} /><Text w={n ? 'fill' : undefined} color="muted">{n ? 'Now press a place to move there' : 'Press a place to move there'}</Text></Row>
        : <Row w="fill" gap={n ? 10 : 18} wrap>{Object.entries(VOICES).map(([v, [l, c]]) => <Row key={v} gap={7}><Col w={14} h={14} radius={7} bg={c} /><Text>{l} {singers.filter(s => s.voice === v).length}</Text></Row>)}{!n && <Space />}<Row gap={6}><Text color="muted">Step, cm</Text><Stepper value={step} min={0} max={40} step={5} onChange={setStep} /></Row><Row gap={6}><Input w={150} placeholder="New singer" value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add singer" onPress={add} /></Row></Row>}
    </Col>
  )
}
