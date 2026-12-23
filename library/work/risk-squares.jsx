export const page = { title: 'Risk Squares', icon: 'shield', about: 'A register where risks are dragged as they shrink', style: {
  dark: true, colors: { bg: '#1c1f1a', surface: '#25291f', raised: '#30352a', line: '#434a3b', text: '#eef0e4', muted: '#a3a994', accent: '#e8e35a', onAccent: '#1c1f1a', bad: '#f0764f', good: '#93b56a', warn: '#e6b04c' },
  fonts: { body: 'sans', title: 'slab' }, radius: { control: 3, card: 3 } } }
export const samples = { './risks': [
  { name: 'Supplier of the pumps goes under', act: 'Second supplier approved by March', who: 'Hanne', from: [4, 5], at: [2, 5], n: 1 }, { name: 'Groundwater above the drawings', act: 'Three more boreholes', who: 'Idris', from: [4, 4], at: [4, 4], n: 2 },
  { name: 'Permit arrives after the frost', act: 'Apply in two parts', who: 'Lotte', from: [5, 3], at: [3, 3], n: 3 }, { name: 'Welders leave for the port', act: 'Bonus at the end of the job', who: 'Hanne', from: [3, 4], at: [2, 3], n: 4 },
  { name: 'Residents object to night work', act: 'Letter and open evening', who: 'Lotte', from: [4, 2], at: [2, 2], n: 5 }, { name: 'Steel price rises again', act: 'Bought forward to June', who: 'Idris', from: [5, 4], at: [5, 1], n: 6 },
] }
const heat = s => s >= 15 ? '#8c3a22' : s >= 9 ? '#7a5a1e' : s >= 5 ? '#4e5426' : '#333c2b', word = s => s >= 15 ? 'Act now' : s >= 9 ? 'Watch closely' : s >= 5 ? 'Keep an eye on' : 'Accept'
const score = r => r.at[0] * r.at[1]

export default function RiskSquares() {
  const risks = useRecords('./risks').by('n'), small = screen.narrow
  const [sel, setSel] = useState(null), [held, setHeld] = useState(null), [name, setName] = useState('')
  const S = small ? screen.width - 40 : Math.min(600, screen.height - 150), u = S / 5, one = risks.get(sel)
  // Several in one square stand side by side.
  const spot = r => { const mates = risks.filter(q => q.at[0] === r.at[0] && q.at[1] === r.at[1]), k = mates.findIndex(q => q.id === r.id), m = mates.length; return held?.id === r.id ? { x: held.x, y: held.y } : { x: (r.at[0] - 0.5) * u + (m > 1 ? (k % 2 - 0.5) * u * 0.42 : 0), y: (5.5 - r.at[1]) * u + (m > 2 ? (Math.floor(k / 2) - 0.5) * u * 0.42 : 0) } }
  const drag = e => {
    if (e.phase === 'start') { const r = risks.find(r => { const p = spot(r); return Math.hypot(p.x - e.x, p.y - e.y) < 24 }); if (r) { setSel(r.id); setHeld({ id: r.id, x: e.x, y: e.y }) } }
    else if (held && e.phase === 'move') setHeld({ ...held, x: Math.max(4, Math.min(S - 4, e.x)), y: Math.max(4, Math.min(S - 4, e.y)) })
    else if (held) { risks.put(held.id, { at: [Math.ceil(held.x / u), 6 - Math.ceil(held.y / u)] }); setHeld(null) }
  }
  const add = () => { if (!name.trim() || risks.some(r => r.name === name.trim())) return; setSel(risks.add({ name: name.trim(), act: '', who: '', from: [3, 3], at: [3, 3], n: (risks.at(-1)?.n ?? 0) + 1 })); setName('') }
  const top = [...risks].sort((a, b) => score(b) - score(a)), total = l => risks.reduce((s, r) => s + r[l][0] * r[l][1], 0)
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? 20 : [44, 34]}>
      <Grid w="fill" maxW={1160} cols={small ? 1 : [S + 26, 'fill']} gap={small ? 24 : 52} align="start">
        <Col gap={8}>
          <Row w={S} align="end" gap={10}><Text font="slab" size={small ? 26 : 32} weight={500} leading={1.1} grow>Exposure {total('at')}</Text><Text color="muted" size={14}>was {total('from')}</Text></Row>
          <Draw w={S} h={S} onDrag={drag} onPress={e => { const r = risks.find(r => { const p = spot(r); return Math.hypot(p.x - e.x, p.y - e.y) < 24 }); setSel(r ? r.id : null) }} cursor="pointer" label="Likelihood across, harm upwards">
            {Array.from({ length: 25 }, (_, i) => { const l = i % 5 + 1, h = 5 - Math.floor(i / 5); return <Rect key={i} x={(l - 1) * u + 2} y={(5 - h) * u + 2} w={u - 4} h={u - 4} r={3} fill={heat(l * h)} /> })}
            {risks.map(r => { const p = spot(r), a = { x: (r.from[0] - 0.5) * u, y: (5.5 - r.from[1]) * u }, moved = r.from[0] !== r.at[0] || r.from[1] !== r.at[1]; return moved && <Fragment key={'l' + r.id}><Line x1={a.x} y1={a.y} x2={p.x} y2={p.y} stroke="text" strokeW={1.3} dash={[2, 5]} opacity={!one || sel === r.id ? 0.8 : 0.2} /><Circle cx={a.x} cy={a.y} r={4} stroke="text" strokeW={1.3} opacity={!one || sel === r.id ? 0.8 : 0.2} /></Fragment> })}
            {risks.map(r => { const p = spot(r), on = sel === r.id; return <Fragment key={r.id}><Circle cx={p.x} cy={p.y} r={on ? 19 : 16} fill={on ? 'accent' : 'text'} motion={held ? undefined : 'spring'} /><Label x={p.x} y={p.y} anchor="center" base="middle" size={15} weight={700} color="bg">{r.n}</Label></Fragment> })}
          </Draw>
          <Row w={S}><Text size="sm" color="muted" grow>Rare</Text><Text size="sm" color="muted">{small ? "More harm upwards" : "More likely to the right, more harm upwards"}</Text><Text size="sm" color="muted" grow align="right">Certain</Text></Row>
        </Col>
        <Col gap={0} pad={small ? 0 : [0, 4, 0, 0]}>
          {top.map(r => {
            const on = sel === r.id
            return (
              <Col key={r.id} w="fill" border="line" borders="b" pad={[0, 11]} gap={10}>
                <Row w="fill" gap={14} minH={28} onPress={() => setSel(on ? null : r.id)} label={r.name}>
                  <Text font="slab" size={20} w={20} weight={600} color={on ? 'accent' : 'text'}>{r.n}</Text>
                  <Text grow size={15} weight={on ? 600 : 400} lines={on ? 2 : 1}>{r.name}</Text>
                  <Col w={30} h={22} radius={3} bg={heat(score(r))} align="center" justify="center"><Text size={12} weight={600}>{score(r)}</Text></Col>
                </Row>
                {on && <Col w="fill" gap={8} pad={[0, 0, 4, 34]} enter="fade">
                  <Text size="sm" color="muted">{word(score(r))}. It began at {r.from[0] * r.from[1]}.</Text>
                  <Row w="fill" gap={8}><Input grow placeholder="What we do about it" value={r.act} onChange={act => risks.put(r.id, { act })} /><Input w={small ? 90 : 110} placeholder="Who" value={r.who} onChange={who => risks.put(r.id, { who })} /></Row>
                  <Row gap={6}><Button size="sm" onPress={() => risks.put(r.id, { from: r.at })}>Take this as the start</Button><Button size="sm" kind="danger" onPress={() => { risks.remove(r.id); setSel(null) }}>Remove</Button></Row>
                </Col>}
              </Col>
            )
          })}
          <Row w="fill" h={52} gap={14}><Icon name="plus" color="muted" label="Add" onPress={add} /><Entry grow size={15} placeholder="What could go wrong" value={name} onChange={setName} onEnter={add} /></Row>
        </Col>
      </Grid>
    </Col>
  )
}
