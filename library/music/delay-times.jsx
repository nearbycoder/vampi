export const page = { title: 'Delay times', icon: 'clock', about: 'Milliseconds for every note value, at any tempo', style: {
  dark: false, colors: { bg: '#d9d6cf', surface: '#e6e3dc', raised: '#c8c4bb', line: '#aaa59a', text: '#1d1f1c', muted: '#5c5b55', accent: '#e2501f', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'mono' }, sizes: { md: 15, sm: 13 }, radius: { control: 6, card: 10 } } }
export const samples = { './kept': [{ name: 'Glasshouse', bpm: 124 }, { name: 'Old Weather', bpm: 78 }, { name: 'Second Shift', bpm: 141 }] }
const VALUES = [[1, 'Whole'], [2, 'Half'], [4, 'Quarter'], [8, 'Eighth'], [16, '16th'], [32, '32nd'], [64, '64th']], KINDS = [['Straight', 1], ['Dotted', 1.5], ['Triplet', 2 / 3]], INK = '#1f2a1c', LCD = '#a9b89a'

export default function DelayTimes() {
  const kept = useRecords('./kept'), n = screen.narrow, Box = n ? Col : Row
  const [bpm, setBpm] = useSaved('bpm', 124)
  const [cell, setCell] = useSaved('cell', '8 1')
  const [hz, setHz] = useSaved('hz', false)
  const [typed, setTyped] = useState('')
  const [taps, setTaps] = useState([])
  const [name, setName] = useState('')
  const ms = (v, f) => 240000 / bpm / v * f, show = x => hz ? (1000 / x < 10 ? (1000 / x).toFixed(2) : (1000 / x).toFixed(1)) : x >= 100 ? String(Math.round(x)) : x.toFixed(1)
  const c0 = n ? 86 : 148, cw = n ? 92 : 176
  const [v, k] = cell.split(' ').map(Number), now1 = ms(v, KINDS[k][1]), set = b => { setBpm(Math.max(30, Math.min(300, Math.round(b * 10) / 10))); setTyped('') }
  const press = d => { const s = (typed + d).replace(/^0+/, '').slice(0, 5); if ((s.match(/\./g) ?? []).length > 1) return; setTyped(s); if (Number(s) >= 30 && Number(s) <= 300) setBpm(Number(s)) }
  const tap = () => { const t = [...taps.filter(x => now() - x < 6000), now()].slice(-8); setTaps(t.length > 1 && t.at(-1) - t.at(-2) > 2200 ? [now()] : t); if (t.length > 2) set(60000 * (t.length - 1) / (t.at(-1) - t[0])) }
  const add = () => { if (name.trim()) { kept.add({ name: name.trim(), bpm }); setName('') } }
  ;[...'0123456789'].forEach(d => useKey(d, () => press(d)))
  const Key = ({ children, onPress, hot, wide, label }) => <Col grow={wide ? 2 : 1} h={n ? 50 : 58} radius="control" align="center" justify="center" bg={hot ? 'accent' : '#3a3c39'} shadow={{ y: 3, blur: 0, color: hot ? '#9e3411' : '#191a18' }} press={{ opacity: 0.8 }} onPress={onPress} label={label ?? String(children)}><Text size={n ? 18 : 21} weight={600} color="#ffffff">{children}</Text></Col>
  return (
    <Box w="fill" minH={screen.height} gap={n ? 18 : 44} pad={n ? [12, 14] : [48, 40]} align={n ? 'start' : 'center'} justify="center">
      <Col w={n ? 'fill' : 380} gap={n ? 14 : 20} pad={n ? 14 : 24} bg="surface" radius={18} border="line" shadow={{ y: 14, blur: 30, color: '#00000024' }}>
        <Col w="fill" bg={LCD} radius={8} pad={n ? [14, 10] : [18, 16]} gap={0} border="#6f7a66" borderW={2}>
          <Row w="fill"><Text grow color={INK} size="sm" weight={600}>{KINDS[k][0]} {VALUES.find(x => x[0] === v)[1].toLowerCase()}</Text><Text color={INK} size="sm" weight={600}>{typed && Number(typed) !== bpm ? `${typed}_` : bpm} bpm</Text></Row>
          <Row w="fill" align="end" justify="end" gap={8}><Text mono weight={700} size={n ? 64 : 76} color={INK} leading={1.1}>{show(now1)}</Text><Text mono size={22} color={INK} leading={2}>{hz ? 'Hz' : 'ms'}</Text></Row>
        </Col>
        <Col w="fill" gap={n ? 9 : 11}>
          {['789', '456', '123'].map((r, i) => <Row key={r} w="fill" gap={n ? 9 : 11}>{[...r].map(d => <Key key={d} onPress={() => press(d)}>{d}</Key>)}{[<Key key="a" label="Half speed" onPress={() => bpm >= 60 && set(bpm / 2)}>/2</Key>, <Key key="b" label="Double speed" onPress={() => bpm <= 150 && set(bpm * 2)}>x2</Key>, <Key key="c" label="Show hertz" onPress={() => setHz(!hz)}>{hz ? 'ms' : 'Hz'}</Key>][i]}</Row>)}
          <Row w="fill" gap={n ? 9 : 11}><Key onPress={() => press('0')}>0</Key><Key label="Point" onPress={() => press('.')}>.</Key><Key hot wide onPress={tap}>Tap</Key></Row>
        </Col>
      </Col>
      <Col grow={!n} w={n ? 'fill' : undefined} gap={n ? 14 : 22}>
        <Col w="fill" gap={0}>
          <Row w="fill" pad={[0, 0, 8, 0]}><Text w={c0} color="muted">{hz ? 'Hertz' : 'Milliseconds'}</Text>{KINDS.map(([l]) => <Text key={l} w={cw} align="right" color="muted">{l}</Text>)}</Row>
          {VALUES.map(([val, l]) => <Row key={val} w="fill" border="line" borders="top"><Text w={c0} weight={600} size={n ? 'md' : 18}>{l}</Text>{KINDS.map(([, f], i) => { const id = `${val} ${i}`, on = id === cell; return <Row key={i} w={cw} h={n ? 44 : 54} justify="end" pad={[n ? 6 : 12, 0]} radius="control" bg={on ? 'text' : undefined} hover={{ bg: on ? 'text' : 'raised' }} onPress={() => { setCell(id); app.copy(show(ms(val, f))) }} label={`Copy ${l} ${KINDS[i][0]}`}><Text mono size={n ? 17 : 23} weight={on ? 700 : 400} color={on ? LCD : 'text'}>{show(ms(val, f))}</Text></Row> })}</Row>)}
        </Col>
        <Text size="sm" color="muted">Press a number to copy it. A short room before the reverb is often a 64th, {show(ms(64, 1))} {hz ? 'Hz' : 'ms'} here.</Text>
        <Row w="fill" gap={8} wrap>{kept.map(s => <Row key={s.id} gap={8} pad={[12, 0]} h={40} radius={20} bg={s.bpm === bpm ? 'text' : 'surface'} border="line" onPress={() => set(s.bpm)} label={`Use ${s.name}`}><Text color={s.bpm === bpm ? 'bg' : 'text'}>{s.name}, {s.bpm}</Text><Icon name="minus" size={14} color={s.bpm === bpm ? 'bg' : 'muted'} label={`Forget ${s.name}`} onPress={() => kept.remove(s.id)} /></Row>)}
          <Row gap={6}><Input w={150} placeholder={`Song at ${bpm}`} value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Keep this tempo" onPress={add} /></Row></Row>
      </Col>
    </Box>
  )
}
