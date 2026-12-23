export const page = { title: 'Brick letters', icon: 'keyboard', about: 'An alphabet from five shapes', style: {
  dark: false, colors: { bg: '#ffcf33', surface: '#ffe07a', raised: '#ffdb61', line: '#b98f0b', text: '#17130a', muted: '#5e4a0a', accent: '#17130a', onAccent: '#ffcf33' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 } }

const C = 4, R = 6
const PIECE = { '.': '', f: 'M0 0h1v1h-1Z', a: 'M0 0h1A1 1 0 0 1 0 1Z', b: 'M0 0h1v1A1 1 0 0 1 0 0Z', c: 'M1 0v1h-1A1 1 0 0 1 1 0Z', d: 'M0 0v1h1A1 1 0 0 0 0 0Z' }
// Six rows of four, from the top.
const FIRST = {
  A: 'cffdf..fffffffff f..ff..f', B: 'fffdf..ffffaf..df..ffffa', C: 'cffff...f...f...f...bfff', D: 'fffdf..ff..ff..ff..ffffa', E: 'fffff...fff.f...f...ffff', G: 'cffff...f...f.fff..fbfff', I: 'ff..ff..ff..ff..ff..ff..', K: 'f.cffcfaffa.ffd.fbfdf.bf', L: 'f...f...f...f...f...ffff', M: 'fdcffffffbaff..ff..ff..f',
  N: 'fd.fffdffbfff.bff..ff..f', O: 'cffdf..ff..ff..ff..fbffa', P: 'fffdf..ff..ffffaf...f...', R: 'fffdf..ff..ffffaffd.f.bd', S: 'cffff...bffd...f...ffffa', T: 'ffffffff.ff..ff..ff..ff.', U: 'f..ff..ff..ff..ff..fbffa', V: 'f..ff..ff..ff..fbdcabffa', X: 'f..fbdcabffacffdcabdf..f', Y: 'f..ff..fbffa.ff..ff..ff.',
}
const fresh = Object.fromEntries(Object.entries(FIRST).map(([k, v]) => [k, v.replace(' ', '').slice(0, C * R).padEnd(C * R, '.')]))
const shift = (d, x, y) => d.replace(/([MA])([^A-Za-z]+)/g, (_, k, v) => { const q = v.match(/-?[\d.]+/g).map(Number); q[q.length - 2] += x; q[q.length - 1] += y; return k + q.join(' ') })
const pathOf = (px, ox = 0) => [...px].map((c, i) => shift(PIECE[c] ?? '', ox + i % C, Math.floor(i / C))).join('')
const wideOf = px => { let w = 0; for (let i = 0; i < px.length; i++) if (px[i] !== '.') w = Math.max(w, i % C + 1); return w || 2 }

export default function BrickLetters() {
  const [abc, setAbc] = useSaved('letters', fresh)
  const [words, setWords] = useSaved('words', 'PAPER BOAT')
  const [on, setOn] = useSaved('on', 'A')
  const [piece, setPiece] = useState('f')
  const [gap, setGap] = useSaved('gap', 0.35)
  const [past, setPast] = useState([])
  const slim = screen.narrow, px = abc[on] ?? '.'.repeat(C * R), text = words.toUpperCase().trim() || 'ABC', lines = slim || text.length > 18 ? text.split(/\s+/).slice(0, 3) : [text], all = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const put = next => { setPast(p => [...p.slice(-40), abc]); setAbc({ ...abc, [on]: next }) }
  const lay = e => {
    if (e.phase === 'end') return
    const i = Math.max(0, Math.min(R - 1, Math.floor(e.y / e.h * R))) * C + Math.max(0, Math.min(C - 1, Math.floor(e.x / e.w * C)))
    if (px[i] !== piece) { if (e.phase !== 'move') setPast(p => [...p.slice(-40), abc]); setAbc(a => { const q = a[on] ?? '.'.repeat(C * R); return { ...a, [on]: q.slice(0, i) + piece + q.slice(i + 1) } }) }
  }
  const rows = lines.map(l => { let x = 0, d = ''; for (const c of l) { const g = abc[c]; if (g) { d += pathOf(g, x); x += wideOf(g) + gap } else x += 2 } return { d, w: Math.max(1, x - gap) } }), widest = Math.max(...rows.map(r => r.w))
  const wide = slim ? screen.width - 32 : screen.width - 96, high = slim ? 210 : 260, u = Math.min(wide / widest, high / (rows.length * (R + 0.8) - 0.8))
  const title = <Draw w={wide} h={Math.max(40, u * (rows.length * (R + 0.8) - 0.8))} view={[wide / u, rows.length * (R + 0.8) - 0.8]} label={`Set: ${lines.join(' ')}`}>{rows.map((r, i) => <Path key={i} d={r.d.replace(/([MA])([^A-Za-z]+)/g, (_, k, v) => { const q = v.match(/-?[\d.]+/g).map(Number); q[q.length - 1] += i * (R + 0.8); return k + q.join(' ') })} fill="text" />)}</Draw>
  const editor = (
    <Row w="hug" gap={14} align="start">
      <Draw w={slim ? 208 : 240} h={slim ? 312 : 360} view={[C, R]} bg="surface" label={`Letter ${on}. Drag to lay bricks`} cursor="crosshair" onPress={lay} onDrag={lay}><Path d={pathOf(px)} fill="text" /><Path d={Array.from({ length: C + 1 }, (_, i) => `M${i} 0V${R}`).join('') + Array.from({ length: R + 1 }, (_, i) => `M0 ${i}H${C}`).join('')} stroke="line" strokeW={0.02} /></Draw>
      <Col w="hug" gap={slim ? 5 : 8}>{Object.keys(PIECE).map(k => <Col key={k} w={slim ? 44 : 50} h={slim ? 44 : 50} align="center" justify="center" bg={piece === k ? 'accent' : 'surface'} label={k === '.' ? 'Take away' : `Brick ${k}`} onPress={() => setPiece(k)}>{k === '.' ? <Icon name="close" color={piece === k ? 'onAccent' : 'text'} /> : <Draw w={24} h={24} view={[1, 1]}><Path d={PIECE[k]} fill={piece === k ? 'onAccent' : 'text'} /></Draw>}</Col>)}</Col>
    </Row>
  )
  const drawer = (
    <Col w="fill" gap={18}>
      <Grid cols={slim ? 7 : 9} gap={slim ? 5 : 8}>{[...all].map(l => <Stack key={l} h={slim ? 56 : 66} bg={on === l ? 'accent' : 'surface'} align="center" justify="center" label={`Letter ${l}`} onPress={() => setOn(l)}>{abc[l] ? <Draw w={slim ? 26 : 32} h={slim ? 39 : 48} view={[C, R]}><Path d={pathOf(abc[l], (C - wideOf(abc[l])) / 2)} fill={on === l ? 'onAccent' : 'text'} /></Draw> : <Text size={18} weight={500} color={on === l ? 'onAccent' : 'muted'}>{l}</Text>}</Stack>)}</Grid>
      <Row w="fill" gap={16} wrap={slim}><Text size="sm" weight={600}>Space between</Text><Col grow minW={130}><Slider label="Space between letters" min={0} max={1.5} step={0.05} value={gap} onChange={setGap} /></Col><Text size="sm" weight={600}>{`${all.split('').filter(l => abc[l]).length} of 26 drawn`}</Text></Row>
      <Row w="fill" gap={8}><Button icon="undo" off={!past.length} onPress={() => { setAbc(past.at(-1)); setPast(past.slice(0, -1)) }}>Undo</Button><Button onPress={() => put('.'.repeat(C * R))}>Empty this letter</Button>{FIRST[on] && !slim && <Button onPress={() => put(fresh[on])}>As it was</Button>}</Row>
    </Col>
  )
  const entry = <Entry value={words} label="Words to set" placeholder="Words to set" size={slim ? 18 : 20} weight={600} onChange={setWords} border="text" borderW={2} pad={[12, 9]} w={slim ? undefined : 304} />
  if (slim) return <Col w="fill" gap={20} pad={[16, 20]} align="center">{title}{entry}{editor}{drawer}</Col>
  return <Col w="fill" minH={screen.height} gap={26} pad={[48, 36]} justify="between">{title}<Row w="fill" gap={56} align="end">{editor}<Col grow gap={22}>{entry}{drawer}</Col></Row></Col>
}
