export const page = { title: 'Radio hour', icon: 'radio', about: 'The clock of a programme hour, and the log of what aired', style: {
  dark: true, colors: { bg: '#0e3b3c', surface: '#134a4a', raised: '#1b5a59', line: '#2f706d', text: '#f7ead0', muted: '#a8c4b6', accent: '#f2a541', onAccent: '#2a1a05' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 20, card: 0 } } }
const KINDS = { News: '#e4572e', Music: '#f2a541', Talk: '#f7ead0', Ads: '#6fb7a9', Ident: '#c9482b', Weather: '#8fd0c0' }
export const samples = { './slots': [['Ident', 'Station call', 1], ['News', 'Headlines at the hour', 4], ['Weather', 'Coast and hills', 2], ['Music', 'Three from the new crate', 13], ['Ads', 'Break one', 3], ['Talk', 'In the studio: the brass band', 12], ['Music', 'Session track', 6], ['Ads', 'Break two', 3], ['Talk', 'Letters', 5], ['Music', 'Long player side', 11]].map(([kind, title, min], at) => ({ kind, title, min, at })) }
const two = v => String(v).padStart(2, '0')

export default function RadioHour() {
  const slots = useRecords('./slots', { sort: 'at' }), log = useRecords('./log'), n = screen.narrow, low = screen.width < 1060, Box = low ? Col : Row
  const [open, setOpen] = useState(null)
  const [who, setWho] = useSaved('who', 'RV')
  const t = useNow(1000), d = new Date(t), minute = d.getMinutes() + d.getSeconds() / 60, hour = t - minute * 60000, stamp = `${today()} ${d.getHours()}`
  const total = slots.reduce((a, s) => a + s.min, 0), starts = []; slots.reduce((a, s) => { starts.push(a); return a + s.min }, 0)
  const at = slots.findIndex((s, i) => minute >= starts[i] && minute < starts[i] + s.min), on = slots[at], size = n ? 350 : 560, c = size / 2, one = slots.get(open)
  const p = (r, m) => [c + r * Math.sin(m / 30 * Math.PI), c - r * Math.cos(m / 30 * Math.PI)].map(v => v.toFixed(1)).join(' ')
  const arc = (r1, r2, a, b) => { const steps = Math.max(1, Math.ceil((b - a) * 2)), go = (r, x, y) => Array.from({ length: steps + 1 }, (_, i) => p(r, x + (y - x) * i / steps)).join('L'); return `M${go(r2, a, b)}L${go(r1, b, a)}Z` }
  const left = on ? (starts[at] + on.min - minute) * 60 : 0
  const pick = e => { const x = e.x - e.w / 2, y = e.y - e.h / 2, m = (Math.atan2(x, -y) / Math.PI * 30 + 60) % 60, s = slots.find((s, i) => m >= starts[i] && m < starts[i] + s.min); if (s && Math.hypot(x, y) > e.w * 0.24) setOpen(s.id === open ? null : s.id) }
  const move = (i, k) => { const a = slots[i], b = slots[i + k]; if (a && b) { slots.put(a.id, { at: b.at }); slots.put(b.id, { at: a.at }) } }
  const aired = s => log.find(l => l.slot === s.id && l.hour === stamp)
  return (
    <Box w="fill" minH={screen.height} gap={n ? 22 : low ? 36 : 56} pad={n ? [18, 20] : [48, 30]} align="center">
      <Stack w={size} h={size} align="center" justify="center">
        <Draw x={0} y={0} w={size} h={size} onPress={pick} cursor="pointer" label="Clock of the hour">
          {Array.from({ length: 60 }, (_, m) => <Path key={m} d={`M${p(c - 2, m)}L${p(c - (m % 5 ? 9 : 16), m)}`} stroke={m % 5 ? 'line' : 'text'} strokeW={m % 5 ? 1.5 : 2.5} />)}
          {slots.map((s, i) => starts[i] < 60 && <Path key={s.id} d={arc(c * 0.58, c * (s.id === open ? 0.92 : 0.88), starts[i] + 0.12, Math.min(60, starts[i] + s.min) - 0.12)} fill={KINDS[s.kind]} opacity={i === at || s.id === open ? 1 : 0.72} />)}
          {slots.map((s, i) => { if (s.min < 4 || starts[i] >= 60) return null; const [x, y] = p(c * 0.73, starts[i] + s.min / 2).split(' ').map(Number); return <Label key={s.id} x={x} y={y} anchor="center" base="middle" size={n ? 13 : 17} weight={600} color={s.kind === 'News' ? '#fff3df' : '#17302f'}>{s.kind}</Label> })}
          <Path d={`M${p(c * 0.5, minute)}L${p(c - 4, minute)}`} stroke="#ffffff" strokeW={3} /><Circle cx={Number(p(c * 0.5, minute).split(' ')[0])} cy={Number(p(c * 0.5, minute).split(' ')[1])} r={5} fill="#ffffff" />
        </Draw>
        <Col w={size * 0.46} align="center" gap={2}>
          <Text size={n ? 40 : 62} weight={300} leading={1}>{two(d.getHours())}:{two(d.getMinutes())}</Text>
          <Text align="center" weight={600} lines={2} size={n ? 13 : 16}>{on ? on.title : 'Open air'}</Text>
          {on && <Text color="muted">{Math.floor(left / 60)}:{two(Math.floor(left % 60))} left</Text>}
        </Col>
      </Stack>
      <Col grow={!low} w={low ? 'fill' : undefined} gap={14}>
        <Row w="fill" gap={12} align="end"><Text grow size={n ? 24 : 30} weight={600}>Running order</Text><Text color={total === 60 ? 'muted' : 'accent'} weight={600}>{total === 60 ? 'Sixty minutes, full' : total < 60 ? `${60 - total} min to fill` : `${total - 60} min too long`}</Text></Row>
        <Col w="fill" gap={0}>
          {slots.map((s, i) => { const done = aired(s); return (
            <Col key={s.id} w="fill" border="line" borders="t" gap={0}>
              <Row w="fill" h={44} gap={12} onPress={() => setOpen(open === s.id ? null : s.id)} label={s.title}>
                <Text w={30} color="muted">:{two(starts[i])}</Text><Col w={6} h={22} radius={3} bg={KINDS[s.kind]} /><Text grow lines={1} weight={i === at ? 700 : 400}>{s.title}</Text><Text color="muted" w={46} align="right">{s.min} min</Text>
                {done ? <Row w={74} gap={5} justify="end"><Text size="sm" color="accent">{done.time} {done.who}</Text></Row> : <Row w={74} justify="end"><Row h={28} pad={[12, 0]} radius={14} border={i === at ? 'accent' : 'line'} onPress={() => log.add({ slot: s.id, hour: stamp, who, time: `:${two(d.getMinutes())}` })} label={`Log ${s.title}`}><Text size="sm" color={i === at ? 'accent' : 'muted'}>Log</Text></Row></Row>}
              </Row>
              {open === s.id && <Col w="fill" gap={8} pad={[0, 4, 12, 0]} enter="fade">
                <Input value={s.title} label="Title" onChange={title => slots.put(s.id, { title })} />
                <Row w="fill" gap={6} wrap>{Object.keys(KINDS).map(k => <Row key={k} h={32} pad={[12, 0]} radius={16} bg={k === s.kind ? KINDS[k] : 'raised'} onPress={() => slots.put(s.id, { kind: k })}><Text size="sm" weight={600} color={k === s.kind ? '#17302f' : 'text'}>{k}</Text></Row>)}</Row>
                <Row w="fill" gap={6}><Stepper value={s.min} min={1} max={60} onChange={min => slots.put(s.id, { min })} /><Space /><Button size="sm" icon="chevron-up" label="Earlier" onPress={() => move(i, -1)} /><Button size="sm" icon="chevron-down" label="Later" onPress={() => move(i, 1)} /><Button size="sm" icon="trash" label="Remove slot" onPress={() => { slots.remove(s.id); setOpen(null) }} /></Row>
              </Col>}
            </Col>) })}
        </Col>
        <Row w="fill" gap={10}><Button icon="plus" kind="primary" onPress={() => setOpen(slots.add({ kind: 'Music', title: 'New item', min: Math.max(1, Math.min(10, 60 - total)), at: slots.length ? slots.at(-1).at + 1 : 0 }))}>Add an item</Button><Space /><Text color="muted">Signed</Text><Input w={96} label="Initials" value={who} onChange={v => setWho(v.toUpperCase().slice(0, 3))} /></Row>
      </Col>
    </Box>
  )
}
