export const page = { title: 'Locker Wall', icon: 'grid', about: 'Click and collect: the smallest door that fits, and a code to open it', style: {
  dark: true, colors: { bg: '#10151a', surface: '#1b232b', raised: '#28333d', line: '#3b4954', text: '#eef3f5', muted: '#93a3ad', accent: '#ff7a1a', onAccent: '#1a0d02', door: '#33414c', steel: '#465763' },
  fonts: { body: 'grotesk', title: 'condensed' }, sizes: { sm: 13, md: 15, lg: 19 }, radius: { control: 6, card: 6 }, control: { h: 44, touch: 50, pad: 18 } } }
// Doors stand in columns: x is the column, y and h are in ninths of its height.
const DOORS = [[0, [1, 1, 1, 1, 1, 2, 2]], [1, [2, 2, 2, 3]], [2, [1, 1, 1, 1, 1, 1, 3]], [3, [4, 2, 3]], [4, [1, 1, 1, 2, 2, 2]], [5, [2, 2, 2, 1, 1, 1]]].flatMap(([x, hs]) => { let y = 0; return hs.map(h => { const d = { x, y, h }; y += h; return d }) }).map((d, i) => ({ ...d, no: i + 1 })), SIZE = ['', 'Small', 'Medium', 'Large', 'Tall']
export const samples = { './parcels': [[3, 'Hanne V.', 1, 4821, -1], [8, 'R. Okafor', 2, 1077, 0], [11, 'Lou Bright', 3, 6350, -5], [15, 'Tariq', 1, 9264, 0], [19, 'Ms Pereira', 4, 2718, -2], [24, 'Jules', 1, 5583, -3], [30, 'Bakery, back door', 2, 3906, -1]].map(([door, who, size, code, d]) => ({ door, who, size, code: String(code), day: today(d) })) }
const KEEP = 4, age = p => Math.round((Date.parse(today()) - Date.parse(p.day)) / 864e5)

function Wall({ parcels, w, h, hot, onDoor }) {
  const g = 6, cw = (w - g * 7) / 6, u = (h - g) / 9, box = d => ({ x: g + d.x * (cw + g), y: g + d.y * u, w: cw, h: d.h * u - g })
  return (
    <Draw w={w} h={h} label="The lockers" cursor="pointer" onPress={e => { const d = DOORS.find(q => { const b = box(q); return e.x >= b.x && e.x <= b.x + b.w && e.y >= b.y && e.y <= b.y + b.h }); if (d) onDoor(d.no) }}>
      <Rect x={0} y={0} w={w} h={h} r={8} fill="#0a0e12" />
      {DOORS.map(d => { const b = box(d), p = parcels.find(q => q.door === d.no), late = p && age(p) >= KEEP, on = hot === d.no; return (
        <Fragment key={d.no}>
          <Rect x={b.x} y={b.y} w={b.w} h={b.h} r={3} fill={on ? 'accent' : p ? 'steel' : 'surface'} />{p && !on && <Rect x={b.x} y={b.y} w={b.w} h={2} fill="#ffffff" opacity={0.16} />}
          <Label x={b.x + 9} y={b.y + (w < 500 ? 18 : 23)} size={w < 500 ? 14 : 18} weight={700} font="condensed" color={on ? 'onAccent' : p ? 'text' : 'muted'}>{d.no}</Label>
          <Circle cx={b.x + b.w - 11} cy={b.y + 12} r={4} fill={on ? 'onAccent' : late ? 'accent' : p ? 'text' : 'line'} />
          {p && w > 500 && b.h > 44 && <Label x={b.x + 9} y={b.y + b.h - 10} size={12} font="grotesk" color={on ? 'onAccent' : 'text'}>{p.who.length > 13 ? p.who.slice(0, 12) + '…' : p.who}</Label>}
          {[0, 1, 2].map(i => d.h > 1 && <Line key={i} x1={b.x + b.w * 0.55} x2={b.x + b.w - 9} y1={b.y + b.h - 10 - i * 5 - (w > 500 ? 20 : 0)} y2={b.y + b.h - 10 - i * 5 - (w > 500 ? 20 : 0)} stroke="#000000" strokeW={2} opacity={0.3} />)}
        </Fragment>) })}
    </Draw>
  )
}

export default function LockerWall() {
  const parcels = useRecords('./parcels')
  const [code, setCode] = useState('')
  const [said, setSaid] = useState(null)
  const [who, setWho] = useState('')
  const [size, setSize] = useState(1)
  const [mode, setMode] = useSaved('mode', 'out')
  const narrow = screen.narrow, w = narrow ? screen.width - 24 : Math.min(740, screen.width * 0.6), h = narrow ? 330 : screen.height - 80
  // The smallest door that is free and large enough, nearest the middle of the wall.
  const free = DOORS.filter(d => d.h >= size && !parcels.some(p => p.door === d.no)).sort((a, b) => a.h - b.h || Math.abs(a.y - 4) - Math.abs(b.y - 4))[0], late = parcels.filter(p => age(p) >= KEEP), sel = parcels.find(p => p.door === said?.door)
  const key = k => { if (k === 'C') { setCode(''); return setSaid(null) } const c = (code + k).slice(0, 4); setCode(c); if (c.length === 4) { const p = parcels.find(q => q.code === c); setSaid(p ? { door: p.door, open: true } : { wrong: true }); setCode('') } else setSaid(null) }
  const put = () => { if (!who.trim() || !free) return; let c; do c = String(1000 + Math.floor(Math.random() * 9000)); while (parcels.some(p => p.code === c)); parcels.add({ door: free.no, who: who.trim(), size, code: c, day: today() }); setSaid({ door: free.no }); setWho('') }
  useKey('*', k => { if (mode === 'out' && /^\d$/.test(k)) key(k) })
  const KW = narrow ? (screen.width - 24 - 16) / 3 : 104
  const note = sel ? (
    <Col w="fill" bg="accent" radius={6} pad={[18, 14]} gap={4} enter="fade"><Row w="fill" align="end"><Text grow font="title" size={34} weight={800} leading={1.15} color="onAccent">Door {sel.door}</Text><Text size={22} weight={700} color="onAccent">{sel.code}</Text></Row><Text color="onAccent">{sel.who}, {age(sel) === 0 ? 'since today' : age(sel) === 1 ? 'since yesterday' : `for ${age(sel)} days`}{said.open ? '. It is open now.' : ''}</Text><Row gap={16}><Text weight={700} underline color="onAccent" onPress={() => { parcels.remove(sel.id); setSaid(null) }}>{said.open ? 'Taken' : 'Empty it'}</Text>{!said.open && <Text weight={700} underline color="onAccent" onPress={() => app.copy(sel.code)}>Copy the code</Text>}</Row></Col>
  ) : <Row w="fill" bg="surface" radius={6} pad={[18, 14]}><Text color={said?.wrong ? 'accent' : 'muted'}>{said?.wrong ? 'No parcel has that code.' : said?.door ? `Door ${said.door} is empty, ${SIZE[DOORS[said.door - 1].h].toLowerCase()}.` : mode === 'out' ? 'Type the four digits from the message.' : free ? `Door ${free.no} will open.` : 'No door of that size is free.'}</Text></Row>
  const out = (
    <Col w="fill" gap={8}>
      <Row gap={8}>{[0, 1, 2, 3].map(i => <Stack key={i} w={(KW * 3 + 16 - 24) / 4} h={58} border={i === code.length ? 'accent' : 'line'} borders="b" borderW={3} align="center" justify="center"><Text font="title" size={40} weight={700} leading={1.2}>{code[i] ?? ' '}</Text></Stack>)}</Row>
      {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['C', '0']].map((r, i) => <Row key={i} gap={8}>{r.map(k => <Stack key={k} w={KW} h={56} bg="raised" radius={6} hover={{ bg: 'line' }} align="center" justify="center" onPress={() => key(k)} label={k === 'C' ? 'Clear' : k}><Text size={24} weight={600}>{k}</Text></Stack>)}</Row>)}
    </Col>
  )
  const inn = <Col w="fill" gap={14}><Input w="fill" placeholder="Who is it for" value={who} onChange={setWho} onEnter={put} /><Choice wide value={size} options={[1, 2, 3, 4].map(value => ({ value, label: SIZE[value] }))} onChange={setSize} /><Button kind="primary" size="lg" wide off={!who.trim() || !free} onPress={put}>{free ? `Put it in door ${free.no}` : 'All full'}</Button></Col>
  const side = (
    <Col w={narrow ? 'fill' : 328} gap={18}>
      <Row w="fill" align="end"><Text grow font="title" size={56} weight={800} leading={1.1}>{DOORS.length - parcels.length} free</Text><Text color="muted">of {DOORS.length}</Text></Row>
      <Choice wide value={mode} options={[{ value: 'out', label: 'Collect' }, { value: 'in', label: 'Put in' }]} onChange={v => { setMode(v); setSaid(null) }} />{note}{mode === 'out' ? out : inn}
      {late.length > 0 && <Col w="fill" gap={4}><Text weight={700}>Waiting too long</Text>{late.map(p => <Row key={p.id} w="fill" h={36} onPress={() => setSaid({ door: p.door })} label={p.who}><Text grow lines={1}>{p.who}</Text><Text color="muted">door {p.door}, {age(p)} days</Text></Row>)}</Col>}
    </Col>
  )
  const wall = <Wall parcels={parcels} w={w} h={h} hot={said?.door ?? (mode === 'in' ? free?.no : undefined)} onDoor={no => setSaid({ door: no })} />
  return narrow ? <Col w="fill" minH={screen.height} pad={[12, 14]} gap={18}>{wall}{side}</Col> : <Row w="fill" minH={screen.height} pad={40} gap={52} align="start" justify="between">{wall}{side}</Row>
}
