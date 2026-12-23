const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], walk = (from, to, wave = 0) => Object.fromEntries(months.map((m, i) => [m, Math.round((from + (to - from) * i / 11 + Math.sin(i * 1.7) * wave) / 10) * 10]))
export const page = { title: 'Net Worth Strata', icon: 'mountain', about: 'What you own in layers, what you owe below ground', style: {
  dark: false, colors: { bg: '#e4edf0', surface: '#f1f6f7', raised: '#d3e0e4', line: '#b3c6cc', text: '#2b211a', muted: '#6b6259', accent: '#2b211a', onAccent: '#f1f6f7' },
  fonts: { body: 'geo', title: 'serif' }, radius: { control: 6, card: 0 }, chart: ['#5e4330', '#a5673f', '#d79a5b', '#e8c98d', '#8a8f5c', '#5f7a61'] } }
export const samples = { './layers': [
  { name: 'Pension', at: walk(38200, 44100, 300) }, { name: 'Index funds', at: walk(21400, 29800, 1300) }, { name: 'Savings', at: walk(9800, 12600, 700) }, { name: 'Current account', at: walk(2400, 3100, 900) }, { name: 'Student loan', debt: true, at: walk(16800, 13900) }, { name: 'Car loan', debt: true, at: walk(9200, 5800) },
] }
const eur = n => (n < 0 ? '\u2212' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('en-US'), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], EARTH = ['#46505a', '#6f7a80', '#959fa3']
const back = (t, n) => { const k = +t.slice(0, 4) * 12 + +t.slice(5, 7) - 1 - n; return `${Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, '0')}` }

export default function NetWorthStrata() {
  const layers = useRecords('./layers')
  const [at, setAt] = useState(null)
  const [edit, setEdit] = useState(null)
  const [name, setName] = useState('')
  const { chart } = useStyle(), narrow = screen.narrow, now1 = today().slice(0, 7), span = Array.from({ length: narrow ? 8 : 12 }, (_, i) => back(now1, (narrow ? 7 : 11) - i)), pick = at && span.includes(at) ? at : now1
  // A month without a number keeps the one before it.
  const val = (l, m) => l.at[m] ?? l.at[Object.keys(l.at).filter(k => k <= m).sort().at(-1)] ?? 0
  const own = layers.filter(l => !l.debt), owe = layers.filter(l => l.debt), sum = (l, m) => l.reduce((a, x) => a + val(x, m), 0), net = m => sum(own, m) - sum(owe, m)
  const high = Math.max(1, ...span.map(m => sum(own, m))) * 1.08, deep = Math.max(high * 0.12, ...span.map(m => sum(owe, m))) * 1.12, H = narrow ? 430 : Math.max(420, screen.height - 310), grew = net(pick) - net(span[0])
  const add = debt => { if (name.trim()) { setEdit(layers.add({ name: name.trim(), debt, at: { [now1]: 1000 } })); setName('') } }
  const sel = layers.get(edit)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={narrow ? [16, 20] : [56, 34]} align="end" gap={20}>
        <Col grow gap={0}><Text color="muted" size={narrow ? 15 : 18}>{M[+pick.slice(5) - 1]} {pick.slice(0, 4)}</Text><Text font="title" size={narrow ? 48 : 84} weight={500} leading={1} track={-1.5} lines={1}>{eur(net(pick))}</Text></Col>
        <Text size={narrow ? 14 : 18} color="muted" align="right" w={narrow ? 120 : 260}>{grew >= 0 ? `${eur(grew)} more` : `${eur(-grew)} less`} than in {M[+span[0].slice(5) - 1]}</Text>
      </Row>
      <Draw w="fill" h={H} label="Layers of what you own and owe" cursor="pointer" onPress={e => setAt(span[Math.max(0, Math.min(span.length - 1, Math.round(e.x / e.w * (span.length - 1))))])} onDrag={e => setAt(span[Math.max(0, Math.min(span.length - 1, Math.round(e.x / e.w * (span.length - 1))))])}>
        {({ w, h }) => {
          const g = h * high / (high + deep), X = i => i / (span.length - 1) * w, up = v => g - v / high * g, down = v => g + 3 + v / deep * (h - g - 26)
          const band = (list, k, f) => { const a = span.map((m, i) => [X(i), f(sum(list.slice(0, k), m))]), b = span.map((m, i) => [X(i), f(sum(list.slice(0, k + 1), m))]), curve = l => l.map(([x, y], i) => i ? `C${((l[i - 1][0] + x) / 2).toFixed(1)} ${l[i - 1][1].toFixed(1)} ${((l[i - 1][0] + x) / 2).toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `${x.toFixed(1)} ${y.toFixed(1)}`).join(''); return `M${curve(b)}L${curve([...a].reverse()).replace(/^/, '')}Z` }
          const px = X(span.indexOf(pick)), side = px > w * 0.6
          return <>
            {own.map((l, k) => <Path key={l.id} d={band(own, k, up)} fill={chart[k % chart.length]} stroke="bg" strokeW={1.5} opacity={edit && edit !== l.id ? 0.55 : 1} />)}
            {owe.map((l, k) => <Path key={l.id} d={band(owe, k, down)} fill={EARTH[k % 3]} stroke="bg" strokeW={1.5} opacity={edit && edit !== l.id ? 0.55 : 1} />)}
            <Rect x={0} y={g} w={w} h={3} fill="text" />
            {own.map((l, k) => { const a = up(sum(own.slice(0, k), span[1])), b = up(sum(own.slice(0, k + 1), span[1])); return a - b > 17 ? <Label key={'n' + l.id} x={narrow ? 16 : 56} y={(a + b) / 2} base="middle" size={narrow ? 13 : 16} weight={600} color={k < 2 ? '#fff7ea' : '#2b211a'}>{l.name}</Label> : null })}
            {owe.map((l, k) => { const a = down(sum(owe.slice(0, k), span[1])), b = down(sum(owe.slice(0, k + 1), span[1])); return b - a > 17 ? <Label key={'d' + l.id} x={narrow ? 16 : 56} y={(a + b) / 2} base="middle" size={narrow ? 13 : 16} weight={600} color={k % 3 === 2 ? '#2b211a' : '#ffffff'}>{l.name}</Label> : null })}
            <Line x1={Math.max(1, Math.min(w - 1, px))} x2={Math.max(1, Math.min(w - 1, px))} y1={0} y2={h - 22} stroke="text" strokeW={1.5} />
            {[...own.map((l, k) => [l, (up(sum(own.slice(0, k), pick)) + up(sum(own.slice(0, k + 1), pick))) / 2, k > 1]), ...owe.map((l, k) => [l, (down(sum(owe.slice(0, k), pick)) + down(sum(owe.slice(0, k + 1), pick))) / 2, k % 3 === 2])].map(([l, y, dark]) => val(l, pick) / high * g > 14 && (side || px > w * 0.3) ? <Label key={'v' + l.id} x={px + (side ? -10 : 10)} y={y} anchor={side ? 'end' : 'start'} base="middle" size={13} weight={600} color={dark ? '#2b211a' : '#ffffff'}>{eur(val(l, pick))}</Label> : null)}
            {span.map((m, i) => i % (narrow ? 2 : 1) === 0 && i !== 1 && i < span.length - (narrow ? 1 : 0) ? <Label key={m} x={i === 0 ? (narrow ? 16 : 56) : i === span.length - 1 ? w - 12 : X(i)} y={h - 6} anchor={i === 0 ? 'start' : i === span.length - 1 ? 'end' : 'center'} size={13} weight={m === pick ? 700 : 400} color={m === pick ? 'text' : 'muted'}>{M[+m.slice(5) - 1]}</Label> : null)}
          </>
        }}
      </Draw>
      <Col w="fill" pad={narrow ? [16, 18] : [56, 22]} gap={12}>
        <Row w="fill" gap={8} wrap>{layers.map(l => <Button key={l.id} kind={edit === l.id ? 'primary' : 'outline'} onPress={() => setEdit(edit === l.id ? null : l.id)}>{l.name}</Button>)}</Row>
        {sel ? <Row w="fill" gap={10}><Text grow={narrow} color="muted">{sel.name} in {M[+pick.slice(5) - 1]}</Text><Input w={narrow ? 120 : 160} type="number" label="Value" value={String(val(sel, pick))} onChange={v => layers.put(sel.id, { at: { ...sel.at, [pick]: Math.max(0, parseFloat(v) || 0) } })} /><Button kind="quiet" icon="trash" label={`Remove ${sel.name}`} onPress={() => { layers.remove(sel.id); setEdit(null) }} /></Row>
          : <Row w="fill" gap={8}><Input w={narrow ? 150 : 240} placeholder="New layer" value={name} onChange={setName} onEnter={() => add(false)} /><Button onPress={() => add(false)}>Owned</Button><Button onPress={() => add(true)}>Owed</Button></Row>}
      </Col>
    </Col>
  )
}
