export const page = { title: 'Outline Plan', icon: 'rows', about: 'A plan that folds, and adds itself up' }
export const samples = { './nodes': [
  { id: 'a', name: 'Open the bakery on Tar Street', order: 1 }, { id: 'b', up: 'a', name: 'Permits', order: 1 }, { id: 'c', up: 'b', name: 'Fire officer signs', hours: 3, done: true, order: 1 }, { id: 'd', up: 'b', name: 'Food licence', hours: 6, done: true, order: 2 }, { id: 'e', up: 'b', name: 'Sign above the door', hours: 2, order: 3 },
  { id: 'f', up: 'a', name: 'The room', order: 2 }, { id: 'g', up: 'f', name: 'Lay the floor', hours: 24, done: true, order: 1 }, { id: 'h', up: 'f', name: 'Counter', order: 2 }, { id: 'i', up: 'h', name: 'Drawing', hours: 5, done: true, order: 1 }, { id: 'j', up: 'h', name: 'Oak top', hours: 12, order: 2 }, { id: 'k', up: 'h', name: 'Glass front', hours: 7, order: 3 }, { id: 'l', up: 'f', name: 'Oven in and tested', hours: 16, order: 3 },
  { id: 'm', up: 'a', name: 'People', order: 3 }, { id: 'n', up: 'm', name: 'Two bakers', hours: 14, done: true, order: 1 }, { id: 'o', up: 'm', name: 'Someone for Saturdays', hours: 6, order: 2 }, { id: 'p', up: 'a', name: 'First week', order: 4 }, { id: 'q', up: 'p', name: 'Bread for the neighbours', hours: 8, order: 1 }, { id: 'r', up: 'p', name: 'Printed bags', hours: 4, order: 2 },
] }

export default function OutlinePlan() {
  const nodes = useRecords('./nodes').by('order'), small = screen.narrow
  const [shut, setShut] = useSaved('shut', []), [sel, setSel] = useState('h'), [root, setRoot] = useState(null)
  const kids = id => nodes.filter(n => (n.up ?? null) === id), one = nodes.get(sel), memo = {}
  const sum = n => memo[n.id] ??= (() => { const k = kids(n.id); return k.length ? k.map(sum).reduce((a, b) => ({ all: a.all + b.all, done: a.done + b.done }), { all: 0, done: 0 }) : { all: n.hours ?? 1, done: n.done ? n.hours ?? 1 : 0 } })()
  const rows = [], walk = (n, d) => { rows.push({ n, d }); if (!shut.includes(n.id)) kids(n.id).forEach(k => walk(k, d + 1)) }
  const from = nodes.get(root); if (from) walk(from, 0); else kids(null).forEach(n => walk(n, 0))
  const at = rows.findIndex(r => r.n.id === sel), next = l => (l.at(-1)?.order ?? 0) + 1, open = id => setShut(shut.filter(x => x !== id))
  const after = () => { if (nodes.length > 200) return; if (!one || one.id === root || !one.up) { const up = one?.id ?? null; if (up) open(up); setSel(nodes.add({ ...(up ? { up } : {}), name: '', hours: 1, order: next(kids(up)) })) } else { const s = kids(one.up), i = s.findIndex(n => n.id === one.id), b = s[i + 1]; setSel(nodes.add({ up: one.up, name: '', hours: 1, order: b ? (one.order + b.order) / 2 : one.order + 1 })) } }
  const inward = () => { if (!one) return; const s = kids(one.up ?? null), p = s[s.findIndex(n => n.id === one.id) - 1]; if (p) { nodes.put(one.id, { up: p.id, order: next(kids(p.id)) }); open(p.id) } }
  const outward = () => { const p = nodes.get(one?.up); if (p) { const s = kids(p.up ?? null), b = s[s.findIndex(n => n.id === p.id) + 1]; nodes.put(one.id, { up: p.up, order: b ? (p.order + b.order) / 2 : p.order + 1 }) } }
  const swap = d => { if (!one) return; const s = kids(one.up ?? null), o = s[s.findIndex(n => n.id === one.id) + d]; if (o) { nodes.put(one.id, { order: o.order }); nodes.put(o.id, { order: one.order }) } }
  const tick = (n, done) => { const k = kids(n.id); if (k.length) k.forEach(c => tick(c, done)); else nodes.put(n.id, { done }) }
  const drop = id => { kids(id).forEach(k => drop(k.id)); nodes.remove(id) }
  useKey('down', () => at < rows.length - 1 && setSel(rows[at + 1].n.id)); useKey('up', () => at > 0 && setSel(rows[at - 1].n.id))
  const total = (from ? [from] : kids(null)).map(sum).reduce((a, b) => ({ all: a.all + b.all, done: a.done + b.done }), { all: 0, done: 0 }), step = small ? 18 : 28
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [12, 16] : [40, 36]}>
      <Col w="fill" maxW={860} gap={small ? 14 : 20}>
        <Row w="fill" gap={4} wrap>
          {[['After', 'plus', after], ['Inwards', 'arrow-right', inward], ['Outwards', 'arrow-left', outward], ['Up', 'arrow-up', () => swap(-1)], ['Down', 'arrow-down', () => swap(1)]].map(([l, icon, f]) => <Button key={l} kind={l === 'After' ? 'plain' : 'quiet'} icon={icon} label={l} onPress={f}>{l === 'After' ? 'New line' : undefined}</Button>)}
          <Button kind="quiet" icon="trash" label="Delete" off={!one} onPress={() => { drop(sel); setSel(rows[at - 1]?.n.id ?? null); if (sel === root) setRoot(null) }} />
          <Space />{root ? <Button kind="quiet" onPress={() => setRoot(null)}>Whole plan</Button> : <Text size="sm" color="muted">{total.all - total.done} h left of {total.all}</Text>}
        </Row>
        <Col gap={0}>
          {rows.map(({ n, d }) => {
            const s = sum(n), k = kids(n.id), full = s.all > 0 && s.done === s.all, on = sel === n.id, big = d === 0
            return (
              <Row key={n.id} w="fill" minH={big ? 60 : small ? 44 : 38} gap={0} radius="control" bg={on ? 'surface' : undefined} onPress={() => setSel(n.id)} label={n.name || 'Empty line'}>
                {Array.from({ length: d }, (_, i) => <Col key={i} w={step} h="fill" align="center"><Col w={1} h="fill" bg="line" /></Col>)}
                <Row w={step + 2} justify="center" h="fill" onPress={k.length ? () => setShut(shut.includes(n.id) ? shut.filter(x => x !== n.id) : [...shut, n.id]) : () => tick(n, !n.done)} label={k.length ? 'Fold' : 'Done'}>
                  {k.length ? <Icon name={shut.includes(n.id) ? 'chevron-right' : 'chevron-down'} size={16} color="muted" /> : <Stack w={15} h={15} radius={8} border={n.done ? 'accent' : 'muted'} bg={n.done ? 'accent' : undefined} align="center" justify="center">{n.done && <Icon name="check" size={11} stroke={3} color="onAccent" />}</Stack>}
                </Row>
                <Row grow pad={[6, 0]}>{on ? <Entry grow label="Line" placeholder="Write it" size={big ? 'xl' : 'md'} weight={k.length ? 600 : 400} value={n.name} onChange={name => nodes.put(n.id, { name })} onEnter={after} /> : <Text lines={1} grow size={big ? 'xl' : 'md'} weight={k.length ? 600 : 400} color={full ? 'muted' : 'text'} strike={!k.length && !!n.done}>{n.name || ' '}</Text>}</Row>
                {k.length > 0 ? <Row gap={10} pad={[0, 0, 10, 0]}>{on && !small && n.id !== root && <Button size="sm" kind="quiet" onPress={() => setRoot(n.id)}>Only this</Button>}<Col w={small ? 40 : 90}><Progress value={s.all ? s.done / s.all : 0} h={3} color={full ? 'good' : 'accent'} /></Col><Text size="sm" color="muted" w={42} align="right">{s.all} h</Text></Row>
                  : on ? <Row pad={[0, 0, 4, 0]}><Stepper value={n.hours ?? 1} min={1} max={200} onChange={hours => nodes.put(n.id, { hours })} /></Row> : <Text size="sm" color="muted" align="right" w={52}>{`${n.hours ?? 1} h  `}</Text>}
              </Row>
            )
          })}
          {!rows.length && <Empty icon="rows" title="An empty plan" action={<Button onPress={after}>Write the first line</Button>} />}
        </Col>
      </Col>
    </Col>
  )
}
