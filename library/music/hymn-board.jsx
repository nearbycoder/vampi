export const page = { title: 'Hymn board', icon: 'book', about: 'The numbers for Sunday, and when each was last sung', style: {
  dark: false, colors: { bg: '#e9e6df', surface: '#f6f4ef', raised: '#d9d4c9', line: '#c2bbac', text: '#2a231b', muted: '#6a6051', accent: '#6b3d1e', onAccent: '#fbf3e4', bad: '#a33a1f' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { md: 16, sm: 14 }, radius: { control: 3, card: 3 } } }
const BOOK = [[12, 'All creatures of our God and King', 'Praise'], [28, 'Praise to the Lord, the Almighty', 'Praise'], [41, 'Holy, holy, holy', 'Praise'], [67, 'O come, O come, Emmanuel', 'Advent'], [70, 'Lo, how a rose e\'er blooming', 'Advent'], [83, 'In the bleak midwinter', 'Christmas'], [88, 'Silent night', 'Christmas'], [115, 'When I survey the wondrous cross', 'Lent'], [131, 'Jesus Christ is risen today', 'Easter'], [174, 'Be thou my vision', 'Trust'], [180, 'Abide with me', 'Evening'], [192, 'Dear Lord and Father of mankind', 'Trust'], [203, 'For the beauty of the earth', 'Thanks'], [214, 'Now thank we all our God', 'Thanks'], [240, 'The day thou gavest', 'Evening']]
export const samples = { './hymns': BOOK.map(([no, line, season]) => ({ no, line, season })), './services': [
  { day: '2026-12-27', name: 'Morning service', list: [88, 83, 12, 214] }, { day: '2026-12-20', name: 'Fourth in Advent', list: [67, 70, 192, 28] }, { day: '2026-12-13', name: 'Third in Advent', list: [67, 174, 41, 203] }, { day: '2026-12-06', name: 'Second in Advent', list: [70, 12, 115, 180] }] }
const days = d => Date.parse(d + 'T00:00:00Z') / 864e5, say = d => { const [y, m, k] = d.split('-').map(Number); return `${k} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1]}` }, later = (d, k) => new Date((days(d) + k) * 864e5).toISOString().slice(0, 10)

export default function HymnBoard() {
  const hymns = useRecords('./hymns', { sort: 'no' }), services = useRecords('./services', { sort: '-day' }), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's1')
  const [slot, setSlot] = useState(3)
  const [find, setFind] = useState('')
  const [line, setLine] = useState('')
  const s = services.get(open) ?? services[0], list = s?.list ?? [], cw = n ? 62 : 82, ch = n ? 78 : 104
  const last = no => { const x = s && services.find(v => v.day < s.day && v.list.includes(no)); return x ? Math.round((days(s.day) - days(x.day)) / 7) : null }
  const pick = no => { if (!s) return; const at = Math.min(slot, list.length), next = list.filter((v, i) => v !== no || i === at); next[Math.min(at, next.length)] = no; services.put(s.id, { list: next.slice(0, 5) }); setSlot(Math.min(4, at + 1)) }
  const shown = hymns.filter(h => `${h.no} ${h.line} ${h.season}`.toLowerCase().includes(find.trim().toLowerCase()))
  const fresh = () => setOpen(services.add({ day: later(services[0]?.day ?? today(), 7), name: 'Morning service', list: [] }))
  const add = () => { const m = line.trim().match(/^(\d{1,3})\s+(.+)/); if (m && !hymns.some(h => h.no === +m[1])) { hymns.add({ no: +m[1], line: m[2], season: '' }); setLine('') } }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 22 : 64} pad={n ? [14, 18] : [64, 40]} align="start">
      <Col w={n ? 'fill' : 400} gap={18} align="center">
        <Stack w={n ? 300 : 380} h={5 * (ch + 10) + (n ? 84 : 112)}>
          <Draw x={0} y={0} w={n ? 300 : 380} h={5 * (ch + 10) + (n ? 84 : 112)}>{({ w, h }) => { const top = n ? 52 : 70; return <>
            <Path d={`M6 ${h - 4}V${top}L${w / 2} 4L${w - 6} ${top}V${h - 4}Z`} fill={{ from: '#7d4a27', to: '#55301a' }} stroke="#43240f" strokeW={3} /><Path d={`M20 ${h - 18}V${top + 8}L${w / 2} 22L${w - 20} ${top + 8}V${h - 18}Z`} stroke="#a26a3d" strokeW={1.5} />
            {[0, 1, 2, 3, 4].map(i => { const y = top + 12 + (i + 1) * (ch + 10) - 6; return <Fragment key={i}><Rect x={26} y={y} w={w - 52} h={5} fill="#3d210e" /><Line x1={26} x2={w - 26} y1={y} y2={y} stroke="#a26a3d" strokeW={1} /></Fragment> })}</> }}</Draw>
          {[0, 1, 2, 3, 4].map(i => { const w = n ? 300 : 380, top = (n ? 52 : 70) + 6 + i * (ch + 10); return <Row key={i} x={40} y={top} w={w - 80} h={ch} gap={6} justify="center" onPress={() => setSlot(i)} label={`Slot ${i + 1}`} bg={slot === i ? '#ffffff1c' : undefined}>
            {list[i] !== undefined && [...String(list[i])].map((d, k) => <Col key={k} w={cw} h={ch - 8} bg={{ from: '#fdf8ea', to: '#eee4cb' }} align="center" justify="center" shadow={{ y: 2, blur: 3, color: '#00000066' }} enter="fade"><Text font="didone" weight={700} size={ch * 0.74} color="#1b1510" leading={1}>{d}</Text></Col>)}</Row> })}
        </Stack>
        {s && <Row gap={8} w="hug"><Button size="sm" icon="chevron-up" label="Move up" onPress={() => { if (slot > 0 && list[slot]) { const x = [...list];[x[slot], x[slot - 1]] = [x[slot - 1], x[slot]]; services.put(s.id, { list: x }); setSlot(slot - 1) } }} /><Button size="sm" icon="chevron-down" label="Move down" onPress={() => { if (list[slot + 1]) { const x = [...list];[x[slot], x[slot + 1]] = [x[slot + 1], x[slot]]; services.put(s.id, { list: x }); setSlot(slot + 1) } }} /><Button size="sm" onPress={() => services.put(s.id, { list: list.filter((_, i) => i !== slot) })}>Take down</Button></Row>}
      </Col>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 14 : 18}>
        {s ? <Row w="fill" align="end" gap={8}><Col grow gap={0}><Text color="muted">{say(s.day)}</Text><Entry w="fill" label="Name of the service" value={s.name} onChange={name => services.put(s.id, { name })} font="title" size={n ? 30 : 42} weight={700} /></Col><Button icon="trash" kind="quiet" label="Remove service" onPress={() => services.remove(s.id)} /></Row> : <Empty icon="book" title="No services">Start one and hang the numbers.</Empty>}
        <Row w="fill" gap={6} wrap>{services.slice(0, 5).map(v => <Button key={v.id} size="sm" kind={v.id === s?.id ? 'primary' : 'plain'} onPress={() => setOpen(v.id)}>{say(v.day)}</Button>)}<Button size="sm" icon="plus" onPress={fresh}>Next Sunday</Button></Row>
        <Input w="fill" icon="search" placeholder="Number, first line or season" value={find} onChange={setFind} />
        <Scroll w="fill" h={n ? 420 : 430}><Col w="fill" gap={0}>{shown.map(h => { const on = list.includes(h.no), w = last(h.no); return (
          <Row key={h.id} w="fill" gap={n ? 10 : 16} pad={[8, 8]} border="line" borders="bottom" bg={on ? 'surface' : undefined} hover={{ bg: 'surface' }} onPress={() => pick(h.no)} label={`Hang ${h.no}`}>
            <Text w={n ? 40 : 52} font="title" weight={700} size={n ? 20 : 24} color={on ? 'accent' : 'text'}>{h.no}</Text><Text grow lines={n ? 2 : 1} weight={on ? 700 : 400}>{h.line}</Text>
            <Text size="sm" color={w !== null && w < 4 ? 'bad' : 'muted'}>{w === null ? (n ? '' : 'not lately') : w === 1 ? 'last week' : `${w} weeks ago`}</Text></Row>) })}{!shown.length && <Text color="muted">Nothing in the book under that.</Text>}</Col></Scroll>
        <Row w="fill" gap={8}><Input grow placeholder="250 Guide me, O thou great Redeemer" value={line} onChange={setLine} onEnter={add} /><Button icon="plus" onPress={add}>Add to book</Button></Row>
      </Col>
    </Box>
  )
}
