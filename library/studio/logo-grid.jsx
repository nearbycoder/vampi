export const page = { title: 'Mark', icon: 'layers', about: 'Logos from squares and quarter circles', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f2f2f2', line: '#dcdcdc', text: '#0a0a0a', muted: '#6a6a6a', accent: '#0a0a0a', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 0, card: 0 } } }

const N = 4
// Each letter is a piece on a square of 1: nothing, full, a quarter circle by its corner, or a round dot.
const PIECES = { '.': '', f: 'M0 0h1v1h-1Z', a: 'M0 0h1A1 1 0 0 1 0 1Z', b: 'M0 0h1v1A1 1 0 0 1 0 0Z', c: 'M1 0v1h-1A1 1 0 0 1 1 0Z', d: 'M0 0v1h1A1 1 0 0 0 0 0Z', o: 'M0 .5A.5 .5 0 0 1 1 .5A.5 .5 0 0 1 0 .5Z' }
const ORDER = Object.keys(PIECES)
export const samples = { './marks': [
  { name: 'Northwick', px: 'cffdfabffdcfbffa', ink: '#0a0a0a' }, { name: 'Halden Ferry', px: 'cdcdffffbaba.oo.', ink: '#1649c9' }, { name: 'Orchard Press', px: '.cd.cffdbffa.ba.', ink: '#c4372b' }, { name: 'Leaf & Row', px: 'fd.cbfcf.ffafbf.', ink: '#1e6b46' },
] }
const INKS = ['#0a0a0a', '#1649c9', '#c4372b', '#1e6b46', '#e8a317', '#6d3fa0']
const shift = (d, x, y) => d.replace(/([MLA])([^A-Za-z]+)/g, (_, k, v) => { const n = v.match(/-?[\d.]+/g).map(Number); n[n.length - 2] += x; n[n.length - 1] += y; return k + n.join(' ') })
const pathOf = px => [...px].map((c, i) => shift(PIECES[c] ?? '', i % N, Math.floor(i / N))).join('')
const Mark = ({ px, size, ink = '#0a0a0a', x, y }) => <Draw w={size} h={size} view={[N, N]} x={x} y={y}><Path d={pathOf(px)} fill={ink} stroke={ink} strokeW={0.012} /></Draw>

export default function MarkMaker() {
  const marks = useRecords('./marks')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [piece, setPiece] = useSaved('piece', 'next')
  const [lines, setLines] = useSaved('lines', true)
  const slim = screen.narrow, m = marks.get(openId) ?? marks[0], size = slim ? 326 : 512
  const add = () => setOpenId(marks.add({ name: 'New mark', px: '.'.repeat(N * N), ink: INKS[marks.length % INKS.length] }))
  if (!m) return <Col w="fill" h={screen.height} justify="center"><Empty icon="layers" title="No marks yet" action={<Button kind="primary" onPress={add}>Draw one</Button>} /></Col>
  const save = f => marks.put(m.id, f), cell = e => Math.min(N - 1, Math.max(0, Math.floor(e.y / e.h * N))) * N + Math.min(N - 1, Math.max(0, Math.floor(e.x / e.w * N)))
  const lay = (i, c) => save({ px: m.px.slice(0, i) + c + m.px.slice(i + 1) })
  const press = e => { const i = cell(e); lay(i, piece === 'next' ? ORDER[(ORDER.indexOf(m.px[i]) + 1) % ORDER.length] : piece) }
  const turn = () => save({ px: [...m.px].map((_, i) => { const x = i % N, y = Math.floor(i / N), c = m.px[(N - 1 - x) * N + y]; return { a: 'b', b: 'c', c: 'd', d: 'a' }[c] ?? c }).join('') })
  const flip = () => save({ px: [...m.px].map((_, i) => { const x = i % N, y = Math.floor(i / N), c = m.px[y * N + N - 1 - x]; return { a: 'b', b: 'a', c: 'd', d: 'c' }[c] ?? c }).join('') })
  const sheet = (
    <Draw w={size + 40} h={size + 40} view={[N + 0.6, N + 0.6]} label="Grid">
      {lines && <Path d={Array.from({ length: N + 1 }, (_, i) => `M${i + 0.3} 0V${N + 0.6}M0 ${i + 0.3}H${N + 0.6}`).join('') + `M.3 .3L${N + 0.3} ${N + 0.3}M${N + 0.3} .3L.3 ${N + 0.3}`} stroke="line" strokeW={0.008} />}
      {lines && [[2, 2, 2], [2, 2, 1], [1, 1, 1], [3, 1, 1], [1, 3, 1], [3, 3, 1]].map(([x, y, r], i) => <Circle key={i} cx={x + 0.3} cy={y + 0.3} r={r} stroke="#e4572e" strokeW={0.008} opacity={0.6} />)}
    </Draw>
  )
  const board = (
    <Stack w={size + 40} h={size + 40}>
      {sheet}<Draw x={20 * (size + 40) / (N + 0.6) / (size / N) * 1.3} y={0} w={0} h={0} />
      <Draw x={(size + 40) * 0.3 / (N + 0.6)} y={(size + 40) * 0.3 / (N + 0.6)} w={(size + 40) * N / (N + 0.6)} h={(size + 40) * N / (N + 0.6)} view={[N, N]} label="Mark. Press a square to change it" onPress={press}><Path d={pathOf(m.px)} fill={m.ink} opacity={lines ? 0.9 : 1} /></Draw>
    </Stack>
  )
  const pieces = (
    <Row w={slim ? 'fill' : 'hug'} gap={slim ? 4 : 8} justify="between">
      <Col w={slim ? 38 : 44} h={44} align="center" justify="center" border={piece === 'next' ? 'text' : 'line'} borderW={piece === 'next' ? 2 : 1} label="Each press gives the next piece" tip="Each press gives the next piece" onPress={() => setPiece('next')}><Icon name="repeat" /></Col>
      {ORDER.map(c => <Col key={c} w={slim ? 38 : 44} h={44} align="center" justify="center" border={piece === c ? 'text' : 'line'} borderW={piece === c ? 2 : 1} label={c === '.' ? 'Nothing' : `Piece ${c}`} onPress={() => setPiece(c)}>{c === '.' ? <Icon name="close" size={14} color="muted" /> : <Draw w={22} h={22} view={[1, 1]}><Path d={PIECES[c]} fill="text" /></Draw>}</Col>)}
    </Row>
  )
  const uses = (
    <Grid cols={2} gap={0}>
      <Col h={slim ? 130 : 168} align="center" justify="center" gap={12} border="line" borders="tlb"><Mark px={m.px} size={slim ? 40 : 48} ink={m.ink} /><Text size={slim ? 17 : 20} weight={600} lines={1} track={-0.3}>{m.name || 'Name'}</Text></Col>
      <Row h={slim ? 130 : 168} justify="center" gap={12} bg={m.ink} pad={12}><Mark px={m.px} size={slim ? 24 : 30} ink="#ffffff" /><Text size={slim ? 15 : 18} weight={600} color="#ffffff" lines={1}>{m.name || 'Name'}</Text></Row>
      <Row h={slim ? 130 : 168} justify="center" align="end" gap={16} pad={[0, 0, slim ? 46 : 62, 0]} border="line" borders="lb">{[48, 32, 20, 12].map(z => <Mark key={z} px={m.px} size={z} ink={m.ink} />)}</Row>
      <Draw w="fill" h={slim ? 130 : 168} bg={m.ink + '1c'}>{({ w, h }) => { const s = 15, q = s * N + 14, d = pathOf(m.px).replace(/([MLAhvHV])([^A-Za-z]+)/g, (_, k, v) => k + v.match(/-?[\d.]+/g).map((n, i) => (k === 'A' && i > 1 && i < 5 ? n : +(n * s).toFixed(2))).join(' ')); return Array.from({ length: Math.ceil(w / q) * Math.ceil(h / q) }, (_, i) => { const cols = Math.ceil(w / q); return <Path key={i} fill={m.ink} d={shift(d, (i % cols) * q + 8, Math.floor(i / cols) * q + 8)} /> }) }}</Draw>
    </Grid>
  )
  const shelf = <Row w="fill" gap={slim ? 12 : 18} wrap><Col w={44} h={44} border="text" align="center" justify="center" label="New mark" onPress={add}><Icon name="plus" /></Col>{marks.map(k => <Col key={k.id} gap={6} pad={[0, 0, 4, 0]} border={k.id === m.id ? 'text' : '#ffffff'} borders="b" borderW={2} label={`Open ${k.name}`} onPress={() => setOpenId(k.id)}><Mark px={k.px} size={36} ink={k.ink} /></Col>)}</Row>
  const panel = (
    <Col grow={!slim} gap={slim ? 18 : 22}>
      <Row w="fill"><Entry grow value={m.name} label="Name" size={slim ? 26 : 34} weight={600} onChange={name => save({ name })} /><Button kind="quiet" icon="trash" label="Delete mark" onPress={() => marks.remove(m.id)} /></Row>
      <Row w="fill" gap={8} wrap>{INKS.map(c => <Col key={c} w={slim ? 34 : 28} h={slim ? 34 : 28} radius={17} bg={c} border="#ffffff" borderW={m.ink === c ? 3 : 0} shadow={m.ink === c ? { y: 0, blur: 0, spread: 2, color: c } : null} label={`Ink ${c}`} onPress={() => save({ ink: c })} />)}<Space />
        <Button kind="quiet" icon="refresh" label="Turn" tip="Turn" onPress={turn} /><Button kind="quiet" icon="repeat" label="Mirror" tip="Mirror" onPress={flip} /><Button kind={lines ? 'plain' : 'quiet'} icon="grid" label="Construction lines" onPress={() => setLines(!lines)} /></Row>
      {uses}{shelf}
    </Col>
  )
  return slim ? <Col w="fill" gap={16} pad={[12, 10]} align="center">{board}{pieces}{panel}</Col> : <Row w="fill" minH={screen.height} pad={[44, 28]} gap={52} align="center"><Col w="hug" gap={20} align="center">{board}{pieces}</Col>{panel}</Row>
}
