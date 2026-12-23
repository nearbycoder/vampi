export const page = { title: 'Amber JSON', icon: 'terminal', about: 'Read, fold and search a JSON document', style: {
  dark: true, colors: { bg: '#130b02', surface: '#1c1104', raised: '#2c1b06', line: '#5a390c', text: '#ffb638', muted: '#c07f22', accent: '#ffcf70', onAccent: '#1a0e00', bad: '#ff7a4a' },
  fonts: { body: 'terminal', title: 'terminal' }, sizes: { xs: 16, sm: 18, md: 21, lg: 24, xl: 30, title: 36, hero: 48 }, radius: { control: 0, card: 0 }, weights: { title: 400, label: 400 } } }
const FIRST = JSON.stringify({ order: 'HB-20418', placed: '2026-12-21T14:08:33Z', paid: true, customer: { name: 'Mirela Kovač', city: 'Split', newsletter: false, vat: null },
  lines: [{ sku: 'LMP-04', title: 'Desk lamp, brass', count: 1, price: 128 }, { sku: 'BLB-27', title: 'Bulb, warm white', count: 4, price: 6.5 }, { sku: 'CRD-02', title: 'Linen cord, 2 m', count: 1, price: 14 }],
  shipping: { carrier: 'Overland', days: [2, 4], address: { street: 'Marmontova 12', zip: '21000' } }, total: 168, notes: [] }, null, 2)
const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v
const step = k => typeof k === 'number' ? `[${k}]` : /^[a-z_$][\w$]*$/i.test(k) ? '.' + k : `[${JSON.stringify(k)}]`
const size = v => { const c = Array.isArray(v) ? v.length : Object.keys(v).length; return Array.isArray(v) ? (c ? `[ ${c} ]` : '[ ]') : c ? `{ ${c} }` : '{ }' }
// The document as rows, leaving out what is folded.
function rows(v, folded, key, deep, path, out) {
  const box = v !== null && typeof v === 'object', kids = box ? (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v)) : [], shut = folded.includes(path)
  out.push({ key, v, deep, path, box, kids: kids.length, shut })
  if (box && !shut) for (const [k, x] of kids) rows(x, folded, k, deep + 1, path + step(k), out)
  return out
}
// Where the text stops being JSON, as a line and a column.
function parse(t) {
  try { return { doc: JSON.parse(t) } } catch (e) {
    const at = Number(e.message.match(/position (\d+)/)?.[1] ?? -1), before = t.slice(0, Math.max(0, at)).split('\n')
    return { bad: at < 0 ? 'The text stops before the JSON is complete.' : `Not JSON from line ${before.length}, column ${before.at(-1).length + 1}.` }
  }
}
const boxes = (v, path, out) => { if (v !== null && typeof v === 'object') { out.push(path); (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v)).forEach(([k, x]) => boxes(x, path + step(k), out)) } return out }
const Key = ({ k, name, on, onPress }) => <Row h={screen.narrow ? 42 : 30} gap={0} onPress={onPress} label={name}><Text size="sm" color="muted">{k} </Text><Text size="sm" bg={on ? 'accent' : 'text'} color="bg">{` ${name} `}</Text></Row>

export default function AmberJson() {
  const n = screen.narrow
  const [raw, setRaw] = useSaved('text', FIRST)
  const [folded, setFolded] = useSaved('folded', ['$.shipping'])
  const [at, setAt] = useState('$.lines[1].price')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(false)
  const { doc, bad } = useMemo(() => parse(raw), [raw])
  const all = bad ? [] : rows(doc, [], null, 0, '$', []), find = q.trim().toLowerCase()
  const hit = r => find && (String(r.key ?? '').toLowerCase().includes(find) || (!r.box && String(r.v).toLowerCase().includes(find)))
  const shown = bad ? [] : find ? all.filter(r => hit(r) || all.some(x => hit(x) && x.path.startsWith(r.path + (x.path[r.path.length] ?? '')) && x.path !== r.path && /[.[]/.test(x.path[r.path.length] ?? ''))) : rows(doc, folded, null, 0, '$', [])
  const here = all.find(r => r.path === at) ?? all[0], row = shown.findIndex(r => r.path === here?.path)
  const fold = p => setFolded(folded.includes(p) ? folded.filter(x => x !== p) : [...folded, p])
  const move = d => { const r = shown[Math.max(0, Math.min(shown.length - 1, row + d))]; if (r) setAt(r.path) }
  useKey('down', () => move(1)); useKey('up', () => move(-1))
  useKey('left', () => here?.box && !here.shut && !folded.includes(at) && fold(at)); useKey('right', () => folded.includes(at) && fold(at))
  const deepest = Math.max(0, ...all.map(r => r.deep)), step1 = n ? 14 : 26
  const value = r => r.box ? size(r.v) : typeof r.v === 'string' ? `"${r.v}"` : String(r.v)
  return (
    <Col w="fill" h={n ? undefined : screen.height} minH={screen.height} gap={0}>
      <Row w="fill" minH={40} pad={[n ? 14 : 28, 4]} bg="text" color="bg" gap={16}>
        <Text grow size={n ? 'md' : 'lg'} lines={1} color="bg">{here && !edit ? here.path : 'DOCUMENT'}</Text>
        <Text size="sm" color="bg" lines={1}>{bad ? 'NOT JSON' : `${all.length} VALUES  ${deepest} DEEP  ${raw.length} B`}</Text>
      </Row>
      {here && !edit && (
        <Row w="fill" gap={20} pad={[n ? 14 : 28, 14]} border="line" borders="b" align="end">
          <Text grow size={n ? 30 : 48} leading={1} lines={2} color="accent">{value(here)}</Text>
          <Text size="sm" color="muted">{kind(here.v)}{typeof here.v === 'string' ? `, ${here.v.length} long` : ''}</Text>
        </Row>)}
      {bad && <Text w="fill" size="lg" color="bad" bg="raised">{`  ${bad}`}</Text>}
      {edit || bad ? <Col w="fill" grow={!n} pad={[n ? 14 : 28, 14]}><Entry w="fill" lines={n ? 22 : 24} label="JSON text" value={raw} onChange={setRaw} size="md" color="text" placeholder="Put a JSON document here" /></Col> : (
        <Scroll w="fill" h={n ? undefined : 'fill'} pad={[n ? 6 : 20, 12]} gap={0}>
          {shown.slice(0, 260).map(r => { const on = r.path === here.path, ink = on ? 'bg' : r.box ? 'muted' : typeof r.v === 'string' ? 'text' : 'accent'; return (
            <Row key={r.path} w="fill" minH={n ? 34 : 26} pad={[8, 0]} gap={0} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={r.path} onPress={() => { if (r.box && (on || n) && r.kids) fold(r.path); setAt(r.path) }}>
              <Row w={r.deep * step1 + 16} h="fill" gap={0}>{Array.from({ length: r.deep }, (_, i) => <Col key={i} w={step1} h="fill" border="line" borders="l" />)}<Text color={ink}>{r.box && r.kids ? (r.shut && !find ? '+' : '-') : ' '}</Text></Row>
              {r.key !== null && <Text color={on ? 'bg' : hit(r) ? 'accent' : 'muted'} underline={!!hit(r)}>{`${r.key}: `}</Text>}
              <Text grow lines={1} color={ink}>{r.key === null ? `document ${size(r.v)}` : value(r)}</Text>
            </Row>) })}
          {!shown.length && <Text color="muted">  Nothing has “{q}” in its name or value.</Text>}
        </Scroll>)}
      <Row w="fill" gap={n ? 12 : 22} pad={[n ? 14 : 28, 8]} border="line" borders="t" wrap={n}>
        <Row w={n ? '100%' : undefined} grow={!n} gap={8} minH={32}><Text color="accent">FIND&gt;</Text><Entry grow label="Find" value={q} onChange={setQ} color="accent" placeholder="a name or a value" /></Row>
        <Key k="" name={edit ? 'READ' : 'TEXT'} on={edit} onPress={() => setEdit(!edit)} />
        <Key k="" name="FOLD ALL" onPress={() => !bad && setFolded(boxes(doc, '$', []).slice(1))} />
        <Key k="" name="OPEN ALL" onPress={() => setFolded([])} />
        <Key k="" name="COPY PATH" onPress={() => here && app.copy(here.path)} />
        <Key k="" name="COPY VALUE" onPress={() => here && app.copy(JSON.stringify(here.v, null, 2))} />
        <Key k="" name="TIDY" onPress={() => !bad && setRaw(JSON.stringify(doc, null, 2))} />
      </Row>
    </Col>
  )
}
