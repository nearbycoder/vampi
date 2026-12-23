export const page = { title: 'Change ringing', icon: 'bell', about: 'Follow the blue line of one bell through a method', style: {
  dark: false, colors: { bg: '#e4e8ec', surface: '#f2f4f6', raised: '#d3d9df', line: '#b4bdc6', text: '#1b2530', muted: '#566371', accent: '#1450c8', onAccent: '#ffffff', bad: '#c8202f' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { md: 16, sm: 14 }, radius: { control: 4, card: 4 } } }
export const samples = { './methods': [['Plain Bob Minor', 6, 'x.16.x.16.x.16', '12'], ['Grandsire Doubles', 5, '3.1.5.1.5.1.5.1.5.1', ''], ['Plain Bob Doubles', 5, '5.1.5.1.5', '125'], ['Cambridge Surprise Minor', 6, 'x.36.x.14.x.12.x.36.x.14.x.56', '12'], ['Plain Bob Triples', 7, '7.1.7.1.7.1.7', '127']].map(([name, bells, half, end]) => ({ name, bells, half, end, rung: 0 })) }
// Place notation: bells named stay where they are, all the others swap in pairs. A half lead is rung out and back.
function ring(m) {
  const half = m.half.split('.').filter(Boolean), lead = m.end ? [...half, ...half.slice(0, -1).reverse(), m.end] : half, rows = [Array.from({ length: m.bells }, (_, i) => i + 1)]
  for (let i = 0; lead.length && i < 168; i++) {
    const stay = lead[i % lead.length], r = [...rows.at(-1)]
    for (let p = 0; p < m.bells; p++) if ((stay === 'x' || !stay.includes(p + 1)) && p + 1 < m.bells) { [r[p], r[p + 1]] = [r[p + 1], r[p]]; p++ }
    rows.push(r); if ((i + 1) % lead.length === 0 && r.every((b, k) => b === k + 1)) break
  }
  const seen = new Set(rows.slice(1).map(r => r.join(''))); return { rows, lead: lead.length || 1, home: rows.length > 1 && rows.at(-1).every((b, k) => b === k + 1), full: seen.size === rows.length - 1 }
}
export default function ChangeRinging() {
  const methods = useRecords('./methods'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's1')
  const [bell, setBell] = useSaved('bell', 2)
  const [figures, setFigures] = useSaved('figures', true)
  const [at, setAt] = useState(null)
  const [edit, setEdit] = useState(false)
  const m = methods.get(open) ?? methods[0], { rows, lead, home, full } = useMemo(() => m ? ring(m) : { rows: [], lead: 1 }, [m?.half, m?.end, m?.bells]), mine = Math.min(bell, m?.bells ?? 1)
  useInterval(() => { if (at + 1 >= rows.length) { setAt(null); methods.put(m.id, { rung: (m.rung ?? 0) + 1 }) } else setAt(at + 1) }, at === null ? null : 700)
  const leads = Math.max(1, Math.round((rows.length - 1) / lead)), bells = m?.bells ?? 6, room = n ? screen.width - 28 : screen.width - 96 - 300 - 56, gap = n ? 26 : 34, pitch = Math.min(n ? 15 : 22, (room / (n ? Math.min(3, leads) : leads) - gap) / bells), across = Math.max(1, Math.floor((room + gap) / (bells * pitch + gap)))
  const step = n ? 20 : Math.max(17, Math.min(38, 640 / (lead + 1))), high = lead * step + 40, lines = Math.ceil(leads / across), size = pitch / 1.2, place = (i, b) => rows[i].indexOf(b)
  const go = () => setAt(at === null ? 0 : null), put = f => { setAt(null); methods.put(m.id, f) }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 56} pad={n ? [14, 18] : [48, 36]} align={n ? 'start' : 'center'}>
      <Col w={n ? 'fill' : 300} gap={n ? 12 : 20}>
        {m ? <Text size={n ? 32 : 44} leading={1.08}>{m.name}</Text> : <Empty icon="bell" title="No methods">Add one to see its line.</Empty>}
        {m && <Text color={home && full ? 'muted' : 'bad'}>{at !== null ? `Bell ${mine} rings in ${['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][place(at, mine)]} place, ${at % 2 ? 'handstroke' : 'backstroke'}` : home && full ? `${rows.length - 1} changes in ${leads} leads, all different. ${m.rung ? `Rung ${m.rung} ${m.rung === 1 ? 'time' : 'times'}` : 'Not rung yet'}.` : home ? 'Some rows come up twice' : 'It does not come round'}</Text>}
        {m && <><Text size="sm" color="muted">Your bell</Text><Row w="fill" gap={6} wrap>{rows[0].map(b => <Col key={b} w={n ? 40 : 38} h={n ? 40 : 38} radius={20} align="center" justify="center" bg={b === mine ? 'accent' : 'surface'} border={b === mine ? 'accent' : 'line'} onPress={() => setBell(b)} label={`Bell ${b}`}><Text weight={700} color={b === mine ? 'onAccent' : 'text'}>{b}</Text></Col>)}</Row>
          <Row w="fill" gap={8} wrap><Button kind="primary" icon={at === null ? 'play' : 'stop'} onPress={go}>{at === null ? 'Look to' : 'Stand'}</Button><Button onPress={() => setFigures(!figures)}>{figures ? 'Line only' : 'Figures'}</Button></Row></>}
        <Col w="fill" gap={0}>{methods.map(x => <Row key={x.id} w="fill" pad={[0, 7]} onPress={() => { setOpen(x.id); setAt(null) }} label={`Open ${x.name}`}><Text grow weight={x.id === m?.id ? 700 : 400} color={x.id === m?.id ? 'accent' : 'text'}>{x.name}</Text><Text color="muted">{x.bells}</Text></Row>)}</Col>
        <Row gap={8}><Button size="sm" icon="plus" onPress={() => { setOpen(methods.add({ name: 'Plain hunt', bells: 6, half: 'x.16.x.16.x.16.x.16.x.16.x.16', end: '', rung: 0 })); setEdit(true) }}>Method</Button>{m && <Button size="sm" icon="edit" label="Change the notation" onPress={() => setEdit(true)} />}{m && <Button size="sm" icon="trash" label="Remove method" onPress={() => methods.remove(m.id)} />}</Row>
      </Col>
      {m && rows.length > 1 && <Draw w={room} h={lines * high} label="The line">
        {Array.from({ length: leads }, (_, l) => { const x0 = (l % across) * (bells * pitch + gap) + pitch / 2 + 4, y0 = Math.floor(l / across) * high + 14, on = Array.from({ length: lead + 1 }, (_, i) => l * lead + i).filter(i => i < rows.length), path = b => on.map((i, k) => [x0 + place(i, b) * pitch, y0 + k * step]); return <Fragment key={l}>
          {at !== null && at > l * lead - 1 && at < (l + 1) * lead && <Rect x={x0 - pitch * 0.7} y={y0 + (at - l * lead) * step - step / 2} w={bells * pitch + pitch * 0.4} h={step} r={3} fill="#ffe08a" />}
          <Line x1={x0 - pitch / 2} x2={x0 + (bells - 0.5) * pitch} y1={y0 + (lead - 0.5) * step} y2={y0 + (lead - 0.5) * step} stroke="line" strokeW={1} />
          {figures && on.map((i, k) => <Label key={i} x={x0 + (bells - 1) * pitch / 2} y={y0 + k * step} anchor="center" base="middle" font="mono" size={size} color="#7a8794">{rows[i].join(' ')}</Label>)}
          <Poly points={path(1)} stroke="bad" strokeW={1.4} />{mine > 1 && <Poly points={path(mine)} stroke="accent" strokeW={n ? 2.6 : 3.4} />}
          <Circle cx={x0 + place(l * lead, mine) * pitch} cy={y0} r={n ? 4 : 5} fill={mine > 1 ? 'accent' : 'bad'} />
          {at !== null && at >= l * lead && at < (l + 1) * lead && <Circle cx={x0 + place(at, mine) * pitch} cy={y0 + (at - l * lead) * step} r={n ? 7 : 9} fill="accent" />}</Fragment> })}
      </Draw>}
      {edit && m && <Dialog title="Place notation" onClose={() => setEdit(false)} actions={<Button kind="primary" onPress={() => setEdit(false)}>Done</Button>}>
        <Input w="fill" label="Name" value={m.name} onChange={name => put({ name })} /><Row w="fill"><Text grow>Bells</Text><Stepper value={m.bells} min={4} max={8} onChange={b => put({ bells: b })} /></Row>
        <Input w="fill" label="Changes" value={m.half} onChange={v => put({ half: v.replace(/[^x1-8.]/g, '') })} /><Input w="fill" label="Lead end" placeholder="Lead end, or empty" value={m.end} onChange={v => put({ end: v.replace(/[^x1-8]/g, '') })} />
        <Text size="sm" color="muted">With a lead end the changes are rung out and back again. x swaps every pair.</Text></Dialog>}
    </Box>
  )
}
