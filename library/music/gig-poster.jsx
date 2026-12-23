export const page = { title: 'Gig poster', icon: 'printer', about: 'Set a bill in wood type, two inks and one sheet', style: {
  dark: false, colors: { bg: '#cdc5b4', surface: '#ded7c8', raised: '#c0b7a4', line: '#a0967f', text: '#221d15', muted: '#5d5442', accent: '#221d15', onAccent: '#f2ead8' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 2, card: 0 } } }
const INKS = [['Red and blue', '#f2e8d2', '#d63a25', '#1d3f72'], ['Mustard', '#f7d774', '#2a1c10', '#c23a1d'], ['Night', '#16243b', '#f4e3bd', '#f0803c'], ['Rose', '#f6c9c0', '#1d3b33', '#c2243f'], ['Plain', '#f7f4ec', '#141414', '#8a8579']]
const FACES = { Wood: 'display', Heavy: 'black', Slab: 'slab', Elegant: 'didone', Script: 'script' }, CUTS = ['Star', 'Sun', 'Bars', 'Record', 'None']
export const samples = { './posters': [
  { main: 'The Lanterns', guest: 'with Marlow & Low Tide Club', room: 'Harbour Hall', day: 'Friday 12 March', time: 'Doors at eight', price: '12', ink: 0, face: 'Wood', cut: 'Star' },
  { main: 'Northbound', guest: 'one night only', room: 'The Boiler House', day: 'Saturday 3 April', time: 'From nine till late', price: '9', ink: 2, face: 'Heavy', cut: 'Sun' }, { main: 'Dora Quist Trio', guest: 'songs for a late table', room: 'Cafe Orchid', day: 'Sunday 18 April', time: 'Music at seven', price: '15', ink: 3, face: 'Elegant', cut: 'Record' } ] }
// How wide each face runs, as a part of its size, so that every line can be set to fill the measure.
const WIDE = { display: 0.46, black: 0.68, slab: 0.53, didone: 0.54, script: 0.52, condensed: 0.42 }
const fit = (text, face, wide, most) => Math.min(most, wide / Math.max(3, text.length) / WIDE[face])
const lines = main => { const w = main.split(' ').filter(Boolean); if (w.length < 2) return [main]; let best = [main], low = 99; for (let i = 1; i < w.length; i++) { const p = [w.slice(0, i).join(' '), w.slice(i).join(' ')], d = Math.max(p[0].length, p[1].length); if (d < low) { low = d; best = p } } return best }

function Sheet2({ p, wide }) {
  const [, paper, one, two] = INKS[p.ink], face = FACES[p.face], M = 260, words = lines(p.main.toUpperCase() === p.main || p.face === 'Script' || p.face === 'Elegant' ? p.main : p.main.toUpperCase()), sizes = words.map(w => fit(w, face, M, words.length > 1 ? 92 : 104)), top = 172 - sizes[0] * 0.1
  const Set = ({ text, y, face: f = 'condensed', most = 30, color = one, w = M, upper }) => <Label x={150} y={y} anchor="center" size={fit(text, f, w, most)} font={f} weight={f === 'condensed' ? 600 : f === 'slab' || f === 'didone' ? 700 : 400} color={color}>{upper ? text.toUpperCase() : text}</Label>
  let y = top; const base = words.map((_, i) => { y += sizes[i] * (i ? 1.02 : 0.92); return y })
  return (
    <Draw w={wide} h={wide * 1.5} view={[300, 450]} label="Poster">
      <Rect x={0} y={0} w={300} h={450} fill={paper} />
      {p.cut === 'Star' && <Poly closed fill={two} points={Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 26 : 64; return [150 + r * Math.sin(a), 92 - r * Math.cos(a)] })} />}
      {p.cut === 'Sun' && <>{Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI; return <Line key={i} x1={150 + 44 * Math.sin(a)} y1={90 - 44 * Math.cos(a)} x2={150 + (i % 2 ? 60 : 72) * Math.sin(a)} y2={90 - (i % 2 ? 60 : 72) * Math.cos(a)} stroke={two} strokeW={5} cap="butt" /> })}<Circle cx={150} cy={90} r={38} fill={two} /></>}
      {p.cut === 'Bars' && Array.from({ length: 13 }, (_, i) => <Rect key={i} x={20 + i * 20.4} y={92 - [20, 44, 30, 62, 40, 70, 52, 66, 34, 58, 26, 46, 22][i]} w={15} h={[20, 44, 30, 62, 40, 70, 52, 66, 34, 58, 26, 46, 22][i] * 1.05 + 54} fill={i % 3 ? two : one} />)}
      {p.cut === 'Record' && <>{[66, 56, 46, 36].map((r, i) => <Circle key={r} cx={150} cy={90} r={r} fill={i ? undefined : two} stroke={paper} strokeW={i ? 1.2 : 0} />)}<Circle cx={150} cy={90} r={22} fill={paper} /><Circle cx={150} cy={90} r={4} fill={two} /></>}
      {p.cut === 'None' && <Rect x={20} y={22} w={260} h={128} fill={two} />}
      {words.map((w, i) => <Label key={i} x={150} y={base[i]} anchor="center" size={sizes[i]} font={face} weight={p.face === 'Slab' || p.face === 'Elegant' ? 700 : 400} color={one}>{w}</Label>)}
      <Set text={p.guest} y={y + 24} most={19} color={two} />
      <Rect x={20} y={y + 34} w={260} h={3} fill={one} />
      <Set text={p.day} y={390} face="display" most={34} upper />
      <Rect x={20} y={400} w={260} h={34} fill={one} /><Label x={29} y={422} size={fit(p.room, 'condensed', 130, 17)} font="condensed" weight={700} color={paper}>{p.room}</Label><Label x={271} y={422} anchor="end" size={fit(p.time, 'condensed', 100, 15)} font="condensed" weight={600} color={paper}>{p.time}</Label>
      {!!p.price && <><Circle cx={260} cy={40} r={25} fill={one} /><Label x={260} y={41} anchor="center" base="middle" size={p.price.length > 2 ? 17 : 24} font="display" color={paper}>{'$' + p.price}</Label></>}
    </Draw>
  )
}
export default function GigPoster() {
  const posters = useRecords('./posters'), n = screen.narrow, Box = n ? Col : Row
  const [open, setOpen] = useSaved('open', 's1')
  const p = posters.get(open) ?? posters[0], put = f => posters.put(p.id, f)
  const fresh = () => setOpen(posters.add({ ...samples['./posters'][0], main: 'Your Band', guest: 'and friends', ink: posters.length % 5 }))
  const Pick = ({ k, all }) => <Row w="fill" gap={5} wrap>{all.map(v => <Row key={v} h={n ? 40 : 34} pad={[12, 0]} bg={p[k] === v ? 'text' : 'surface'} onPress={() => put({ [k]: v })}><Text weight={600} color={p[k] === v ? 'surface' : 'text'}>{v}</Text></Row>)}</Row>
  if (!p) return <Col w="fill" minH={screen.height} justify="center"><Empty icon="printer" title="The press is empty" action={<Button kind="primary" onPress={fresh}>Set a poster</Button>} /></Col>
  return (
    <Box w="fill" minH={screen.height} gap={n ? 20 : 64} pad={n ? [14, 18] : [64, 0]} align="center">
      <Col w="hug" shadow={{ y: 10, blur: 30, color: '#00000050' }}><Sheet2 p={p} wide={n ? 340 : 474} /></Col>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 16 : 22}>
        <Input label="Top of the bill" value={p.main} onChange={main => put({ main: main.slice(0, 28) })} h={56} size={26} font="condensed" weight={700} />
        <Grid cols={2} gap={8}>{[['guest', 'Support'], ['day', 'Day'], ['room', 'Room'], ['time', 'Time'], ['price', 'Price']].map(([k, l]) => <Input key={k} label={l} placeholder={l} value={p[k]} onChange={v => put({ [k]: v.slice(0, 34) })} />)}</Grid>
        <Pick k="face" all={Object.keys(FACES)} /><Pick k="cut" all={CUTS} />
        <Row w="fill" gap={8}>{INKS.map(([name, paper, a, b], i) => <Col key={name} grow h={52} bg={paper} border={p.ink === i ? 'text' : 'line'} borderW={p.ink === i ? 3 : 1} justify="end" onPress={() => put({ ink: i })} label={name} tip={name}><Row w="fill" gap={0}><Col grow h={18} bg={a} /><Col grow h={18} bg={b} /></Row></Col>)}</Row>
        <Row w="fill" gap={10} align="end">{posters.slice(0, n ? 4 : 5).map(x => <Col key={x.id} w="hug" pad={3} border={x.id === p.id ? 'text' : 'line/0'} borderW={2} onPress={() => setOpen(x.id)} label={x.main}><Sheet2 p={x} wide={n ? 50 : 64} /></Col>)}<Button icon="plus" kind="primary" label="New poster" onPress={fresh} /><Button icon="trash" label="Remove poster" onPress={() => posters.remove(p.id)} /></Row>
      </Col>
    </Box>
  )
}
