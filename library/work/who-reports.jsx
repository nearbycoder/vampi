export const page = { title: 'Who Reports', icon: 'git-merge', about: 'The company as a tree, with a way to try changes' }
export const samples = { './people': [
  { id: 'a', name: 'Helena Voss', job: 'Director' }, { id: 'b', name: 'Martin Oduya', job: 'Product', boss: 'a' }, { id: 'c', name: 'Clara Nygaard', job: 'Making', boss: 'a' }, { id: 'd', name: 'Ibrahim Sesay', job: 'Shops', boss: 'a' },
  { id: 'e', name: 'Petra Kolar', job: 'Design', boss: 'b' }, { id: 'f', name: 'Jun Watanabe', job: 'Research', boss: 'b' }, { id: 'g', name: 'Sofia Reyes', job: 'Cutting room', boss: 'c' }, { id: 'h', name: '', job: 'Quality', boss: 'c' }, { id: 'i', name: 'Anders Holm', job: 'Ghent shop', boss: 'd' }, { id: 'j', name: 'Mei Tan', job: 'Online', boss: 'd' }, { id: 'k', name: '', job: 'Illustrator', boss: 'e' },
] }

export default function WhoReports() {
  const people = useRecords('./people'), small = screen.narrow, { radius } = useStyle()
  const [sel, setSel] = useState('a'), [moving, setMoving] = useState(false)
  const kids = id => people.filter(p => p.boss === id), under = id => kids(id).reduce((n, k) => n + 1 + under(k.id), 0), inside = (id, of) => id === of || kids(of).some(k => inside(id, k.id))
  const roots = people.filter(p => !people.get(p.boss)), one = people.get(sel)
  // Leaves take the next free place; a boss stands over the middle of theirs.
  const spots = {}; let leaf = 0, deep = 0, line = 0
  const set = (p, d) => { deep = Math.max(deep, d); const row = line++, k = kids(p.id).map(c => set(c, d + 1)); const u = k.length ? (k[0] + k.at(-1)) / 2 : leaf++; spots[p.id] = { u, d, row }; return u }
  roots.forEach(r => set(r, 0))
  const cw = small ? 236 : 148, ch = 62, full = screen.width - (small ? 32 : 64), step = small ? 0 : Math.max(158, Math.min(210, (full - cw) / Math.max(1, leaf - 1))), up = small ? 74 : 122
  const at = p => { const s = spots[p.id]; return small ? { x: s.d * 28, y: s.row * up } : { x: s.u * step, y: s.d * up } }
  const W = small ? cw + deep * 28 : Math.max(cw, (leaf - 1) * step + cw), H = small ? line * up : deep * up + ch + 4
  const press = p => { if (moving && one && p.id !== one.id && !inside(p.id, one.id)) { people.put(one.id, { boss: p.id }); setMoving(false) } else if (!moving) setSel(p.id) }
  const drop = () => { kids(one.id).forEach(k => people.put(k.id, { boss: one.boss })); people.remove(one.id); setSel(one.boss); setMoving(false) }
  const open = people.filter(p => !p.name).length
  return (
    <Col w="fill" minH={screen.height}>
      <Scroll dir="x" w="fill" pad={small ? 16 : [32, 40]} grow align={small ? 'start' : 'center'} justify={W < full ? 'center' : 'start'}>
        <Stack w={W} h={H}>
          <Draw x={0} y={0} w={W} h={H}>
            {people.map(p => { const b = people.get(p.boss); if (!b) return null; const a = at(b), c = at(p); return <Path key={p.id} d={small ? `M${a.x + 14} ${a.y + ch}V${c.y + ch / 2}H${c.x}` : `M${a.x + cw / 2} ${a.y + ch}V${a.y + ch + (up - ch) / 2}H${c.x + cw / 2}V${c.y}`} stroke={one && (inside(p.id, one.id) && p.id !== one.id) ? 'accent' : 'line'} strokeW={1.5} /> })}
          </Draw>
          {people.map(p => {
            const q = at(p), on = p.id === sel, can = moving && one && p.id !== one.id && !inside(p.id, one.id), n = kids(p.id).length
            return (
              <Col key={p.id} x={q.x} y={q.y} w={cw} h={ch} justify="center" gap={1} pad={[13, 0]} radius={Math.min(10, radius.card)} bg={p.name ? 'surface' : 'bg'} border={on || can ? 'accent' : p.name ? 'line' : 'muted'} borderW={on ? 2 : 1}
                motion="spring" opacity={moving && !can && !on ? 0.4 : 1} onPress={() => press(p)} label={p.name || `Open post, ${p.job}`}>
                <Row w="fill" gap={6}><Text grow lines={1} weight={600} color={p.name ? 'text' : 'muted'}>{p.name || 'Open post'}</Text>{n > 0 && <Text size="xs" color="muted">{under(p.id)}</Text>}</Row>
                <Text lines={1} size="sm" color="muted">{p.job}</Text>
              </Col>
            )
          })}
        </Stack>
      </Scroll>
      <Col w="fill" align="center" pad={small ? 12 : [32, 20]} border="line" borders="t" bg="surface">
        {one ? moving ? (
          <Row w="fill" maxW={900} gap={12}><Text grow>Press the person {one.name || one.job} should report to.</Text><Button onPress={() => setMoving(false)}>Cancel</Button></Row>
        ) : (
          <Row key={one.id} w="fill" maxW={980} gap={8} wrap={small}>
            <Input grow w={small ? (screen.width - 32) / 2 : undefined} placeholder="Open post" value={one.name} onChange={name => people.put(one.id, { name })} /><Input grow w={small ? (screen.width - 32) / 2 : undefined} placeholder="What they do" value={one.job} onChange={job => people.put(one.id, { job })} />
            {!small && <Text size="sm" color="muted">{kids(one.id).length ? `${kids(one.id).length} direct, ${under(one.id)} in all` : 'nobody under them'}</Text>}
            <Button icon="plus" onPress={() => { if (kids(one.id).length < 9) setSel(people.add({ name: '', job: 'New post', boss: one.id })) }}>{small ? 'Report' : 'Add a report'}</Button>
            {one.boss && <Button icon="move" onPress={() => setMoving(true)}>Move</Button>}
            {one.boss && <Button kind="danger" icon="trash" label="Remove" onPress={drop} />}
          </Row>
        ) : roots.length ? <Text color="muted">{people.length} posts, {open} open. Press someone to change them.</Text> : <Button kind="primary" onPress={() => setSel(people.add({ name: '', job: 'Director' }))}>Begin at the top</Button>}
      </Col>
    </Col>
  )
}
