export const page = { title: 'Queue Cost', icon: 'trending-down', about: 'What each order of work costs while the rest waits', style: {
  dark: true, colors: { bg: '#0f2220', surface: '#163230', raised: '#1f4340', line: '#31605b', text: '#eaf5ef', muted: '#93b8ae', accent: '#ff7e5f', onAccent: '#26100a', good: '#9be28f', bad: '#ff9f90' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 8, card: 8 } } }
export const samples = { './jobs': [{ name: 'Rebuild search', weeks: 8, worth: 6, order: 1 }, { name: 'Fix the refund form', weeks: 1, worth: 9, order: 2 }, { name: 'Norwegian shop', weeks: 5, worth: 14, order: 3 }, { name: 'New photographs', weeks: 3, worth: 3, order: 4 }, { name: 'Faster basket', weeks: 2, worth: 11, order: 5 }] }
const INKS = ['#ff7e5f', '#f5c26b', '#8bd3c7', '#7fa8e0', '#e59bc0', '#b9d678', '#d8a27a']
// Everything not finished costs its worth each week. Best first: most worth for a week of work.
const cost = l => { let t = 0; return l.reduce((n, j) => n + (t += j.weeks) * j.worth, 0) }, best = l => [...l].sort((a, b) => b.worth / b.weeks - a.worth / a.weeks)

export default function QueueCost() {
  const jobs = useRecords('./jobs').by('order'), small = screen.narrow
  const [held, setHeld] = useState(null), [sel, setSel] = useState(null), [name, setName] = useState('')
  const inks = Object.fromEntries([...jobs].sort((a, b) => a.id < b.id ? -1 : 1).map((j, i) => [j.id, INKS[i % 7]])), list = held ? held.list.map(id => jobs.get(id)).filter(Boolean) : [...jobs], one = jobs.get(sel)
  const W = screen.width - (small ? 24 : 96), H = small ? 270 : Math.max(300, screen.height - 400), weeks = list.reduce((n, j) => n + j.weeks, 0) || 1, worth = list.reduce((n, j) => n + j.worth, 0) || 1, X = t => t / weeks * W, Y = v => 8 + (H - 8) * (1 - v / worth)
  const now0 = cost(list), low = cost(best(jobs)), bh = small ? 66 : 76
  let t = 0, left = worth; const parts = list.map(j => { const p = { j, from: t, to: t + j.weeks, over: left }; t += j.weeks; left -= j.worth; return p })
  const save = l => l.forEach((j, i) => { if (j.order !== i + 1) jobs.put(j.id, { order: i + 1 }) })
  const drag = e => {
    const p = parts.find(p => e.x >= X(p.from) && e.x < X(p.to))
    if (e.phase === 'start') { if (p) { setHeld({ id: p.j.id, list: list.map(j => j.id) }); setSel(p.j.id) } }
    else if (held && e.phase === 'move') { if (p && p.j.id !== held.id) { const l = held.list.filter(i => i !== held.id), me = parts.find(q => q.j.id === held.id), after = me && p.from > me.from; if (after ? e.x > X((p.from + p.to) / 2) : e.x < X((p.from + p.to) / 2)) { l.splice(l.indexOf(p.j.id) + (after ? 1 : 0), 0, held.id); setHeld({ ...held, list: l }) } } }
    else if (held) { save(list); setHeld(null) }
  }
  const add = () => { if (name.trim() && !jobs.some(j => j.name === name.trim())) setSel(jobs.add({ name: name.trim(), weeks: 2, worth: 5, order: jobs.length + 1 })); setName('') }
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 20] : [48, 38]} gap={small ? 16 : 22}>
      <Row w="fill" gap={16} align="end" wrap={small}>
        <Col grow gap={4} minW={small ? W : 400}><Text size={small ? 32 : 52} weight={600} leading={1} track={-1}>This order costs {now0}k</Text><Text size={small ? 15 : 17} color={now0 > low ? 'accent' : 'good'}>{now0 > low ? `The best one costs ${low}k. You pay ${now0 - low}k for the difference.` : 'No order is cheaper.'}</Text></Col>
        {now0 > low && <Button kind="primary" size="lg" onPress={() => save(best(jobs))}>Put in the best order</Button>}
      </Row>
      <Draw w={W} h={H} label="Cost of waiting, week by week">
        {parts.map(p => { let y = p.over; const wait = parts.slice(parts.indexOf(p)); return wait.map(q => { const top = y; y -= q.j.worth; return <Rect key={q.j.id + p.from} x={X(p.from) + 1} y={Y(top) + 1} w={X(p.to) - X(p.from) - 2} h={Y(y) - Y(top) - 1} fill={inks[q.j.id]} opacity={q === p ? 1 : sel === q.j.id ? 0.62 : 0.24} motion="smooth" /> }) })}
        {!jobs.length && <Label x={W / 2} y={H / 2} anchor="center" size={17} color="muted">Nothing is waiting.</Label>}
      </Draw>
      <Draw w={W} h={bh + 24} onDrag={drag} onPress={e => { const p = parts.find(p => e.x >= X(p.from) && e.x < X(p.to)); if (p) setSel(p.j.id) }} cursor="pointer" label="The queue">
        {parts.map(p => { const w = X(p.to) - X(p.from) - 4, room = Math.floor((w - 16) / 8.6), words = p.j.name; return <Fragment key={p.j.id}>
          <Rect x={X(p.from) + 2} y={0} w={w} h={bh} r={8} fill={inks[p.j.id]} stroke={sel === p.j.id ? 'text' : undefined} strokeW={3} motion="smooth" />
          {room > 4 && <Label x={X(p.from) + 13} y={28} size={small ? 14 : 16} weight={600} color="#14211f">{words.length > room ? words.slice(0, room - 1).trim() + '…' : words}</Label>}
          <Label x={X(p.from) + (room > 4 ? 13 : 2 + w / 2)} anchor={room > 4 ? 'start' : 'center'} y={bh - 15} size={14} color="#14211f">{w > 90 ? `${p.j.weeks} ${p.j.weeks > 1 ? 'weeks' : 'week'}` : p.j.weeks}</Label>
          <Label x={X(p.to) - 2} y={bh + 18} anchor="end" size={13} color="muted">{small ? p.to : `week ${p.to}`}</Label></Fragment> })}
      </Draw>
      <Row w="fill" gap={12} wrap={small} minH={44}>
        {one ? <>
          <Col w={16} h={16} radius={8} bg={inks[one.id]} /><Entry w={small ? 280 : 230} size={18} weight={600} label="Name" value={one.name} onChange={name => jobs.put(one.id, { name })} />
          <Text color="muted">weeks</Text><Stepper value={one.weeks} min={1} max={26} onChange={weeks => jobs.put(one.id, { weeks })} /><Text color="muted">thousand a week</Text><Stepper value={one.worth} min={1} max={60} onChange={worth => jobs.put(one.id, { worth })} />
          <Button kind="danger" icon="trash" label="Remove" onPress={() => { jobs.remove(one.id); setSel(null) }} />
        </> : <Text color="muted" size={15}>Drag the blocks. Colour above them is money lost while each one waits.</Text>}
        <Space /><Input w={small ? W : 220} placeholder="More work" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={16} label="Add" onPress={add} />} />
      </Row>
    </Col>
  )
}
