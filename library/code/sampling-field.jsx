export const page = { title: 'Sampling field', icon: 'target', about: 'Draws a fair few from a long list, the same way each time', style: {
  dark: false, colors: { bg: '#e4e9ee', surface: '#f3f6f8', raised: '#d3dbe3', line: '#b4c0cc', text: '#13212e', muted: '#516273', accent: '#d8390f', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 22, title: 30, hero: 48 }, radius: { control: 3, card: 3 } } }
const FIRST = (() => { const G = ['Oslo', 'Oslo', 'Oslo', 'Bergen', 'Oslo', 'Bergen', 'Tromsø', 'Oslo', 'Bergen', 'Oslo', 'Bodø', 'Oslo', 'Bergen'], N = ['Aas', 'Berg', 'Dahl', 'Eide', 'Foss', 'Haug', 'Lie', 'Moen', 'Nygård', 'Solberg', 'Vik']; return Array.from({ length: 420 }, (_, i) => `${4001 + i}, ${N[(i * 7 + Math.floor(i / 5)) % 11]}, ${G[(i * 5 + Math.floor(i / 9)) % 13]}`).join('\n') })()
const INKS = ['#13212e', '#2f7d8c', '#8f6b1c', '#7a4f9a', '#4d7d3a', '#a34d6b', '#516273', '#2d57a8']
const WAYS = { Random: 'Every row has the same chance.', 'Every k-th': 'Even steps from a chance start. Beware of lists with a rhythm.', 'By share': 'Each group gives as many as its share of the list.', 'Same from each': 'Small groups are heard as well. Weigh them again before you add them up.' }
const dice = seed => { let s = (seed * 48271 + 11) % 2147483647; const f = () => (s = s * 16807 % 2147483647) / 2147483647; f(); f(); return f }
const some = (l, k, r) => { const a = [...l]; for (let i = 0; i < Math.min(k, a.length); i++) { const j = i + Math.floor(r() * (a.length - i)); [a[i], a[j]] = [a[j], a[i]] } return a.slice(0, k) }
// How many each group gives. What is left over after rounding goes to the largest remainders.
function shares(sizes, k, even) {
  const all = sizes.reduce((a, b) => a + b, 0)
  if (even) { const out = sizes.map(() => 0); let left = Math.min(k, all); while (left > 0) for (let i = 0; i < sizes.length && left > 0; i++) if (out[i] < sizes[i]) { out[i]++; left-- } return out }
  const raw = sizes.map(s => s / all * k), out = raw.map(Math.floor); raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, k - out.reduce((a, b) => a + b, 0)).forEach(([, i]) => out[i]++); return out
}
function draw(rows, groups, k, way, seed) {
  const r = dice(seed), ids = rows.map((_, i) => i)
  if (way === 'Random') return some(ids, k, r)
  if (way === 'Every k-th') { const s = rows.length / k, a = r() * s; return Array.from({ length: k }, (_, i) => Math.min(rows.length - 1, Math.floor(a + i * s))) }
  const by = groups.map(g => ids.filter(i => rows[i].g === g)), give = shares(by.map(b => b.length), k, way === 'Same from each'); return by.flatMap((b, i) => some(b, give[i], r))
}

export default function SamplingField() {
  const n = screen.narrow
  const [text, setText] = useSaved('rows', FIRST)
  const [size, setSize] = useSaved('size', 40)
  const [way, setWay] = useSaved('way', 'By share')
  const [seed, setSeed] = useSaved('seed', 7)
  const [edit, setEdit] = useState(false)
  const [at, setAt] = useState(-1)
  const { rows, groups } = useMemo(() => { const l = text.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 3000).map(t => ({ t, g: t.split(/[,;\t]/).pop().trim() })), g = [...new Set(l.map(r => r.g))]; return g.length <= 8 && l.some(r => r.g !== r.t) ? { rows: l, groups: g.sort((a, b) => l.filter(r => r.g === b).length - l.filter(r => r.g === a).length) } : { rows: l.map(r => ({ ...r, g: 'all' })), groups: ['all'] } }, [text])
  const N = rows.length, k = Math.min(size, N), got = useMemo(() => N ? draw(rows, groups, k, way, seed).sort((a, b) => a - b) : [], [rows, k, way, seed]), inIt = new Set(got), off = k > 0 && N > 1 ? 98 * Math.sqrt((N - k) / (N - 1) / k) : 0
  const W = n ? 358 : 700, H = n ? 330 : 560, cell = Math.sqrt(W * H / Math.max(1, N)), cols = Math.max(1, Math.ceil(W / cell)), sx = W / cols, sy = Math.min(sx * 1.6, H / Math.ceil(N / cols || 1)), pos = i => [(i % cols + 0.5) * sx, (Math.floor(i / cols) + 0.5) * sy], d = Math.min(sx, sy), out = got.map(i => rows[i].t).join('\n')
  return (
    <Row w="fill" minH={screen.height} pad={n ? 16 : [40, 36]} gap={n ? 20 : 48} align="start" wrap={n}>
      <Col w={n ? '100%' : W} gap={12}>
        {edit ? <Entry w="fill" lines={n ? 16 : 28} font="mono" size={12} label="Rows of the list" placeholder={'One row on each line.\nThe last part after a comma is its group.'} value={text} onChange={setText} bg="surface" border="line" pad={14} /> : N ? (
          <Draw w={W} h={H} label="The list as dots, the drawn ones large. Press one to read it" onPress={e => { const i = Math.floor(e.y / sy) * cols + Math.floor(e.x / sx); setAt(i >= 0 && i < N && i !== at ? i : -1) }}>
            {groups.map((g, q) => <Path key={g} d={rows.map((r, i) => { if (r.g !== g || inIt.has(i)) return ''; const [x, y] = pos(i), a = d * 0.13; return `M${(x - a).toFixed(1)} ${y.toFixed(1)}a${a} ${a} 0 1 0 ${2 * a} 0a${a} ${a} 0 1 0 ${-2 * a} 0` }).join('') || 'M0 0'} fill={INKS[q]} opacity={0.6} />)}
            {got.map(i => { const [x, y] = pos(i); return <Circle key={i} cx={x} cy={y} r={d * 0.4} fill="accent" /> })}{at >= 0 && at < N && <Circle cx={pos(at)[0]} cy={pos(at)[1]} r={d * 0.5} stroke="text" strokeW={2} />}</Draw>) : <Empty icon="list" title="The list is empty" action={<Button onPress={() => setEdit(true)}>Put in rows</Button>}>One row on each line.</Empty>}
        <Row w="fill" gap={10}><Text grow lines={1} color="muted">{at >= 0 && at < N ? `Row ${at + 1}: ${rows[at].t}${inIt.has(at) ? ', drawn' : ''}` : `${N} ${N === 1 ? 'row' : 'rows'}${groups.length > 1 ? ` in ${groups.length} groups` : ''}`}</Text><Button size="sm" kind="outline" icon={edit ? 'check' : 'edit'} onPress={() => { setEdit(!edit); setAt(-1) }}>{edit ? 'Done' : 'The list'}</Button></Row>
      </Col>
      <Col w={n ? '100%' : undefined} grow={!n} gap={n ? 20 : 26}>
        <Row w="fill" gap={12} align="end"><Row w={n ? 96 : 116} border="accent" borders="b" borderW={3}><Entry grow label="How many to draw" font="slab" size={n ? 46 : 58} weight={700} color="accent" value={String(size || '')} onChange={v => setSize(Math.min(3000, +v.replace(/\D/g, '') || 0))} pad={0} /></Row><Text font="slab" size={n ? 17 : 20} leading={1.25}>of {N} row{N === 1 ? '' : 's'},{'\n'}draw number {seed}</Text><Space /><Button kind="primary" icon="refresh" label="Draw again" onPress={() => setSeed(seed % 99999 + 1)}>Again</Button></Row>
        <Col w="fill" gap={8}><Row w="fill" gap={6} wrap>{Object.keys(WAYS).map(w => <Button key={w} size="sm" kind={w === way ? 'primary' : 'outline'} onPress={() => setWay(w)}>{w}</Button>)}</Row><Text color="muted" leading={1.5}>{WAYS[way]}</Text></Col>
        {groups.length > 1 && <Col w="fill" gap={0}><Row w="fill" gap={12} border="text" borders="b" pad={[0, 6]}><Text grow size="sm" color="muted">Group</Text><Text w={76} align="end" size="sm" color="muted">in the list</Text><Text w={86} align="end" size="sm" color="muted">drawn</Text></Row>
          {groups.map((g, q) => { const a = rows.filter(r => r.g === g).length / N * 100, c = got.filter(i => rows[i].g === g).length, b = c / (k || 1) * 100; return <Row key={g} w="fill" gap={12} minH={34} border="line" borders="b"><Row grow gap={8}><Col w={10} h={10} radius={5} bg={INKS[q]} /><Text weight={600} lines={1}>{g}</Text></Row><Text w={76} align="end">{a.toFixed(1)} %</Text><Text w={86} align="end" weight={700} color={Math.abs(a - b) > 4 ? 'accent' : 'text'}>{c}, {b.toFixed(0)} %</Text></Row> })}</Col>}
        <Text leading={1.55}>{k === 0 ? 'Say how many to draw.' : k === N ? 'This is the whole list, so nothing is left to chance.' : `A share you count in these ${k} is within ${off.toFixed(0)} points of the truth 19 times in 20${way === 'Same from each' ? ', once each group is weighed by its size' : ''}. Half the error takes four times as many.`}</Text>
        <Col w="fill" gap={8}><Row w="fill"><Text grow font="slab" size="lg" weight={700}>Drawn</Text><Button size="sm" icon="copy" off={!k} onPress={() => app.copy(out)}>Copy {k} row{k === 1 ? '' : 's'}</Button></Row><Text w="fill" mono size={12} color="muted" leading={1.6} lines={n ? 8 : 6}>{out || 'Nothing yet.'}</Text><Text size="sm" color="muted">The same list and the same draw number always give the same rows.</Text></Col>
      </Col>
    </Row>
  )
}
