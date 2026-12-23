export const page = { title: 'Slip Wall', icon: 'note', about: 'Paper slips you move between today, this week and later', style: {
  dark: false, colors: { bg: '#cfcac0', surface: '#fffdf6', raised: '#e4dfd4', line: '#a9a294', text: '#26231d', muted: '#5f594d', accent: '#1f4fd8', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'grotesk', title: 'hand' }, radius: { control: 2, card: 2 } } }
export const samples = { './slips': [
  { words: 'Call the printer about the proofs', zone: 0, u: 0.05, v: 0.12, paper: 0 }, { words: 'Send Nadia the floor plan', zone: 0, u: 0.86, v: 0.3, paper: 2 },
  { words: 'Pay the electrician', zone: 0, u: 0.22, v: 0.66, paper: 1 }, { words: 'Pick six photographs', zone: 1, u: 0.1, v: 0.06, paper: 3 },
  { words: 'Write captions for room two', zone: 1, u: 0.92, v: 0.2, paper: 0 }, { words: 'Order vinyl lettering', zone: 1, u: 0.16, v: 0.55, paper: 0 },
  { words: 'Test the lights after dark', zone: 1, u: 0.88, v: 0.76, paper: 1 }, { words: 'Ask about Sunday opening', zone: 2, u: 0.1, v: 0.18, paper: 2 },
  { words: 'New door sign', zone: 2, u: 0.8, v: 0.5, paper: 3 },
] }
const PAPER = ['#fffdf6', '#ffe27a', '#bfe0ea', '#f6b8a6'], ZONES = ['Today', 'This week', 'Later']
const clamp = n => Math.max(0, Math.min(1, n))

export default function SlipWall() {
  const slips = useRecords('./slips'), small = screen.narrow
  const [words, setWords] = useState(''), [open, setOpen] = useState(null), [held, setHeld] = useState(null)
  const [spiked, setSpiked] = useSaved('spiked', 0)
  const W = Math.min(screen.width, 1500) - (small ? 24 : 72), H = small ? 900 : Math.max(520, screen.height - 130)
  const sw = small ? 138 : 168, sh = small ? 92 : 124, zw = small ? W : W / 3, zh = small ? H / 3 : H
  const place = s => held?.id === s.id ? { x: held.x, y: held.y }
    : { x: (small ? 0 : s.zone * zw) + 8 + s.u * (zw - sw - 16), y: (small ? s.zone * zh : 0) + 34 + s.v * (zh - sh - 42) }
  const drag = e => {
    if (e.phase === 'start') {
      const s = slips.findLast(s => { const p = place(s); return e.x >= p.x && e.x <= p.x + sw && e.y >= p.y && e.y <= p.y + sh })
      if (!s) return
      const p = place(s); setHeld({ id: s.id, ox: e.x - p.x, oy: e.y - p.y, x: p.x, y: p.y })
    } else if (held && e.phase === 'move') setHeld({ ...held, x: Math.max(0, Math.min(W - sw, e.x - held.ox)), y: Math.max(0, Math.min(H - sh, e.y - held.oy)) })
    else if (held) {
      const zone = Math.max(0, Math.min(2, Math.floor(small ? (held.y + sh / 2) / zh : (held.x + sw / 2) / zw)))
      slips.put(held.id, { zone, u: clamp((held.x - (small ? 0 : zone * zw) - 8) / (zw - sw - 16)), v: clamp((held.y - (small ? zone * zh : 0) - 34) / (zh - sh - 42)) })
      setHeld(null)
    }
  }
  const pin = () => { if (!words.trim()) return; const n = slips.length; slips.add({ words: words.trim(), zone: 0, u: (n * 0.37) % 1, v: (n * 0.23) % 1, paper: n % 4 }); setWords('') }
  const straighten = () => ZONES.forEach((_, zone) => {
    const own = slips.filter(s => s.zone === zone), rows = Math.max(1, Math.ceil(own.length / 2) - 1)
    own.forEach((s, i) => slips.put(s.id, { u: i % 2, v: own.length < 3 ? 0 : Math.floor(i / 2) / Math.max(rows, small ? 1 : 3) }))
  })
  const one = slips.get(open)
  return (
    <Col w="fill" align="center" pad={small ? [12, 16] : [36, 26]} gap={small ? 12 : 18}>
      <Row w={W} gap={10} wrap={small}>
        <Row grow minW={small ? W : 200} h={48} bg="surface" pad={[14, 0]} shadow={{ y: 2, blur: 5, color: '#00000030' }}>
          <Entry grow font="hand" size={24} placeholder="Write a slip and pin it" value={words} onChange={setWords} onEnter={pin} />
        </Row>
        <Button kind="primary" size="lg" onPress={pin}>Pin to today</Button>
        <Button kind="outline" size="lg" onPress={straighten}>Straighten</Button>
        {!small && <Text color="muted">{spiked} done</Text>}
      </Row>
      <Stack w={W} h={H} onDrag={drag} label="Wall">
        {ZONES.map((z, i) => (
          <Col key={z} x={small ? 0 : i * zw} y={small ? i * zh : 0} w={zw} h={zh} border="line" borderW={1} borders={small ? 't' : i ? 'l' : 'r'} pad={[small ? 2 : 14, 6]}>
            <Text size={13} weight={600} color="muted">{z}  {slips.filter(s => s.zone === i).length || ''}</Text>
          </Col>
        ))}
        {[...slips].sort((a, b) => (a.id === held?.id) - (b.id === held?.id)).map(s => {
          const p = place(s), up = held?.id === s.id
          return (
            <Stack key={s.id} x={p.x} y={p.y} w={sw} h={sh} motion={up ? undefined : 'spring'} onPress={() => setOpen(s.id)} label={s.words} cursor="pointer">
              <Col w={sw} h={sh - 8} y={8} x={0} bg={PAPER[s.paper]} pad={[12, small ? 10 : 16]} justify="center" shadow={up ? { y: 14, blur: 22, color: '#00000055' } : { y: 2, blur: 4, color: '#00000038' }}>
                <Text font="hand" size={small ? 19 : 25} weight={600} leading={1.02} lines={3} color="#26231d">{s.words}</Text>
              </Col>
              <Col x={sw / 2 - 26} y={0} w={52} h={16} bg="#e9dcae" opacity={0.85} />
            </Stack>
          )
        })}
        {slips.length === 0 && <Text x={small ? 14 : 24} y={60} size={26} font="hand">The wall is clear.</Text>}
      </Stack>
      {one && (
        <Dialog title="Slip" onClose={() => setOpen(null)} actions={<>
          <Button kind="danger" icon="trash" label="Remove" onPress={() => { slips.remove(open); setOpen(null) }} />
          <Space />
          <Button kind="primary" icon="check" onPress={() => { slips.remove(open); setSpiked(n => n + 1); setOpen(null) }}>Done, take it down</Button>
        </>}>
          <Col w="fill" bg={PAPER[one.paper]} pad={18}><Entry w="fill" lines={3} font="hand" size={28} label="Words" value={one.words} onChange={v => slips.put(open, { words: v })} /></Col>
          <Row gap={10}>
            {PAPER.map((c, i) => <Col key={c} w={34} h={34} bg={c} border={i === one.paper ? 'accent' : 'line'} borderW={i === one.paper ? 3 : 1} onPress={() => slips.put(open, { paper: i })} label={['White', 'Yellow', 'Blue', 'Pink'][i]} />)}
          </Row>
          <Choice wide value={one.zone} options={ZONES.map((label, value) => ({ value, label }))} onChange={zone => slips.put(open, { zone })} />
        </Dialog>
      )}
    </Col>
  )
}
