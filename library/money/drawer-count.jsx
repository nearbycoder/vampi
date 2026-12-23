export const page = { title: 'Drawer Count', icon: 'coins', about: 'Count the till at closing and find what is missing', style: {
  dark: true, colors: { bg: '#1b2022', surface: '#262d30', raised: '#323b3f', line: '#445055', text: '#edf2f2', muted: '#9fb0b3', accent: '#f2f2ea', onAccent: '#1b2022', well: '#101415', steel: '#3a4448' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 14, md: 16, lg: 19 }, radius: { control: 5, card: 8 } } }
export const samples = { './nights': [{ day: '2026-12-20', off: 0 }, { day: '2026-12-21', off: -4.5 }, { day: '2026-12-22', off: 0.2 }] }
const NOTES = [[5000, '#d98b3f'], [2000, '#5f8fc9'], [1000, '#cf6f66'], [500, '#8e9a93']], COINS = [[200, '#c9ced0', '#d6b04a'], [100, '#d6b04a', '#c9ced0'], [50, '#d6b04a'], [20, '#d6b04a'], [10, '#d6b04a'], [5, '#b86b3e'], [2, '#b86b3e'], [1, '#b86b3e']]
const fmt = c => (c < 0 ? '\u2212' : '') + (Math.abs(c) / 100).toFixed(2), name = c => c >= 100 ? '€' + c / 100 : c + 'c'

export default function DrawerCount() {
  const nights = useRecords('./nights', { sort: 'day' })
  const [count, setCount] = useSaved('count', { 5000: 2, 2000: 7, 1000: 6, 500: 9, 200: 14, 100: 22, 50: 18, 20: 25, 10: 12, 5: 8, 2: 10, 1: 6 })
  const [float, setFloat] = useSaved('float', 150)
  const [sales, setSales] = useSaved('sales', 272)
  const [at, setAt] = useState(2000)
  const narrow = screen.narrow, n = v => count[v] ?? 0, sum = Object.entries(count).reduce((a, [v, k]) => a + v * k, 0), want = Math.round((float + sales) * 100), off = sum - want
  const set = (v, k) => setCount({ ...count, [v]: Math.max(0, Math.min(999, k)) })
  const all = [...NOTES, ...COINS].map(([v]) => v), step = d => setAt(all[(all.indexOf(at) + d + all.length) % all.length])
  useKey('left', () => step(-1)); useKey('right', () => step(1)); useKey('up', () => set(at, n(at) + 1)); useKey('down', () => set(at, n(at) - 1))
  const close = () => { nights.put(nights.find(x => x.day === today())?.id ?? 'd' + today(), { day: today(), off: off / 100 }); app.notify('The night is written down') }
  // Take out what is over the float, largest first.
  const bank = () => { let left = Math.max(0, sum - Math.round(float * 100)); return all.map(v => { const k = Math.min(n(v), Math.floor(left / v)); left -= k * v; return [v, k] }).filter(([, k]) => k) }
  const Well = ({ v, ink, rim, note }) => {
    const on = at === v, k = n(v), h = narrow ? (note ? 128 : 92) : note ? 214 : 158
    return (
      <Col w="fill" h={h} bg="well" radius={8} border={on ? 'text' : 'steel'} borderW={2} onPress={() => on ? set(v, k + 1) : setAt(v)} label={`${name(v)}, ${k} counted`} pad={narrow ? 8 : 12} gap={0}>
        <Draw w="fill" h={h - (narrow ? 46 : 68)}>
          {({ w, h }) => note
            ? Array.from({ length: Math.min(k, 14) }, (_, i) => <Rect key={i} x={w * 0.04 + (i % 3) * 1.5} y={h - 20 - i * Math.min(6, (h - 26) / 14)} w={w * 0.9} h={18} r={2} fill={ink} stroke="well" strokeW={1.2} />)
            : Array.from({ length: Math.min(k, 40) }, (_, i) => { const col = Math.floor(i / 10), cw = Math.min(narrow ? 17 : 27, w / 4 - 2); return <Rect key={i} x={col * (cw + 3)} y={h - 5 - (i % 10) * Math.min(6.5, (h - 6) / 10)} w={cw} h={Math.min(5.5, (h - 6) / 11)} r={1.5} fill={i % 2 && rim ? rim : ink} /> })}
        </Draw>
        <Space />
        <Row w="fill" align="end"><Text size={narrow ? 15 : 19} color={on ? 'text' : 'muted'} weight={600} grow lines={1}>{name(v)}</Text><Text size={narrow ? 22 : 34} weight={600} leading={1}>{k}</Text></Row>
      </Col>
    )
  }
  const drawer = (
    <Col w="fill" bg="surface" pad={narrow ? 10 : 18} gap={narrow ? 8 : 12} radius={14} border="steel" borderW={2}>
      <Grid cols={4} gap={narrow ? 8 : 12}>{NOTES.map(([v, ink]) => <Well key={v} v={v} ink={ink} note />)}</Grid>
      <Grid cols={narrow ? 4 : 8} gap={narrow ? 8 : 12}>{COINS.map(([v, ink, rim]) => <Well key={v} v={v} ink={ink} rim={rim} />)}</Grid>
      <Row w="fill" gap={8} pad={[0, 4, 0, 0]}>
        <Text size={narrow ? 17 : 22} weight={600} grow lines={1}>{narrow ? '' : `${name(at)} makes `}{fmt(at * n(at))}</Text>
        <Button icon="minus" size="lg" label="One less" onPress={() => set(at, n(at) - 1)} /><Entry w={62} h={44} align="center" size={20} weight={600} type="number" label="How many" bg="well" radius={5} value={String(n(at))} onChange={v => set(at, parseInt(v) || 0)} /><Button icon="plus" size="lg" label="One more" onPress={() => set(at, n(at) + 1)} /><Button size="lg" iconEnd="arrow-right" onPress={() => step(1)}>{narrow ? 'Next' : 'Next slot'}</Button>
      </Row>
    </Col>
  )
  const Num = ({ t, v, set: f }) => <Row w="fill" h={36} border="line" borders="b"><Text color="muted" grow>{t}</Text><Entry w={90} align="right" type="number" label={t} value={String(v)} onChange={x => f(Math.max(0, parseFloat(x) || 0))} /></Row>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [48, 34]} gap={narrow ? 16 : 26} justify="center">
      <Row w="fill" align="end" gap={20}>
        <Col grow gap={0}><Text color="muted" size="lg">In the drawer</Text><Text size={narrow ? 56 : 92} weight={500} leading={0.95} lines={1}>{fmt(sum)}</Text></Col>
        <Col align="end" gap={0}><Text color="muted" size="lg">{off === 0 ? 'It is right' : off > 0 ? 'Too much' : 'Missing'}</Text><Text size={narrow ? 38 : 60} weight={500} leading={1} color={off === 0 ? '#8fd6a5' : Math.abs(off) < 500 ? '#f0c36a' : '#ff8b7a'} lines={1}>{fmt(Math.abs(off))}</Text></Col>
      </Row>
      {drawer}
      <Grid cols={narrow ? 1 : 3} gap={narrow ? 16 : 48}>
        <Col gap={0}><Num t="Float this morning" v={float} set={setFloat} /><Num t="Cash sales" v={sales} set={setSales} /></Col>
        <Col gap={4}><Text color="muted">To the bank, leaving the float</Text><Text size="lg" leading={1.3}>{bank().map(([v, k]) => `${k} x ${name(v)}`).slice(0, 7).join(', ') || 'Nothing to take out'}</Text></Col>
        <Row gap={14} align="end" w="fill"><Row grow gap={8} align="end">{nights.slice(-6).map(x => <Col key={x.id} gap={0} align="center"><Text size={13} color={x.off === 0 ? 'text' : '#f0c36a'}>{x.off > 0 ? '+' : ''}{x.off}</Text><Text size={13} color="muted">{+x.day.slice(8)}.</Text></Col>)}</Row><Button kind="primary" size="lg" onPress={close}>Close the night</Button></Row>
      </Grid>
    </Col>
  )
}
