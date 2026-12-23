export const page = { title: 'Gift Wrapping', icon: 'gift', about: 'How much paper and ribbon a box needs, and where to fold', style: {
  dark: false, colors: { bg: '#f9e4d9', surface: '#fff6f0', raised: '#f3d2c2', line: '#dcae98', text: '#3a0f1c', muted: '#855060', accent: '#b01e3c', onAccent: '#fff6f0', green: '#1f5a45', gold: '#d9a441' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { sm: 13, md: 15, lg: 19 }, radius: { control: 22, card: 20 }, control: { h: 42, touch: 48, pad: 18 } } }
export const samples = { './gifts': [{ name: 'Teapot for Agnes', l: 24, w: 18, h: 16, paper: 'spots', done: false }, { name: 'Two novels', l: 21, w: 14, h: 6, paper: 'stripes', done: false }, { name: 'Scarf, counter order', l: 30, w: 22, h: 5, paper: 'leaves', done: true }] }
const PAPERS = { spots: ['Spots', '#b01e3c', '#f9d9c8', '#1f5a45'], stripes: ['Stripes', '#1f5a45', '#f4efe2', '#b01e3c'], leaves: ['Leaves', '#f1c27a', '#8a3f1d', '#b01e3c'], plain: ['Kraft', '#c79a66', '#b58650', '#3a0f1c'] }, ROLL = 70
// Round the box once with 3 cm to overlap; at each end three quarters of the height, folded in.
const sheet = g => { const long = 2 * (g.w + g.h) + 3, wide = g.l + 1.5 * g.h; return wide <= ROLL ? { cut: long, across: wide } : long <= ROLL ? { cut: wide, across: long, turned: true } : { cut: long, across: wide, big: true } }
const ribbon = g => 2 * g.l + 2 * g.w + 4 * g.h + 60

// A pattern on a face spanned by two vectors.
function Face({ o, a, b, paper, dim }) {
  const [, ink, mark] = PAPERS[paper], at = (u, v) => [o[0] + a[0] * u + b[0] * v, o[1] + a[1] * u + b[1] * v], p = (u, v) => at(u, v).map(x => x.toFixed(1)).join(' '), la = Math.hypot(...a), lb = Math.hypot(...b), n = Math.max(2, Math.round(la / 26)), m = Math.max(1, Math.round(lb / 26)), all = Array.from({ length: n * m }, (_, i) => [(i % n + 0.5) / n, (Math.floor(i / n) + 0.5) / m, i])
  return (
    <>
      <Path d={`M${p(0, 0)}L${p(1, 0)}L${p(1, 1)}L${p(0, 1)}Z`} fill={ink} />
      {paper === 'stripes' && <Path d={Array.from({ length: n }, (_, i) => `M${p((i + 0.3) / n, 0)}L${p((i + 0.7) / n, 0)}L${p((i + 0.7) / n, 1)}L${p((i + 0.3) / n, 1)}Z`).join('')} fill={mark} />}
      {paper === 'spots' && all.map(([u, v, i]) => { const [x, y] = at(u, v); return <Circle key={i} cx={x} cy={y} r={5} fill={mark} /> })}
      {paper === 'leaves' && <Path d={all.map(([u, v]) => { const [x, y] = at(u, v); return `M${x - 7} ${y + 7}Q${x - 7} ${y - 6} ${x + 7} ${y - 7}Q${x + 6} ${y + 6} ${x - 7} ${y + 7}M${x - 9} ${y + 9}L${x + 2} ${y - 2}` }).join('')} stroke={mark} strokeW={1.6} />}
      {dim > 0 && <Path d={`M${p(0, 0)}L${p(1, 0)}L${p(1, 1)}L${p(0, 1)}Z`} fill="#2a0a14" opacity={dim} />}
    </>
  )
}
function Parcel({ g, w, h }) {
  const c = Math.cos(Math.PI / 6), s = Math.min((w - 40) / ((g.l + g.w) * c), (h - 70) / ((g.l + g.w) / 2 + g.h)), L = [g.l * c * s, -g.l * s / 2], W = [-g.w * c * s, -g.w * s / 2], H = [0, -g.h * s]
  const x0 = (w - (g.l + g.w) * c * s) / 2 + g.w * c * s, y0 = h - 16, base = [x0, y0], top = [x0, y0 + H[1]], ink = PAPERS[g.paper][3], at = (o, a, b, u, v) => `${(o[0] + a[0] * u + b[0] * v).toFixed(1)} ${(o[1] + a[1] * u + b[1] * v).toFixed(1)}`, band = (o, a, b, u) => `M${at(o, a, b, u - 0.045, 0)}L${at(o, a, b, u + 0.045, 0)}L${at(o, a, b, u + 0.045, 1)}L${at(o, a, b, u - 0.045, 1)}Z`
  const cx = top[0] + (L[0] + W[0]) / 2, cy = top[1] + (L[1] + W[1]) / 2, r = Math.max(26, Math.min(60, g.w * s * 0.42))
  return (
    <Draw w={w} h={h} label="The wrapped box">
      <Face o={base} a={L} b={H} paper={g.paper} dim={0.06} /><Face o={base} a={W} b={H} paper={g.paper} dim={0.3} /><Face o={top} a={L} b={W} paper={g.paper} dim={0} />
      <Path d={band(base, L, H, 0.5) + band(top, L, W, 0.5) + band(top, W, L, 0.5) + band(base, W, H, 0.5)} fill={ink} />
      {[-1, 1].map(k => <Path key={k} d={`M${cx} ${cy}C${cx + k * r * 0.5} ${cy - r * 1.3} ${cx + k * r * 1.7} ${cy - r * 0.9} ${cx + k * r * 1.35} ${cy - r * 0.15}C${cx + k * r * 1.1} ${cy + r * 0.25} ${cx + k * r * 0.4} ${cy + r * 0.1} ${cx} ${cy}ZM${cx} ${cy}L${cx + k * r * 0.95} ${cy + r * 0.85}L${cx + k * r * 0.62} ${cy + r * 0.88}Z`} fill={ink} stroke="#fff6f0" strokeW={1.2} />)}
      <Circle cx={cx} cy={cy} r={r * 0.2} fill={ink} stroke="#fff6f0" strokeW={1.2} />
    </Draw>
  )
}
function Cut({ g, w }) {
  const wide = g.l + 1.5 * g.h, long = 2 * (g.w + g.h) + 3, s = w / long, h = wide * s, xs = [0, g.h, g.h + g.w, 2 * g.h + g.w, 2 * (g.h + g.w), long], e = 0.75 * g.h * s
  return (
    <Draw w={w} h={h + 24} label="The sheet, with its folds">
      <Rect x={0} y={0} w={w} h={h} fill="surface" stroke="accent" strokeW={1.5} /><Rect x={xs[1] * s} y={e} w={g.w * s} h={g.l * s} fill="raised" />
      {xs.slice(1, 5).map(x => <Line key={x} x1={x * s} x2={x * s} y1={0} y2={h} stroke="accent" strokeW={1.2} dash={[5, 5]} />)}{[e, h - e].map(y => <Line key={y} x1={0} x2={w} y1={y} y2={y} stroke="accent" strokeW={1.2} dash={[5, 5]} />)}
      <Label x={(xs[1] + g.w / 2) * s} y={h / 2} anchor="center" base="middle" size={13} weight={600}>box</Label><Label x={0} y={h + 18} size={13} color="muted">{Math.ceil(long)} cm round, {Math.ceil(wide)} cm across</Label>
    </Draw>
  )
}

export default function GiftWrap() {
  const gifts = useRecords('./gifts'), [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, wait = gifts.filter(x => !x.done), g = gifts.get(at) ?? wait[0] ?? gifts[0], fresh = () => setAt(gifts.add({ name: 'New gift', l: 25, w: 20, h: 10, paper: 'spots', done: false }))
  if (!g) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text font="title" size={34}>Nothing to wrap</Text><Button kind="primary" icon="plus" onPress={fresh}>Bring a box</Button></Col>
  const put = f => gifts.put(g.id, f), s = sheet(g), rest = wait.reduce((a, x) => a + sheet(x).cut, 0), ties = wait.reduce((a, x) => a + ribbon(x), 0)
  const left = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} align="center" gap={14}>
      <Parcel g={g} w={narrow ? 350 : 540} h={narrow ? 290 : 430} />
      <Row gap={8}>{Object.entries(PAPERS).map(([k, [t, ink, , rib]]) => <Col key={k} align="center" gap={4} onPress={() => put({ paper: k })} label={t}><Stack w={56} h={40} radius={10} bg={ink} border={g.paper === k ? 'text' : 'bg'} borderW={3} align="center" justify="center"><Col w={7} h={34} bg={rib} /></Stack><Text size="sm" weight={g.paper === k ? 700 : 400}>{t}</Text></Col>)}</Row>
    </Col>
  )
  const right = (
    <Col w={narrow ? 'fill' : 440} gap={narrow ? 20 : 24}>
      <Entry w="fill" font="title" size={narrow ? 32 : 40} h={narrow ? 48 : 58} label="What is in it" value={g.name} onChange={v => put({ name: v })} />
      <Row w="fill" gap={24} align="end"><Col gap={0}><Text font="title" size={narrow ? 52 : 66} leading={1.05} color="accent">{Math.ceil(s.cut)} cm</Text><Text color="muted">off the roll of {ROLL}</Text></Col><Col gap={0}><Text font="title" size={narrow ? 30 : 36} leading={1.2}>{(ribbon(g) / 100).toFixed(1)} m</Text><Text color="muted">ribbon and bow</Text></Col></Row>
      {(s.big || s.turned) && <Text weight={600} color="accent">{s.big ? `The roll is too narrow. Join a second strip of ${Math.ceil(s.across - ROLL + 3)} cm.` : 'Too long for the roll, so lay the box the other way.'}</Text>}
      {[['l', 'Length', 80], ['w', 'Width', 60], ['h', 'Height', 50]].map(([k, t, max]) => <Row key={k} w="fill" gap={14}><Text w={56}>{t}</Text><Slider label={t} min={k === 'h' ? 2 : 8} max={max} value={g[k]} onChange={v => put({ [k]: v })} /><Text w={50} align="right" weight={600}>{g[k]} cm</Text></Row>)}
      <Cut g={g} w={narrow ? 350 : 440} />
    </Col>
  )
  const list = (
    <Row w="fill" gap={10} wrap>
      {gifts.map(x => <Row key={x.id} h={44} pad={[16, 0]} gap={10} radius={22} bg={x.id === g.id ? 'text' : 'surface'} onPress={() => setAt(x.id)} label={x.name}><Dot size={10} tone={PAPERS[x.paper][1]} /><Text weight={500} strike={x.done} color={x.id === g.id ? 'onAccent' : x.done ? 'muted' : 'text'}>{x.name}</Text></Row>)}
      <Button icon="plus" label="Bring a box" bg="surface" onPress={fresh} />{!narrow && <Space />}
      <Text color="muted">{wait.length} to wrap: {(rest / 100).toFixed(1)} m of paper, {(ties / 100).toFixed(1)} m of ribbon</Text>
      <Button kind="primary" icon="check" onPress={() => { put({ done: !g.done }); if (!g.done) setAt(null) }}>{g.done ? 'Not yet wrapped' : 'Wrapped'}</Button><Button kind="quiet" icon="trash" label="Remove this gift" onPress={() => { gifts.remove(g.id); setAt(null) }} />
    </Row>
  )
  return <Col w="fill" minH={screen.height} pad={narrow ? [20, 18] : [56, 30]} gap={narrow ? 20 : 26} justify="between">{narrow ? <>{left}{right}</> : <Row w="fill" gap={60} align="center">{left}{right}</Row>}{list}</Col>
}
