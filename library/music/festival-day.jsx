export const page = { title: 'Festival day', icon: 'clock', about: 'The running order, and what one late band does to it', style: {
  dark: true, colors: { bg: '#0b0d0c', surface: '#151816', raised: '#20251f', line: '#2c332b', text: '#ffb11f', muted: '#a98a4c', accent: '#ffb11f', onAccent: '#0b0d0c', bad: '#ff5a43', good: '#7ee08a' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 2, card: 2 } } }
export const samples = { './slots': [['Low Tide Club', 30, 15, 0], ['Ines Falk', 35, 20, 12], ['Okapi', 40, 20, 0], ['Marlow', 45, 25, 0], ['Dora Quist', 50, 30, 0], ['Northbound', 60, 35, 0], ['The Lanterns', 85, 0, 0]].map(([act, set, change, late], at) => ({ act, set, change, late, at, done: at < 2 })) }
const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`, LEAST = 10

export default function FestivalDay() {
  const slots = useRecords('./slots', { sort: 'at' }), n = screen.narrow
  const [doors, setDoors] = useSaved('start', 15 * 60)
  const [curfew, setCurfew] = useSaved('curfew', 23 * 60)
  const [tight, setTight] = useSaved('tight', true)
  const [open, setOpen] = useState(null)
  // Late minutes push everything after them; a short changeover can win some of them back.
  let plan = doors, real = doors
  const rows = slots.map(s => { const row = { s, plan, start: real, end: real + s.set + s.late }; plan += s.set + s.change; const behind = Math.max(0, row.end + s.change - plan), win = tight ? Math.min(behind, Math.max(0, s.change - LEAST)) : 0; row.win = win; real = row.end + s.change - win; return row })
  const end = rows.at(-1)?.end ?? doors, over = end - curfew, next = rows.find(r => !r.s.done), behind = next ? next.start - next.plan : 0
  const put = (id, f) => slots.put(id, f), one = slots.get(open), i = slots.findIndex(s => s.id === open)
  const move = d => { const o = slots[i + d]; if (o) { put(one.id, { at: o.at }); put(o.id, { at: one.at }) } }
  const big = n ? 22 : 38
  return (
    <Col w="fill" minH={screen.height} gap={0} pad={n ? [12, 16] : [44, 34]}>
      <Row w="fill" gap={n ? 12 : 40} align="end" pad={[0, 0, n ? 14 : 24, 0]}>
        <Col grow gap={2}><Text color="muted" size={n ? 'sm' : 'md'}>{next ? 'Next on stage' : 'All played'}</Text><Text font="condensed" weight={700} size={n ? 36 : 72} leading={1}>{next ? next.s.act : clock(end)}</Text></Col>
        <Col gap={2} align="end"><Text color="muted" size={n ? 'sm' : 'md'}>{behind ? 'Behind' : 'On time'}</Text><Text font="condensed" weight={700} size={n ? 36 : 72} leading={1} color={behind ? 'bad' : 'good'}>{behind ? `+${behind}` : clock(next?.start ?? end)}</Text></Col>
      </Row>
      <Row w="fill" gap={n ? 10 : 24} pad={[n ? 8 : 16, 8]} bg="raised"><Text w={n ? 62 : 118} size="sm" color="muted">Now at</Text>{!n && <Text w={90} size="sm" color="muted">Planned</Text>}<Text grow size="sm" color="muted">Act</Text><Text size="sm" color="muted" w={n ? 84 : 210} align="right">{n ? 'Late' : 'Set, change, late'}</Text></Row>
      {!rows.length && <Empty icon="clock" title="Nobody is booked">Add the first act of the day below.</Empty>}
      {rows.map(({ s, plan: p, start, win }) => { const late = start - p, on = s.id === open; return (
        <Col key={s.id} w="fill" gap={0} border="line" borders="bottom" bg={on ? 'surface' : undefined}>
          <Row w="fill" gap={n ? 10 : 24} pad={[n ? 8 : 16, n ? 8 : 9]} opacity={s.done && !on ? 0.62 : 1}>
            <Text w={n ? 62 : 118} font="condensed" weight={700} size={big} leading={1.1} color={late > 0 ? 'bad' : 'text'}>{clock(start)}</Text>
            {!n && <Text w={90} size="lg" color="muted">{clock(p)}</Text>}
            <Col grow gap={0} onPress={() => setOpen(on ? null : s.id)} label={`Change ${s.act}`}><Text font="condensed" weight={700} size={big} leading={1.1} lines={1}>{s.act}</Text>{n && <Text size="sm" color="muted">{s.set} min, then {s.change - win}</Text>}</Col>
            {!n && <Text color="muted">{s.set} + {s.change - win}{win ? ` (${win} won back)` : ''}</Text>}
            <Row gap={6}>{s.late > 0 && <Text color="bad" weight={700}>+{s.late}</Text>}<Button size="sm" label={`${s.act} five minutes late`} onPress={() => put(s.id, { late: Math.min(90, s.late + 5) })}>+5</Button>{!n && <Button size="sm" kind={s.done ? 'primary' : 'plain'} icon="check" label={`${s.act} has played`} onPress={() => put(s.id, { done: !s.done })} />}</Row>
          </Row>
          {on && one && <Row w="fill" gap={n ? 8 : 14} pad={[n ? 8 : 16, 12]} wrap enter="fade"><Input w={n ? 190 : 220} label="Act" value={one.act} onChange={act => put(one.id, { act })} />
            {[['set', 'Set', 5], ['change', 'Change', 5], ['late', 'Late', 1]].map(([k, l, step]) => <Row key={k} gap={6}><Text size="sm" color="muted">{l}</Text><Stepper value={one[k]} min={0} max={180} step={step} onChange={v => put(one.id, { [k]: v })} /></Row>)}
            <Row gap={6}>{n && <Button size="sm" icon="check" label="Has played" onPress={() => put(one.id, { done: !one.done })} />}<Button size="sm" icon="chevron-up" label="Earlier" onPress={() => move(-1)} /><Button size="sm" icon="chevron-down" label="Later" onPress={() => move(1)} /><Button size="sm" icon="trash" label="Remove act" onPress={() => { slots.remove(one.id); setOpen(null) }} /></Row></Row>}
        </Col>) })}
      <Row w="fill" gap={n ? 10 : 28} pad={[0, 16]} wrap>
        <Text size="lg" weight={700} color={over > 0 ? 'bad' : 'good'}>{over > 0 ? `${over} min past curfew` : `Down at ${clock(end)}, ${-over} min to spare`}</Text>{!n && <Space />}
        {[['Start', doors, setDoors], ['Curfew', curfew, setCurfew]].map(([l, v, f]) => <Row key={l} gap={6}><Text size="sm" color="muted">{l}</Text><Button size="sm" icon="minus" label={`${l} earlier`} onPress={() => f(Math.max(480, v - 15))} /><Text weight={700}>{clock(v)}</Text><Button size="sm" icon="plus" label={`${l} later`} onPress={() => f(Math.min(1560, v + 15))} /></Row>)}
        <Switch checked={tight} onChange={setTight} label="Win back in changeovers" /><Button icon="plus" kind="primary" onPress={() => setOpen(slots.add({ act: 'New act', set: 40, change: 20, late: 0, done: false, at: slots.length ? slots.at(-1).at + 1 : 0 }))}>Add an act</Button>
      </Row>
    </Col>
  )
}
