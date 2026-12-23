export const page = { title: 'First Thirty Days', icon: 'map', about: 'A new colleague walks a path, stop by stop', style: {
  dark: false, colors: { bg: '#e4ecd2', surface: '#f6f9ec', raised: '#cfdcb4', line: '#b4c594', text: '#243018', muted: '#5f6f49', accent: '#d9531e', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'rounded', title: 'rounded' }, weights: { title: 800 }, radius: { control: 20, card: 18 }, control: { h: 38, touch: 44, pad: 16 } } }
export const samples = { './stops': [
  ['Keys, laptop, a desk by the window', 'Hedda', 1], ['Lunch with the whole team', 'Hedda', 1], ['Accounts for everything you use', 'IT', 2], ['Read how we decide things', 'You', 3], ['Sit beside support for a day', 'Paulo', 5], ['First small change goes live', 'You', 8], ['Visit the warehouse', 'Rania', 11], ['Meet a customer', 'Paulo', 14], ['Half-way talk', 'Hedda', 15], ['Take over the weekly letter', 'You', 19], ['Write down what confused you', 'You', 23], ['Plan the next three months', 'Hedda', 30],
].map(([name, who, day], i) => ({ name, who, day, done: i < 4 })) }

export default function FirstThirtyDays() {
  const stops = useRecords('./stops').by('day'), small = screen.narrow
  const [who, setWho] = useSaved('who', 'Ingrid'), [began, setBegan] = useSaved('began', today(-6)), [sel, setSel] = useState(null), [adding, setAdding] = useState(false), [f, setF] = useState({ name: '', who: '', day: 10 })
  const day = Math.round((Date.parse(today()) - Date.parse(began)) / 864e5) + 1, cols = small ? 2 : 4, W = screen.width - (small ? 24 : 96), gapY = small ? 132 : 172, rows = Math.max(1, Math.ceil(stops.length / cols)), H = rows * gapY + 40
  const m = small ? 90 : 130, at = i => { const r = Math.floor(i / cols), c = i % cols, k = r % 2 ? cols - 1 - c : c; return { x: m + k * (W - m * 2) / (cols - 1), y: 50 + r * gapY + Math.sin(i * 1.9) * (small ? 8 : 20) } }
  const pts = stops.map((_, i) => at(i)), done = stops.filter(s => s.done).length, here = stops.findIndex(s => !s.done), one = stops.get(sel)
  // From stop to stop; at the end of a row the path swings out and back.
  const road = list => list.map((p, i) => { if (!i) return `M${p.x} ${p.y}`; const q = list[i - 1]; if (Math.floor(i / cols) !== Math.floor((i - 1) / cols)) { const out = q.x > W / 2 ? 1 : -1, b = small ? 80 : 120; return `C${q.x + out * b} ${q.y + 10} ${p.x + out * b} ${p.y - 10} ${p.x} ${p.y}` } const mx = (p.x + q.x) / 2; return `C${mx} ${q.y} ${mx} ${p.y} ${p.x} ${p.y}` }).join('')
  const add = () => { if (!f.name.trim()) return; stops.add({ name: f.name.trim(), who: f.who.trim() || 'You', day: f.day, done: false }); setF({ name: '', who: '', day: 10 }); setAdding(false) }
  const late = s => !s.done && s.day < day
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 20] : [48, 32]} gap={small ? 14 : 18}>
      <Row w={W} gap={12} align="end" wrap={small}>
        <Col grow gap={0} minW={small ? W : 300}>
          <Row gap={0}><Entry w={small ? 150 : 210} size={small ? 32 : 46} weight={800} label="Name" value={who} onChange={setWho} /></Row>
          <Text size={small ? 16 : 18} color="muted">{day < 1 ? `Begins in ${1 - day} days` : day > 30 ? 'The thirty days are over' : `Day ${day} of 30`}, {done} of {stops.length} stops behind {who || 'them'}</Text>
        </Col>
        <Button onPress={() => setBegan(today())}>Begin today</Button><Button kind="primary" icon="plus" onPress={() => setAdding(true)}>Stop</Button>
      </Row>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H}>
          <Path d={road(pts)} stroke="surface" strokeW={small ? 22 : 34} /><Path d={road(pts)} stroke="line" strokeW={2} dash={[2, 10]} />
          {done > 0 && here !== 0 && <Path d={road(pts.slice(0, (here < 0 ? stops.length : here) ))} stroke="accent" strokeW={small ? 8 : 12} motion="smooth" />}
        </Draw>
        {stops.map((s, i) => {
          const p = pts[i], r = small ? 22 : 29, w = small ? 160 : 210, now0 = i === here
          return (
            <Col key={s.id} x={p.x - w / 2} y={p.y - r} w={w} align="center" gap={small ? 4 : 6} onPress={() => setSel(s.id)} label={s.name}>
              <Stack w={r * 2} h={r * 2} radius={r} bg={s.done ? 'accent' : now0 ? 'text' : 'surface'} border={s.done ? 'accent' : late(s) ? 'accent' : 'text'} borderW={3} align="center" justify="center" motion="spring">
                {s.done ? <Icon name="check" size={small ? 20 : 26} color="onAccent" stroke={3} /> : <Text size={small ? 16 : 20} weight={800} color={now0 ? 'surface' : 'text'}>{s.day}</Text>}
              </Stack>
              <Text size={small ? 14 : 16} weight={700} align="center" leading={1.2} lines={3} color={s.done ? 'muted' : 'text'}>{s.name}</Text>
              {!small && <Text size={14} color="muted">{s.who}{late(s) ? ', was due' : ''}</Text>}
            </Col>
          )
        })}
      </Stack>
      {one && <Dialog title={one.name} onClose={() => setSel(null)} actions={<><Button kind="danger" onPress={() => { stops.remove(one.id); setSel(null) }}>Remove</Button><Button kind="primary" onPress={() => { stops.put(one.id, { done: !one.done }); setSel(null) }}>{one.done ? 'Not done after all' : 'Done'}</Button></>}>
        <Row w="fill" gap={12}><Text grow color="muted">Day</Text><Stepper value={one.day} min={1} max={30} onChange={day => stops.put(one.id, { day })} /></Row>
        <Field label="Who helps" value={one.who} onChange={who => stops.put(one.id, { who })} />
      </Dialog>}
      {adding && <Dialog title="A stop on the way" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add it</Button>}>
        <Field label="What happens" value={f.name} onChange={name => setF({ ...f, name })} onEnter={add} /><Field label="Who helps" placeholder="You" value={f.who} onChange={who => setF({ ...f, who })} />
        <Row w="fill"><Text grow>Day {f.day}</Text></Row><Slider label="Day" value={f.day} min={1} max={30} onChange={day => setF({ ...f, day })} />
      </Dialog>}
    </Col>
  )
}
