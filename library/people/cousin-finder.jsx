export const page = { title: 'How are we related', icon: 'tree', about: 'Choose two people of the family and see the way between them, up and down again' }
const K = (name, a, b, w) => ({ name, a: a ? 's' + a : '', b: b ? 's' + b : '', with: w ? 's' + w : '' })
export const samples = { './people': [K('Eulalia', 0, 0, 2), K('Casimir', 0, 0, 1), K('Hedda', 1, 2, 4), K('Joaquim', 0, 0, 3), K('Bram', 1, 2, 6), K('Nkechi', 0, 0, 5), K('Ottoline', 1, 2), K('Marta', 3, 4, 9), K('Farid', 0, 0, 8), K('Lucas', 3, 4), K('Adanna', 5, 6, 12), K('Sven', 0, 0, 11), K('Chike', 5, 6), K('Leni', 8, 9), K('Yusra', 8, 9), K('Ivo', 11, 12), K('Teodor', 13)] }
const TH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'], TIMES = ['', 'once', 'twice', 'three times', 'four times', 'five times']
const great = (n, w) => (n <= 0 ? w : 'great-'.repeat(Math.min(6, n - 1)) + 'grand' + w)

export default function Finder() {
  const people = useRecords('./people'), small = screen.narrow
  const [p, setP] = useState('s14')
  const [q, setQ] = useState('s16')
  const [slot, setSlot] = useState('q')
  const [draft, setDraft] = useState(null)
  const A = people.get(p), B = people.get(q)
  // Everybody above a person, with the way there. Seen people are not walked twice, so a knot in the records cannot go round for ever.
  const above = x => { const seen = {}, todo = x ? [[x.id, [x.id]]] : []; while (todo.length) { const [id, way] = todo.shift(), r = people.get(id); if (!r || seen[id]) continue; seen[id] = way; for (const u of [r.a, r.b]) if (u) todo.push([u, [...way, u]]) } return seen }
  const link = (x, y) => { if (!x || !y) return null; const u = above(x), v = above(y), both = Object.keys(u).filter(id => v[id]).sort((m, n) => u[m].length + v[m].length - u[n].length - v[n].length); if (!both.length) return null; const top = both[0]; return { up: u[top], down: v[top], top, tops: both.filter(id => u[id].length === u[top].length && v[id].length === v[top].length) } }
  const word = l => {
    const a = l.up.length - 1, b = l.down.length - 1, half = l.tops.length < 2 && a && b && [l.up, l.down].every(w => { const c = people.get(w.at(-2)); return c.a && c.b }), m = Math.min(a, b), d = Math.abs(a - b)
    if (!a && !b) return ['the same person', 1]
    if (!a) return [great(b - 1, 'parent'), 0]; if (!b) return [great(a - 1, 'child'), 0]
    if (m === 1 && !d) return [half ? 'half-siblings' : 'siblings', 1]
    if (m === 1) return [(half ? 'half-' : '') + (a < b ? (d === 1 ? 'aunt or uncle' : great(d - 1, 'aunt or uncle').replace('grandaunt or uncle', 'grand-aunt or grand-uncle')) : d === 1 ? 'niece or nephew' : great(d - 1, 'niece or nephew').replace('grandniece or nephew', 'grand-niece or grand-nephew')), 0]
    return [`${half ? 'half-' : ''}${TH[m - 1] ?? `${m - 1}th`} cousins${d ? `, ${TIMES[d] ?? `${d} times`} removed` : ''}`, 1]
  }
  let l = link(A, B), via = ''
  if (!l && A && B) { if (A.with === B.id || B.with === A.id) via = `${A.name} and ${B.name} are a couple.`; else { const wa = people.get(A.with), wb = people.get(B.with), m = link(wa, B), n = link(A, wb); if (m) { l = m; const [w, both] = word(m); via = `${B.name} is related by marriage: ${both ? `${wa.name} and ${B.name} are ${w}` : `${wa.name} is ${B.name}’s ${w}`}.` } else if (n) { l = n; const [w, both] = word(n); via = `${A.name} is related by marriage: ${both ? `${A.name} and ${wb.name} are ${w}` : `${A.name} is ${wb.name}’s ${w}`}.` } } }
  const said = !A || !B ? 'Choose two people.' : A === B ? `${A.name} and ${A.name}. That was easy.` : via || (l ? (() => { const [w, both] = word(l); return both ? `${A.name} and ${B.name} are ${w}.` : `${A.name} is ${B.name}’s ${w}.` })() : `${A.name} and ${B.name} are not related, as far as anybody has written down.`)
  const shared = l && A !== B ? l.tops.map(id => people.get(id)?.name).join(' and ') : '', way = l ? [...l.up, ...l.down.slice(0, -1).reverse()] : [], peak = l ? l.up.length - 1 : 0
  const save = () => { if (!draft.name.trim()) { app.notify('A name first'); return } const { id, ...f } = draft; f.name = f.name.trim(); if (id && [f.a, f.b].some(u => u && above(people.get(u))[id])) { app.notify('Nobody can be their own ancestor'); return } if (id) people.put(id, f); else { const n = people.add(f); if (slot === 'p') setP(n); else setQ(n) } setDraft(null) }
  const W = Math.min(1080, screen.width - (small ? 32 : 112)), H = small ? 300 : 340, rise = (H - 84) / Math.max(1, peak, way.length - 1 - peak), xs = i => (way.length < 2 ? W / 2 : (small ? 34 : 60) + i * (W - (small ? 68 : 120)) / (way.length - 1)), ys = i => (i <= peak ? 44 + (peak - i) * rise : 44 + (i - peak) * rise)
  const pick = id => { if (slot === 'p') setP(id); else setQ(id); setSlot(slot === 'p' ? 'q' : 'p') }, seat = (key, x) => <Button size="lg" kind={slot === key ? 'primary' : 'outline'} onPress={() => setSlot(key)}>{x ? x.name : 'Nobody'}</Button>
  const none = { value: '', label: 'Not known' }, names = people.filter(x => x.id !== draft?.id).map(x => ({ value: x.id, label: x.name }))
  return (
    <Col w="fill" align="center" minH={screen.height} pad={small ? [16, 22] : [56, 44]}>
      <Col w={W} gap={small ? 18 : 24}>
        <Col w="fill" gap={6}><Text size={small ? 29 : 46} weight={600} leading={1.12} track={small ? -.4 : -1}>{said}</Text>{shared ? <Text size={small ? 16 : 19} color="muted">{l.up.length > 1 && l.down.length > 1 ? `The way goes over ${shared}.` : `${Math.max(l.up.length, l.down.length) - 1} ${l.up.length + l.down.length === 3 ? 'generation' : 'generations'} apart.`}</Text> : null}</Col>
        {way.length > 1 && <Stack w={W} h={H}><Draw w={W} h={H}>
          <Path d={way.map((_, i) => `${i ? 'L' : 'M'}${xs(i)} ${ys(i)}`).join('')} stroke="accent" strokeW={3} />{way.map((id, i) => <Circle key={id} cx={xs(i)} cy={ys(i)} r={i === peak ? 15 : i === 0 || i === way.length - 1 ? 12 : 8} fill={i === 0 || i === way.length - 1 ? 'accent' : 'bg'} stroke="accent" strokeW={3} />)}</Draw>
          {way.map((id, i) => { const end = i === 0 || i === way.length - 1, t = end && small ? 68 : 120, side = !end && i !== peak, left = side && i < peak; return <Text key={id} x={side ? (left ? Math.max(0, xs(i) - 18 - t) : xs(i) + 18) : Math.max(0, Math.min(W - t, xs(i) - t / 2))} y={side ? ys(i) - 14 : i === peak ? 0 : ys(i) + 20} w={side ? (left ? Math.min(t, xs(i) - 18) : Math.min(t, W - xs(i) - 18)) : t} align={side ? (left ? 'end' : 'start') : 'center'} size={small ? 14 : 17} weight={600} lines={1}>{people.get(id)?.name ?? ''}</Text> })}</Stack>}
        <Row w="fill" gap={8} wrap>{seat('p', A)}<Text color="muted">and</Text>{seat('q', B)}<Space /><Button h={44} kind="quiet" icon="edit" off={!(slot === 'p' ? A : B)} onPress={() => setDraft({ ...(slot === 'p' ? A : B) })}>Change</Button><Button h={44} kind="outline" icon="plus" onPress={() => setDraft({ name: '', a: '', b: '', with: '' })}>Person</Button></Row>
        <Row w="fill" gap={small ? 4 : 6} wrap>{people.map(x => { const on = x.id === p || x.id === q; return <Row key={x.id} h={small ? 44 : 36} pad={[12, 0]} radius="control" bg={on ? 'raised' : undefined} border={on ? 'accent' : 'line'} hover={{ bg: 'raised' }} onPress={() => pick(x.id)} label={`Choose ${x.name}`}><Text weight={on ? 600 : 400} color={way.includes(x.id) ? 'text' : 'muted'}>{x.name}</Text></Row> })}</Row>
      </Col>
      {draft && <Dialog title={draft.id ? draft.name : 'Somebody in the family'} w={440} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { people.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}><Field label="Name"><Input value={draft.name} onChange={v => setDraft({ ...draft, name: v })} placeholder="First name" /></Field>{[['a', 'One parent'], ['b', 'Other parent'], ['with', 'Married to, or lives with']].map(([k, t]) => <Field key={k} label={t}><Select w="fill" value={draft[k]} options={[none, ...names]} onChange={v => setDraft({ ...draft, [k]: v })} /></Field>)}</Col></Dialog>}
    </Col>)
}
