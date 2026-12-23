export const page = { title: 'Bag portrait', icon: 'bag', about: 'Describe your bag before it is lost', style: {
  dark: false, colors: { bg: '#e9e4f0', surface: '#ffffff', raised: '#d9d1e4', line: '#bbb0cb', text: '#1c1726', muted: '#625a72', accent: '#1c1726', onAccent: '#ffffff', good: '#2a6b4e', bad: '#b02a3c' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 22, card: 20 } } }
export const samples = { './bags': [{ name: 'Big blue', kind: 'Hard case', ink: 1, strap: 2, wheels: 4, mark: 'Dent on the left corner', tag: 'NL 0047 118 232', inside: 'Rain jacket, brown boots, wash bag with stripes, a tin of tea' }, { name: 'Weekend', kind: 'Duffel', ink: 4, strap: 0, wheels: 0, mark: 'Leather patch, initials T.R.', tag: '', inside: 'Climbing shoes, grey jumper' }, { name: 'Trail pack', kind: 'Backpack', ink: 3, strap: 5, wheels: 0, mark: 'Carabiner on the top loop', tag: '', inside: 'Stove without gas, sleeping bag, map case' }] }
const INKS = [['Black', '#23222a'], ['Navy blue', '#27467c'], ['Red', '#c23a32'], ['Olive green', '#66703f'], ['Tan', '#b98a55'], ['Yellow', '#ecb62f'], ['Silver grey', '#a9adb5'], ['Pink', '#e08fa4']], GROUND = ['#d8dbe6', '#f3c98b', '#bfe0d8', '#f0d9c4', '#a9c7d9', '#b8b3e2', '#f2b9a6', '#c4e0b4'], KINDS = ['Hard case', 'Duffel', 'Backpack']

function Bag({ b, w }) {
  const c = INKS[b.ink][1], s = INKS[b.strap][1], k = '#1c1726'
  return (
    <Draw w={w} h={w} view={[400, 400]} label={`${INKS[b.ink][0]} ${b.kind}`}>
      <Rect x={70} y={366} w={260} h={12} r={6} fill="#000000" opacity={0.12} />
      {b.kind === 'Hard case' && <><Path d="M160 70V22H240V70" stroke={k} strokeW={9} />
        <Rect x={92} y={68} w={216} h={282} r={30} fill={c} stroke={k} strokeW={6} />{[132, 172, 228, 268].map(x => <Line key={x} x1={x} x2={x} y1={92} y2={326} stroke={k} strokeW={4} opacity={0.35} />)}{b.strap !== b.ink && <Rect x={92} y={190} w={216} h={26} fill={s} stroke={k} strokeW={5} />}{b.strap !== b.ink && <Rect x={182} y={183} w={36} h={40} r={6} fill="#ffffff" stroke={k} strokeW={5} />}
          <Path d="M110 86Q116 80 132 80" stroke="#ffffff" strokeW={6} opacity={0.6} /></>}
      {b.kind === 'Duffel' && <><Path d="M120 200Q130 70 200 70T280 200" stroke={s} strokeW={13} />
        <Path d="M54 220Q54 158 120 158H280Q346 158 346 220V300Q346 350 280 350H120Q54 350 54 300Z" fill={c} stroke={k} strokeW={6} />
        <Line x1={96} x2={304} y1={182} y2={182} stroke={k} strokeW={5} dash={[3, 9]} />
          <Path d="M126 158V350M274 158V350" stroke={s} strokeW={15} />
            <Rect x={164} y={230} w={72} h={48} r={5} fill={s} stroke={k} strokeW={5} /></>}
      {b.kind === 'Backpack' && <><Path d="M172 56Q172 24 200 24T228 56" stroke={k} strokeW={9} />
        <Path d="M104 150Q104 52 200 52T296 150V320Q296 350 262 350H138Q104 350 104 320Z" fill={c} stroke={k} strokeW={6} />
          <Path d="M104 150Q200 196 296 150" stroke={k} strokeW={5} />
        <Rect x={134} y={226} w={132} h={100} r={16} fill={c} stroke={k} strokeW={5} />
          <Line x1={134} x2={266} y1={252} y2={252} stroke={k} strokeW={5} />
          <Path d="M160 110V240M240 110V240" stroke={s} strokeW={11} />
            <Rect x={78} y={210} w={26} h={90} r={10} fill={s} stroke={k} strokeW={5} /></>}
      {b.wheels > 0 && [116, 262].map(x => <Rect key={x} x={x} y={348} w={22} h={24} r={7} fill={k} />)}{b.wheels > 2 && [150, 228].map(x => <Rect key={x} x={x} y={348} w={18} h={20} r={6} fill={k} />)}
      {!!b.tag && <><Path d="M250 74Q296 60 318 104" stroke={k} strokeW={3} />
        <Path d="M302 104L334 98L346 164L314 170Z" fill="#ffffff" stroke={k} strokeW={4} />
          {[0, 1, 2, 3].map(i => <Line key={i} x1={313 + i * 1.6} y1={118 + i * 10} x2={332 + i * 1.6} y2={115 + i * 10} stroke={k} strokeW={i % 2 ? 2 : 5} cap="butt" />)}</>}
    </Draw>
  )
}

export default function Portrait() {
  const bags = useRecords('./bags'), small = screen.narrow
  const [on, setOn] = useSaved('bag', 's1')
  const b = bags.get(on) ?? bags[0], set = f => bags.put(b.id, f), make = () => setOn(bags.add({ name: 'New bag', kind: 'Hard case', ink: bags.length % 8, strap: 0, wheels: 4, mark: '', tag: '', inside: '' }))
  if (!b) return <Page title="No bags yet"><Button kind="primary" icon="plus" onPress={make}>Draw the first bag</Button></Page>
  const words = `${b.kind === 'Hard case' ? 'A hard case' : b.kind === 'Duffel' ? 'A soft duffel bag' : 'A backpack'} in ${INKS[b.ink][0].toLowerCase()}${b.strap !== b.ink ? `, ${INKS[b.strap][0].toLowerCase()} strap` : ''}, ${b.wheels ? `${b.wheels} wheels` : 'no wheels'}.${b.mark ? ` ${b.mark.replace(/\.$/, '')}.` : ''}${b.inside ? ` Inside: ${b.inside.replace(/\.$/, '')}.` : ''}${b.tag ? ` Tag ${b.tag}.` : ''}`
  const W = small ? screen.width : screen.width * .5, size = small ? 270 : Math.min(500, W - 60, screen.height - 230), dots = (name, v, f) => <Col gap={7} w="hug"><Text size="sm" weight={600}>{name}</Text>
    <Row gap={small ? 5 : 6}>{INKS.map(([n, c], i) => <Col key={n} w={small ? 34 : 30} h={small ? 34 : 30} radius={17} bg={c} border={v === i ? '#ffffff' : c} borderW={v === i ? 4 : 1} onPress={() => f(i)} label={`${name}: ${n}`} motion="smooth" />)}</Row></Col>
  const write = (k, hint, lines) => <Entry w="fill" lines={lines} size={18} placeholder={hint} label={hint} value={b[k]} onChange={v => set({ [k]: v })} border="line" borderW={1} radius={12} pad={[14, 11]} bg="surface" />
  return (
    <Row w="fill" minH={screen.height} wrap={small} align="stretch">
      <Col w={W} bg={GROUND[b.ink]} align="center" justify="center" gap={small ? 12 : 22} pad={small ? 18 : 28} motion="smooth">
        <Choice options={KINDS} value={b.kind} onChange={kind => set({ kind })} />
        <Bag key={b.kind} b={b} w={size} />
        <Row wrap justify="center" gap={small ? 14 : 28}>{dots('Bag', b.ink, ink => set({ ink }))}{dots('Strap', b.strap, strap => set({ strap }))}</Row>
      </Col>
      <Col grow w={small ? screen.width : undefined} pad={small ? 20 : [48, 40]} gap={18} justify={small ? 'start' : 'center'}>
        <Text size={small ? 24 : 32} leading={1.28} weight={500}>{words}</Text>
        <Row gap={8} wrap><Button kind="primary" size="lg" icon="copy" onPress={() => { app.copy(words); app.notify('Copied for the desk') }}>Copy for the lost bag desk</Button></Row>
        <Col gap={8} pad={[0, 8]}>{write('mark', 'What tells it apart: a dent, a patch')}{write('inside', 'What is on top inside', 2)}{write('tag', 'Number on the bag tag')}<Row w="fill"><Text grow>Wheels</Text>
          <Stepper value={b.wheels} min={0} max={4} step={2} onChange={wheels => set({ wheels })} /></Row></Col>
        <Row wrap gap={8}>{bags.map(x => <Button key={x.id} kind={x === b ? 'primary' : 'outline'} onPress={() => setOn(x.id)}>{x.name}</Button>)}<Button kind="quiet" icon="plus" label="Another bag" onPress={make} /></Row>
        <Row w="fill" gap={8}><Input grow label="Name of this bag" value={b.name} onChange={name => set({ name })} />
          <Button kind="danger" h={small ? 44 : 36} icon="trash" label={`Delete ${b.name}`} onPress={() => bags.remove(b.id)} /></Row>
      </Col>
    </Row>
  )
}
