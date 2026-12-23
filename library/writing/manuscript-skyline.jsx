export const page = { title: 'Skyline', icon: 'building', about: 'Your chapters as a street of houses, a lit window for every 250 words', style: {
  dark: true, colors: { bg: '#1a1330', surface: '#251b42', raised: '#33265a', line: '#4b3b78', text: '#fff1dc', muted: '#c3aecb', accent: '#ffc24b', onAccent: '#241531' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 16, md: 18 }, radius: { control: 2, card: 2 } } }
const PANE = 250
export const samples = { './chapters': [['Arrival', 3200, 3000], ['The keys', 4100, 4000], ['Dust', 2700, 4500], ['Village', 3800, 3500], ['Ledger', 1900, 5000], ['Soup', 2500, 2500], ['1987', 750, 4000], ['The well', 0, 5500], ['Snow', 0, 2000]].map(([title, words, goal], i) => ({ title, words, goal, place: i + 1 })) }
const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')

const count = n => n === 1 ? 'One house is' : `${n || 'No'} houses are`

export default function Skyline() {
  const chapters = useRecords('./chapters').by('place')
  const [on, setOn] = useState(null)
  const [typed, setTyped] = useState('')
  const c = chapters.get(on), done = chapters.reduce((n, x) => n + x.words, 0), goal = chapters.reduce((n, x) => n + Math.max(x.goal, x.words), 0), i = chapters.findIndex(x => x.id === on)
  const H = Math.round(screen.height * (screen.narrow ? 0.62 : 0.78)), each = screen.narrow ? 74 : Math.max(74, Math.min(124, (screen.width - 100) / Math.max(1, chapters.length + 1))), W = Math.max(screen.width, each * (chapters.length + 1) + 40), panes = screen.narrow ? 3 : 4, gapX = (each - 12) / panes
  const rows = x => Math.ceil(Math.max(x.goal, x.words, PANE) / PANE / panes), most = Math.max(5, ...chapters.map(rows)), step = Math.min(38, (H - 190) / most), left = (W - each * (chapters.length + 1)) / 2
  const press = e => { const k = Math.floor((e.x - left) / each); if (k >= 0 && k < chapters.length) { setOn(on === chapters[k].id ? null : chapters[k].id); setTyped('') } else if (k === chapters.length) { const blank = chapters.find(x => !x.words && x.title === 'New chapter'); setOn(blank ? blank.id : chapters.add({ title: 'New chapter', words: 0, goal: 3000, place: (chapters.at(-1)?.place ?? 0) + 1 })) } }
  const add = n => chapters.put(c.id, { words: Math.max(0, c.words + n) }), swap = by => { const o = chapters[i + by]; if (o) { chapters.put(c.id, { place: o.place }); chapters.put(o.id, { place: c.place }) } }
  const part = goal ? done / goal : 0
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Stack w="fill" h={H}>
        <Scroll dir="x" w="fill" h={H}>
          <Draw w={W} h={H} onPress={press} cursor="pointer" label="The street. Press a house to work on that chapter">
            <Rect x={0} y={0} w={W} h={H} fill={{ from: '#1a1330', via: '#7c3558', to: '#f08a4b' }} />
            {Array.from({ length: 34 }, (_, k) => <Circle key={k} cx={(k * 0.7549) % 1 * W} cy={(k * 0.5698) % 1 * H * 0.42} r={k % 5 ? 1 : 1.8} fill="#ffe9c9" opacity={0.7} />)}
            <Circle cx={W * 0.8} cy={H * 0.2} r={26} fill="#fff1dc" /><Circle cx={W * 0.8 + 11} cy={H * 0.2 - 7} r={23} fill="#35203f" />
            {Array.from({ length: Math.ceil(W / 46) }, (_, k) => <Rect key={'b' + k} x={k * 46} y={H - 70 - (k * 53) % 90} w={47} h={200} fill="#5b2a4d" />)}
            {chapters.map((x, k) => {
              const n = rows(x), h = n * step + 26, x0 = left + k * each + 3, y0 = H - h, all = n * panes, lit = Math.round(x.words / PANE), want = Math.ceil(Math.max(x.goal, x.words) / PANE), me = x.id === on, roof = k % 3
              return (
                <Fragment key={x.id}>
                  {roof === 0 && <Poly points={[[x0, y0 + 1], [x0 + (each - 6) / 2, y0 - 24], [x0 + each - 6, y0 + 1]]} fill={me ? '#3d2c68' : '#1f1638'} stroke="none" closed />}{roof === 1 && <Rect x={x0 + 12} y={y0 - 16} w={16} h={18} fill={me ? '#3d2c68' : '#1f1638'} />}{roof === 2 && <Line x1={x0 + each / 2} x2={x0 + each / 2} y1={y0 - 30} y2={y0} stroke="#1f1638" strokeW={3} />}
                  <Rect x={x0} y={y0} w={each - 6} h={h} fill={me ? '#3d2c68' : '#1f1638'} motion="smooth" />
                  {[true, false].map(on => { const d = Array.from({ length: all }, (_, p) => p).filter(p => p < want && (p < lit) === on).map(p => `M${(x0 + 5 + (p % panes) * gapX).toFixed(1)} ${(H - 14 - step * (Math.floor(p / panes) + 1) + 5).toFixed(1)}h${(gapX - 7).toFixed(1)}v${(step - 11).toFixed(1)}h${(7 - gapX).toFixed(1)}Z`).join(''); return d && <Path key={String(on)} d={d} fill={on ? 'accent' : '#3a2b5c'} /> })}
                </Fragment>)
            })}
            <Rect x={left + chapters.length * each + 3} y={H - 96} w={each - 6} h={110} stroke="#ffe9c9" strokeW={2} dash={[6, 6]} /><Path d={`M${left + (chapters.length + 0.5) * each - 9} ${H - 48}h18m-9 -9v18`} stroke="#ffe9c9" strokeW={2.5} />
          </Draw>
        </Scroll>
        <Col x={screen.narrow ? 18 : 48} y={screen.narrow ? 16 : 34} gap={0} w="hug"><Text size={screen.narrow ? 52 : 92} weight={700} leading={0.95}>{big(done)}</Text><Text size={screen.narrow ? 17 : 21}>of {big(goal)} words, {Math.round(part * 100)}% of the windows lit</Text></Col>
      </Stack>
      <Col w="fill" minH={screen.height - H} pad={screen.narrow ? [18, 18] : [48, 26]} gap={14}>
        {c ? <>
          <Row w="fill" gap={12} wrap><Entry grow minW={200} size={screen.narrow ? 30 : 40} weight={700} value={c.title} onChange={title => chapters.put(c.id, { title })} label="Chapter" placeholder="Chapter" /><Row gap={4}><Button kind="quiet" icon="arrow-left" label="Move left" off={i < 1} onPress={() => swap(-1)} /><Button kind="quiet" icon="arrow-right" label="Move right" off={i === chapters.length - 1} onPress={() => swap(1)} /><Button kind="quiet" icon="trash" label="Pull it down" onPress={() => { chapters.remove(c.id); setOn(null) }} /></Row></Row>
          <Row w="fill" gap={10} wrap><Text>{big(c.words)} of</Text><Input w={92} type="number" label="Planned words" value={String(c.goal)} onChange={v => chapters.put(c.id, { goal: Math.max(PANE, Math.min(60000, Math.round(+v) || PANE)) })} /><Space w={10} /><Button onPress={() => add(PANE)} icon="plus">One window</Button><Input w={150} type="number" placeholder="Words today" value={typed} onChange={setTyped} /><Button kind="primary" off={!+typed} onPress={() => { add(Math.round(+typed) || 0); setTyped('') }}>Light them</Button></Row>
        </> : <Text size={screen.narrow ? 21 : 26} leading={1.35} maxW={760}>{chapters.length ? `${count(chapters.filter(x => x.words >= x.goal).length)} finished. ${chapters.some(x => !x.words) ? `${count(chapters.filter(x => !x.words).length)} still dark. ` : ''}Press one to go in.` : 'An empty street. Press the dashed plot to build the first chapter.'}</Text>}
      </Col>
    </Col>
  )
}
