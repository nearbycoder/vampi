export const page = { title: 'Harp positions', icon: 'music', about: 'Which harmonica to pick up, and which holes to play', style: {
  dark: true, colors: { bg: '#4a1220', surface: '#5b1a2a', raised: '#6d2536', line: '#8b4152', text: '#fbeee4', muted: '#d8a9a6', accent: '#f3d08a', onAccent: '#3b0d18' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { md: 15, sm: 13 }, radius: { control: 22, card: 14 } } }
const NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], BLOW = [0, 4, 7, 0, 4, 7, 0, 4, 7, 0], DRAW = [2, 7, 11, 2, 5, 9, 11, 2, 5, 9]
// How far each hole bends, in half steps: the low holes bend on the draw, the high ones on the blow.
const DOWN = [1, 2, 3, 1, 0, 1, 0, 0, 0, 0], UP = [0, 0, 0, 0, 0, 0, 0, 1, 1, 2]
const POSITIONS = [['First', 0, 'Folk and campfire tunes'], ['Second', 7, 'Blues, the usual choice'], ['Third', 2, 'Minor blues, sweeter'], ['Fourth', 9, 'Minor tunes'], ['Fifth', 4, 'Minor, dark'], ['Twelfth', 5, 'Bright, wide intervals']]
const SCALES = { Blues: [0, 3, 5, 6, 7, 10], 'Major five': [0, 2, 4, 7, 9], 'Minor five': [0, 3, 5, 7, 10], Major: [0, 2, 4, 5, 7, 9, 11], Minor: [0, 2, 3, 5, 7, 8, 10], Dorian: [0, 2, 3, 5, 7, 9, 10] }
export const samples = { './harps': ['C', 'D', 'G', 'A', 'Bb', 'F'].map(key => ({ key })) }

export default function HarpPositions() {
  const harps = useRecords('./harps'), n = screen.narrow
  const [song, setSong] = useSaved('song', 7)
  const [pos, setPos] = useSaved('position', 1)
  const [scale, setScale] = useSaved('scale', 'Blues')
  const own = new Set(harps.map(h => h.key)), harp = i => (song - POSITIONS[i][1] + 12) % 12, h = harp(pos), have = own.has(NOTES[h]), inside = v => SCALES[scale].includes((h + v - song + 24) % 12), root = v => (h + v) % 12 === song
  const turn = k => { const r = harps.find(x => x.key === k); if (r) harps.remove(r.id); else harps.add({ key: k }) }
  const count = [...BLOW, ...DRAW].filter(inside).length, bends = DRAW.flatMap((d, i) => Array.from({ length: DOWN[i] }, (_, b) => d - b - 1)).filter(inside).length
  const W = n ? 362 : Math.min(1120, screen.width - 80), cell = (W - (n ? 22 : 100)) / 10, x0 = n ? 11 : 50, box = n ? 31 : 52, up = 2 * (box * 0.72 + 5), body = n ? 84 : 104, H = up + box + 14 + body + 14 + box + 3 * (box * 0.72 + 5) + 4
  const Note = ({ x, y, v, bend }) => { const on = inside(v), r = root(v), h = bend ? box * 0.72 : box, w = cell - (n ? 4 : 12); return <><Rect x={x - w / 2} y={y} w={w} h={h} r={n ? 6 : 10} fill={r ? 'accent' : on ? bend ? '#c9606c' : '#fbeee4' : 'surface'} stroke={on ? undefined : 'line'} strokeW={on ? 0 : 1} /><Label x={x} y={y + h / 2 + 1} anchor="center" base="middle" size={n ? (bend ? 12 : 14) : bend ? 16 : 22} font="slab" weight={700} color={r ? 'onAccent' : on ? bend ? '#ffffff' : '#4a1220' : '#b98387'}>{NOTES[(h0(v)) % 12]}</Label></> }
  const h0 = v => h + v + 12
  return (
    <Col w="fill" minH={screen.height} gap={n ? 16 : 16} pad={n ? [14, 16] : [40, 20]} align="center" justify="center">
      <Row w={W} align="end" gap={12} wrap={n}><Col grow gap={0}><Text color="muted">{POSITIONS[pos][0]} position: {POSITIONS[pos][2].toLowerCase()}</Text><Text font="title" weight={700} size={n ? 30 : 44} leading={1.1}>In {NOTES[song]}, take the {NOTES[h]} harp</Text></Col>
        <Text color={have ? 'muted' : 'accent'} weight={600}>{have ? 'It is in your case' : 'Not in your case'}</Text></Row>
      <Draw w={W} h={H} label="The harmonica">
        {BLOW.map((v, i) => { const x = x0 + (i + 0.5) * cell, y = up; return <Fragment key={i}>{Array.from({ length: UP[i] }, (_, b) => <Note key={b} x={x} y={y - (b + 1) * (box * 0.72 + 5)} v={v - b - 1} bend />)}<Note x={x} y={y} v={v} /></Fragment> })}
        <Rect x={0} y={up + box + 14} w={W} h={body} r={n ? 16 : 30} fill={{ from: '#f4f6f8', to: '#8f979e' }} /><Rect x={n ? 5 : 26} y={up + box + 14 + body * 0.3} w={W - (n ? 10 : 52)} h={body * 0.4} r={5} fill="#22090f" />
        {BLOW.map((v, i) => { const x = x0 + (i + 0.5) * cell; return <Fragment key={i}><Rect x={x - cell * 0.36} y={up + box + 14 + body * 0.36} w={cell * 0.72} h={body * 0.28} r={3} fill="#4d2128" /><Label x={x} y={up + box + 14 + body * 0.17} anchor="center" base="middle" size={n ? 13 : 19} font="slab" weight={700} color="#3a4046">{String(i + 1)}</Label></Fragment> })}
        <Label x={n ? 16 : 44} y={up + box + 14 + body * 0.86} base="middle" size={n ? 12 : 16} weight={600} color="#33383d">Blow above, draw below</Label><Label x={W - (n ? 16 : 44)} y={up + box + 14 + body * 0.86} anchor="end" base="middle" size={n ? 15 : 24} font="slab" weight={700} color="#33383d">{NOTES[h]}</Label>
        {DRAW.map((v, i) => { const x = x0 + (i + 0.5) * cell, y = up + box + 28 + body; return <Fragment key={i}><Note x={x} y={y} v={v} />{Array.from({ length: DOWN[i] }, (_, b) => <Note key={b} x={x} y={y + box + 5 + b * (box * 0.72 + 5)} v={v - b - 1} bend />)}</Fragment> })}
      </Draw>
      <Text w={W} size="sm" color="muted">{count} plain notes and {bends} draw bends belong to the scale. Yellow is home, red is reached by bending.</Text>
      <Col w={W} gap={n ? 12 : 10}>
        <Grid cols={n ? 6 : 12} gap={6}>{NOTES.map((k, i) => <Col key={k} h={42} align="center" justify="center" radius="control" bg={i === song ? 'accent' : 'surface'} hover={{ bg: i === song ? 'accent' : 'raised' }} onPress={() => setSong(i)} label={`Song in ${k}`}><Text weight={700} color={i === song ? 'onAccent' : 'text'}>{k}</Text></Col>)}</Grid>
        <Row w="fill" gap={6} wrap>{POSITIONS.map(([name], i) => <Button key={name} kind={i === pos ? 'primary' : 'plain'} onPress={() => setPos(i)}>{`${name}, ${NOTES[harp(i)]}${own.has(NOTES[harp(i)]) ? '' : ' (none)'}`}</Button>)}</Row>
        <Row w="fill" gap={6} wrap>{Object.keys(SCALES).map(s => <Button key={s} kind={s === scale ? 'primary' : 'plain'} onPress={() => setScale(s)}>{s}</Button>)}</Row>
        <Row w="fill" gap={6} wrap><Text color="muted">In your case</Text>{NOTES.map(k => <Col key={k} w={n ? 42 : 40} h={34} align="center" justify="center" radius={6} bg={own.has(k) ? '#cfd5da' : undefined} border={own.has(k) ? '#cfd5da' : 'line'} onPress={() => turn(k)} label={`${own.has(k) ? 'Take out' : 'Add'} the ${k} harp`}><Text size="sm" weight={700} color={own.has(k) ? '#2b1016' : 'muted'}>{k}</Text></Col>)}</Row>
      </Col>
    </Col>
  )
}
