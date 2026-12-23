export const page = { title: 'Triage field', icon: 'bug', about: 'Place each bug by how bad and how common it is', style: {
  dark: false, colors: { bg: '#fffdf8', surface: '#ffffff', raised: '#f3efe4', line: '#d8d1bf', text: '#1a1a22', muted: '#6d6a62', accent: '#1a1a22', onAccent: '#ffffff', bad: '#d6246e', warn: '#e98a15', good: '#2b8a7e' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 56 }, radius: { control: 6, card: 0 } } }
export const samples = { './bugs': [
  { n: 341, title: 'Paid orders can be paid twice', x: 0.42, y: 0.95, who: 'Hana' }, { n: 338, title: 'Search forgets the filter on back', x: 0.72, y: 0.42 }, { n: 344, title: 'Sign-in fails with a plus in the address', x: 0.44, y: 0.74 }, { n: 329, title: 'Printed invoices lose their last line', x: 0.24, y: 0.52, who: 'Teo' },
  { n: 317, title: 'Tooltip covers the button', x: 0.62, y: 0.12 }, { n: 346, title: 'Export stops at 10,000 rows', x: 0.16, y: 0.72 }, { n: 325, title: 'Wrong plural in the Polish mail', x: 0.4, y: 0.05 }, { n: 340, title: 'Menu jumps on slow phones', x: 0.86, y: 0.25 } ] }
const BANDS = [['Now', 'bad', 1.15, 'Stop other work'], ['This week', 'warn', 0.95, 'Plan it in'], ['Later', 'good', 0.55, 'When someone is near it'], ['Perhaps never', 'line', -1, 'Close it kindly']]
// How bad counts more than how common: losing money once is worse than a crooked label for all.
const score = b => b.x * 0.65 + b.y * 1.05, band = b => BANDS.findIndex(k => score(b) >= k[2])
const BAD = ['Looks wrong', 'Gets in the way', 'Work is lost', 'Money or data is lost'], MANY = ['A few', 'Some', 'Many', 'Everyone'], word = (l, v) => l[Math.min(3, Math.floor(v * 4))]

export default function TriageField() {
  const n = screen.narrow, bugs = useRecords('./bugs')
  const [at, setAt] = useState('s1')
  const [grab, setGrab] = useState(null)
  const [title, setTitle] = useState('')
  const [done, setDone] = useSaved('closed', 0)
  const live = b => grab?.id === b.id ? { ...b, ...grab } : b, all = bugs.map(live), sel = all.find(b => b.id === at), H = n ? 430 : Math.max(560, screen.height - 150), P = { l: 14, t: 14, r: 14, b: 34 }, D = n ? 17 : 21
  const spot = (b, w) => [P.l + D + b.x * (w - P.l - P.r - 2 * D), H - P.b - D - b.y * (H - P.t - P.b - 2 * D)], hit = e => all.toReversed().find(b => { const [x, y] = spot(b, e.w); return Math.hypot(e.x - x, e.y - y) < D + 5 }), fit = v => Math.max(0, Math.min(1, v))
  const drag = e => { if (e.phase === 'start') { const b = hit(e); if (b) { setAt(b.id); setGrab({ id: b.id, x: b.x, y: b.y }) } return } if (!grab) return; const x = fit((e.x - P.l - D) / (e.w - P.l - P.r - 2 * D)), y = fit((H - P.b - D - e.y) / (H - P.t - P.b - 2 * D)); if (e.phase === 'end') { bugs.put(grab.id, { x, y }); setGrab(null) } else setGrab({ ...grab, x, y }) }
  const add = () => { if (title.trim()) setAt(bugs.add({ n: Math.max(300, ...bugs.map(b => b.n)) + 1, title: title.trim(), x: 0.5, y: 0.5 })); setTitle('') }
  // Each band is the part of the field above its line; the lines run where bad and common add up to the same.
  const edge = (s, w) => { const at1 = x => (s - x * 0.65) / 1.05, pts = Array.from({ length: 21 }, (_, i) => { const [X, Y] = spot({ x: i / 20, y: Math.max(-0.2, Math.min(1.2, at1(i / 20))) }, w); return `${i ? 'L' : ''}${X} ${Y}` }); const [, y0] = spot({ x: 0, y: Math.max(-0.2, Math.min(1.2, at1(-0.06))) }, w), [, y1] = spot({ x: 0, y: Math.max(-0.2, Math.min(1.2, at1(1.06))) }, w); return `M0 ${y0}L${pts.join('')}L${w} ${y1}V0H0Z` }
  return (
    <Row w="fill" minH={screen.height} gap={0} align="stretch" wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n} pad={n ? 12 : [30, 26]} gap={14}>
        <Row w="fill" gap={12}><Input icon="plus" placeholder="What is broken?" value={title} onChange={setTitle} onEnter={add} /><Button kind="primary" off={!title.trim()} onPress={add}>Place it</Button></Row>
        <Draw w="fill" h={H} label="Field: drag a bug" cursor="move" onDrag={drag} onPress={e => { const b = hit(e); if (b) setAt(b.id) }}>{({ w }) => (<>
          <Rect x={0} y={0} w={w} h={H} fill="raised" />{[2, 1, 0].map(k => <Path key={k} d={edge(BANDS[k][2], w)} fill={['#ffb8d2', '#ffdca6', '#cfe9dd'][k]} />)}
          {!n && [0.25, 0.5, 0.75].map(v => <Fragment key={v}><Line x1={spot({ x: v, y: 0 }, w)[0]} x2={spot({ x: v, y: 0 }, w)[0]} y1={0} y2={H - 30} stroke="#1a1a2216" strokeW={1} /><Line x1={0} x2={w} y1={spot({ x: 0, y: v }, w)[1]} y2={spot({ x: 0, y: v }, w)[1]} stroke="#1a1a2216" strokeW={1} /></Fragment>)}
          {BAD.map((k, i) => <Label key={k} x={14} y={spot({ x: 0, y: (i + 0.5) / 4 }, w)[1]} size={n ? 11 : 13} color="#1a1a22" opacity={0.65}>{k}</Label>)}{MANY.map((k, i) => <Label key={k} x={spot({ x: (i + 0.5) / 4, y: 0 }, w)[0]} y={H - 11} anchor="center" size={13} color="#1a1a22" opacity={0.65}>{k}</Label>)}
          {all.map(b => { const [x, y] = spot(b, w), me = b.id === at; return <Fragment key={b.id}><Circle cx={x} cy={y} r={me ? D + 3 : D} fill={me ? 'text' : '#ffffff'} stroke="text" strokeW={2} /><Label x={x} y={y} anchor="center" base="middle" size={n ? 12 : 14} weight={700} color={me ? '#ffffff' : 'text'}>{b.n}</Label></Fragment> })}
        </>)}</Draw>
        {sel ? <Row w="fill" gap={n ? 10 : 18} wrap={n}><Entry w={n ? '100%' : undefined} grow={!n} label="Title" size="lg" weight={700} value={sel.title} onChange={v => bugs.put(sel.id, { title: v })} pad={0} /><Text size="sm" color="muted">{word(BAD, sel.y)}, {word(MANY, sel.x).toLowerCase()} meet it</Text><Input w={120} label="Owner" placeholder="Nobody yet" value={sel.who ?? ''} onChange={v => bugs.put(sel.id, { who: v })} /><Button icon="check" onPress={() => { bugs.remove(sel.id); setDone(done + 1); setAt('') }}>Close</Button></Row> : <Text color="muted">Press a bug to change it. Drag it when you learn more.</Text>}
      </Col>
      <Col w={n ? '100%' : 340} pad={n ? 16 : [28, 28]} gap={20} border="text" borders={n ? 't' : 'l'} borderW={2}>
        {BANDS.map(([k, ink, , say], i) => { const l = all.filter(b => band(b) === i).sort((a, b) => score(b) - score(a)); return (
          <Col key={k} w="fill" gap={2}><Row w="fill" gap={10}><Col w={12} h={12} bg={ink} /><Text size="lg" weight={700}>{k}</Text><Text grow size="sm" color="muted" align="end">{l.length ? '' : 'none'}</Text>{!!l.length && <Text size="sm" color="muted">{say}</Text>}</Row>
            {l.map(b => <Row key={b.id} w="fill" minH={n ? 42 : 34} gap={10} label={b.title} onPress={() => setAt(b.id)}><Text w={30} size="sm" weight={700} color={b.id === at ? 'bad' : 'muted'}>{b.n}</Text><Text grow lines={1} weight={b.id === at ? 700 : 400}>{b.title}</Text>{b.who ? <Text size="sm" color="muted">{b.who}</Text> : i < 2 && <Text size="sm" weight={700} color="bad">no owner</Text>}</Row>)}</Col>) })}
        <Text size="sm" color="muted">{done} closed so far</Text>
      </Col>
    </Row>
  )
}
