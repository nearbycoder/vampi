export const page = { title: 'Bar Schedule', icon: 'chart', about: 'Drag bars, and what depends on them moves too', style: {
  dark: true, colors: { bg: '#123a73', surface: '#164180', raised: '#1c4c92', line: '#4f79b4', text: '#f1f6ff', muted: '#a9c3e6', accent: '#ffffff', onAccent: '#123a73', warn: '#ffd27a', bad: '#ff9f90' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }
export const samples = { './tasks': [
  { name: 'Site survey', at: 0, days: 4, order: 0 }, { name: 'Concept design', at: 4, days: 8, after: 's1', order: 1 }, { name: 'Structural sums', at: 12, days: 5, after: 's2', order: 2 },
  { name: 'Planning consent', at: 12, days: 15, after: 's2', order: 3 }, { name: 'Kitchen order', at: 17, days: 6, after: 's3', order: 4 }, { name: 'Strip out', at: 27, days: 4, after: 's4', order: 5 },
  { name: 'Steel and brickwork', at: 31, days: 9, after: 's6', order: 6 }, { name: 'Glazing', at: 40, days: 5, after: 's7', order: 7 }, { name: 'Decorating', at: 45, days: 6, after: 's8', order: 8 },
] }
const DAY = 864e5, MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function BarSchedule() {
  const tasks = useRecords('./tasks').by('order'), small = screen.narrow
  const [start, setStart] = useSaved('start', today(-9)), [held, setHeld] = useState(null), [sel, setSel] = useState(null), [name, setName] = useState('')
  const w0 = screen.width - (small ? 32 : 88)
  const date = n => { const d = new Date(Date.parse(start) + n * DAY); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}` }
  // Nothing may start before what it waits for has ended.
  const settle = list => { const by = Object.fromEntries(list.map(t => [t.id, { ...t }])); for (let k = 0; k < list.length; k++) for (const t of Object.values(by)) { const b = by[t.after]; if (b && t.at < b.at + b.days) t.at = b.at + b.days } return list.map(t => by[t.id]) }
  const live = settle(tasks.map(t => t.id === held?.id ? { ...t, at: held.at, days: held.days } : t)), end = Math.max(28, ...live.map(t => t.at + t.days)), one = live.find(t => t.id === sel)
  const now0 = (Date.parse(today()) - Date.parse(start)) / DAY, rowH = small ? 52 : Math.max(44, Math.min(60, (screen.height - 280) / Math.max(1, tasks.length))), top = 44, side = small ? 0 : 190, H = top + tasks.length * rowH + 10
  const drag = (e, w) => {
    const dw = (w - side) / (end + 2), i = Math.floor((e.y - top) / rowH), t = live[i], x = (e.x - side) / dw
    if (e.phase === 'start') { if (!t || x < t.at - 1 || x > t.at + t.days + 1.5) return; setSel(t.id); setHeld({ id: t.id, at: t.at, days: t.days, at0: t.at, days0: t.days, x0: e.x, dw, end: x > t.at + t.days - Math.max(1, 12 / dw) }) }
    else if (held) {
      const d = Math.round((e.x - held.x0) / held.dw), next = held.end ? { ...held, days: Math.max(1, held.days0 + d) } : { ...held, at: Math.max(0, held.at0 + d) }
      if (e.phase === 'move') setHeld(next)
      else { settle(tasks.map(t => t.id === held.id ? { ...t, at: held.at, days: held.days } : t)).forEach((t, k) => { if (t.at !== tasks[k].at || t.days !== tasks[k].days) tasks.put(t.id, { at: t.at, days: t.days }) }); setHeld(null) }
    }
  }
  const add = () => { if (!name.trim()) return; const b = live.at(-1); setSel(tasks.add({ name: name.trim(), at: b ? b.at + b.days : 0, days: 4, after: b?.id, order: (tasks.at(-1)?.order ?? 0) + 1 })); setName('') }
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [44, 34]} gap={20}>
      <Row w="fill" align="end" gap={20} wrap={small}>
        <Col grow gap={2} minW={small ? w0 : 300}><Text size={small ? 30 : 40} weight={300} leading={1.05}>Ends {date(end - 1)}</Text><Text color="muted">{end} days from {date(0)}. Drag a bar to move it, its end to stretch it.</Text></Col>
        <Row gap={6}><Button kind="outline" onPress={() => setStart(new Date(Date.parse(start) - 7 * DAY).toISOString().slice(0, 10))}>Start a week earlier</Button><Button kind="outline" onPress={() => setStart(new Date(Date.parse(start) + 7 * DAY).toISOString().slice(0, 10))}>{small ? 'Later' : 'A week later'}</Button></Row>
      </Row>
      <Draw w={w0} h={H} label="Schedule" cursor="pointer" onDrag={e => drag(e, w0)} onPress={e => { const t = live[Math.floor((e.y - top) / rowH)]; if (t) setSel(t.id) }}>
        {Array.from({ length: Math.floor(end / 7) + 1 }, (_, i) => { const x = side + i * 7 * (w0 - side) / (end + 2); return <Fragment key={i}><Line x1={x} x2={x} y1={26} y2={H} stroke="line" strokeW={1} opacity={0.7} />{(!small || i % 2 === 0) && <Label x={x + 2} y={14} size={12} color="muted">{date(i * 7)}</Label>}</Fragment> })}
        {live.map((t, i) => {
          const u = (w0 - side) / (end + 2), y = top + i * rowH, x = side + t.at * u, b = live.findIndex(p => p.id === t.after), bh = small ? 18 : 24, by = y + (small ? 22 : 8), on = t.id === sel, bw = t.days * u
          const bx = b >= 0 && side + (live[b].at + live[b].days) * u, byy = top + b * rowH + (small ? 31 : 20)
          return (
            <Fragment key={t.id}>
              <Line x1={0} x2={w0} y1={y + rowH - 2} y2={y + rowH - 2} stroke="line" strokeW={1} opacity={0.35} />
              {b >= 0 && b < i && <Path d={`M${bx} ${byy}h5V${by + bh / 2}H${Math.max(x, bx + 5)}`} stroke="muted" strokeW={1.2} dash={[3, 3]} />}
              <Label x={small ? Math.min(x, w0 - 130) : 0} y={small ? y + 15 : by + bh / 2} base={small ? undefined : 'middle'} size={small ? 13 : 15} weight={on ? 600 : 400} color="text">{t.name}</Label>
              <Rect x={x} y={by} w={bw} h={bh} fill={on ? 'accent' : 'raised'} stroke="text" strokeW={1.4} motion={held ? undefined : 'smooth'} />
              {bw > 40 && <Label x={x + 8} y={by + bh / 2} base="middle" size={12} color={on ? 'onAccent' : 'text'}>{t.days} d</Label>}
              <Line x1={x + bw - 5} x2={x + bw - 5} y1={by + 5} y2={by + bh - 5} stroke={on ? 'onAccent' : 'muted'} strokeW={1.4} />
            </Fragment>
          )
        })}
        {now0 >= 0 && now0 <= end && <><Line x1={side + now0 * (w0 - side) / (end + 2)} x2={side + now0 * (w0 - side) / (end + 2)} y1={30} y2={H} stroke="warn" strokeW={2} /><Label x={side + now0 * (w0 - side) / (end + 2) + 5} y={36} size={12} weight={600} color="warn">Today</Label></>}
      </Draw>
      <Row w="fill" gap={12} wrap={small} minH={48} pad={[0, 12, 0, 0]} border="line" borders="t">
        {one ? <>
          <Entry size={18} w={small ? 'fill' : 220} label="Name" value={one.name} onChange={name => tasks.put(one.id, { name })} />
          <Text color="muted">{date(one.at)} to {date(one.at + one.days - 1)}</Text>
          <Select label="Waits for" placeholder="Waits for nothing" value={one.after} options={[{ value: undefined, label: 'Waits for nothing' }, ...live.slice(0, live.findIndex(t => t.id === one.id)).map(t => ({ value: t.id, label: `After ${t.name.toLowerCase()}` }))]} onChange={after => tasks.put(one.id, { after })} />
          <Button kind="danger" icon="trash" label="Remove" onPress={() => { tasks.filter(t => t.after === one.id).forEach(t => tasks.put(t.id, { after: one.after })); tasks.remove(one.id); setSel(null) }} />
        </> : <Text color="muted">Choose a bar to rename it or change what it waits for.</Text>}
        <Space />
        <Input w={small ? 'fill' : 220} placeholder="Add work at the end" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" label="Add" onPress={add} />} />
      </Row>
    </Col>
  )
}
