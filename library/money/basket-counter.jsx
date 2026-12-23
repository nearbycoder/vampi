export const page = { title: 'Basket Counter', icon: 'cart', about: 'Add up while you shop, and stop before the limit', style: {
  dark: false, colors: { bg: '#e8e6e1', surface: '#fafaf8', raised: '#dedbd4', line: '#cbc8c0', text: '#1d1d1b', muted: '#6b6962', accent: '#ffb600', onAccent: '#1d1d1b', key: '#3a3936', brown: '#6a4b36', lcd: '#b9c7ad', seg: '#1c2a1c' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 999, card: 28 } } }
const fmt = n => (n / 100).toFixed(2)

export default function BasketCounter() {
  const [items, setItems] = useSaved('items', [{ c: 249, n: 2 }, { c: 115, n: 1 }, { c: 389, n: 1 }, { c: 95, n: 4 }, { c: 1240, n: 1 }])
  const [limit, setLimit] = useSaved('limit', 6000)
  const [now1, setNow] = useState('')
  const [times, setTimes] = useState(1)
  const narrow = screen.narrow, sum = items.reduce((a, i) => a + i.c * i.n, 0), typed = parseInt(now1 || '0'), left = limit - sum, part = limit ? sum / limit : 1
  const digit = d => setNow(s => (s + d).replace(/^0+/, '').slice(0, 6))
  const add = () => { if (typed > 0) { setItems([...items, { c: typed, n: times }]); setNow(''); setTimes(1) } else if (items.length) setItems([...items, { ...items.at(-1), n: 1 }]) }
  const del = () => { if (now1) setNow(now1.slice(0, -1)); else if (times > 1) setTimes(1); else setItems(items.slice(0, -1)) }
  const keep = () => { if (typed > 0) { setLimit(typed); setNow('') } }
  useKey('*', k => { if (/^[0-9]$/.test(k)) digit(k); else if (k === 'enter') add(); else if (k === 'escape') setNow('') })
  const u = narrow ? 68 : 74, big = narrow ? 24 : 26
  const K = ({ t, bg = 'key', color = '#fafaf8', on, label, size = big }) => <Stack w={u} h={u} radius={u / 2} bg={bg} align="center" justify="center" onPress={on} label={label ?? t} shadow={{ y: 3, blur: 5, color: '#00000040' }} hover={{ opacity: 0.88 }}><Text size={size} weight={500} color={color}>{t}</Text></Stack>
  const cells = 30, lit = Math.round(Math.min(1, part) * cells)
  const lcd = (
    <Col w="fill" bg="lcd" radius={10} pad={narrow ? [16, 12] : [20, 16]} gap={2} border="#9aa892" borderW={2}>
      <Row w="fill"><Text font="terminal" size={22} color="seg" grow>{typed ? `${times} x ${fmt(typed)}` : left < 0 ? 'OVER BY ' + fmt(-left) : 'LEFT ' + fmt(left)}</Text><Text font="terminal" size={22} color="seg">{items.reduce((a, i) => a + i.n, 0)} PCS</Text></Row>
      <Text font="terminal" size={narrow ? 92 : 108} leading={0.95} color="seg" align="right" w="fill" lines={1}>{fmt(typed ? sum + typed * times : sum)}</Text>
      <Draw w="fill" h={14} label={`${Math.round(part * 100)} percent of the limit`}>{({ w }) => Array.from({ length: cells }, (_, i) => <Rect key={i} x={i * w / cells} y={0} w={w / cells - 3} h={14} fill="seg" opacity={i < lit ? 1 : 0.13} />)}</Draw>
    </Col>
  )
  const body = (
    <Col w={narrow ? 'fill' : 430} bg="surface" radius={narrow ? 0 : 34} pad={narrow ? [20, 20] : [34, 32]} gap={narrow ? 20 : 26} shadow={narrow ? undefined : { y: 24, blur: 50, color: '#5b564a55' }} align="center">
      {lcd}
      <Grid cols={4} gap={narrow ? 13 : 16} w={u * 4 + (narrow ? 39 : 48)}>
        {['7', '8', '9'].map(d => <K key={d} t={d} on={() => digit(d)} />)}<K t="C" bg="brown" label="Take back" on={del} />
        {['4', '5', '6'].map(d => <K key={d} t={d} on={() => digit(d)} />)}<K t={'\u00d7' + (times + 1)} bg="brown" size={20} label="One more of it" on={() => setTimes(times % 12 + 1)} />
        {['1', '2', '3'].map(d => <K key={d} t={d} on={() => digit(d)} />)}<K t="Max" bg="brown" size={17} label="Make this the limit" on={keep} />
        <K t="0" on={() => digit('0')} /><K t="00" size={20} on={() => digit('00')} /><K t={'\u2212'} label="Put the last thing back" on={() => items.length && setItems(items.slice(0, -1))} /><K t="+" bg="accent" color="#1d1d1b" size={32} label="Add" on={add} />
      </Grid>
    </Col>
  )
  const list = (
    <Col w={narrow ? 'fill' : 330} gap={0} pad={narrow ? [20, 10] : 0}>
      <Row w="fill" pad={[0, 10]} border="text" borders="b"><Text weight={600} size={narrow ? 16 : 20} grow>In the basket</Text><Text color="muted" onPress={() => setItems([])}>Empty it</Text></Row>
      {[...items].map((i, k) => ({ ...i, k })).reverse().slice(0, narrow ? 6 : 11).map(i => (
        <Row key={i.k} w="fill" h={44} border="line" borders="b" gap={10}>
          <Stepper value={i.n} min={1} max={99} onChange={n => setItems(items.map((x, q) => q === i.k ? { ...x, n } : x))} />
          <Text color="muted" grow>of {fmt(i.c)}</Text><Text weight={600}>{fmt(i.c * i.n)}</Text>
          <Icon name="minus" size={14} color="muted" label="Take out" onPress={() => setItems(items.filter((_, q) => q !== i.k))} />
        </Row>
      ))}
      {!items.length && <Text color="muted">Type a price in cents, then the yellow key.</Text>}
      {left < 0 && <Text color="#b3261e" weight={600}>Over your limit of {fmt(limit)}. Put something back.</Text>}
    </Col>
  )
  return narrow ? <Col w="fill" minH={screen.height} bg="surface" gap={0}>{body}{list}</Col>
    : <Row w="fill" minH={screen.height} justify="center" align="center" gap={110} pad={[40, 30]}>{body}{list}</Row>
}
