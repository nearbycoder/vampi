export const page = { title: 'Singers on staves', icon: 'music', about: 'Who comes to rehearsal, written as a score', style: {
  dark: false, colors: { bg: '#fffdf7', surface: '#fffdf7', raised: '#f1ecdf', line: '#cfc7b4', text: '#1c1a17', muted: '#6b6459', accent: '#b3282d', onAccent: '#fffdf7', bad: '#b3282d' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 3 }, sizes: { md: 16, sm: 15 } } }
const VOICES = ['Soprano', 'Alto', 'Tenor', 'Bass']
export const samples = {
  './singers': [['Annika', 0], ['Lourdes', 0], ['Mei-Lin', 0], ['Rosalind', 0], ['Zainab', 0], ['Catriona', 1], ['Dagny', 1], ['Oyin', 1], ['Priya', 1], ['Emil', 2], ['Joaquín', 2], ['Tomos', 2], ['Anton', 3], ['Babak', 3], ['Karel', 3], ['Sipho', 3]].map(([name, voice]) => ({ id: name, name, voice })),
  './nights': [[1, 'Vespers, first half', 'Annika Lourdes Mei-Lin Rosalind Catriona Oyin Priya Emil Anton Babak Karel', 'Zainab Joaquín'], [8, 'Vespers, second half', 'Annika Zainab Dagny Oyin Tomos Sipho', 'Karel Priya'], [15, 'With the organ', 'Rosalind Emil Joaquín', ''], [18, 'Concert at St Olave', 'Annika Lourdes Mei-Lin Rosalind Zainab Catriona Dagny Oyin Priya Joaquín Tomos Anton Babak Karel Sipho', 'Emil']].map(([d, title, yes, no]) => ({ day: today(d), title, says: Object.fromEntries([...yes.split(' ').map(n => [n, 'yes']), ...no.split(' ').filter(Boolean).map(n => [n, 'no'])]) })) }
const TUNE = [3, 4, 5, 4, 2, 3, 1, 2, 4, 6, 5, 3], MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = d => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1] ?? ''}`

export default function Score() {
  const singers = useRecords('./singers'), nights = useRecords('./nights', { sort: 'day' }), small = screen.narrow
  const [on, setOn] = useState('s1')
  const [name, setName] = useState('')
  const [voice, setVoice] = useState(2)
  const [adding, setAdding] = useState('')
  const [remove, setRemove] = useState(false)
  const n = nights.get(on) ?? nights[0], says = n?.says ?? {}, of = v => singers.filter(s => s.voice === v), yes = v => of(v).filter(s => says[s.id] === 'yes').length
  const next = { undefined: 'yes', yes: 'no', no: undefined }
  const press = s => { if (remove) { singers.remove(s.id); return } if (n) nights.put(n.id, { says: { ...says, [s.id]: next[says[s.id]] } }) }
  const total = [0, 1, 2, 3].reduce((a, v) => a + yes(v), 0), quiet = singers.filter(s => !says[s.id]).length, thin = [0, 1, 2, 3].filter(v => yes(v) < 2)
  const add = () => { const t = name.trim(); if (t && !singers.get(t)) singers.put(t, { name: t, voice }); setName('') }
  const plan = () => { const m = adding.match(/^(\d{4}-\d\d-\d\d)\s+(.+)/); if (!m || isNaN(Date.parse(m[1]))) { app.notify(`Write the day first, as ${today(22)} Carols`); return } setOn(nights.add({ day: m[1], title: m[2], says: {} })); setAdding('') }
  const W = small ? screen.width - 32 : Math.min(1040, screen.width - 100), gap = small ? 7 : 8, lead = small ? 44 : 128, H = small ? 106 : 116
  const stave = v => { const l = of(v), step = Math.min(small ? 62 : 165, (W - lead - (small ? 6 : 60)) / Math.max(1, l.length)), top = 26, y = p => top + 4 * gap - p * gap / 2 + gap / 2; return (
    <Stack key={v} w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H}>
        {[0, 1, 2, 3, 4].map(i => <Line key={i} x1={small ? 0 : 100} x2={W} y1={top + i * gap} y2={top + i * gap} stroke="text" strokeW={0.9} />)}
        <Line x1={small ? .5 : 100} x2={small ? .5 : 100} y1={top} y2={v < 3 ? H + 30 : top + 4 * gap} stroke="text" strokeW={1.2} /><Line x1={W - 7} x2={W - 7} y1={top} y2={top + 4 * gap} stroke="text" strokeW={1} /><Rect x={W - 4} y={top} w={4} h={4 * gap} fill="text" />
        {l.map((s, i) => { const x = lead + step * (i + .5), a = says[s.id], p = TUNE[(i + v * 3) % 12], q = y(p), up = p < 4; return a ? <Fragment key={s.id}><Path d={`M${x - 7} ${q + 2.5}C${x - 7} ${q - 4} ${x + 1} ${q - 7} ${x + 6} ${q - 4}C${x + 9} ${q} ${x + 1} ${q + 7} ${x - 4} ${q + 5}Q${x - 7} ${q + 5} ${x - 7} ${q + 2.5}Z`} fill={a === 'yes' ? 'text' : 'bg'} stroke={a === 'yes' ? 'text' : 'accent'} strokeW={1.6} motion="smooth" /><Line x1={x + (up ? 7 : -7)} x2={x + (up ? 7 : -7)} y1={q} y2={q + (up ? -30 : 30)} stroke={a === 'yes' ? 'text' : 'accent'} strokeW={1.5} /></Fragment>
          : <Path key={s.id} d={`M${x - 3} ${top + 5}l6 8l-5 6l5 7q-8 -3 -4 5`} stroke="muted" strokeW={2.2} /> })}
      </Draw>
      {!small && <Text x={0} y={top + 2} w={96} size={18} italic>{VOICES[v]}</Text>}{!small && <Text x={0} y={top + 24} w={90} size={14} color={yes(v) < 2 ? 'accent' : 'muted'}>{yes(v)} of {l.length}</Text>}
      {l.map((s, i) => <Col key={s.id} x={lead + step * i} y={0} w={step} h={H} justify="end" align="center" onPress={() => press(s)} label={`${s.name}, ${{ yes: 'comes', no: 'cannot' }[says[s.id]] ?? 'has not said'}`} hover={{ bg: 'text/5' }}><Text size={small ? 13 : 15} lines={1} maxW={step} italic={!says[s.id]} strike={says[s.id] === 'no'} color={says[s.id] === 'yes' ? 'text' : 'muted'}>{s.name}</Text></Col>)}
      {small && <Text x={0} y={2} w={200} size={14} italic color={yes(v) < 2 ? 'accent' : 'muted'}>{VOICES[v]}, {yes(v)} of {l.length}</Text>}
    </Stack>) }
  return (
    <Col w="fill" minH={screen.height} align="center" gap={small ? 18 : 22} pad={small ? [16, 22] : [40, 34]}>
      <Col w={W} align={small ? 'start' : 'center'} gap={2}><Text size={small ? 32 : 46} weight={600} leading={1.05} align={small ? 'start' : 'center'}>{n?.title ?? 'No rehearsal planned'}</Text>
        <Text size={17} color="muted" italic>{n ? `${nice(n.day)}. ${total} voices${thin.length ? `, ${thin.map(v => VOICES[v].toLowerCase()).join(' and ')} too thin` : ', well balanced'}${quiet ? `, ${quiet} to answer` : ''}` : 'Write one below'}</Text></Col>
      <Scroll dir="x" gap={small ? 18 : 30} w={W} justify={small ? 'start' : 'center'}>{nights.map(x => <Col key={x.id} gap={3} pad={[0, 8]} border={x === n ? 'accent' : 'bg'} borders="b" borderW={2} onPress={() => setOn(x.id)} label={x.title}><Text lines={1} weight={x === n ? 600 : 400}>{nice(x.day)}</Text></Col>)}</Scroll>
      <Col w={W} gap={0}>{[0, 1, 2, 3].map(stave)}</Col>
      <Row w={W} gap={small ? 10 : 24} wrap={small}>
        <Row gap={8} w={small ? '100%' : 380}><Input grow placeholder="New singer" value={name} onChange={setName} onEnter={add} /><Select w={126} value={voice} options={VOICES.map((label, value) => ({ value, label }))} onChange={setVoice} /></Row>
        <Input w={small ? '100%' : undefined} grow={!small} placeholder={`New evening: ${today(22)} Carols`} value={adding} onChange={setAdding} onEnter={plan} />
        <Button kind={remove ? 'primary' : 'quiet'} h={small ? 44 : 36} onPress={() => setRemove(!remove)}>{remove ? 'Press who leaves' : 'Someone leaves'}</Button>{n && <Button kind="quiet" h={small ? 44 : 36} onPress={() => nights.remove(n.id)}>Drop this evening</Button>}
      </Row>
      <Text size="sm" color="muted" italic align="center">Press a name: a filled note comes, a hollow one cannot, a rest has not said.</Text>
    </Col>)
}
