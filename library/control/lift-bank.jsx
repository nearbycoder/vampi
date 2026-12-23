export const page = { title: 'Lift bank', icon: 'building', about: 'Four lifts, sixteen floors and people who wait. A simulation', style: {
  dark: true, colors: { bg: '#10261f', surface: '#17332a', raised: '#214338', line: '#3b6151', text: '#f3e6c4', muted: '#b5b08d', accent: '#d9a441', onAccent: '#1b1404', good: '#8ccf9f', warn: '#d9a441', bad: '#f0805f' },
  fonts: { body: 'geo', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, title: 32, hero: 72 }, radius: { control: 2, card: 2 } } }
const FLOORS = 16, rnd = n => { const x = Math.sin(n * 63.7 + 1.3) * 43758.5453; return x - Math.floor(x) }
const RUSH = { Morning: k => [0, 1 + Math.floor(rnd(k) * 15)], Midday: k => [Math.floor(rnd(k) * 16), Math.floor(rnd(k + 0.5) * 16)], Evening: k => [1 + Math.floor(rnd(k) * 15), 0] }
const car = (at, id) => ({ id, at, dir: 0, open: 0, inside: [], on: true })
const FIRST = { t: 0, seed: 5, done: 11, waited: 214, cars: [car(0, 0), { ...car(9, 1), dir: -1, inside: [{ to: 0, from: 11, since: 0 }, { to: 4, from: 11, since: 0 }] }, { ...car(3, 2), dir: 1, inside: [{ to: 12, from: 0, since: 0 }] }, car(12, 3)], queue: [{ from: 0, to: 7, since: 0 }, { from: 0, to: 13, since: 0 }, { from: 6, to: 1, since: 0 }, { from: 14, to: 2, since: 0 }] }
// A lift goes on in its direction while somebody there wants it; a free one goes to the call it is nearest to.
const step = (rush, much, rest) => s => {
  const t = s.t + 1; let { seed, done, waited } = s, queue = [...s.queue]
  if (rnd(t * 3.7) < much) { const [from, to] = RUSH[rush](seed++); if (from !== to && queue.length < 40) queue.push({ from, to, since: t }) }
  const taken = new Set()
  const cars = s.cars.map(c0 => {
    const c = { ...c0, inside: [...c0.inside] }, f = Math.round(c.at)
    if (c.open > 0) { c.open--; return c }
    if (Math.abs(c.at - f) < 0.01) {
      const out = c.inside.filter(p => p.to === f); let calls = c.on ? queue.filter(q => q.from === f && (c.dir === 0 || Math.sign(q.to - f) === c.dir || !c.inside.some(p => p.to !== f))) : []
      if (c.dir === 0 && calls.length) c.dir = Math.sign(calls[0].to - f)
      calls = calls.filter(q => calls.length && Math.sign(q.to - f) === Math.sign(calls[0].to - f)).slice(0, 8 - c.inside.length + out.length)
      if (out.length || calls.length) { done += out.length; c.inside = [...c.inside.filter(p => p.to !== f), ...calls]; calls.forEach(q => { waited += t - q.since; queue = queue.filter(x => x !== q) }); c.open = 3; if (calls.length) c.dir = Math.sign(calls[0].to - f); return c }
      const ahead = [...c.inside.map(p => p.to), ...(c.on ? queue.filter(q => !taken.has(q.from) || c.inside.length).map(q => q.from) : [])]
      if (c.inside.length) { if (!ahead.some(a => Math.sign(a - f) === c.dir)) c.dir = Math.sign(c.inside[0].to - f) }
      else { const best = ahead.sort((a, b) => Math.abs(a - f) - Math.abs(b - f))[0], home = rest === 'Lobby' ? 0 : c.id * 5; if (best !== undefined) { taken.add(best); c.dir = Math.sign(best - f) } else c.dir = Math.sign(home - f) }
    }
    c.at = Math.max(0, Math.min(FLOORS - 1, Math.round((c.at + c.dir * 0.5) * 2) / 2)); return c
  })
  return { t, seed, done, waited, cars, queue }
}

export default function LiftBank() {
  const n = screen.narrow
  const [s, setS] = useState(FIRST)
  const [rush, setRush] = useState('Morning')
  const [much, setMuch] = useState(0.18)
  const [rest, setRest] = useState('Spread')
  const [from, setFrom] = useState(null)
  useInterval(() => setS(step(rush, much, rest)), 400)
  const mean = s.waited / Math.max(1, s.done), high = n ? 560 : Math.min(720, screen.height - 60), L = n ? 40 : 60, R = n ? 74 : 150
  const press = e => { const f = Math.max(0, Math.min(15, FLOORS - 1 - Math.floor((e.y - 8) / (e.h - 16) * FLOORS))); if (from === null) setFrom(f); else { if (f !== from) setS(q => ({ ...q, queue: [...q.queue, { from, to: f, since: q.t }] })); setFrom(null) } }
  const shaft = ({ w, h }) => {
    const r = (h - 16) / FLOORS, Y = f => 8 + (FLOORS - 1 - f) * r, col = (w - L - R) / 4
    return (<>
      {[0, 1, 2, 3].map(i => <Fragment key={i}><Rect x={L + i * col + 4} y={8} w={col - 8} h={h - 16} fill="surface" stroke="line" strokeW={1} /><Line x1={L + (i + 0.5) * col} x2={L + (i + 0.5) * col} y1={8} y2={Y(s.cars[i].at)} stroke="accent" strokeW={1} opacity={0.5} motion="smooth" /></Fragment>)}
      {Array.from({ length: FLOORS }, (_, f) => { const q = s.queue.filter(p => p.from === f); return (
        <Fragment key={f}><Line x1={L} x2={w} y1={Y(f) + r} y2={Y(f) + r} stroke="line" strokeW={f ? 0.7 : 2} />
          <Label x={L - 12} y={Y(f) + r / 2} anchor="end" base="middle" size={n ? 15 : 18} font="didone" color={from === f ? 'accent' : 'text'}>{f || 'L'}</Label>
          {q.slice(0, n ? 5 : 11).map((p, i) => { const x = w - R + 14 + i * (n ? 11 : 12), y = Y(f) + r - 3, late = s.t - p.since > 60; return <Path key={i} d={`M${x} ${y}v-9a4 4 0 0 1 8 0v9ZM${x + 4} ${y - r * 0.38 - 7}a3 3 0 1 1 -0.1 0Z`} fill={late ? 'bad' : p.to > f ? 'text' : 'accent'} /> })}
          {q.length > (n ? 5 : 11) && <Label x={w} y={Y(f) + 11} anchor="end" size={12} color="muted">{q.length}</Label>}</Fragment>) })}
      {s.cars.map((c, i) => { const x = L + i * col + 7, W = col - 14, y = Y(c.at) + 2, gap = c.open ? W * 0.36 : 0; return (
        <Fragment key={i}><Rect x={x} y={y} w={W} h={r - 4} fill="#fff1c9" motion="smooth" /><Rect x={x} y={y} w={(W - gap) / 2 - 0.5} h={r - 4} fill="accent" opacity={c.on ? 1 : 0.4} motion="smooth" /><Rect x={x + (W + gap) / 2 + 0.5} y={y} w={(W - gap) / 2 - 0.5} h={r - 4} fill="accent" opacity={c.on ? 1 : 0.4} motion="smooth" />
          {c.inside.length > 0 && <Label x={x + W / 4 - gap / 4} y={y + r / 2 - 2} anchor="center" base="middle" size={n ? 14 : 17} weight={600} color="onAccent">{c.inside.length}</Label>}</Fragment>) })}
      {from !== null && <Rect x={1} y={Y(from) + 1} w={w - 2} h={r - 2} stroke="accent" strokeW={2} />}
    </>)
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" gap={n ? 18 : 60} pad={n ? 12 : [48, 30]}>
      <Col grow={!n} w={n ? '100%' : undefined}><Draw w="fill" h={high} label="The shafts. Press the floor somebody is on, then where they want to go" onPress={press}>{shaft}</Draw></Col>
      <Col w={n ? '100%' : 350} gap={n ? 18 : 24}>
        <Col gap={2}><Text font="didone" size={n ? 64 : 92} leading={1.15}>{Math.round(mean)}<Text size={30}> s</Text></Text><Text color="muted" size="lg">average wait of {s.done} people carried</Text></Col>
        <Text size="lg" leading={1.4}>{from === null ? 'Press the floor somebody is on, then the floor they want.' : `From ${from || 'the lobby'} to which floor?`}</Text>
        <Col w="fill" gap={8}><Text color="muted">The rush</Text><Choice wide value={rush} options={Object.keys(RUSH)} onChange={setRush} /></Col>
        <Col w="fill" gap={4}><Row w="fill"><Text grow color="muted">How many come</Text><Text>{Math.round(much * 150)} a minute</Text></Row><Slider label="How many come" min={0} max={0.6} step={0.02} value={much} onChange={setMuch} /></Col>
        <Col w="fill" gap={8}><Text color="muted">Empty lifts wait</Text><Choice wide value={rest} options={[{ value: 'Lobby', label: 'In the lobby' }, { value: 'Spread', label: 'Spread out' }]} onChange={setRest} /></Col>
        <Row w="fill" gap={8}>{s.cars.map((c, i) => <Col key={i} grow align="center" gap={2} pad={[4, 10]} border={c.on ? 'accent' : 'line'} onPress={() => setS(q => ({ ...q, cars: q.cars.map((x, k) => k === i ? { ...x, on: !x.on } : x) }))} label={`Lift ${i + 1}, ${c.on ? 'in service' : 'off'}`}><Text font="didone" size={22} leading={1.1}>{'ABCD'[i]}</Text><Text size="sm" color={c.on ? 'accent' : 'muted'}>{c.on ? 'In use' : 'Off'}</Text></Col>)}</Row>
        <Button kind="quiet" icon="refresh" onPress={() => setS({ ...FIRST, done: 0, waited: 0 })}>Count afresh</Button>
      </Col>
    </Row>
  )
}
