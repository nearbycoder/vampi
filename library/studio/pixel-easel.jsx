export const page = { title: 'Pixel easel', icon: 'grid', about: 'Sixteen by sixteen, one square at a time', style: {
  dark: false, colors: { bg: '#e4e5e1', surface: '#f7f7f4', raised: '#ffffff', line: '#c6c8c1', text: '#1b1d1f', muted: '#62665f', accent: '#2b50d8', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'pixel' }, radius: { control: 3, card: 3 } } }

const N = 16
const INKS = { k: '#22202b', w: '#fdfaf1', r: '#d6394a', o: '#e9803a', y: '#f4c64f', l: '#9ccb62', g: '#3d8a53', t: '#2b7f8c', b: '#3f63c9', v: '#6d4a92', p: '#efa3ac', f: '#ecd3ad', n: '#8a5a3c', s: '#a9b0b8' }
export const samples = { './sprites': [
  { name: 'Toadstool', px: '.....................kkkkkk........kkrrrrrrkk.....krrrwwrrrrrk....krrwwwwrrrrk...krrrwwwwrrwwrk..krrrrwwrrrwwrk..kwwrrrrrrrrrrk..kwwrrrwwwrrrrk...kkrrwwwwrrkk.....kkkkkkkkkk.......kffffffk........kfkffkfk........kffffffk.........kkkkkk.....................' },
  { name: 'Cactus', px: '......kkkk...........kglggk..........kglggk.kk...kk..kglggkkgk..kggk.kglggkkgk..kglk.kglggkggk..kglkkkglggggk...kgggggglgggk.....kkkkkglggk..........kglggk.......kkkkkkkkkkkk....kooooooooook....kkkkkkkkkkkk.....kooooooook......kooooooook.......kkkkkkkk....' },
  { name: 'Mug', px: '....s..s.............s..s...........s..s.........................kkkkkkkkkk......kbbbbbbbbk......kbwbbbbbbkkkk...kbwbbbbbbkbbk...kbwbbbbbbk.kbk..kbbbbbbbbk.kbk..kbbbbbbbbkkbk...kbbbbbbbbkkk....kbbbbbbbbk.......kkkkkkkk......nnnnnnnnnnnnnn..................' },
] }

const EMPTY = '.'.repeat(N * N)
// One path for each ink, so a sprite is a few shapes and not 256.
const shapes = px => {
  const by = {}
  for (let i = 0; i < px.length; i++) if (INKS[px[i]]) by[px[i]] = (by[px[i]] ?? '') + `M${i % N} ${Math.floor(i / N)}h1.02v1.02h-1.02z`
  return Object.entries(by)
}
const Sprite = ({ px, size, children, ...rest }) => (
  <Draw w={size} h={size} view={[N, N]} {...rest}>{shapes(px).map(([c, d]) => <Path key={c} d={d} fill={INKS[c]} />)}{children}</Draw>
)
const flood = (px, at, ink) => {
  const a = [...px], from = a[at], next = [at]
  if (from === ink) return px
  while (next.length) {
    const i = next.pop(), x = i % N
    if (a[i] !== from) continue
    a[i] = ink
    if (x > 0) next.push(i - 1)
    if (x < N - 1) next.push(i + 1)
    if (i >= N) next.push(i - N)
    if (i < N * N - N) next.push(i + N)
  }
  return a.join('')
}

export default function PixelEasel() {
  const sprites = useRecords('./sprites')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [ink, setInk] = useSaved('ink', 'r')
  const [tool, setTool] = useState('brush')
  const [mirror, setMirror] = useSaved('mirror', false)
  const [past, setPast] = useState([])
  const last = useRef(null)
  const sprite = sprites.get(openId) ?? sprites[0]
  const px = sprite?.px ?? EMPTY, slim = screen.narrow, size = slim ? 352 : 576
  const save = next => { if (next !== px && sprite) sprites.put(sprite.id, { px: next }) }
  const keep = () => setPast(p => [...p.slice(-40), { id: sprite.id, px }])
  const undo = () => { const p = past.at(-1); if (p) { sprites.put(p.id, { px: p.px }); setOpenId(p.id); setPast(past.slice(0, -1)) } }
  const paint = e => {
    if (!sprite) return
    const x = Math.max(0, Math.min(N - 1, Math.floor(e.x / e.w * N))), y = Math.max(0, Math.min(N - 1, Math.floor(e.y / e.h * N)))
    if (!e.phase || e.phase === 'start') { keep(); last.current = null }
    if (tool === 'fill') { if (e.phase !== 'move') save(flood(px, y * N + x, ink)); return }
    const [fx, fy] = last.current ?? [x, y], a = [...px], n = Math.max(Math.abs(x - fx), Math.abs(y - fy), 1)
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(fx + (x - fx) * i / n), cy = Math.round(fy + (y - fy) * i / n)
      for (const q of mirror ? [cx, N - 1 - cx] : [cx]) a[cy * N + q] = tool === 'rubber' ? '.' : ink
    }
    last.current = e.phase === 'end' ? null : [x, y]
    save(a.join(''))
  }
  const add = () => { setOpenId(sprites.add({ name: `Sprite ${sprites.length + 1}`, px: EMPTY })) }
  const remove = () => { sprites.remove(sprite.id); setOpenId(sprites.find(s => s.id !== sprite.id)?.id) }
  useKey('mod+z', undo)
  const Tool = ({ id, icon, name }) => <Button icon={icon} label={name} tip={name} kind={tool === id ? 'primary' : 'plain'} onPress={() => setTool(id)} />
  const tools = <>
    <Tool id="brush" icon="brush" name="Brush" /><Tool id="fill" icon="drop" name="Fill" /><Tool id="rubber" icon="minus" name="Rubber" />
    <Button icon="columns" label="Mirror" tip="Mirror left and right" kind={mirror ? 'primary' : 'plain'} onPress={() => setMirror(!mirror)} />
    <Button icon="undo" label="Undo" off={!past.length} onPress={undo} />
  </>
  const swatches = (
    <Grid cols={7} gap={6}>
      {Object.entries(INKS).map(([c, hex]) => <Col key={c} h={slim ? 40 : 30} bg={hex} radius={3} border={ink === c ? 'text' : 'line'} borderW={ink === c ? 3 : 1} label={`Ink ${hex}`} onPress={() => { setInk(c); if (tool === 'rubber') setTool('brush') }} />)}
    </Grid>
  )
  const canvas = sprite ? (
    <Sprite px={px} size={size} bg="#ffffff" cursor="crosshair" label="Canvas" onPress={paint} onDrag={paint}>
      {Array.from({ length: N - 1 }, (_, i) => <Path key={i} d={`M${i + 1} 0V${N}M0 ${i + 1}H${N}`} stroke={i === 7 ? '#1b1d1f55' : '#1b1d1f1c'} strokeW={i === 7 ? 0.04 : 0.025} />)}
    </Sprite>
  ) : <Col w={size} h={size} bg="surface" justify="center"><Empty icon="grid" title="The shelf is empty" action={<Button kind="primary" onPress={add}>Start a sprite</Button>} /></Col>
  const shelf = (
    <Grid cols={slim ? 4 : 3} gap={8}>
      <Col minH={82} align="center" justify="center" border="line" radius="card" label="New sprite" onPress={add}><Icon name="plus" color="muted" /></Col>
      {sprites.map(s => (
        <Col key={s.id} align="center" gap={6} pad={[4, 8]} bg={s.id === sprite?.id ? 'raised' : undefined} border={s.id === sprite?.id ? 'text' : 'line'} radius="card" label={`Open ${s.name}`} onPress={() => setOpenId(s.id)}>
          <Sprite px={s.px} size={48} /><Text size="xs" lines={1}>{s.name}</Text>
        </Col>
      ))}
    </Grid>
  )
  const info = sprite && <>
    <Row w="fill" gap={8}><Entry grow value={sprite.name} label="Name" size={slim ? 15 : 17} font="title" onChange={name => sprites.put(sprite.id, { name })} /><Button kind="quiet" icon="trash" label="Delete sprite" onPress={remove} /></Row>
    <Row gap={18} align="end">{[16, 32, 64].map(z => <Col key={z} gap={6} align="center"><Sprite px={px} size={z} /><Text size="xs" color="muted">{z}</Text></Col>)}
      <Text size="sm" color="muted">{`${[...px].filter(c => c !== '.').length} squares\n${new Set(px.replaceAll('.', '')).size} inks`}</Text></Row>
  </>
  if (slim) return <Col w="fill" align="center" gap={14} pad={[19, 18]}>{info}{canvas}<Row w="fill" justify="between">{tools}</Row>{swatches}{shelf}</Col>
  return (
    <Row w="fill" minH={screen.height} justify="center" gap={28} pad={28} align="center">
      <Col w="hug" gap={8}>{tools}</Col>
      <Col w="hug" border="text" borderW={2} shadow={{ x: 8, y: 8, blur: 0, color: '#c6c8c1' }}>{canvas}</Col>
      <Col w={272} h={580} gap={26}>{info}{swatches}<Col h={1} bg="line" />{shelf}</Col>
    </Row>
  )
}
