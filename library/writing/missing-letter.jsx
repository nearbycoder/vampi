export const page = { title: 'Missing key', icon: 'keyboard', about: 'Write a paragraph without one letter of the alphabet', style: {
  dark: false, colors: { bg: '#17a398', surface: '#fff6e0', raised: '#128277', line: '#0d5f57', text: '#062b28', muted: '#0a4540', accent: '#ff5e3a', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 12, card: 16 } } }
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
// How often each letter turns up in English, in hundredths.
const RATE = { e: 12.7, t: 9.1, a: 8.2, o: 7.5, i: 7, n: 6.7, s: 6.3, h: 6.1, r: 6, d: 4.3, l: 4, c: 2.8, u: 2.8, m: 2.4, w: 2.4, f: 2.2, g: 2, y: 2, p: 1.9, b: 1.5, v: 1, k: 0.8, j: 0.2, x: 0.2, q: 0.1, z: 0.1 }
export const samples = { './texts': [
  { id: 'e', text: 'It is dusk. Our boat drifts past a mill, a barn, a dog asking for nothing. I row as if rowing was a kind of thinking, and all I think is: this, and this, and this.' },
  { id: 't', text: 'Rain all morning. I moved a chair near her window and read aloud. She fell asleep once we reached page nine.' } ] }

function Key({ k, gone, used, most, w, h, onPress }) {
  const deep = used ? 0.16 + 0.84 * used / most : 0
  return gone ? (
    <Stack w={w} h={h} radius={12} bg="line" align="center" justify="center" onPress={onPress} label={`${k}, missing`}><Text size={w * 0.36} weight={800} color="#8fd8cf">{k}</Text></Stack>
  ) : (
    <Stack w={w} h={h} radius={12} bg="#e2cfa3" onPress={onPress} label={`Take away ${k}`} tip={`${used} used`} hover={{ bg: '#d3bd8a' }}>
      <Stack x={0} y={0} w={w} h={h - 6} radius={12} bg="surface" align="center" justify="center" clip>
        <Col x={0} y={(h - 6) * (1 - deep)} w={w} h={(h - 6) * deep} bg="#ffc93c" motion="spring" />
        <Text size={Math.max(17, w * 0.34)} weight={700}>{k}</Text>
      </Stack>
    </Stack>
  )
}
export default function MissingKey() {
  const texts = useRecords('./texts')
  const [gone, setGone] = useSaved('gone', 'e')
  const [slip, setSlip] = useState('')
  const text = texts.get(gone)?.text ?? '', low = text.toLowerCase().normalize('NFD'), count = k => low.split(k).length - 1, words = text.split(/\s+/).filter(Boolean).length
  const letters = low.replace(/[^a-z]/g, '').length, dodged = Math.round(letters / Math.max(1, 100 - RATE[gone]) * RATE[gone]), used = Object.fromEntries(Object.keys(RATE).map(k => [k, count(k)])), most = Math.max(1, ...Object.values(used))
  // The key is gone: a word that needs it never reaches the page.
  const write = v => {
    if (!v.toLowerCase().normalize('NFD').includes(gone)) { setSlip(''); return texts.put(gone, { text: v }) }
    setSlip(v.split(/\s+/).find(w => w.toLowerCase().normalize('NFD').includes(gone)) ?? gone)
    texts.put(gone, { text: [...v].filter(c => c.toLowerCase().normalize('NFD')[0] !== gone).join('') })
  }
  const kept = texts.filter(t => t.text.trim()), w = screen.narrow ? (screen.width - 24 - 9 * 4) / 10 : 66, h = screen.narrow ? 50 : 66, gap = screen.narrow ? 4 : 8
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? [12, 18] : [70, 34]} gap={screen.narrow ? 18 : 24} justify="between">
      <Row w="fill" gap={screen.narrow ? 14 : 28} align="end">
        <Text size={screen.narrow ? 90 : 150} weight={800} leading={0.8} color="surface">{gone}</Text>
        <Col grow gap={2}><Text size={screen.narrow ? 21 : 30} weight={800} leading={1.15}>{words ? `${words} word${words === 1 ? '' : 's'} without it` : 'is not available'}</Text><Text size={screen.narrow ? 15 : 17}>{slip ? `“${slip}” cannot be typed here` : words ? `An ordinary page would have used it ${dodged} times` : `It makes up ${RATE[gone]}% of English`}</Text></Col>
        <Menu items={[{ label: 'Copy the text', icon: 'copy', onPress: () => app.copy(text) }, { label: 'Clear this one', icon: 'trash', danger: true, onPress: () => texts.remove(gone) }]} />
      </Row>
      <Col w="fill" bg={slip ? '#ffd9cc' : 'surface'} radius={18} pad={screen.narrow ? 16 : [28, 22]} motion="smooth"><Entry focus lines={screen.narrow ? 10 : 7} size={screen.narrow ? 19 : 25} weight={600} value={text} onChange={write} label={`Text without ${gone}`} placeholder={gone === 'e' ? 'Try starting with: I want' : 'Begin anywhere'} /></Col>
      <Col w="fill" align="center" gap={gap}>
        {ROWS.map(r => <Row key={r} w="hug" gap={gap}>{[...r].map(k => <Key key={k} k={k} gone={k === gone} used={used[k]} most={most} w={w} h={h} onPress={() => { setGone(k); setSlip('') }} />)}</Row>)}
      </Col>
      <Row w="fill" justify="center" gap={14} wrap><Text size={15}>{screen.narrow ? 'Press a key to take it away.' : 'Keys fill up as you lean on them. Press one to take it away instead.'}</Text>{kept.map(t => <Text key={t.id} size={15} weight={800} underline={t.id !== gone} onPress={() => { setGone(t.id); setSlip('') }}>no {t.id}, {t.text.split(/\s+/).filter(Boolean).length}</Text>)}</Row>
    </Col>
  )
}
