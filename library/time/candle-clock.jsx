export const page = { title: 'Candle clock', icon: 'flame', about: 'An evening measured in wax, with nails that drop when it is time', style: {
  dark: true, colors: { bg: '#1c110b', surface: '#291a11', raised: '#382418', line: '#573a26', text: '#f8e7cd', muted: '#c19f7c', accent: '#f0a03c', onAccent: '#231205' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 4, card: 6 } } }
export const samples = { './nails': [{ at: 20, what: 'Turn the bread' }, { at: 45, what: 'Bath for Nils' }, { at: 75, what: 'Last page, then sleep' }] }
const LONGS = [30, 60, 90, 120, 180, 240], show = m => { const v = Math.max(0, Math.ceil(m)); return v >= 60 ? `${Math.floor(v / 60)} h ${String(v % 60).padStart(2, '0')}` : `${v} min` }
const clock = ms => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

export default function CandleClock() {
  const n = screen.narrow, nails = useRecords('./nails', { sort: 'at' })
  const [long, setLong] = useSaved('long', 90)
  const [lit, setLit] = useSaved('lit', now() - 26 * 6e4)
  const [burnt, setBurnt] = useSaved('burnt', 0)
  const [what, setWhat] = useState('')
  const [at, setAt] = useState(60)
  const t = useNow(lit ? 200 : 1000), used = Math.min(long, burnt + (lit ? (t - lit) / 6e4 : 0)), left = long - used, out = left <= 0, on = lit && !out
  const told = useRef({}), next = nails.find(k => k.at > used && k.at <= long)
  useEffect(() => { for (const k of nails) if (on && used >= k.at && used - k.at < 0.1 && !told.current[k.id]) { told.current[k.id] = true; app.notify(k.what) } }, [Math.floor(used * 20)])
  const light = () => { if (out) { setBurnt(0); setLit(now()); told.current = {} } else if (lit) { setBurnt(used); setLit(null) } else setLit(now()) }
  const fresh = m => { setLong(m); setBurnt(0); setLit(null); told.current = {} }, add = () => { if (what.trim()) nails.add({ at: Math.min(at, long), what: what.trim() }); setWhat('') }
  const W = n ? screen.width : Math.round(screen.width * 0.55), H = n ? 480 : screen.height, foot = H - (n ? 56 : 84), full = H - (n ? 150 : 236), cw = n ? 74 : 104, cx = n ? W * 0.36 : W * 0.44, yOf = m => foot - full + m / long * full, top = yOf(used)
  const sway = Math.sin(t / 310) * 2.2 + Math.sin(t / 127) * 1.3, tall = 1 + Math.sin(t / 210) * 0.05 + Math.sin(t / 93) * 0.03, fh = (n ? 48 : 66) * tall, fy = top - 12
  const flame = (w, h, k) => `M${cx + sway * k} ${fy - h}C${cx + w * 0.35 + sway * k * 0.6} ${fy - h * 0.62} ${cx + w} ${fy - h * 0.38} ${cx + w * 0.72} ${fy - h * 0.12}C${cx + w * 0.42} ${fy + h * 0.07} ${cx - w * 0.42} ${fy + h * 0.07} ${cx - w * 0.72} ${fy - h * 0.12}C${cx - w} ${fy - h * 0.38} ${cx - w * 0.35 + sway * k * 0.6} ${fy - h * 0.62} ${cx + sway * k} ${fy - h}Z`
  // Drag the rim of an unlit candle to cut it longer or shorter.
  const cut = e => { if (lit || burnt) return; const i = Math.round((foot - e.y) / full * 5); setLong(LONGS[Math.max(0, Math.min(5, i))]) }
  const drip = side => `M${cx + side * cw / 2} ${top + 4}c${side * 7} 8 ${side * 8} 22 ${side * 5} ${Math.min(46, Math.max(12, foot - top - 12))}c${-side * 1} 7 ${-side * 6} 7 ${-side * 7} 0c0 -14 ${-side * 2} -30 ${-side * 8} -40Z`
  const step = long <= 60 ? 10 : long <= 120 ? 15 : 30
  const scene = (
    <Draw w={W} h={H} label={`Candle, ${show(left)} left`} onDrag={cut}>
      {on && [1, 0.78, 0.58, 0.4, 0.25, 0.14].map((k, i) => <Circle key={k} cx={cx} cy={fy - fh * 0.4} r={(n ? 225 : 355) * k * (1 + Math.sin(t / 260 + i) * 0.012)} fill="#f0a03c" opacity={0.055 + i * 0.012} />)}
      <Rect x={0} y={foot + 14} w={W} h={H - foot} fill={{ from: '#120a06', via: '#120a06', to: '#1c110b', angle: n ? 180 : 90 }} /><Path d={`M${cx - cw * 1.5} ${foot + 4}Q${cx} ${foot + 44} ${cx + cw * 1.5} ${foot + 4}Q${cx} ${foot + 20} ${cx - cw * 1.5} ${foot + 4}Z`} fill="#b98235" /><Path d={`M${cx - cw * 1.5} ${foot + 4}Q${cx} ${foot + 20} ${cx + cw * 1.5} ${foot + 4}`} stroke="#eabf72" strokeW={2} />
      <Rect x={cx - cw / 2} y={top} w={cw} h={foot - top + 9} r={5} fill={{ from: '#b99a68', via: '#f7e8c6', to: '#a98a5b', angle: 90 }} />{on && <Rect x={cx - cw / 2} y={top} w={cw} h={Math.min(120, foot - top)} r={5} fill={{ from: '#ffd58a', to: '#ffd58a00', angle: 180 }} opacity={0.8} />}
      {used > 0.5 && !out && <><Path d={drip(1)} fill="#d8bd8a" /><Path d={drip(-1)} fill="#c7aa76" /></>}
      <Path d={`M${cx - cw / 2} ${top + 2}Q${cx} ${top - 9} ${cx + cw / 2} ${top + 2}Q${cx} ${top + 13} ${cx - cw / 2} ${top + 2}Z`} fill={on ? '#ffe6ad' : '#e2cc9f'} />
      {!out && <Path d={`M${cx} ${top + 3}q-2 -9 1 -17`} stroke="#2b1a10" strokeW={3} />}
      {on && <><Path d={flame(n ? 13 : 17, fh, 1)} fill={{ from: '#ffb03a', via: '#ffcf5c', to: '#e2601f', angle: 180 }} opacity={0.95} /><Path d={flame(n ? 7 : 9, fh * 0.6, 0.6)} fill="#fff3cf" /></>}
      {Array.from({ length: Math.floor(long / step) }, (_, i) => (i + 1) * step).filter(m => m < long && m > used + 1).map(m => <Fragment key={m}><Line x1={cx - cw / 2} x2={cx - cw / 2 + 15} y1={yOf(m)} y2={yOf(m)} stroke="#8d6d3e" strokeW={1.6} /><Label x={cx - cw / 2 - 16} y={yOf(m)} base="middle" anchor="end" size={13} color="muted">{m}</Label></Fragment>)}
      {nails.filter(k => k.at <= long).map(k => { const gone = k.at <= used, y = gone ? foot + 8 : yOf(k.at), x = cx + cw / 2; return <Fragment key={k.id}>{gone ? <Line x1={x + 14 + (k.at * 7) % 40} x2={x + 38 + (k.at * 7) % 40} y1={y + 2} y2={y - 2} stroke="#b9b4aa" strokeW={3} /> : <><Line x1={x - 14} x2={x + 20} y1={y} y2={y} stroke="#cfcac0" strokeW={3.4} /><Circle cx={x + 21} cy={y} r={5} fill="#e6e1d6" /><Label x={x + 34} y={y} base="middle" size={n ? 15 : 18} italic color={k.id === next?.id ? 'text' : 'muted'}>{k.what.length > (n ? 19 : 30) ? `${k.what.slice(0, n ? 18 : 29)}…` : k.what}</Label></>}</Fragment> })}
    </Draw>)
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} gap={0} align={n ? 'stretch' : 'center'}>
      {scene}
      <Col grow={!n} w={n ? 'fill' : undefined} maxW={n ? undefined : 430} pad={n ? [0, 18, 28, 18] : [0, 40]} gap={n ? 18 : 26}>
        <Col gap={0}><Text size={n ? 48 : 72} weight={300} leading={1.05} track={-1.5}>{out ? 'Burnt down' : show(left)}</Text><Text size="lg" color="muted">{out ? 'Set up a fresh one.' : !lit ? (burnt ? 'Snuffed. The wax will wait.' : 'Not lit yet. Drag it to cut its length.') : next ? `${next.what} in ${show(next.at - used)}, at ${clock(t + (next.at - used) * 6e4)}` : `Out at ${clock(t + left * 6e4)}`}</Text></Col>
        <Row gap={10}><Button size="lg" kind="primary" icon={on ? undefined : 'flame'} onPress={light}>{out ? 'Light a new one' : lit ? 'Snuff it' : 'Light it'}</Button>{(burnt > 0 || lit) && <Button size="lg" kind="outline" onPress={() => fresh(long)}>Fresh candle</Button>}</Row>
        <Row w="fill" gap={6} wrap>{!n && <Text color="muted">Cut to</Text>}{LONGS.map(m => <Button key={m} size="sm" kind={m === long ? 'plain' : 'quiet'} onPress={() => (m > used ? setLong(m) : fresh(m))}>{m < 60 ? `${m} min` : `${m / 60} h`}</Button>)}</Row>
        <Col gap={0}>{nails.map(k => <Row key={k.id} w="fill" minH={44} gap={14} border="line" borders="t"><Text w={62} color={k.at <= used ? 'muted' : 'accent'}>{show(k.at)}</Text><Text grow strike={k.at <= used} color={k.at <= used ? 'muted' : 'text'}>{k.what}</Text><Icon name="close" size={15} color="muted" label={`Pull out ${k.what}`} onPress={() => nails.remove(k.id)} /></Row>)}
          <Col w="fill" gap={8} pad={[12, 0, 0, 0]} border="line" borders="t"><Input placeholder="Another nail in the wax" value={what} onChange={setWhat} onEnter={add} end={<Icon name="plus" size={18} label="Push it in" onPress={add} />} />{what.trim() && <Row w="fill" gap={8}><Text color="muted" grow>Drops after {show(Math.min(at, long))}</Text><Stepper value={Math.min(at, long)} min={5} max={long} step={5} onChange={setAt} /></Row>}</Col></Col>
      </Col>
    </Side>
  )
}
