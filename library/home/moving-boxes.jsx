export const page = { title: 'Moving boxes', icon: 'package', about: 'What is in which box, and where the box is', style: {
  dark: false, colors: { bg: '#c49a6c', surface: '#fdfaf2', raised: '#ecdcc2', line: '#8a6440', text: '#2a1c10', muted: '#5c4329', accent: '#2a1c10', onAccent: '#fdfaf2', bad: '#b3261a' },
  fonts: { body: 'type', title: 'display' }, radius: { control: 2, card: 2 }, sizes: { xs: 13, sm: 14, md: 16, lg: 18 } } }
export const samples = { './boxes': [
  { no: 1, room: 'Kitchen', stage: 2, what: 'Kettle, mugs, tea, the good knife', first: true }, { no: 2, room: 'Kitchen', stage: 1, what: 'Pots, baking tins, scales', heavy: true },
  { no: 3, room: 'Kitchen', stage: 1, what: 'Wine glasses, blue bowls', fragile: true }, { no: 4, room: 'Bedroom', stage: 2, what: 'Bed linen, two lamps', first: true }, { no: 5, room: 'Bedroom', stage: 0, what: 'Winter coats, boots' },
  { no: 6, room: 'Study', stage: 1, what: 'Books A to M', heavy: true }, { no: 7, room: 'Study', stage: 1, what: 'Books N to Z', heavy: true }, { no: 8, room: 'Study', stage: 0, what: 'Router, cables, passports in the red folder', first: true },
  { no: 9, room: 'Bathroom', stage: 0, what: 'Towels, first aid kit' }, { no: 10, room: 'Living room', stage: 1, what: 'Record player, records', fragile: true, heavy: true }, { no: 11, room: 'Living room', stage: 0, what: 'Board games, candles, vases', fragile: true }] }
const STAGES = ['Being packed', 'Taped shut', 'In the van', 'In the new home', 'Unpacked'], NEXT = ['Tape it shut', 'Load it', 'Carry it in', 'Unpack it'], ROOMS = ['Kitchen', 'Bedroom', 'Living room', 'Study', 'Bathroom', 'Cellar']

function Box({ b, dim, on, onPress }) {
  const tape = b.stage > 0, gone = b.stage === 4
  return (
    <Stack w="fill" h={screen.narrow ? 138 : 158} opacity={dim ? 0.28 : 1} onPress={onPress} label={`Box ${b.no}, ${b.room}`} motion="smooth">
      <Draw x={0} y={0} w="fill" h={screen.narrow ? 138 : 158}>
        {({ w, h }) => <>
          {!tape && <><Path d={`M4 30L-6 8H${w * 0.46}L${w / 2} 30Z`} fill="#d9b285" /><Path d={`M${w - 4} 30L${w + 6} 8H${w * 0.54}L${w / 2} 30Z`} fill="#cfa677" /></>}
          <Rect x={2} y={tape ? 14 : 30} w={w - 4} h={h - (tape ? 16 : 32)} r={2} fill={gone ? 'none' : { from: '#dcb78b', to: '#cda477' }} stroke={on ? 'text' : '#a87d50'} strokeW={on ? 3 : 1.2} dash={gone ? [6, 5] : undefined} />
          {tape && !gone && <><Rect x={2} y={14} w={w - 4} h={18} fill="#efe0c0" opacity={0.75} /><Rect x={w / 2 - 12} y={14} w={24} h={34} fill="#efe0c0" opacity={0.75} /></>}
        </>}
      </Draw>
      <Col x={14} y={screen.narrow ? 46 : 52} gap={2} w={screen.narrow ? 138 : 190}>
        <Row gap={10} align="end"><Text font="display" size={screen.narrow ? 40 : 50} weight={400} leading={1} opacity={gone ? 0.45 : 0.86}>{String(b.no).padStart(2, '0')}</Text>
          <Row gap={5} pad={[0, 0, 7, 0]}>{b.fragile && <Icon name="wine" size={19} color="bad" />}{b.heavy && <Icon name="dumbbell" size={19} />}{b.first && <Icon name="star" size={19} />}</Row></Row>
        <Text weight={700} lines={1}>{b.room}</Text>
      </Col>
    </Stack>
  )
}

export default function MovingBoxes() {
  const boxes = useRecords('./boxes', { sort: 'no' })
  const [q, setQ] = useState('')
  const [id, setId] = useState('s1')
  const [stage, setStage] = useState(null)
  const one = boxes.get(id), word = q.trim().toLowerCase(), found = b => (!word || `${b.what} ${b.room} ${b.no}`.toLowerCase().includes(word)) && (stage === null || b.stage === stage)
  const hits = boxes.filter(found), set = v => boxes.put(one.id, v)
  const add = () => setId(boxes.add({ no: Math.max(0, ...boxes.map(b => b.no)) + 1, room: one?.room ?? 'Kitchen', stage: 0, what: '' }))
  const label = one && (
    <Col w="fill" bg="surface" pad={screen.narrow ? 18 : 24} gap={16} shadow={{ y: 8, blur: 22, color: '#2a1c1055' }}>
      <Row w="fill" align="start"><Text font="display" size={92} weight={400} leading={0.95} grow>{String(one.no).padStart(2, '0')}</Text>
        <Col align="end" gap={4}><Text size="sm" color="muted">Goes to the</Text><Select value={one.room} options={ROOMS} onChange={room => set({ room })} /></Col></Row>
      <Divider color="text" />
      <Col w="fill" gap={4}><Text size="sm" color="muted">Inside</Text><Entry lines={3} value={one.what} onChange={what => set({ what })} placeholder="Write it before you tape it" label="What is inside" size="lg" /></Col>
      <Row wrap gap={6}>{[['first', 'Open first', 'star'], ['fragile', 'Fragile', 'wine'], ['heavy', 'Heavy', 'dumbbell']].map(([k, l, icon]) => <Button key={k} size="sm" icon={icon} kind={one[k] ? 'primary' : 'outline'} onPress={() => set({ [k]: !one[k] })}>{l}</Button>)}</Row>
      <Divider color="text" />
      <Row w="fill" gap={3}>{STAGES.map((s, i) => <Col key={s} grow h={9} bg={i <= one.stage ? 'text' : 'raised'} label={s} tip={s} onPress={() => set({ stage: i })} motion="smooth" />)}</Row>
      <Row w="fill"><Text grow weight={700}>{STAGES[one.stage]}</Text><Button size="sm" kind="quiet" icon="trash" label="Remove box" onPress={() => boxes.remove(one.id)} /></Row>
      {one.stage < 4 && <Button wide size="lg" kind="primary" onPress={() => set({ stage: one.stage + 1 })}>{NEXT[one.stage]}</Button>}
    </Col>
  )
  return (
    <Col w="fill" minH={screen.height} gap={screen.narrow ? 18 : 26} pad={screen.narrow ? [16, 18] : [40, 34]}>
      <Row w="fill" gap={12} wrap={screen.narrow}>
        <Input grow icon="search" h={52} size="lg" value={q} onChange={setQ} placeholder="Where is the kettle?" />
        <Button size="lg" h={52} kind="primary" icon="plus" onPress={add}>Box</Button>
      </Row>
      <Scroll dir="x" gap={screen.narrow ? 18 : 26}>
        {STAGES.map((s, i) => <Text key={s} lines={1} color={stage === i ? 'text' : 'muted'} weight={700} underline={stage === i} onPress={() => setStage(stage === i ? null : i)}>{s} {boxes.filter(b => b.stage === i).length}</Text>)}
      </Scroll>
      {word !== '' && <Text size="lg" weight={700}>{hits.length ? hits.slice(0, 2).map(b => `Box ${b.no}, ${STAGES[b.stage].toLowerCase()}: ${b.what}`).join('\n') : `No box says “${q.trim()}”.`}</Text>}
      {screen.narrow && label}
      <Row w="fill" gap={34} align="start">
        <Grid grow minCol={screen.narrow ? 160 : 168} gap={[screen.narrow ? 14 : 22, 10]}>{boxes.map(b => <Box key={b.id} b={b} on={b.id === id} dim={!found(b)} onPress={() => setId(b.id)} />)}</Grid>
        {!screen.narrow && label && <Col w={350}>{label}</Col>}
      </Row>
      {!boxes.length && <Empty icon="package" title="No boxes yet">Number each one as you fold it.</Empty>}
    </Col>
  )
}
