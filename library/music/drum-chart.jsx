export const page = { title: 'Drum chart', icon: 'note', about: 'Write grooves in real drum notation', style: {
  dark: false, colors: { bg: '#8d9092', surface: '#fffefb', raised: '#eceae4', line: '#cfccc3', text: '#121212', muted: '#66645f', accent: '#1d4ed8', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16 }, radius: { control: 3, card: 0 } } }
// Lines from the top: crash, hat, ride, tom, snare, floor tom, bass. `y` counts half spaces from the top line.
const KIT = [{ k: 'c', name: 'Crash', y: -2, x: 1 }, { k: 'h', name: 'Hi-hat', y: -1, x: 1 }, { k: 'r', name: 'Ride', y: 0, x: 1 }, { k: 't', name: 'Tom', y: 1 }, { k: 's', name: 'Snare', y: 3 }, { k: 'f', name: 'Floor tom', y: 5 }, { k: 'b', name: 'Bass drum', y: 7 }]
export const samples = { './parts': [
  { name: 'Intro', times: 4, note: 'hats only, build', at: 0, hits: { h: 'x.x.x.x.x.x.x.x.' } },
  { name: 'Verse', times: 8, note: 'tight', at: 1, hits: { h: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', b: 'x.....x.x.......' } },
  { name: 'Chorus', times: 8, note: 'crash on one, open it up', at: 2, hits: { c: 'x...............', r: '..x.x.x.x.x.x.x.', s: '....x.......x..x', b: 'x.....x.x.x.....' } },
  { name: 'Fill', times: 1, note: 'into the chorus', at: 3, hits: { s: 'xxxx............', t: '....xxxx........', f: '........xxxx....', b: 'x...x...x...x...' } } ] }
const EMPTY = '.'.repeat(16), G = 5.5, TOP = 44, hot = (p, k, i) => (p.hits[k] ?? EMPTY)[i] === 'x'

function Bar({ part, step, brush, onHit }) {
  const left = 40
  const press = e => { const i = Math.floor((e.x - left) / ((e.w - left - 12) / 16)); if (i >= 0 && i < 16) { const row = (e.y - TOP) / G, near = [...KIT].sort((a, b) => Math.abs(a.y - row) - Math.abs(b.y - row))[0]; onHit(brush ?? near.k, i) } }
  return (
    <Draw w="fill" h={132} onPress={press} cursor="pointer" label={`Bar of ${part.name}`}>
      {({ w }) => {
        const each = (w - left - 12) / 16, x = i => left + (i + 0.5) * each, up = [], down = []
        for (let i = 0; i < 16; i++) { const top = KIT.filter(d => d.k !== 'b' && hot(part, d.k, i)); if (top.length) up.push({ i, low: Math.max(...top.map(d => d.y)) }); if (hot(part, 'b', i)) down.push({ i }) }
        const beams = (list, y, dir) => [0, 1, 2, 3].map(q => {
          const l = list.filter(s => Math.floor(s.i / 4) === q); if (!l.length) return null
          const s = dir * 6.5, last = l.at(-1), quarter = l.length === 1 && l[0].i % 4 === 0
          if (quarter) return null
          const fine = (a, b) => b && b.i - a.i === 1
          return <Fragment key={q}>
            {l.length > 1 ? <Line x1={x(l[0].i) + s} x2={x(last.i) + s} y1={y} y2={y} stroke="text" strokeW={4} cap="butt" /> : <Path d={`M${x(l[0].i) + s} ${y}q2 ${dir * 7} 8 ${dir * 11}`} stroke="text" strokeW={2} />}
            {l.map((a, k) => fine(a, l[k + 1]) ? <Line key={k} x1={x(a.i) + s} x2={x(l[k + 1].i) + s} y1={y + dir * 7} y2={y + dir * 7} stroke="text" strokeW={4} cap="butt" /> : l.length > 1 && a.i % 2 && !fine(l[k - 1] ?? { i: -9 }, a) ? <Line key={k} x1={x(a.i) + s - 9} x2={x(a.i) + s} y1={y + dir * 7} y2={y + dir * 7} stroke="text" strokeW={4} cap="butt" /> : null)}
          </Fragment>
        })
        return (
          <>
            {step >= 0 && <Rect x={x(step) - each / 2} y={4} w={each} h={112} fill="accent" opacity={0.13} />}
            {[0, 1, 2, 3, 4].map(l => <Line key={l} x1={1} x2={w - 1} y1={TOP + l * 2 * G} y2={TOP + l * 2 * G} stroke="text" strokeW={0.9} />)}
            {[1, w - 1].map(a => <Line key={a} x1={a} x2={a} y1={TOP} y2={TOP + 8 * G} stroke="text" strokeW={1.6} cap="butt" />)}
            {[14, 20].map(a => <Line key={a} x1={a} x2={a} y1={TOP + 2 * G} y2={TOP + 6 * G} stroke="text" strokeW={3.6} cap="butt" />)}
            {up.map(s => <Line key={'u' + s.i} x1={x(s.i) + 6.2} x2={x(s.i) + 6.2} y1={TOP + s.low * G} y2={12} stroke="text" strokeW={1.3} cap="butt" />)}
            {down.map(s => <Line key={'d' + s.i} x1={x(s.i) - 6.2} x2={x(s.i) - 6.2} y1={TOP + 7 * G} y2={114} stroke="text" strokeW={1.3} cap="butt" />)}
            {beams(up, 12, 1)}{beams(down, 114, -1)}
            {KIT.map(d => Array.from({ length: 16 }, (_, i) => { if (!hot(part, d.k, i)) return null; const cx = x(i), cy = TOP + d.y * G
              return <Fragment key={d.k + i}>{d.k === 'c' && <Line x1={cx - 10} x2={cx + 10} y1={cy} y2={cy} stroke="text" strokeW={1} />}
                {d.x ? <Path d={`M${cx - 5} ${cy - 5}l10 10m0 -10l-10 10`} stroke="text" strokeW={1.8} /> : <Path d={`M${cx - 6.4} ${cy + 2.6}C${cx - 8} ${cy - 3.5} ${cx + 3.5} ${cy - 7.5} ${cx + 6.4} ${cy - 2.6}C${cx + 8} ${cy + 3.5} ${cx - 3.5} ${cy + 7.5} ${cx - 6.4} ${cy + 2.6}Z`} fill="text" strokeW={0} />}</Fragment> }))}
            {[0, 4, 8, 12].map(i => <Label key={i} x={x(i)} y={130} size={12} anchor="center" color="muted">{i / 4 + 1}</Label>)}
          </>
        )
      }}
    </Draw>
  )
}
export default function DrumChart() {
  const parts = useRecords('./parts', { sort: 'at' }), n = screen.narrow
  const [title, setTitle] = useSaved('title', 'Harbour Road')
  const [bpm, setBpm] = useSaved('bpm', 104)
  const [brush, setBrush] = useState(null)
  const [on, setOn] = useState(null)
  const [step, setStep] = useState(0)
  useInterval(() => setStep(s => (s + 1) % 16), on ? 15000 / bpm : null)
  const hit = (p, k, i) => { const row = p.hits[k] ?? EMPTY; parts.put(p.id, { hits: { ...p.hits, [k]: row.slice(0, i) + (row[i] === 'x' ? '.' : 'x') + row.slice(i + 1) } }) }
  const total = parts.reduce((a, p) => a + p.times, 0)
  return (
    <Col w="fill" minH={screen.height} align="center" pad={n ? 0 : [0, 28]}>
      <Col w={n ? 'fill' : 860} minH={n ? screen.height : 744} bg="surface" pad={n ? [14, 24] : [56, 44]} gap={18} shadow={{ y: 8, blur: 30, color: '#00000055' }}>
        <Entry value={title} onChange={setTitle} label="Title" align="center" size={n ? 30 : 38} weight={600} w="fill" />
        <Row w="fill" gap={6}><Text grow italic color="muted">{total} bars, {Math.floor(total * 240 / bpm / 60)}:{String(Math.round(total * 240 / bpm) % 60).padStart(2, '0')}</Text><Button size="sm" icon="minus" label="Slower" onPress={() => setBpm(Math.max(40, bpm - 2))} /><Text weight={600} w={72} align="center">bpm {bpm}</Text><Button size="sm" icon="plus" label="Faster" onPress={() => setBpm(Math.min(240, bpm + 2))} /></Row>
        <Row w="fill" gap={5} wrap>{[{ k: null, name: 'By height' }, ...KIT].map(d => <Row key={d.name} h={n ? 36 : 30} pad={[10, 0]} radius="control" bg={brush === d.k ? 'text' : 'raised'} onPress={() => setBrush(d.k)}><Text size="sm" color={brush === d.k ? 'surface' : 'text'}>{d.name}</Text></Row>)}</Row>
        {parts.length === 0 && <Empty icon="note" title="A blank sheet">Add the first part of the song.</Empty>}
        {parts.map(p => (
          <Col key={p.id} w="fill" gap={2}>
            <Row w="fill" gap={8}>
              <Entry w={n ? 78 : 96} value={p.name} onChange={name => parts.put(p.id, { name })} label="Part" weight={700} size={18} />
              <Row h={26} pad={[8, 0]} border="text" onPress={() => parts.put(p.id, { times: p.times % 16 + 1 })} label="Times"><Text size="sm" weight={600}>{p.times} x</Text></Row>
              <Entry grow value={p.note ?? ''} placeholder="Note" onChange={note => parts.put(p.id, { note })} size={16} label="Note" />
              <Button kind="quiet" size="sm" icon={on === p.id ? 'stop' : 'play'} label="Read along" onPress={() => { setStep(0); setOn(on === p.id ? null : p.id) }} /><Button kind="quiet" size="sm" icon="trash" label="Remove part" onPress={() => parts.remove(p.id)} />
            </Row>
            <Bar part={p} step={on === p.id ? step : -1} brush={brush} onHit={(k, i) => hit(p, k, i)} />
          </Col>
        ))}
        <Button kind="outline" icon="plus" onPress={() => parts.add({ name: 'Part', times: 4, at: Math.max(-1, ...parts.map(p => p.at)) + 1, hits: {} })}>Add a part</Button>
      </Col>
    </Col>
  )
}
