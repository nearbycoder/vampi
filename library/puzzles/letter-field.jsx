export const page = { title: 'Letter field', icon: 'search', about: 'Words hidden in a page of letters', style: {
  dark: false, colors: { bg: '#ffd23f', surface: '#ffe38a', raised: '#f2be1d', line: '#16140f', text: '#16140f', muted: '#5f4d10', accent: '#16140f', onAccent: '#ffd23f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 0, card: 0 } } }
export const samples = { './times': [{ theme: 'Birds', secs: 214 }, { theme: 'Kitchen', secs: 176 }] }

const THEMES = {
  Birds: 'heron wren kestrel plover magpie swift curlew linnet osprey dunnock', Kitchen: 'whisk ladle colander skillet grater trivet mortar sieve kettle peeler', Rivers: 'danube thames seine volga indus ganges mekong orinoco zambezi rhine',
  Trees: 'willow rowan hazel cypress larch alder juniper maple aspen hornbeam', Music: 'cello bassoon timpani viola oboe celesta piccolo lute trombone harp', Weather: 'drizzle squall thunder breeze monsoon sleet mist gale hail sunshine',
  Cloth: 'linen corduroy tweed muslin velvet denim flannel satin canvas felt', Tools: 'chisel spanner mallet plane rasp hacksaw pliers level clamp awl',
}
const W = 14, H = 9, WAYS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]
const at = (x, y) => y * W + x, clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
function plant(theme, seed) {
  let s = seed % 2147483646 + 1
  const r = k => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * k), words = THEMES[theme].split(' ').sort((a, b) => b.length - a.length)
  for (let round = 0; ; round++) {
    const f = Array(W * H).fill(''), spots = {}
    const fits = words.every(w => {
      for (let t = 0; t < 160; t++) {
        const [a, b] = WAYS[r(8)], x = r(W), y = r(H), X = x + a * (w.length - 1), Y = y + b * (w.length - 1)
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue
        const cells = [...w].map((_, k) => at(x + a * k, y + b * k))
        if (cells.every((c, k) => !f[c] || f[c] === w[k])) { cells.forEach((c, k) => { f[c] = w[k] }); spots[w] = [cells[0], cells.at(-1)]; return true }
      }
      return false
    })
    if (fits) { const all = words.join(''); return { theme, letters: f.map(l => l || all[r(all.length)]).join(''), spots, found: [] } }
  }
}
const FIRST = plant('Birds', 31)
// The straight run nearest to a drag, as cells.
function run(from, to) {
  const x = from % W, y = Math.floor(from / W), dx = to % W - x, dy = Math.floor(to / W) - y, n = Math.max(Math.abs(dx), Math.abs(dy)), a = Math.abs(dx) * 2 >= n ? Math.sign(dx) : 0, b = Math.abs(dy) * 2 >= n ? Math.sign(dy) : 0, o = [from]
  for (let k = 1; k <= n; k++) { const X = x + a * k, Y = y + b * k; if (X < 0 || Y < 0 || X >= W || Y >= H) break; o.push(at(X, Y)) }
  return o
}

export default function LetterField() {
  const [g, setG] = useSaved('field', FIRST)
  const [from, setFrom] = useState(-1)
  const [to, setTo] = useState(-1)
  const [secs, setSecs] = useState(0)
  const times = useRecords('./times')
  const words = Object.keys(g.spots), done = g.found.length === words.length, best = times.filter(t => t.theme === g.theme).map(t => t.secs)
  useInterval(() => setSecs(s => s + 1), done ? null : 1000)
  const start = theme => { setG(plant(theme, Math.floor(Math.random() * 2e9))); setSecs(0); setFrom(-1); setTo(-1) }
  const small = screen.narrow, Flow = small ? Col : Row, strip = small ? 262 : 128, w = screen.width, h = Math.max(420, screen.height - strip), cols = small ? H : W, rows = small ? W : H, cw = w / cols, ch = h / rows
  // A phone shows the same field turned on its corner, so every word stays straight.
  const mid = i => { const x = i % W, y = Math.floor(i / W); return small ? [(y + 0.5) * cw, (x + 0.5) * ch] : [(x + 0.5) * cw, (y + 0.5) * ch] }
  const cell = e => { const a = Math.max(0, Math.min(cols - 1, Math.floor(e.x / cw))), b = Math.max(0, Math.min(rows - 1, Math.floor(e.y / ch))); return small ? at(b, a) : at(a, b) }
  const ends = (a, b) => { const l = run(a, b), t = l.map(i => g.letters[i]).join(''), back = [...t].reverse().join(''), hit = words.find(q => (q === t || q === back) && !g.found.includes(q)); if (!hit) return false; const found = [...g.found, hit]; if (found.length === words.length) times.add({ theme: g.theme, secs: Math.max(1, secs) }); setG({ ...g, spots: { ...g.spots, [hit]: [l[0], l.at(-1)] }, found }); return true }
  const drag = e => { const i = cell(e); if (e.phase === 'start') { setFrom(i); setTo(i) } else { setTo(i); if (e.phase === 'end' && i !== from) { ends(from, i); setFrom(-1); setTo(-1) } } }
  const press = e => { const i = cell(e); if (from >= 0 && from !== i) { ends(from, i); setFrom(-1); setTo(-1) } else { setFrom(from === i ? -1 : i); setTo(i) } }
  const live = from >= 0 ? run(from, to < 0 ? from : to) : [], pen = Math.min(cw, ch) * 0.78, lit = new Set(g.found.flatMap(q => run(...g.spots[q])))
  return (
    <Col w="fill" minH={screen.height}>
      <Draw w={w} h={h} label="Field of letters" cursor="crosshair" onPress={press} onDrag={drag}>
        {g.found.map(q => { const [a, b] = g.spots[q].map(mid); return <Line key={q} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#16140f" strokeW={pen} /> })}
        {live.length > 0 && <Line x1={mid(live[0])[0]} y1={mid(live[0])[1]} x2={mid(live.at(-1))[0] + 0.1} y2={mid(live.at(-1))[1]} stroke="#e8452c" strokeW={pen} />}
        {[...g.letters].map((l, i) => <Label key={i} x={mid(i)[0]} y={mid(i)[1]} anchor="center" base="middle" size={Math.min(cw * 0.7, ch * 0.62)} weight={700} color={live.includes(i) ? '#ffffff' : lit.has(i) ? '#ffd23f' : done ? '#b98f0c' : 'text'}>{l.toUpperCase()}</Label>)}
      </Draw>
      <Flow w="fill" minH={strip} bg="#16140f" color="#ffd23f" pad={small ? [16, 14] : [32, 18]} gap={small ? 12 : 36} align={small ? 'start' : 'center'}>
        <Col gap={2} w={small ? 'fill' : 150}><Row gap={10} align="baseline"><Text size={30} weight={700} track={-1} leading={1.1}>{done ? clock(times.filter(t => t.theme === g.theme).at(-1)?.secs ?? secs) : g.theme}</Text>{small && <Text size={15}>{g.found.length} of {words.length}</Text>}</Row>{!small && <Text size={15}>{done ? 'All ten found' : `${g.found.length} of ${words.length}, ${clock(secs)}`}</Text>}</Col>
        <Row grow={!small} w={small ? 'fill' : undefined} wrap gap={small ? 10 : 14}>{words.map(q => <Text key={q} size={small ? 16 : 18} weight={500} strike={g.found.includes(q)} color={g.found.includes(q) ? '#8b7734' : '#fff3c4'}>{q}</Text>)}</Row>
        <Row w={small ? 'fill' : 330} gap={4} wrap>{Object.keys(THEMES).map(t => <Row key={t} h={small ? 40 : 34} pad={[9, 0]} bg={t === g.theme ? '#ffd23f' : '#2f2b1f'} color={t === g.theme ? '#16140f' : '#ffe38a'} onPress={() => start(t)} label={`New field of ${t}`}><Text size={14} weight={600}>{t}</Text></Row>)}</Row>
        {!small && best.length > 0 && <Col gap={0}><Text size={20} weight={700}>{clock(Math.min(...best))}</Text><Text size={13}>best</Text></Col>}
      </Flow>
    </Col>
  )
}
