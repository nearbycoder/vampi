export const page = { title: 'Lanes', icon: 'wave', about: 'Write a swim, count the lengths', style: {
  dark: false, colors: { bg: '#bfe6ee', surface: '#e6f6f8', raised: '#a5d8e3', line: '#7bbccb', text: '#06303c', muted: '#2f6573', accent: '#e4432d', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 20, card: 16 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './sets': [
  { at: 1, times: 1, length: 400, stroke: 'Freestyle', note: 'Easy, breathe both sides' }, { at: 2, times: 4, length: 50, stroke: 'Backstroke', note: '20 s rest' }, { at: 3, times: 8, length: 100, stroke: 'Freestyle', note: 'Leave on 1:50' }, { at: 4, times: 4, length: 50, stroke: 'Butterfly', note: 'Fins on' }, { at: 5, times: 1, length: 200, stroke: 'Breaststroke', note: 'Loosen off' },
] }
const STROKES = { Freestyle: '#0b7fa3', Backstroke: '#0f8f74', Breaststroke: '#8a5bb0', Butterfly: '#e08a00' }

export default function Lanes() {
  const sets = useRecords('./sets', { sort: 'at' })
  const [pool, setPool] = useSaved('pool', 25)
  const [done, setDone] = useSaved('done', 22)
  const [log, setLog] = useSaved('log', [{ day: today(-3), m: 2100 }, { day: today(-7), m: 1800 }])
  const [draft, setDraft] = useState({ times: 4, length: 100, stroke: 'Freestyle', note: '' })
  const small = screen.narrow, total = sets.reduce((a, s) => a + s.times * s.length, 0), swum = Math.min(total, done * pool)
  let before = 0
  const rows = sets.map(s => { const m = s.times * s.length, r = { ...s, m, from: before, got: Math.max(0, Math.min(m, swum - before)) }; before += m; return r })
  const cur = rows.find(r => r.got < r.m), more = d => setDone(Math.max(0, Math.min(Math.ceil(total / pool), done + d)))
  useKey('space', () => more(1))
  const lane = r => {
    const on = r.id === cur?.id, color = STROKES[r.stroke]
    return (
      <Stack key={r.id} w="fill" h={small ? 92 : 98}>
        <Draw x={0} y={0} w={small ? screen.width : screen.width - 340} h={small ? 92 : 98}>{({ w, h }) => <>
          <Rect x={0} y={0} w={w} h={h} fill={on ? '#8fd2e0' : 'raised'} />
          {r.got > 0 && <Rect x={0} y={0} w={w * r.got / r.m} h={h} fill={color} opacity={0.26} motion="smooth" />}
          <Line x1={3} x2={w} y1={h - 3} y2={h - 3} stroke="#ffffff" strokeW={6} dash={[8, 6]} /><Line x1={3} x2={w} y1={h - 3} y2={h - 3} stroke="accent" strokeW={6} dash={[8, 6, 8, 6, 8, 48]} />
          {on && r.got > 0 && <Circle cx={w * r.got / r.m} cy={h / 2 - 3} r={9} fill="#ffffff" stroke={color} strokeW={4} motion="spring" />}
        </>}</Draw>
        <Row w="fill" h="fill" gap={14} pad={[0, small ? 14 : 30, 6, small ? 14 : 30]}>
          <Text size={small ? 26 : 34} weight={800} w={small ? 104 : 160}>{r.times > 1 ? `${r.times} × ${r.length}` : r.length}</Text>
          <Col grow gap={0}><Text weight={800} color={color === '#e08a00' ? '#8a5200' : color}>{r.stroke}</Text><Text size="sm" lines={1}>{r.note || 'No note'}</Text></Col>
          <Text weight={700}>{r.got === r.m ? 'Done' : `${r.got} m`}</Text>
          <Button kind="quiet" size="sm" icon="trash" color="text" label={`Remove ${r.times} time${r.times === 1 ? '' : 's'} ${r.length}`} onPress={() => sets.remove(r.id)} />
        </Row>
      </Stack>
    )
  }
  const add = () => { if (sets.length > 13) return; sets.add({ ...draft, at: Math.max(0, ...sets.map(s => s.at)) + 1 }); setDraft({ ...draft, note: '' }) }
  const side = (
    <Col w={small ? 'fill' : 340} h={small ? undefined : 'fill'} pad={small ? [18, 20] : [32, 36]} gap={20} bg="surface" justify="between">
      <Col gap={6}>
        <Row align="baseline" gap={8}><Text size={small ? 76 : 88} weight={800} leading={1} track={-3}>{swum}</Text><Text color="muted" size="lg">of {total} m</Text></Row>
        <Text color="muted">{cur ? `Length ${Math.floor(cur.got / pool) + 1} of ${Math.ceil(cur.m / pool)} in this set` : total ? 'All swum. Well done.' : 'The pool is empty.'}</Text>
      </Col>
      <Col gap={8}>
        <Button wide kind="primary" h={64} off={!cur} onPress={() => more(1)}>{`One length, ${pool} m`}</Button>
        <Row w="fill" gap={8}><Button grow icon="undo" off={!done} onPress={() => more(-1)}>One back</Button><Button grow onPress={() => more(4)}>+4</Button></Row>
        <Button wide kind="outline" off={!swum} onPress={() => { setLog([{ day: today(), m: swum }, ...log].slice(0, 40)); setDone(0) }}>Finish and write down</Button>
      </Col>
      <Col gap={10}>
        <Row w="fill"><Text grow>Pool</Text><Choice value={pool} options={[25, 50].map(v => ({ value: v, label: `${v} m` }))} onChange={v => { setDone(Math.round(done * pool / v)); setPool(v) }} /></Row>
        <Row w="fill"><Text grow>Last thirty days</Text><Text weight={800}>{(log.filter(l => l.day > today(-30)).reduce((a, l) => a + l.m, 0) / 1000).toFixed(1)} km</Text></Row>
      </Col>
    </Col>
  )
  const maker = (
    <Row w="fill" wrap gap={8} pad={small ? [14, 14] : [30, 16]}>
      <Stepper value={draft.times} min={1} max={40} onChange={times => setDraft({ ...draft, times })} />
      <Select value={draft.length} options={[25, 50, 100, 200, 400, 800].map(v => ({ value: v, label: `${v} m` }))} onChange={length => setDraft({ ...draft, length })} />
      <Select value={draft.stroke} options={Object.keys(STROKES)} onChange={stroke => setDraft({ ...draft, stroke })} />
      <Input w={small ? 220 : 200} placeholder="Note" value={draft.note} onChange={note => setDraft({ ...draft, note })} onEnter={add} /><Button icon="plus" off={sets.length > 13} onPress={add}>{sets.length > 13 ? 'Full' : 'Add'}</Button>
    </Row>
  )
  const lanes = <Col grow={!small} gap={0}>{rows.map(lane)}{!rows.length && <Empty icon="wave" title="No lanes yet">Add the first set below.</Empty>}{maker}</Col>
  return small ? <Col gap={0}>{side}{lanes}</Col> : <Row w="fill" minH={screen.height} align="stretch" gap={0}>{side}{lanes}</Row>
}
