export const page = { title: 'Fake rows', icon: 'dice', about: 'Believable records for a table that has none yet' }
export const samples = { './fields': [['id', 'number', '1', ''], ['name', 'person', '', ''], ['email', 'mail', '', ''], ['city', 'city', '', ''], ['plan', 'choice', 'free 6, team 3, firm 1', ''], ['seats', 'bell', '12', '5'], ['joined', 'date', '2025-01-01', '2026-12-23'], ['active', 'yes', '80', '']].map(([name, kind, a, b], n) => ({ name, kind, a, b, n })) }
const FIRST = 'Amara Bastian Chiara Dmitri Eila Farid Greta Hugo Ines Jonas Kaya Liam Mina Nils Olga Pavel Rosa Sami Tuva Viktor Wen Yara'.split(' '), LAST = 'Abebe Bauer Costa Dahl Eriksen Farkas Garcia Hoang Ito Jansen Kowalski Lindqvist Moreau Nowak Okafor Petrov Quint Rossi Sato Tanaka Ueda Weber'.split(' '), CITY = 'Aarhus Bologna Cork Dakar Essen Fukuoka Graz Hobart Izmir Jaipur Kaunas Leeds Malmö Nantes Oslo Porto Quito Riga Seville Tallinn Utrecht Zagreb'.split(' ')
const WORD = 'amber basalt cedar delta ember fjord granite harbour indigo juniper kelp linen marble nickel orchid pewter quartz raven saffron timber umber velvet willow zinc'.split(' ')
const KINDS = { number: ['Counting number', 'from'], person: ['Person'], mail: ['E-mail, from the name'], city: ['City'], word: ['Two words'], choice: ['One of a few', 'words, with weights'], range: ['Even', 'from', 'to'], bell: ['Most near a middle', 'middle', 'spread'], price: ['Price, few are high', 'usual'], date: ['Date', 'from', 'to'], yes: ['Yes or no', '% yes'], uuid: ['UUID'], empty: ['Nothing'] }
// The same seed gives the same rows, on every machine.
const dice = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 } }
const num = (v, d) => v === '' || isNaN(v) ? d : +v
function make(f, r, i, row) {
  const pick = l => l[Math.floor(r() * l.length)], u = r()
  switch (f.kind) {
    case 'number': return num(f.a, 1) + i
    case 'person': return `${pick(FIRST)} ${pick(LAST)}`
    case 'mail': { const who = Object.values(row).find(v => /^[A-Z]\S+ [A-Z]\S+$/.test(v)) ?? `${pick(FIRST)} ${pick(LAST)}`; return `${who.toLowerCase().replace(' ', '.')}@${pick(WORD)}.example` }
    case 'city': return pick(CITY)
    case 'word': return `${pick(WORD)} ${pick(WORD)}`
    case 'choice': { const l = f.a.split(',').map(s => s.trim().match(/^(.*?)(?:\s+(\d+(?:\.\d+)?))?$/)).filter(m => m[1]).map(m => [m[1], +(m[2] ?? 1)]), sum = l.reduce((a, x) => a + x[1], 0); let at = u * sum; return (l.find(x => (at -= x[1]) < 0) ?? l[0] ?? [''])[0] }
    case 'range': { const a = num(f.a, 0), b = num(f.b, 100); return Number.isInteger(a) && Number.isInteger(b) ? Math.floor(a + u * (b - a + 1)) : +(a + u * (b - a)).toFixed(2) }
    case 'bell': return Math.max(0, Math.round(num(f.a, 50) + num(f.b, 10) * Math.sqrt(-2 * Math.log(u || 0.5)) * Math.cos(2 * Math.PI * r())))
    case 'price': return +(num(f.a, 40) * Math.exp(0.7 * Math.sqrt(-2 * Math.log(u || 0.5)) * Math.cos(2 * Math.PI * r()))).toFixed(2)
    case 'date': { const a = new Date(f.a || '2026-01-01').getTime(), b = new Date(f.b || '2026-12-31').getTime(); return isNaN(a) || isNaN(b) ? '' : new Date(a + u * (b - a)).toISOString().slice(0, 10) }
    case 'yes': return u * 100 < num(f.a, 50)
    case 'uuid': { const h = Array.from({ length: 32 }, (_, k) => k === 12 ? '4' : k === 16 ? '89ab'[Math.floor(r() * 4)] : '0123456789abcdef'[Math.floor(r() * 16)]).join(''); return h.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-') }
  } return null
}
const csv = v => v === null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v), sql = v => v === null ? 'null' : typeof v === 'string' ? `'${v.replaceAll("'", "''")}'` : String(v)
const AS = { JSON: l => JSON.stringify(l, null, 2), CSV: l => [Object.keys(l[0] ?? {}).join(','), ...l.map(r => Object.values(r).map(csv).join(','))].join('\n'), SQL: (l, t) => l.length ? `insert into ${t} (${Object.keys(l[0]).join(', ')}) values\n${l.map(r => `  (${Object.values(r).map(sql).join(', ')})`).join(',\n')};` : '' }
// How the numbers of a column are spread.
function Shape({ values }) { const v = values.filter(x => typeof x === 'number'); if (v.length < 3 || new Set(v).size < 3) return null; const a = Math.min(...v), b = Math.max(...v), bins = Array(12).fill(0); v.forEach(x => bins[Math.min(11, Math.floor((x - a) / (b - a) * 12))]++); const top = Math.max(...bins); return <Draw w={66} h={18}>{bins.map((c, i) => <Rect key={i} x={i * 5.5} y={18 - c / top * 18} w={4.5} h={c / top * 18} fill="accent" />)}</Draw> }

export default function FakeRows() {
  const n = screen.narrow, s = useStyle(), fields = useRecords('./fields').by('n')
  const [seed, setSeed] = useSaved('seed', 2026)
  const [many, setMany] = useSaved('many', 200)
  const [as, setAs] = useState('Table')
  const [table, setTable] = useSaved('table', 'customers')
  const rows = useMemo(() => fields.length ? Array.from({ length: Math.min(500, many) }, (_, i) => { const row = {}; fields.forEach((f, k) => { row[f.name || `field ${k + 1}`] = make(f, (() => { const d = dice(seed * 7919 + i * 104729 + k * 1299709); d(); d(); return d })(), i, row) }); return row }) : [], [JSON.stringify(fields), seed, many])
  const add = () => fields.add({ name: `field_${fields.length + 1}`, kind: 'word', a: '', b: '', n: Math.max(0, ...fields.map(f => f.n)) + 1 }), W = fields.length * 132, keys = Object.keys(rows[0] ?? {})
  return (
    <Row w="fill" h={n ? undefined : screen.height} minH={screen.height} align="stretch" gap={0} wrap={n}>
      <Scroll w={n ? '100%' : 380} h={n ? undefined : 'fill'} pad={n ? 16 : 26} gap={4} border="line" borders={n ? 'b' : 'r'}>
        <Row w="fill" gap={10} pad={[0, 0, 14, 0]}><Entry grow label="Table" size={26} weight={600} value={table} onChange={v => setTable(v.replace(/\W+/g, '_'))} pad={0} /><Text color="muted">{fields.length} fields</Text></Row>
        {fields.map(f => { const [, one, two] = KINDS[f.kind]; return (
          <Col key={f.id} w="fill" gap={8} pad={[0, 10]} border="line" borders="t">
            <Row w="fill" gap={8}><Entry grow label="Field" font="mono" weight={600} value={f.name} onChange={v => fields.put(f.id, { name: v })} pad={0} /><Menu label={`Kind of ${f.name}`} items={Object.entries(KINDS).map(([k, v]) => ({ label: v[0], onPress: () => fields.put(f.id, { kind: k, a: '', b: '' }) }))}><Text size="sm" color="muted">{KINDS[f.kind][0]}</Text><Icon name="chevron-down" size={13} color="muted" /></Menu><Icon name="close" size={14} color="muted" label={`Remove ${f.name}`} onPress={() => fields.remove(f.id)} /></Row>
            {one && <Row w="fill" gap={8}><Entry grow={two ? 1 : undefined} w={two ? undefined : 'fill'} size="sm" label={one} placeholder={one} value={f.a} onChange={v => fields.put(f.id, { a: v })} bg="raised" radius={6} pad={[9, 6]} />{two && <Entry grow size="sm" label={two} placeholder={two} value={f.b} onChange={v => fields.put(f.id, { b: v })} bg="raised" radius={6} pad={[9, 6]} />}</Row>}
          </Col>) })}
        <Button kind="quiet" icon="plus" onPress={add}>Add a field</Button>
      </Scroll>
      <Col w={n ? '100%' : undefined} grow={!n} pad={n ? 16 : [30, 26]} gap={16}>
        <Row w="fill" gap={n ? 12 : 16} wrap={n}><Choice value={as} options={['Table', 'JSON', 'CSV', 'SQL']} onChange={setAs} /><Space />
          <Row gap={8}><Text color="muted">Rows</Text><Input w={76} type="number" label="Rows" value={String(many)} onChange={v => setMany(Math.max(0, Math.min(500, Math.floor(+v || 0))))} /></Row><Row gap={8}><Button icon="dice" onPress={() => setSeed(seed % 99999 + 1)}>Seed {seed}</Button><Button kind="primary" icon="copy" off={!rows.length} onPress={() => app.copy((AS[as] ?? AS.CSV)(rows, table))}>Copy</Button></Row></Row>
        {!rows.length ? <Empty icon="dice" title="No rows to make">Add a field and say how many rows you want.</Empty> : as === 'Table' ? (
          <Scroll dir="x" w="fill" h={n ? 560 : 'fill'}><Scroll w={Math.max(W, n ? 358 : 0) || '100%'} h="fill" gap={0} grow={!n}>
            <Row w="fill" minH={56} gap={14} border="line" borders="b">{keys.map(k => <Col key={k} grow gap={5}><Text font="mono" size={12} weight={600} lines={1}>{k}</Text><Shape values={rows.map(r => r[k])} /></Col>)}</Row>
            {rows.slice(0, 40).map((r, i) => <Row key={i} w="fill" minH={33} gap={14} border="line" borders="b">{keys.map(k => <Text key={k} grow size="sm" lines={1} color={r[k] === null || r[k] === false ? 'muted' : 'text'}>{r[k] === null ? 'null' : typeof r[k] === 'boolean' ? (r[k] ? 'yes' : 'no') : String(r[k])}</Text>)}</Row>)}
            {rows.length > 40 && <Text size="sm" color="muted">{rows.length - 40} more are in the copy.</Text>}
          </Scroll></Scroll>) : <Scroll w="fill" h={n ? 560 : 'fill'} bg="surface" radius={s.radius.card} pad={18}><Text w="fill" mono size={12.5} leading={1.6} select>{AS[as](rows.slice(0, 30), table)}</Text></Scroll>}
      </Col>
    </Row>
  )
}
