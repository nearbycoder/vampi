export const page = { title: 'Freezer', icon: 'layers', about: 'Which drawer, how old, how many', style: {
  dark: true, colors: { bg: '#071a2b', surface: '#0c2740', raised: '#143654', line: '#24507a', text: '#e8f6ff', muted: '#86aecb', accent: '#6fe3ff', onAccent: '#071a2b', warn: '#ffb648' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 4, card: 6 }, sizes: { md: 14, sm: 12.5, xs: 11 } } }
const ago = m => { const d = new Date(today().slice(0, 8) + '01'); d.setUTCMonth(d.getUTCMonth() - m); return d.toISOString().slice(0, 7) }
export const samples = { './bags': [
  { name: 'Peas', n: 2, on: ago(2), keep: 12, drawer: 0, w: 2 }, { name: 'Broad beans', n: 1, on: ago(5), keep: 12, drawer: 0, w: 1 }, { name: 'Berries', n: 3, on: ago(5), keep: 12, drawer: 0, w: 2 }, { name: 'Ice', n: 1, on: ago(1), keep: 24, drawer: 0, w: 1 },
  { name: 'Ragù', n: 4, on: ago(1), keep: 4, drawer: 1, w: 3 }, { name: 'Chicken stock', n: 3, on: ago(5), keep: 6, drawer: 1, w: 2 }, { name: 'Dal', n: 1, on: ago(4), keep: 4, drawer: 1, w: 1 },
  { name: 'Pork shoulder', n: 1, on: ago(3), keep: 6, drawer: 2, w: 3 }, { name: 'Prawns', n: 1, on: ago(4), keep: 4, drawer: 2, w: 1 }, { name: 'Chicken thighs', n: 2, on: ago(1), keep: 9, drawer: 2, w: 2 },
  { name: 'Sliced loaf', n: 1, on: ago(0), keep: 3, drawer: 3, w: 2 }, { name: 'Puff pastry', n: 2, on: ago(2), keep: 6, drawer: 3, w: 1 }, { name: 'Vanilla ice cream', n: 1, on: ago(1), keep: 4, drawer: 3, w: 2 }] }
const NAMES = ['Green things', 'Ready to eat', 'Meat and fish', 'Bread and sweet'], SLOTS = 6
const months = b => { const [y, m] = b.on.split('-').map(Number), [a, c] = today().split('-').map(Number); return (a - y) * 12 + c - m }
const age = b => Math.min(1.2, months(b) / b.keep), said = b => { const m = months(b); return m < 1 ? 'this month' : `${m} mo` }

function Bag({ b, on, W, onPress }) {
  const k = age(b), old = k >= 1, w = b.w / SLOTS * W
  return (
    <Stack w={w} h={92} pad={3} onPress={onPress} label={`${b.name}, ${b.n}, ${said(b)}`} motion="spring">
      <Col w="fill" h="fill" radius="control" bg={on ? 'accent' : old ? 'warn/22' : `accent/${Math.round(30 - k * 22)}`} border={on ? 'accent' : old ? 'warn' : 'accent/45'} pad={w < 70 ? [5, 7] : [10, 8]} justify="between" clip>
        <Text lines={2} weight={600} size={w < 70 ? 11 : 14} leading={1.2} color={on ? 'onAccent' : 'text'}>{b.name}</Text>
        <Row w="fill" gap={4}><Text size="xs" grow lines={1} color={on ? 'onAccent' : old ? 'warn' : 'muted'}>{w < 70 ? '' : said(b)}</Text><Text size={18} weight={700} leading={1} color={on ? 'onAccent' : 'text'}>{b.n}</Text></Row>
      </Col>
    </Stack>
  )
}
export default function Freezer() {
  const bags = useRecords('./bags'), small = screen.narrow
  const [at, setAt] = useState(null)
  const [q, setQ] = useState('')
  const W = small ? screen.width - 44 : Math.min(760, screen.width - 440), b = bags.get(at), room = d => SLOTS - bags.filter(x => x.drawer === d).reduce((a, x) => a + x.w, 0)
  const found = q.trim() ? bags.filter(x => x.name.toLowerCase().includes(q.trim().toLowerCase())) : [], free = NAMES.findIndex((_, d) => room(d) > 0)
  const add = () => { if (q.trim() && !found.length && free >= 0) { setAt(bags.add({ name: q.trim(), n: 1, on: today().slice(0, 7), keep: 6, drawer: free, w: 1 })); setQ('') } }
  const use = () => { if (b.n > 1) bags.put(b.id, { n: b.n - 1 }); else { bags.remove(b.id); setAt(null) } }
  const first = [...bags].sort((x, y) => age(y) - age(x)).slice(0, 5), Flow = small ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} gap={small ? 20 : 48} pad={small ? 12 : [44, 36]} align={small ? 'stretch' : 'start'} justify="center">
      <Col w={W + 20} gap={small ? 12 : 16}>
        <Input icon="search" h={48} size={16} placeholder="Is there any…" value={q} onChange={setQ} onEnter={() => found[0] ? setAt(found[0].id) : add()} />
        {q.trim() !== '' && <Row w="fill" gap={10} minH={36}><Text grow color={found.length ? 'accent' : 'muted'}>{found.length ? found.map(x => `${x.name}: ${NAMES[x.drawer].toLowerCase()}, ${x.n}`).join('   ') : free < 0 ? 'None, and every drawer is full' : 'None in here'}</Text>{!found.length && free >= 0 && <Button size="sm" kind="primary" icon="plus" onPress={add}>Freeze some</Button>}</Row>}
        {NAMES.map((name, d) => (
          <Col key={name} gap={0} bg="surface" border="line" radius="card" pad={[10, 0, 10, 10]}>
            <Row w="fill" h={92} gap={0}>
              {bags.where({ drawer: d }).map(x => <Bag key={x.id} b={x} W={W} on={at === x.id || found.some(y => y.id === x.id)} onPress={() => setAt(at === x.id ? null : x.id)} />)}
              {room(d) > 0 && <Stack w={room(d) / SLOTS * W} h={92} pad={3} onPress={() => b && b.drawer !== d && b.w <= room(d) && bags.put(b.id, { drawer: d })} label={`Space in ${name}`}><Col w="fill" h="fill" border={b && b.drawer !== d && b.w <= room(d) ? 'accent' : 'line/60'} radius="control" align="center" justify="center">{b && b.drawer !== d && b.w <= room(d) && <Text size="xs" color="accent">move here</Text>}</Col></Stack>}
            </Row>
            <Row w="fill" h={38} pad={[0, 0, 0, 3]} gap={10}><Text size="sm" color="muted" grow>{name}</Text><Row w={86} h={9} radius={5} bg="line"><Text> </Text></Row><Text size="sm" color="muted" w={small ? 118 : 250} align="end">{room(d) ? `${room(d)} of ${SLOTS} free ` : 'full '}</Text></Row>
          </Col>))}
      </Col>
      <Col w={small ? 'fill' : 300} gap={18} pad={small ? [4, 0] : 0}>
        {b ? (
          <Col gap={14} enter="fade">
            <Entry label="Name" value={b.name} size={24} weight={700} onChange={v => bags.put(b.id, { name: v })} />
            <Text color={age(b) >= 1 ? 'warn' : 'muted'}>{age(b) >= 1 ? 'Past its best, use it now' : `Good for ${b.keep - months(b)} more ${b.keep - months(b) === 1 ? 'month' : 'months'}`}</Text>
            <Row w="fill"><Text grow>Bags</Text><Stepper value={b.n} min={1} max={40} onChange={n => bags.put(b.id, { n })} /></Row>
            <Row w="fill"><Text grow>Keeps, months</Text><Stepper value={b.keep} min={1} max={24} onChange={keep => bags.put(b.id, { keep })} /></Row>
            <Row w="fill"><Text grow>Takes up</Text><Stepper value={b.w} min={1} max={Math.min(4, b.w + room(b.drawer))} onChange={w => bags.put(b.id, { w })} /></Row>
            <Button kind="primary" size="lg" wide onPress={use}>{b.n > 1 ? 'Take one out' : 'Take the last one'}</Button>
            <Button kind="quiet" icon="trash" onPress={() => { bags.remove(b.id); setAt(null) }}>Throw it away</Button>
          </Col>
        ) : (
          <Col gap={0}><Text size={24} weight={700} leading={1.2}>Eat these first</Text><Space h={12} />{first.map(x => <Row key={x.id} w="fill" h={48} gap={12} border="line" borders="t" onPress={() => setAt(x.id)}><Text grow lines={1}>{x.name}</Text><Col w={70}><Progress value={age(x)} color={age(x) >= 1 ? 'warn' : 'accent'} h={5} /></Col><Text size="sm" color="muted" w={44} align="end">{said(x).replace('this month', 'new')}</Text></Row>)}{!first.length && <Text color="muted">Empty. A good day to defrost it.</Text>}</Col>)}
      </Col>
    </Flow>
  )
}
