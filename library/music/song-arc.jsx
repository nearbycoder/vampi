export const page = { title: 'Song arc', icon: 'layers', about: 'Sections as blocks: width is bars, height is energy', style: {
  dark: false, colors: { bg: '#f4f3ef', surface: '#ffffff', raised: '#e5e3dc', line: '#cbc8be', text: '#141414', muted: '#63615a', accent: '#141414', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 15 }, radius: { control: 0, card: 0 } } }
const KINDS = { Intro: '#f2b705', Verse: '#1b5fb4', 'Pre-chorus': '#7fb2dd', Chorus: '#d7261e', Bridge: '#17171a', Solo: '#ef7a1a', Break: '#b9b4a6', Outro: '#f2b705' }
export const samples = { './sections': [['Intro', 4, 25], ['Verse', 16, 38], ['Pre-chorus', 8, 55], ['Chorus', 16, 82], ['Verse', 16, 46], ['Chorus', 16, 86], ['Bridge', 8, 30], ['Break', 4, 14], ['Chorus', 24, 100], ['Outro', 8, 40]].map(([kind, bars, energy], at) => ({ kind, bars, energy, at })) }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function SongArc() {
  const all = useRecords('./sections', { sort: 'at' }), n = screen.narrow, Box = n ? Col : Row
  const [bpm, setBpm] = useSaved('bpm', 112)
  const [title, setTitle] = useSaved('title', 'Second Shift')
  const [open, setOpen] = useState('s4')
  const [head, setHead] = useState(null)
  const held = useRef(null), bars = all.reduce((a, s) => a + s.bars, 0), sec = 240 / bpm, one = all.get(open), high = n ? 300 : 490
  useInterval(() => setHead(h => h === null || h + 0.1 / sec >= bars ? null : h + 0.1 / sec), head === null ? null : 100)
  const starts = []; all.reduce((a, s) => { starts.push(a); return a + s.bars }, 0)
  const find = e => { const b = e.x / e.w * bars; return all.findLast((s, i) => starts[i] <= b) ?? all[0] }
  const drag = e => {
    if (!all.length) return
    if (e.phase === 'start') { held.current = find(e)?.id; setOpen(held.current) }
    if (e.phase !== 'end' && held.current) all.put(held.current, { energy: Math.round(Math.max(5, Math.min(100, (1 - (e.y - 24) / (e.h - 52)) * 100))) })
  }
  const order = l => l.forEach((s, i) => s.at !== i && all.put(s.id, { at: i }))
  const move = d => { const l = [...all], i = l.findIndex(s => s.id === open), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; order(l) }
  const add = kind => setOpen(all.add({ kind, bars: 8, energy: 50, at: all.length ? all.at(-1).at + 1 : 0 }))
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [48, 36]} gap={n ? 18 : 26}>
      <Row w="fill" align="end" gap={20}>
        <Col grow><Entry value={title} onChange={setTitle} label="Title of the song" size={n ? 30 : 48} weight={700} w="fill" /><Text color="muted">{bars} bars at {bpm}</Text></Col>
        <Text size={n ? 44 : 84} weight={300} leading={1}>{clock(bars * sec)}</Text>
      </Row>
      {all.length === 0 ? <Empty icon="layers" title="No sections yet">Press a kind below to lay the first block.</Empty> :
      <Draw w="fill" h={high} cursor="pointer" label="Energy of each section" onDrag={drag} onPress={e => setOpen(find(e)?.id)}>
        {({ w, h }) => {
          const x = b => b / bars * w, floor = h - 28, y = v => floor - v / 100 * (floor - 24)
          return (
            <>
              {[25, 50, 75, 100].map(v => <Line key={v} x1={0} x2={w} y1={y(v)} y2={y(v)} stroke="line" strokeW={1} dash={[2, 5]} />)}
              {all.map((s, i) => { const wide = x(s.bars), on = s.id === open; return (
                <Fragment key={s.id}>
                  <Rect x={x(starts[i])} y={y(s.energy)} w={Math.max(1, wide - (n ? 1.5 : 3))} h={floor - y(s.energy)} fill={KINDS[s.kind]} motion="smooth" />
                  {on && <Rect x={x(starts[i])} y={y(s.energy) - 9} w={wide - (n ? 1.5 : 3)} h={4} fill="text" />}
                  {wide > s.kind.length * (n ? 6 : 8) + 12 && <Label x={x(starts[i]) + 8} y={floor - 12} size={n ? 11 : 14} weight={600} color={['Intro', 'Outro', 'Pre-chorus', 'Break'].includes(s.kind) ? '#141414' : '#ffffff'}>{s.kind}</Label>}
                  {(wide > 34) && <Label x={x(starts[i])} y={h - 6} size={12} color="muted">{clock(starts[i] * sec)}</Label>}
                </Fragment>) })}
              <Path d={all.map((s, i) => { const px = x(starts[i] + s.bars / 2), py = y(s.energy); if (!i) return `M${px} ${py}`; const qx = x(starts[i - 1] + all[i - 1].bars / 2), qy = y(all[i - 1].energy), m = (px + qx) / 2; return `C${m} ${qy} ${m} ${py} ${px} ${py}` }).join('')} stroke="text" strokeW={2.5} />
              {all.map((s, i) => <Circle key={s.id} cx={x(starts[i] + s.bars / 2)} cy={y(s.energy)} r={5} fill="bg" stroke="text" strokeW={2.5} />)}
              {head !== null && <Line x1={x(head)} x2={x(head)} y1={0} y2={floor} stroke="text" strokeW={2} />}
            </>
          )
        }}
      </Draw>}
      <Box w="fill" gap={n ? 18 : 40} align="start">
        <Row w={n ? 'fill' : undefined} gap={14}>
          <Button kind="primary" size="lg" icon={head === null ? 'play' : 'stop'} off={!all.length} onPress={() => setHead(head === null ? 0 : null)}>{head === null ? 'Run through' : `Bar ${Math.floor(head) + 1}`}</Button>
          <Row gap={6}><Button icon="minus" label="Slower" onPress={() => setBpm(Math.max(40, bpm - 2))} /><Text size="xl" weight={600} w={42} align="center">{bpm}</Text><Button icon="plus" label="Faster" onPress={() => setBpm(Math.min(240, bpm + 2))} /></Row>
        </Row>
        <Col w={n ? 'fill' : undefined} grow={!n} gap={12}>
          {one && <Row w="fill" gap={6} wrap>
            <Row gap={10} minW={150}><Col w={16} h={16} bg={KINDS[one.kind]} /><Text size="lg" weight={600}>{one.kind}</Text></Row>
            <Button icon="minus" label="Fewer bars" onPress={() => all.put(one.id, { bars: Math.max(1, one.bars - (one.bars > 4 ? 4 : 1)) })} /><Text w={62} align="center" weight={600}>{one.bars} bars</Text><Button icon="plus" label="More bars" onPress={() => all.put(one.id, { bars: one.bars + (one.bars >= 4 ? 4 : 1) })} />
            <Button icon="chevron-left" label="Earlier" onPress={() => move(-1)} /><Button icon="chevron-right" label="Later" onPress={() => move(1)} />
            <Button icon="copy" label="Repeat at the end" onPress={() => setOpen(all.add({ kind: one.kind, bars: one.bars, energy: one.energy, at: all.at(-1).at + 1 }))} /><Button icon="trash" label="Remove section" onPress={() => { all.remove(one.id); setOpen(null) }} />
          </Row>}
          <Row w="fill" gap={6} wrap>
            {Object.keys(KINDS).map(k => <Row key={k} h={n ? 40 : 34} pad={[10, 0]} gap={8} border="line" hover={{ border: 'text' }} onPress={() => one ? all.put(one.id, { kind: k }) : add(k)} label={one ? `Make it ${k}` : `Add ${k}`}><Col w={10} h={10} bg={KINDS[k]} /><Text size="sm" weight={500}>{k}</Text></Row>)}
            <Button kind="primary" icon="plus" onPress={() => add(one?.kind ?? 'Verse')}>Add</Button>
          </Row>
        </Col>
      </Box>
    </Col>
  )
}
