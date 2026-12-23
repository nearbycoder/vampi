export const page = { title: 'Handicap', icon: 'timer', about: 'The slowest first, so everyone finishes together', style: {
  dark: false, colors: { bg: '#d3f25c', surface: '#e6fa9a', raised: '#bbdc3c', line: '#93b11f', text: '#14210a', muted: '#475b1d', accent: '#14210a', onAccent: '#d3f25c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { sm: 14, md: 16 }, radius: { control: 4, card: 0 } } }
export const samples = { './field': [{ name: 'Margaret', secs: 2045 }, { name: 'Tobias', secs: 1822 }, { name: 'Shanice', secs: 1698 }, { name: 'Old Pete', secs: 1650 }, { name: 'Wiktor', secs: 1511 }, { name: 'Aoife', secs: 1424 }, { name: 'Luis', secs: 1289 }].map(r => ({ ...r, out: null })) }
const mm = s => { const n = Math.round(Math.max(0, s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` }
// Runs 25:11 or 25 as minutes.
const read = t => { const p = t.trim().split(/[:.]/).map(Number); return p.some(n => !(n >= 0)) || !p[0] ? null : p[0] * 60 + (p[1] ?? 0) }

export default function Handicap() {
  const field = useRecords('./field', { sort: '-secs' })
  const [gun, setGun] = useSaved('gun', null)
  const [draft, setDraft] = useState({ name: '', time: '' })
  const small = screen.narrow, on = gun !== null, slow = field[0]?.secs ?? 0, gone = on ? (now() - gun) / 1000 : 0
  useNow(on ? 200 : 60000)
  const wait = r => slow - r.secs, next = field.find(r => wait(r) > gone), waiting = field.filter(r => wait(r) > gone).length, home = field.filter(r => r.out !== null).sort((a, b) => a.out - b.out), running = on && field.some(r => r.out === null)
  const shift = home.length > 1 ? home.at(-1).out - home[0].out : 0
  const add = () => { const secs = read(draft.time); if (!draft.name.trim() || !secs) return; field.add({ name: draft.name.trim(), secs, out: null }); setDraft({ name: '', time: '' }) }
  const start = () => { field.forEach(r => field.put(r.id, { out: null })); setGun(now()) }
  // A good run today changes the mark for next time, but only by half.
  const settle = () => { home.forEach(r => field.put(r.id, { secs: Math.round((r.secs + (r.out - wait(r))) / 2), out: null })); field.filter(r => r.out === null).forEach(r => field.put(r.id, { out: null })); setGun(null) }
  const lane = r => {
    const h = small ? 50 : 56, begun = gone >= wait(r), took = r.out !== null ? r.out - wait(r) : null, part = r.out !== null ? 1 : begun ? Math.min(0.985, (gone - wait(r)) / r.secs) : 0
    return (
      <Row key={r.id} w="fill" h={h} gap={small ? 10 : 20} border="line" borders="t" onPress={on && begun && r.out === null ? () => field.put(r.id, { out: Math.round(gone) }) : undefined} label={on ? `${r.name} is home` : r.name}>
        <Text w={small ? 82 : 150} weight={700} lines={1} size={small ? 16 : 20}>{r.name}</Text>
        <Col grow><Draw w="fill" h={h - 8}>{({ w }) => { const x0 = 13 + (slow ? wait(r) / slow * w * 0.45 : 0), x = x0 + (w - 14 - x0) * part, y = (h - 8) / 2; return <>
          <Line x1={x0} x2={w - 14} y1={y} y2={y} stroke="line" strokeW={2} /><Line x1={x0} x2={x0} y1={y - 12} y2={y + 12} stroke="text" strokeW={3} />{part > 0 && <Line x1={x0} x2={x} y1={y} y2={y} stroke="text" strokeW={6} />}
          <Line x1={w - 14} x2={w - 14} y1={0} y2={h} stroke="text" strokeW={3} dash={[4, 4]} cap="butt" /><Circle cx={x} cy={y} r={small ? 8 : 10} fill={begun || !on ? 'text' : 'bg'} stroke="text" strokeW={3} motion="smooth" />
          {!small && !on && <Label x={x0 + 20} y={y - 10} size={13} color="muted">{wait(r) ? `waits ${mm(wait(r))}` : 'goes first'}</Label>}</> }}</Draw></Col>
        <Text w={small ? 52 : 76} align="end" weight={700} size={small ? 15 : 19}>{took !== null ? mm(took) : on && !begun ? mm(wait(r) - gone) : small && !on ? mm(wait(r)) : mm(r.secs)}</Text>
        {!on && <Button kind="quiet" size="sm" icon="trash" label={`Remove ${r.name}`} onPress={() => field.remove(r.id)} />}
      </Row>
    )
  }
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [56, 40]} gap={small ? 20 : 30} justify="between">
      <Two w="fill" align={small ? 'start' : 'end'} gap={small ? 12 : 36}>
        <Text size={small ? 92 : 168} weight={700} leading={0.88} track={small ? -5 : -9}>{on ? mm(gone) : mm(slow)}</Text>
        <Col grow={!small} gap={0} pad={[0, small ? 0 : 8]}><Text size={small ? 22 : 32} weight={700}>{!on ? 'to run together' : next ? `${next.name} goes in ${mm(wait(next) - gone)}` : running ? 'Everyone is out there' : 'All home'}</Text><Text color="muted">{!field.length ? 'Add runners with the time you expect of them.' : !on ? `${field[0].name} goes first, ${field.at(-1).name} waits ${mm(wait(field.at(-1)))}` : home.length ? `${home[0].name} came first. ${home.length > 1 ? `${mm(shift)} between first and last.` : ''}` : `${waiting} still waiting. Tap a runner at the line.`}</Text></Col>
        {!on ? <Button size="lg" kind="primary" icon="flag" off={field.length < 2} onPress={start}>First one away</Button> : <Row gap={8}><Button size="lg" kind="primary" off={!home.length} onPress={settle}>Set new marks</Button><Button size="lg" kind="outline" onPress={() => setGun(null)}>Call it off</Button></Row>}
      </Two>
      <Col gap={0}>{(on && !running ? home : field).map(lane)}</Col>
      {!on ? <Row w="fill" gap={8}><Input grow placeholder="Runner" value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Input w={small ? 90 : 140} placeholder="24:30" value={draft.time} onChange={time => setDraft({ ...draft, time })} onEnter={add} /><Button icon="plus" label="Add runner" off={field.length > 13} onPress={add} /></Row>
        : <Text color="muted">New marks move halfway towards what each one ran today.</Text>}
    </Col>
  )
}
