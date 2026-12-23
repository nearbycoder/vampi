export const page = { title: 'Relay', icon: 'run', about: 'Four runners, one baton, the fastest order', style: {
  colors: { bg: '#1a2b8f', surface: '#22369f', raised: '#2e44b5', line: '#5e74dc', text: '#ffffff', muted: '#c0c9f5', accent: '#ff7a59', onAccent: '#28100a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 18, lg: 22 }, radius: { control: 4, card: 4 } } }
// Each runner has a 100 m from the blocks, a flying 100 m, and how well they take a bend.
export const samples = { './runners': [
  { name: 'Adaeze', block: 11.62, fly: 10.55, bend: 3 }, { name: 'Freya', block: 11.88, fly: 10.61, bend: 1 }, { name: 'Lotte', block: 11.71, fly: 10.72, bend: 3 }, { name: 'Simone', block: 11.95, fly: 10.48, bend: 2 }, { name: 'Carys', block: 12.04, fly: 10.9, bend: 2 },
] }
const LEGS = [['First', 'from the blocks, on the bend'], ['Second', 'the back straight'], ['Third', 'the far bend'], ['Anchor', 'home straight']]
const legTime = (r, i) => (i === 0 ? r.block : r.fly) + (i % 2 === 0 ? (3 - r.bend) * 0.09 : 0)
const orders = l => (l.length < 2 ? [l] : l.flatMap((x, i) => orders(l.filter((_, k) => k !== i)).map(o => [x, ...o])))

export default function Relay() {
  const runners = useRecords('./runners')
  const [order, setOrder] = useSaved('order', ['s2', 's1', 's4', 's3'])
  const [pass, setPass] = useSaved('pass', 0.12)
  const [held, setHeld] = useState(null)
  const [edit, setEdit] = useState(null)
  const small = screen.narrow, team = [0, 1, 2, 3].map(i => runners.get(order[i])), full = team.every(Boolean), spare = runners.filter(r => !order.includes(r.id)), sum = t => t.reduce((a, r, i) => a + legTime(r, i), 0) + 3 * pass
  const time = full ? sum(team) : null, pool = runners.slice(0, 6)
  const best = useMemo(() => orders(pool.map(r => r.id)).map(o => o.slice(0, 4)).reduce((b, o) => { if (o.length < 4) return b; const t = sum(o.map(id => runners.get(id))); return !b || t < b.t ? { t, o } : b }, null), [JSON.stringify(pool), pass])
  const H = small ? 92 : 108, swap = (a, b) => { const n = [0, 1, 2, 3].map(i => order[i] ?? null); [n[a], n[b]] = [n[b], n[a]]; setOrder(n) }
  const drag = (i, e) => { if (e.phase === 'start') return setHeld({ i, dy: 0 }); if (e.phase === 'move') return setHeld({ i, dy: e.dy }); const to = Math.max(0, Math.min(3, i + Math.round((held?.dy ?? 0) / H))); setHeld(null); if (to !== i) swap(i, to) }
  const man = runners.get(edit), top = Math.max(...team.map((r, i) => (r ? legTime(r, i) : 0)), 12.4)
  const W = small ? screen.width - 32 : 680
  const lane = (r, i) => (
    <Row key={r?.id ?? 'x' + i} x={0} y={i * H + (held?.i === i ? held.dy : 0)} w={W} h={H - 8} gap={small ? 10 : 20} pad={[small ? 12 : 20, 0]} bg={held?.i === i ? 'accent' : 'surface'} radius={4} motion={held ? undefined : 'spring'} onDrag={r && (e => drag(i, e))} onPress={r && (() => setEdit(edit === r.id ? null : r.id))} label={r ? `${r.name}, leg ${i + 1}` : 'Empty leg'} cursor="grab">
      <Text size={small ? 54 : 76} weight={700} w={small ? 34 : 48} color={held?.i === i ? 'onAccent' : 'accent'} leading={1}>{i + 1}</Text>
      <Col grow gap={0}><Text size={small ? 26 : 34} weight={700} lines={1} leading={1.1}>{r?.name ?? 'Nobody'}</Text><Text color="muted" size="sm" lines={1}>{LEGS[i][1]}</Text></Col>
      {r && !small && <Col w={150} h={8} bg="raised"><Col w={Math.max(8, (legTime(r, i) - 9.6) / (top - 9.6) * 150)} h={8} bg="muted" /></Col>}
      <Text size={small ? 26 : 34} weight={600} w={small ? 62 : 84} align="end">{r ? legTime(r, i).toFixed(2) : ''}</Text>
    </Row>
  )
  const field = (label, k, step, digits) => <Row w="fill" gap={8}><Text grow>{label}</Text><Button size="sm" icon="minus" label={`Less ${label}`} onPress={() => runners.put(man.id, { [k]: Math.max(k === 'bend' ? 1 : 8, +(man[k] - step).toFixed(2)) })} /><Text w={58} align="center" weight={700}>{man[k].toFixed(digits)}</Text><Button size="sm" icon="plus" label={`More ${label}`} onPress={() => runners.put(man.id, { [k]: Math.min(k === 'bend' ? 3 : 20, +(man[k] + step).toFixed(2)) })} /></Row>
  const Two = small ? Col : Row
  return (
    <Two w="fill" minH={screen.height} align={small ? 'start' : 'center'} justify={small ? 'start' : 'between'} gap={small ? 22 : 56} pad={small ? [16, 20] : [56, 40]}>
      <Col w={small ? 'fill' : 370} gap={small ? 14 : 28}>
        <Col gap={0}><Text size={small ? 112 : 164} weight={700} leading={0.85} track={-4}>{time ? time.toFixed(2) : '–'}</Text><Text color="muted">{!best ? 'Four runners are needed.' : !time ? 'Fill the empty leg.' : time - best.t < 0.005 ? 'No other order is faster.' : `${(time - best.t).toFixed(2)} s slower than the best order`}</Text></Col>
        <Row w="fill" gap={8}><Button kind="primary" off={!best || (time && time - best.t < 0.005)} onPress={() => setOrder(best.o)}>Use the best order</Button></Row>
        <Col gap={6}><Row w="fill"><Text grow>Lost at each change</Text><Text weight={700}>{pass.toFixed(2)} s</Text></Row><Slider value={pass} min={-0.2} max={0.6} step={0.01} onChange={setPass} label="Lost at each change" /></Col>
        {man ? <Col gap={8} pad={16} bg="surface"><Row w="fill" gap={8}><Input grow label="Name" value={man.name} onChange={name => runners.put(man.id, { name })} /><Button kind="quiet" icon="trash" label={`Remove ${man.name}`} onPress={() => { runners.remove(man.id); setEdit(null) }} /></Row>{field('From blocks', 'block', 0.05, 2)}{field('Flying', 'fly', 0.05, 2)}{field('On a bend, of 3', 'bend', 1, 0)}</Col>
          : <Text color="muted">Drag a leg to move it. Tap a runner to change the times.</Text>}
      </Col>
      <Col w={W} gap={14}>
        <Stack w={W} h={H * 4}>{team.map(lane)}</Stack>
        <Row w="fill" gap={8} wrap><Text color="muted">Reserves</Text>{spare.map(r => <Button key={r.id} size="sm" kind={edit === r.id ? 'primary' : 'outline'} onPress={() => { const hole = team.findIndex(t => !t), i = hole >= 0 ? hole : team.findIndex(t => t.id === edit); if (i >= 0) { setOrder([0, 1, 2, 3].map(k => (k === i ? r.id : order[k] ?? null))); setEdit(null) } else setEdit(r.id) }}>{man && order.includes(man.id) ? `${r.name} for ${man.name}` : r.name}</Button>)}
          <Button size="sm" kind="quiet" icon="plus" off={runners.length > 5} onPress={() => setEdit(runners.add({ name: 'New runner', block: 12, fly: 10.9, bend: 2 }))}>Runner</Button></Row>
      </Col>
    </Two>
  )
}
