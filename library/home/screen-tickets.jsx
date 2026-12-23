export const page = { title: 'Screen tickets', icon: 'tablet', about: 'Tear off a ticket, and the half hour starts', style: {
  dark: true, colors: { bg: '#17615a', surface: '#0f4b45', raised: '#227268', line: '#3a8a80', text: '#fdf6e4', muted: '#d5ebe4', accent: '#ffcf4a', onAccent: '#25302b', bad: '#ffb39c' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 6, card: 6 }, sizes: { sm: 16, md: 19, lg: 23 } } }
const kid = (id, name, week, color) => ({ id, name, week, color, extra: 0 })
export const samples = { './kids': [kid('nils', 'Nils', 7, '#ffcf4a'), kid('maja', 'Maja', 6, '#ff9c7d')], './used': [['nils', -1], ['nils', -1], ['maja', -1], ['nils', -2], ['maja', -2]].map(([who, d]) => ({ who, on: today(d) })) }
const COLORS = ['#ffcf4a', '#ff9c7d', '#a9d86e', '#9ecbf5', '#e3b3ec'], WHY = ['Read for an hour', 'Walked the dog', 'Helped with dinner'], ring = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
// Monday of this week: the roll is filled up again then.
const monday = today(-((new Date(today() + 'T12:00:00Z').getUTCDay() + 6) % 7))

function Ticket({ k, i, n, w, h, torn }) {
  const b = Array.from({ length: Math.floor(h / 13) }, (_, j) => j), g = 7
  let d = `M0 0H${w}`; b.forEach(j => { d += `V${j * 13 + 3}a${g / 2} ${g / 2} 0 0 0 0 ${g}` }); d += `V${h}H0`; b.slice().reverse().forEach(j => { d += `V${j * 13 + 3 + g}a${g / 2} ${g / 2} 0 0 0 0 ${-g}` })
  const ink = '#25302b', x = w * 0.27
  return (
    <Draw w={w} h={h} label={torn ? 'Used ticket' : 'Ticket for 30 minutes'} opacity={torn ? 0.28 : 1}>
      <Path d={d + 'Z'} fill={k.color} />
      {!torn && <><Rect x={14} y={9} w={w - 28} h={h - 18} stroke={ink} strokeW={2} /><Line x1={x} x2={x} y1={9} y2={h - 9} stroke={ink} strokeW={2} dash={[4, 4]} />
        <Label x={(x + 14) / 2} y={h / 2 + 1} anchor="center" base="middle" size={h * 0.25} weight={700} color={ink}>{String(n * 100 + i + 1).padStart(3, '0')}</Label>
        <Label x={(x + w - 14) / 2} y={h * 0.55} anchor="center" size={h * 0.44} font="display" color={ink}>30</Label><Label x={(x + w - 14) / 2} y={h * 0.8} anchor="center" size={h * 0.18} weight={600} color={ink}>MINUTES</Label></>}
    </Draw>
  )
}

export default function ScreenTickets() {
  const kids = useRecords('./kids'), used = useRecords('./used')
  const [run, setRun] = useSaved('run', {})
  const [edit, setEdit] = useState(null)
  const t = useNow(1000), had = k => used.filter(u => u.who === k.id && u.on >= monday).length, left = k => Math.max(0, k.week + k.extra - had(k)), rest = k => Math.max(0, (run[k.id] ?? 0) - t) / 1000, one = kids.get(edit)
  const tear = k => { used.add({ who: k.id, on: today() }); setRun({ ...run, [k.id]: Math.max(t, run[k.id] ?? 0) + 30 * 6e4 }) }
  const stop = k => { const s = rest(k), last = used.filter(u => u.who === k.id && u.on === today()).at(-1); if (s > 25 * 60 && last) used.remove(last.id); setRun({ ...run, [k.id]: 0 }) }
  const add = () => { const c = COLORS[kids.length % 5]; setEdit(kids.add({ name: 'New name', week: 5, color: c, extra: 0 })) }
  const W = screen.narrow ? screen.width - 32 : Math.min(470, (screen.width - 160) / Math.max(1, Math.min(2, kids.length))), H = screen.narrow ? 74 : 82
  return (
    <Col w="fill" minH={screen.height} gap={screen.narrow ? 28 : 34} pad={screen.narrow ? [16, 20] : [56, 34]} align="center">
      <Row wrap gap={screen.narrow ? 34 : 64} justify="center" align="start">
        {kids.map((k, n) => { const s = rest(k), l = left(k), all = Math.min(10, k.week + k.extra), gone = Math.min(all, had(k))
          return (
            <Col key={k.id} w={W} gap={14}>
              <Row w="fill" align="end"><Text grow font="title" size={screen.narrow ? 38 : 54} leading={1} color={k.color} onPress={() => setEdit(k.id)}>{k.name}</Text><Icon name="edit" size={20} color="muted" label={`Change ${k.name}`} onPress={() => setEdit(k.id)} /></Row>
              {s > 0 ? (
                <Row w="fill" h={92} gap={14}><Text grow size={84} weight={700} leading={1} mono={false} track={-1}>{ring(s)}</Text><Button onPress={() => stop(k)}>{s > 25 * 60 ? 'Put it back' : 'Switch off'}</Button></Row>
              ) : <Row w="fill" h={92}><Button wide size="lg" h={72} kind="primary" off={!l} onPress={() => tear(k)}>{l ? 'Tear one off' : 'The roll is empty until Monday'}</Button></Row>}
              <Text color="muted">{l} left this week{k.extra ? `, ${k.extra} of them earned` : ''}</Text>
              <Col gap={2}>{Array.from({ length: Math.max(0, all - gone) }, (_, i) => <Ticket key={i} k={k} n={n + 1} i={gone + i} w={W} h={Math.min(H, (screen.height - (screen.narrow ? 0 : 360)) / Math.max(1, all - gone))} />)}</Col>
            </Col>
          )
        })}
      </Row>
      {!kids.length && <Text size="lg">Nobody has a roll of tickets yet.</Text>}
      <Space /><Button kind="quiet" icon="plus" off={kids.length > 5} onPress={add}>Another roll</Button>
      {one && (
        <Dialog title={`${one.name}’s roll`} onClose={() => setEdit(null)} actions={<><Button kind="danger" onPress={() => { kids.remove(one.id); setEdit(null) }}>Remove</Button><Space /><Button kind="primary" onPress={() => setEdit(null)}>Done</Button></>}>
          <Field label="Name" value={one.name} onChange={name => kids.put(one.id, { name })} />
          <Row w="fill"><Text grow>Tickets every Monday</Text><Stepper value={one.week} min={0} max={10} onChange={week => kids.put(one.id, { week })} /></Row>
          <Row w="fill"><Text grow>Earned on top</Text><Stepper value={one.extra} min={0} max={9} onChange={extra => kids.put(one.id, { extra })} /></Row>
          <Row wrap gap={8}>{WHY.map(w => <Button key={w} size="sm" onPress={() => kids.put(one.id, { extra: Math.min(9, one.extra + 1) })}>{w}</Button>)}</Row>
          <Row gap={8}>{COLORS.map(c => <Col key={c} w={34} h={34} radius={6} bg={c} border={one.color === c ? 'text' : c} borderW={3} label={`Colour ${c}`} onPress={() => kids.put(one.id, { color: c })} />)}</Row>
        </Dialog>
      )}
    </Col>
  )
}
