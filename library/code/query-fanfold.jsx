export const page = { title: 'Query fanfold', icon: 'printer', about: 'Ask a table in SQL and get a printout', style: {
  dark: false, colors: { bg: '#7d8a86', surface: '#fcfdf9', raised: '#dcecdc', line: '#a9c4ac', text: '#20302a', muted: '#586a61', accent: '#0f6b4b', onAccent: '#ffffff', bad: '#a62a1c' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 12, sm: 13, md: 14, lg: 16, xl: 20, title: 24, hero: 40 }, radius: { control: 2, card: 0 } } }
const CITY = ['Turin', 'Lyon', 'Ghent', 'Porto'], ITEM = [['Lamp', 128], ['Stool', 74], ['Shelf', 210], ['Hook', 9], ['Mirror', 96]], WHO = ['Aino', 'Bruno', 'Chidi', 'Dalia', 'Emre', 'Freya']
export const samples = { './orders': Array.from({ length: 48 }, (_, i) => { const [item, price] = ITEM[(i * 7 + (i >> 2)) % 5], qty = 1 + (i * 5) % 4; return { id: String(1001 + i), day: `2026-${i < 20 ? 11 : 12}-${String(1 + (i * 3) % 28).padStart(2, '0')}`, city: CITY[(i * 3 + (i >> 3)) % 4], buyer: WHO[(i * 11) % 6], item, qty, total: price * qty } }), './asked': [{ q: 'select city, count(*), sum(total) from orders group by city order by sum(total) desc' }, { q: 'select * from orders where total > 400 and city != \'Lyon\' order by day' }, { q: "select item, avg(qty), max(total) from orders where day like '2026-12%' group by item" }] }
// A small SQL: select … from orders [where …] [group by …] [order by …] [limit …]
function ask(q, table) {
  const T = q.match(/'(?:[^']|'')*'|<=|>=|!=|<>|[\w.]+|[^\s\w]/g) ?? [], cols = Object.keys(table[0] ?? { id: 1 }); let i = 0
  const is = w => T[i]?.toLowerCase() === w, eat = w => is(w) && !!++i, need = w => { if (!eat(w)) throw Error(`Expected “${w}” ${T[i] ? `before “${T[i]}”` : 'at the end'}.`) }
  const col = () => { const c = T[i++]?.toLowerCase(); if (!cols.includes(c)) throw Error(`There is no column “${c ?? ''}”. There are ${cols.join(', ')}.`); return c }
  const field = () => { const f = T[i]?.toLowerCase(); if (T[i + 1] !== '(') { const c = col(); return { name: c, c } } if (!['count', 'sum', 'avg', 'min', 'max'].includes(f)) throw Error(`There is no function “${f}”.`); i += 2; const c = f === 'count' && eat('*') ? '*' : col(); need(')'); return { name: `${f}(${c})`, f, c } }
  const list = f => { const l = [f()]; while (eat(',')) l.push(f()); return l }, value = () => { const t = T[i++]; if (t === undefined) throw Error('A value is missing at the end.'); if (t === '-') return -T[i++]; return t[0] === "'" ? t.slice(1, -1).replaceAll("''", "'") : isNaN(t) ? (() => { throw Error(`Put “${t}” in quotes: '${t}'.`) })() : +t }
  const test = () => {
    if (eat('not')) { const t = test(); return r => !t(r) } if (eat('(')) { const t = any(); need(')'); return t }
    const c = col(), no = eat('not'), wrap = f => no ? r => !f(r) : f
    if (eat('like')) { const re = new RegExp(`^${String(value()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('%', '.*').replaceAll('_', '.')}$`, 'i'); return wrap(r => re.test(String(r[c]))) }
    if (eat('in')) { need('('); const l = list(value); need(')'); return wrap(r => l.includes(r[c])) } if (eat('between')) { const a = value(); need('and'); const b = value(); return wrap(r => r[c] >= a && r[c] <= b) }
    const o = T[i++], v = value(), F = { '=': (a, b) => a == b, '!=': (a, b) => a != b, '<>': (a, b) => a != b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b }[o]; if (!F) throw Error(`“${o ?? ''}” cannot compare two values.`); return r => F(r[c], v)
  }
  const both = () => { let t = test(); while (eat('and')) { const a = t, b = test(); t = r => a(r) && b(r) } return t }, any = () => { let t = both(); while (eat('or')) { const a = t, b = both(); t = r => a(r) || b(r) } return t }
  need('select'); const out = eat('*') ? cols.map(c => ({ name: c, c })) : list(field); need('from'); need('orders')
  const where = eat('where') ? any() : () => true, by = eat('group') ? (need('by'), list(col)) : null, order = eat('order') ? (need('by'), list(() => ({ ...field(), down: eat('desc') || (eat('asc'), false) }))) : [], limit = eat('limit') ? value() : Infinity
  eat(';'); if (T[i]) throw Error(`Did not expect “${T[i]}”.`)
  const sums = by || out.some(f => f.f), loose = sums && [...out, ...order].find(f => !f.f && !by?.includes(f.c)); if (loose) throw Error(`Group by ${loose.c}, or put it in a function.`)
  const rows = table.filter(where), sets = by ? Object.values(Object.groupBy(rows, r => JSON.stringify(by.map(c => r[c])))) : [rows]
  const get = (f, l) => { if (!f.f) return l[0]?.[f.c]; if (f.f === 'count') return l.length; const v = l.map(r => r[f.c]); if (!v.length) return ''; if (f.f === 'min' || f.f === 'max') return v.reduce((a, b) => (f.f === 'min' ? b < a : b > a) ? b : a); const s = v.reduce((a, b) => a + (+b || 0), 0); return f.f === 'sum' ? s : +(s / v.length).toFixed(2) }
  const made = (sums ? sets : rows.map(r => [r])).map(l => ({ cells: out.map(f => get(f, l)), keys: order.map(f => get(f, l)) }))
  made.sort((a, b) => { for (let k = 0; k < order.length; k++) { const x = a.keys[k], y = b.keys[k]; if (x !== y) return (x > y ? 1 : -1) * (order[k].down ? -1 : 1) } return 0 })
  return { head: out.map(f => f.name), rows: made.slice(0, limit).map(m => m.cells), read: rows.length }
}

export default function QueryFanfold() {
  const n = screen.narrow, orders = useRecords('./orders'), asked = useRecords('./asked')
  const [q, setQ] = useSaved('query', 'select city, item, count(*), sum(qty), sum(total) from orders where total > 50 group by city, item order by sum(total) desc')
  const got = useMemo(() => { try { return ask(q, orders) } catch (e) { return { bad: e.message } } }, [q, orders.length]), W = n ? 96 : 0
  const keep = () => { if (!got.bad && !asked.some(a => a.q === q.trim())) asked.add({ q: q.trim() }) }, most = got.head?.map((_, k) => typeof got.rows[0]?.[k] === 'number' && got.head[k] !== 'id' ? Math.max(...got.rows.map(r => r[k])) : 0)
  return (
    <Row w="fill" minH={screen.height} justify="center" pad={n ? [6, 0] : [40, 0]} align="stretch">
      <Row w="fill" maxW={1080} bg="surface" align="stretch">
        {[0, 1].map(k => k === 0 && <Draw key={k} w={n ? 20 : 38} h="fill" label="Feed holes">{({ w, h }) => <><Path d={Array.from({ length: Math.ceil(h / 26) }, (_, i) => `M${w / 2 - 5} ${i * 26 + 13}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0`).join('')} fill="bg" /><Line x1={w - 1} y1={0} x2={w - 1} y2={h} stroke="line" dash={[3, 5]} strokeW={1} /></>}</Draw>)}
        <Col grow pad={n ? [12, 18] : [32, 28]} gap={n ? 16 : 22}>
          <Col w="fill" gap={8}>
            <Row w="fill" gap={12}><Text grow size="sm" color="muted" lines={1}>orders: {Object.keys(orders[0] ?? {}).join(', ')}</Text><Button size="sm" icon="bookmark" off={!!got.bad} onPress={keep}>Keep</Button></Row>
            <Entry w="fill" lines={n ? 6 : 3} size={n ? 16 : 20} weight={600} label="Query" placeholder="select * from orders" value={q} onChange={setQ} pad={0} />
            <Text w="fill" color={got.bad ? 'bad' : 'accent'} weight={600}>{got.bad ?? `${got.rows.length} ${got.rows.length === 1 ? 'row' : 'rows'} printed, ${got.read} of ${orders.length} orders match`}</Text>
          </Col>
          {!got.bad && <Scroll dir="x" w="fill"><Col w={W ? Math.max(W * got.head.length, screen.width - 56) : '100%'} grow={!n} gap={0}>
            <Row w="fill" h={32} pad={[10, 0]} gap={14} border="text" borders="b" borderW={2}>{got.head.map((h, k) => <Text key={k} grow weight={700} size="sm" lines={1} align={most[k] ? 'end' : 'start'}>{h}</Text>)}</Row>
            {got.rows.slice(0, 60).map((r, i) => <Row key={i} w="fill" h={26} pad={[10, 0]} gap={14} bg={i % 2 ? undefined : 'raised'}>{r.map((v, k) => <Text key={k} grow lines={1} size="sm" align={most[k] ? 'end' : 'start'} weight={most[k] && v === most[k] ? 700 : 400}>{String(v)}</Text>)}</Row>)}
            {got.rows.length > 60 && <Text size="sm" color="muted">{got.rows.length - 60} rows more. Add a limit or a where.</Text>}</Col></Scroll>}
          <Space />
          <Col w="fill" gap={0} border="line" borders="t">{asked.map(a => <Row key={a.id} w="fill" minH={n ? 44 : 32} gap={10} border="line" borders="b"><Text grow size="sm" color={a.q === q ? 'accent' : 'muted'} lines={1} label={a.q} onPress={() => setQ(a.q)}>{a.q}</Text><Icon name="close" size={14} color="muted" label="Remove this query" onPress={() => asked.remove(a.id)} /></Row>)}</Col>
        </Col>
      </Row>
    </Row>
  )
}
