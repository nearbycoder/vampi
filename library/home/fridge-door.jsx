export const page = { title: 'Fridge door', icon: 'magnet', about: 'Notes and lists, held up by magnets', style: {
  dark: false, colors: { bg: '#b9c4c0', surface: '#ffffff', raised: '#eef1ef', line: '#d3dad7', text: '#24302d', muted: '#5f6f6a', accent: '#c8372d', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'hand' }, radius: { control: 10, card: 3 } } }
export const samples = { './notes': [
  { x: 0.04, y: 0.05, paper: '#fff3a8', magnet: '#c8372d', text: 'Dentist for Mia\nThursday 15:20, bring the form' },
  { x: 0.37, y: 0.1, paper: '#ffffff', magnet: '#2563a8', text: 'We are out of', items: [{ t: 'Butter' }, { t: 'Oat milk', done: true }, { t: 'Dishwasher tablets' }, { t: 'Lemons' }] },
  { x: 0.82, y: 0.03, paper: '#cfe6f5', magnet: '#e3a21a', text: 'Plumber: Karim\n020 7946 0812\nstopcock is under the sink' },
  { x: 0.1, y: 0.56, paper: '#f9cdc4', magnet: '#2f8054', text: 'Leftover curry, second shelf. Eat by Friday.' },
  { x: 0.76, y: 0.62, paper: '#d7ecc9', magnet: '#24302d', text: 'Swimming moved to 9:30 this Saturday' }] }
const PAPERS = ['#fff3a8', '#ffffff', '#cfe6f5', '#f9cdc4', '#d7ecc9'], MAGNETS = ['#c8372d', '#2563a8', '#e3a21a', '#2f8054', '#24302d']
const WIDE = screen.narrow ? 164 : 252, KX = screen.narrow ? 'nx' : 'x', KY = screen.narrow ? 'ny' : 'y'

function Note({ n, at, held, onHold, onPick, onTick, onLine }) {
  const [line, setLine] = useState('')
  const [head, ...rest] = n.text.split('\n')
  return (
    <Stack x={at.x} y={at.y} w={WIDE} onDrag={onHold} motion={held ? undefined : 'smooth'}>
      <Col w="fill" gap={4} pad={[16, 26, 16, 16]} minH={104} bg={n.paper} radius={2} shadow={held ? { y: 18, blur: 28, color: '#1c2b2744' } : { y: 3, blur: 7, color: '#1c2b2733' }} onPress={onPick} label={head}>
        <Text font="hand" size={screen.narrow ? 22 : 29} weight={700} leading={1.05}>{head}</Text>
        {rest.map((l, i) => <Text key={i} font="hand" size={screen.narrow ? 19 : 23} leading={1.1}>{l}</Text>)}
        {n.items?.map((it, i) => (
          <Row key={i} w="fill" gap={8} minH={screen.narrow ? 34 : 27} onPress={() => onTick(i)} label={it.t}>
            <Col w={13} h={13} radius={3} border="text" borderW={1.5} bg={it.done ? 'text' : undefined} />
            <Text grow font="hand" size={23} leading={1} strike={it.done} opacity={it.done ? 0.5 : 1}>{it.t}</Text>
          </Row>
        ))}
        {n.items && <Entry value={line} onChange={setLine} onEnter={() => { if (line.trim()) onLine(line.trim()); setLine('') }} placeholder="and…" font="hand" size={21} label="Add to the list" />}
      </Col>
      <Draw x={WIDE / 2 - 15} y={-12} w={30} h={32}><Circle cx={15} cy={17} r={13} fill="#1c2b2733" /><Circle cx={15} cy={15} r={13} fill={n.magnet} /><Arc cx={15} cy={15} r={9} from={200} to={260} stroke="#ffffff88" strokeW={2.5} /></Draw>
    </Stack>
  )
}

export default function FridgeDoor() {
  const notes = useRecords('./notes')
  const [drag, setDrag] = useState(null)
  const [edit, setEdit] = useState(null)
  const pad = screen.narrow ? 12 : 34, w = Math.min(1120, screen.width - pad * 2), h = screen.height - (screen.narrow ? 98 : 56) - pad
  const room = { w: w - WIDE - (screen.narrow ? 16 : 100), h: h - 170 }, place = i => screen.narrow ? { nx: i % 2, ny: Math.floor(i / 2) * 0.42 } : { x: 0.36, y: 0.6 }
  const spot = n => drag?.id === n.id ? { x: drag.x, y: drag.y } : { x: (screen.narrow ? 8 : 24) + n[KX] * room.w, y: 24 + n[KY] * room.h }
  const hold = n => e => {
    if (e.phase === 'start') { const p = spot(n); setDrag({ id: n.id, ...p, from: p }) }
    else if (e.phase === 'move' && drag) setDrag({ ...drag, x: drag.from.x + e.dx, y: drag.from.y + e.dy })
    else if (drag) {
      const clip = v => Math.max(0, Math.min(1, v))
      notes.put(n.id, { [KX]: clip((drag.x - (screen.narrow ? 8 : 24)) / room.w), [KY]: clip((drag.y - 24) / room.h), top: now() })
      setDrag(null)
    }
  }
  const set = v => setEdit({ ...edit, ...v })
  const save = () => {
    const { id, list, ...n } = edit
    if (!n.text.trim()) return setEdit(null)
    const items = list ? n.items ?? [] : undefined
    if (id) notes.put(id, { ...n, items, text: n.text.trim() }); else notes.add({ ...n, items, text: n.text.trim(), top: now() })
    setEdit(null)
  }
  const fresh = list => setEdit({ text: '', paper: PAPERS[notes.length % 5], magnet: MAGNETS[(notes.length + 2) % 5], list })
  const order = notes.map((n, i) => ({ ...place(i), ...n })).sort((a, b) => (a.top ?? 0) - (b.top ?? 0))
  return (
    <Col w="fill" h={screen.height} align="center" pad={[pad, pad, 0, pad]}>
      <Col w={w} grow radius={[26, 26, 0, 0]} bg={{ from: '#fdfefd', to: '#e9eeeb', angle: 100 }} shadow={{ y: 6, blur: 30, color: '#1c2b2740' }}>
        <Stack w="fill" h={h}>
          {!screen.narrow && <Col x={w - 44} y={h * 0.3} w={16} h={h * 0.44} radius={8} bg={{ from: '#dfe6e3', via: '#aebab5', to: '#8d9b96', angle: 90 }} shadow={{ x: -4, y: 4, blur: 8, color: '#1c2b2733' }} />}
          {!notes.length && <Text x={40} y={40} font="hand" size={30} color="muted">A clean door. Stick something on it.</Text>}
          {order.map(n => <Note key={n.id} n={n} at={spot(n)} held={drag?.id === n.id} onHold={hold(n)} onPick={() => setEdit({ ...n, list: !!n.items })}
            onTick={i => notes.put(n.id, { items: n.items.map((it, k) => k === i ? { ...it, done: !it.done } : it) })} onLine={t => notes.put(n.id, { items: [...n.items.filter(it => !it.done), { t }] })} />)}
        </Stack>
        <Row w="fill" h={screen.narrow ? 86 : 56} gap={10} pad={[screen.narrow ? 14 : 24, 0]} border="line" borders="t">
          <Button kind="primary" icon="note" onPress={() => fresh(false)}>Note</Button><Button icon="check" onPress={() => fresh(true)}>List</Button>
          <Text grow color="muted" size="sm" align="end">{screen.narrow ? '' : 'Drag a note to move it, tap it to change it'}</Text>
        </Row>
      </Col>
      {edit && (
        <Dialog title={edit.id ? 'Change the note' : edit.list ? 'New list' : 'New note'} onClose={() => setEdit(null)} actions={<>
          {edit.id && <Button kind="danger" onPress={() => { notes.remove(edit.id); setEdit(null) }}>Take it down</Button>}<Space /><Button kind="primary" onPress={save}>Stick it up</Button></>}>
          <Col w="fill" bg={edit.paper} pad={14} radius={3}><Entry focus lines={4} font="hand" size={25} value={edit.text} onChange={v => set({ text: v })} placeholder={edit.list ? 'What is the list for?' : 'Write it here'} label="Words" /></Col>
          {[['paper', PAPERS], ['magnet', MAGNETS]].map(([k, l]) => <Row key={k} gap={10}><Text w={64} color="muted" size="sm">{k === 'paper' ? 'Paper' : 'Magnet'}</Text>{l.map(c => <Col key={c} w={32} h={32} radius={k === 'paper' ? 4 : 16} bg={c} border={edit[k] === c ? 'text' : 'line'} borderW={2} label={`${k} ${c}`} onPress={() => set({ [k]: c })} />)}</Row>)}
        </Dialog>
      )}
    </Col>
  )
}
