export const page = { title: 'High jump', icon: 'arrow-up', about: 'The judge’s card, with countback', style: {
  dark: false, colors: { bg: '#fdf6f0', surface: '#ffffff', raised: '#f8e3d4', line: '#e3bfa6', text: '#2b1608', muted: '#855f48', accent: '#e2571e', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'grotesk', title: 'condensed' }, sizes: { sm: 13, md: 15 }, radius: { control: 6, card: 6 } } }
export const samples = { './jumpers': [{ name: 'Oriol Vidal', tries: { 185: 'O', 190: 'O', 194: 'XO', 197: 'XX' } }, { name: 'Tomas Hruby', tries: { 185: 'XO', 190: 'O', 194: 'O', 197: 'X' } }, { name: 'Kwame Boateng', tries: { 185: 'P', 190: 'XXO', 194: 'O', 197: 'O' } }, { name: 'Jonas Lund', tries: { 185: 'O', 190: 'XXX' } }, { name: 'Remy Clairet', tries: { 185: 'O', 190: 'O', 194: 'XXX' } }] }
const fails = t => [...(t ?? '')].filter(c => c === 'X').length
const read = (j, bars) => {
  let run = 0, best = 0, all = 0, toBest = 0, atBest = 0
  for (const b of bars) for (const c of j.tries[b] ?? '') { if (c === 'X') { run++; all++ } if (c === 'O') { run = 0; best = b; toBest = all; atBest = fails(j.tries[b]) } }
  return { ...j, best, out: run >= 3, atBest, toBest, run }
}
const compare = (a, b) => b.best - a.best || a.atBest - b.atBest || a.toBest - b.toBest

export default function HighJump() {
  const jumpers = useRecords('./jumpers')
  const [bars, setBars] = useSaved('bars', [185, 190, 194, 197])
  const [sel, setSel] = useState('s2')
  const [name, setName] = useState('')
  const small = screen.narrow, bar = bars.at(-1), list = jumpers.map(j => read(j, bars)), rank = [...list].sort(compare), place = j => (j.best ? rank.findIndex(r => compare(r, j) === 0) + 1 : null)
  const waiting = list.filter(j => !j.out && !/[OP]$/.test(j.tries[bar] ?? '')), order = waiting.filter(j => fails(j.tries[bar]) === Math.min(...waiting.map(w => fails(w.tries[bar])))), cur = waiting.find(j => j.id === sel) ?? order[0], alive = list.filter(j => !j.out)
  const mark = c => { if (!cur) return; const t = { ...cur.tries, [bar]: (cur.tries[bar] ?? '') + c }; jumpers.put(cur.id, { tries: t }); const rest = waiting.filter(w => w.id !== cur.id); setSel(rest[0]?.id ?? null) }
  const undo = id => { const j = jumpers.get(id), b = [...bars].reverse().find(x => j.tries[x]); if (!b) return; const t = { ...j.tries }; if (t[b].length > 1) t[b] = t[b].slice(0, -1); else delete t[b]; jumpers.put(id, { tries: t }) }
  const raise = d => setBars([...bars, bar + d]), shown = small ? bars.slice(-3) : bars.slice(-7)
  const add = () => { if (!name.trim()) return; jumpers.add({ name: name.trim(), tries: {} }); setName('') }
  const W = small ? screen.width : screen.width, H = small ? 250 : 330
  const picture = (
    <Draw w={W} h={H} label={`The bar at ${bar / 100} metres`}>{(() => {
      const base = H - 26, y = v => base - (v - 60) * (H - 80) / 160, l = small ? W * 0.44 : W * 0.5, r = W - (small ? 26 : 90), bits = [...new Set(bars)]
      return <>
        <Rect x={l + 24} y={base - H * 0.2} w={r - l - 48} h={H * 0.2} r={6} fill="#2f5fb0" /><Rect x={l + 24} y={base - H * 0.2} w={r - l - 48} h={H * 0.055} r={4} fill="#4b80d8" />
        <Line x1={0} x2={W} y1={base} y2={base} stroke="text" strokeW={3} />
        {bits.slice(0, -1).map(b => <Fragment key={b}><Line x1={l} x2={r} y1={y(b)} y2={y(b)} stroke="line" strokeW={2} dash={[2, 6]} /></Fragment>)}
        {[l, r].map(x => <Rect key={x} x={x - 4} y={y(222)} w={8} h={base - y(222)} fill="text" />)}
        <Line x1={l - 10} x2={r + 10} y1={y(bar)} y2={y(bar)} stroke="accent" strokeW={7} />
      </>
    })()}</Draw>
  )
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H} bg="raised">{picture}
        <Col h="fill" pad={small ? [16, 16, 40, 16] : [28, 56, 44, 56]} justify="between" w="hug"><Text font="title" size={small ? 92 : 190} weight={700} leading={0.88} track={-3}>{(bar / 100).toFixed(2)}</Text><Text>{alive.length ? `${alive.length} still in, ${waiting.length} to jump` : 'It is over'}</Text></Col></Stack>
      <Row w="fill" pad={small ? [16, 14] : [56, 18]} gap={small ? 8 : 12} bg="text" wrap={small}>
        <Text grow={!small} w={small ? '100%' : undefined} size={small ? 20 : 26} weight={700} color="bg">{cur ? `${cur.name}, attempt ${fails(cur.tries[bar]) + 1}` : alive.length ? 'Everyone has jumped. Raise the bar.' : `${rank[0]?.name ?? 'Nobody'} wins`}</Text>
        {cur ? <><Button size="lg" kind="primary" onPress={() => mark('O')}>Clear</Button><Button size="lg" onPress={() => mark('X')}>Down</Button><Button size="lg" onPress={() => mark('P')}>Pass</Button></> : alive.length > 0 && [2, 3, 5].map(d => <Button key={d} size="lg" kind={d === 3 ? 'primary' : 'plain'} onPress={() => raise(d)}>{`+${d} cm`}</Button>)}
      </Row>
      <Col pad={small ? [16, 14] : [56, 20]} gap={0}>
        <Row w="fill" h={30} gap={small ? 6 : 12}><Text w={28} size="sm" color="muted">Pl</Text><Text grow size="sm" color="muted">Jumper</Text>{shown.map(b => <Text key={b} w={small ? 42 : 66} align="center" size="sm" weight={b === bar ? 700 : 400}>{(b / 100).toFixed(2)}</Text>)}<Text w={small ? 42 : 66} align="end" size="sm" color="muted">Best</Text><Col w={34} /></Row>
        {rank.map(j => <Row key={j.id} w="fill" h={small ? 50 : 52} gap={small ? 6 : 12} border="line" borders="t" motion="smooth" onPress={() => setSel(j.id)} label={j.name}>
          <Text w={28} font="title" size={24} weight={700}>{place(j) ?? '–'}</Text><Text grow lines={1} weight={j.id === cur?.id ? 700 : 500} color={j.out ? 'muted' : j.id === cur?.id ? 'accent' : 'text'}>{j.name}</Text>
          {shown.map(b => <Text key={b} w={small ? 42 : 66} align="center" mono size={small ? 14 : 18} color={j.tries[b]?.endsWith('O') ? 'text' : 'accent'}>{j.tries[b] ?? ''}</Text>)}
          <Text w={small ? 42 : 66} align="end" weight={700}>{j.best ? (j.best / 100).toFixed(2) : ''}</Text><Menu items={[{ label: 'Take back an attempt', icon: 'undo', onPress: () => undo(j.id) }, { label: 'Remove', icon: 'trash', danger: true, onPress: () => jumpers.remove(j.id) }]} /></Row>)}
        <Row w="fill" gap={8} pad={[0, 12]} border="line" borders="t"><Input grow placeholder="Add a jumper" value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add jumper" onPress={add} /><Button kind="quiet" onPress={() => { jumpers.forEach(j => jumpers.put(j.id, { tries: {} })); setBars([185]); setSel(null) }}>Clear card</Button></Row>
      </Col>
    </Col>
  )
}
