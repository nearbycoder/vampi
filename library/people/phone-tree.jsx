export const page = { title: 'Phone tree', icon: 'phone-call', about: 'One message to everyone: each calls two, and nobody is left out when a line is dead' }
export const samples = { './people': ['Amina', 'Jonas', 'Priya', 'Wout', 'Esperanza', 'Tadeusz', 'Mele', 'Ravi', 'Ingrid', 'Oumar', 'Clara', 'Haruto', 'Bronagh', 'Silvio'].map((name, at) => ({ name, at, phone: `0161 555 0${120 + at * 7}`, state: ['yes', 'yes', 'yes', 'yes', 'no', 'yes', 'wait', 'yes'][at] ?? 'wait' })) }
const up = i => Math.floor((i - 1) / 2), level = i => Math.floor(Math.log2(i + 1))

export default function Tree() {
  const people = useRecords('./people', { sort: 'at' }), small = screen.narrow, st = useStyle()
  const [words, setWords] = useSaved('words', 'The hall is flooded. Tonight we meet at the library, at seven.')
  const [on, setOn] = useState(null)
  const [name, setName] = useState('')
  // Whoever could not be reached is skipped: the people below are called by the nearest one above who was.
  const caller = i => { let j = up(i); while (j > 0 && people[j].state === 'no') j = up(j); return Math.max(0, j) }
  const ready = people.filter((p, i) => i > 0 && p.state === 'wait' && (people[caller(i)].state === 'yes' || caller(i) === 0 && people[0].state !== 'wait')), root = people[0]
  const know = people.filter(p => p.state === 'yes').length, dead = people.filter(p => p.state === 'no'), sel = people.get(on) ?? ready[0] ?? root, at = people.indexOf(sel)
  const byCaller = people.map((p, i) => ({ p, calls: ready.filter(x => caller(people.indexOf(x)) === i) })).filter(x => x.calls.length)
  const set = state => { people.put(sel.id, { state }); setOn(null) }, again = () => { people.forEach(p => people.put(p.id, { state: 'wait' })); setOn(null) }
  const add = () => { if (!name.trim()) return; people.add({ name: name.trim(), phone: '', at: (people.at(-1)?.at ?? -1) + 1, state: 'wait' }); setName('') }
  const line = () => (!root ? 'Nobody is on the tree yet.' : root.state === 'wait' ? `${root.name} starts.` : ready.length ? `${know} of ${people.length} know.` : dead.length ? `Done, but for ${dead.map(p => p.name).join(' and ')}.` : 'Everybody knows.')
  const W = Math.min(1120, screen.width - (small ? 32 : 96)), depth = people.length ? level(people.length - 1) : 0, flat = small || depth > 3
  const rowH = 46, dfs = []; const walk = i => { if (i < people.length) { dfs.push(i); walk(2 * i + 1); walk(2 * i + 2) } }; walk(0)
  const H = flat ? dfs.length * rowH : 70 + depth * 104, pw = flat ? 150 : Math.min(118, W / 2 ** depth - 10)
  const pos = i => { if (flat) return [level(i) * 34, dfs.indexOf(i) * rowH + 3]; const d = level(i), n = 2 ** d; return [(i - n + 1 + .5) * W / n - pw / 2, d * 104 + 8] }
  const look = p => (p.state === 'yes' ? ['accent', 'onAccent', 'accent'] : p.state === 'no' ? [undefined, 'bad', 'bad'] : ready.includes(p) || p === root ? ['raised', 'text', 'text'] : ['bg', 'muted', 'line'])
  const acts = sel && <Col w={small ? 'fill' : 400} gap={12}>
            <Col gap={0}><Text size={22} weight={600}>{at === 0 ? `${sel.name} starts the tree` : `${people[caller(at)].name} calls ${sel.name}`}</Text><Entry value={sel.phone} onChange={phone => people.put(sel.id, { phone })} placeholder="Number" label="Number" color="muted" w={220} /></Col>
            <Row gap={8} wrap><Button size="lg" kind="primary" onPress={() => set('yes')}>{at ? 'Reached' : 'Knows it'}</Button><Button size="lg" kind="outline" off={!at} onPress={() => set('no')}>No answer</Button><Button size="lg" kind="outline" icon="phone" label={`Call ${sel.name}`} off={!sel.phone} onPress={() => app.link('tel:' + sel.phone.replace(/[^\d+]/g, ''))} /><Button size="lg" kind="quiet" icon="trash" label={`Remove ${sel.name}`} onPress={() => { people.remove(sel.id); setOn(null) }} /></Row></Col>
  return (
    <Col w="fill" align="center" minH={screen.height} pad={small ? [16, 20] : [48, 40]}>
      <Col w={W} gap={small ? 18 : 26}>
        <Row w="fill" align="start" gap={12}><Col grow gap={4}><Text size={small ? 28 : 40} weight={600} leading={1.12}>{line()}</Text><Entry w="fill" lines={small ? 2 : 1} value={words} onChange={setWords} label="The message" placeholder="The message, word for word" color="muted" size={small ? 16 : 18} /></Col>{!small && <Button h={36} kind="outline" icon="refresh" onPress={again}>New message</Button>}</Row>
        {small && acts}
        {people.length > 0 && <Stack w={W} h={H}>
          <Draw w={W} h={H}>{people.map((p, i) => { if (!i) return null; const j = caller(i), [x, y] = pos(i), [a, b] = pos(j), hot = p.state === 'yes', by = j !== up(i); return <Path key={p.id} d={flat ? `M${a + 14} ${b + 38}V${y + 20}H${x}` : `M${a + pw / 2} ${b + 40}C${a + pw / 2} ${b + 76} ${x + pw / 2} ${y - 36} ${x + pw / 2} ${y}`} stroke={hot ? 'accent' : ready.includes(p) ? 'text' : 'line'} strokeW={hot ? 2.5 : 1.5} dash={by ? [4, 5] : undefined} /> })}</Draw>
          {people.map((p, i) => { const [x, y] = pos(i), [bg, ink, edge] = look(p); return <Row key={p.id} x={x} y={y} w={pw} h={40} radius={20} justify="center" gap={6} pad={[10, 0]} bg={bg ?? 'bg'} border={edge} borderW={sel === p ? 3 : 1} onPress={() => setOn(p.id)} label={`${p.name}, ${{ yes: 'knows', no: 'not reached', wait: 'not called yet' }[p.state]}`} motion="smooth"><Text weight={600} size={14} color={ink} lines={1} strike={p.state === 'no'}>{p.name}</Text></Row> })}
        </Stack>}
        <Row w="fill" wrap={small} align="start" gap={small ? 20 : 48}>
          {!small && acts}
          <Col w={small ? '100%' : undefined} grow={!small} gap={4}>{byCaller.length > 0 && <Text color="muted">On the telephone now</Text>}{byCaller.slice(0, 4).map(({ p, calls }) => <Text key={p.id} size={17} leading={1.5}><Text weight={600}>{p.name}</Text> to {calls.map(c => c.name).join(', then ')}</Text>)}{!byCaller.length && <Text color="muted">{root?.state === 'wait' ? 'Nobody has been called.' : 'No calls are left to make.'}</Text>}</Col>
          <Row w={small ? '100%' : 220} gap={8}><Input grow h={44} icon="plus" placeholder="Add a name" value={name} onChange={setName} onEnter={add} />{small && <Button h={44} kind="outline" icon="refresh" label="New message" onPress={again} />}</Row>
        </Row>
      </Col>
    </Col>)
}
