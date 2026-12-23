export const page = { title: 'CSV rinse', icon: 'filter', about: 'Clean a messy table, one careful step at a time', style: {
  dark: false, colors: { bg: '#e3f1ee', surface: '#ffffff', raised: '#cfe6e1', line: '#a9cdc6', text: '#0f2e2c', muted: '#4d716d', accent: '#0a7a72', onAccent: '#ffffff', warn: '#b4530a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 26, title: 34, hero: 64 }, radius: { control: 8, card: 16 } } }
const FIRST = `Name , E-mail,Joined,Plan,Seats
 Ingrid Moe ,INGRID@fjordline.example,03/11/2025,pro,12
Tomas Ruiz,tomas@ruiz.example,2025-11-19,Pro ,4
Tomas Ruiz,tomas@ruiz.example,2025-11-19,Pro,4
"Okafor, Ada",ada@okafor.example,1 Dec 2025,basic,"1,200"
,,,,
Wen Li,wen.li@atelier.example,12/12/2025,BASIC,n/a
Greta  Holm,greta@holm.example,2026-01-07,,7`
const MON = 'janfebmaraprmayjunjulaugsepoctnovdec'
function read(text) {
  const head = text.split('\n')[0] ?? '', sep = [',', ';', '\t', '|'].reduce((a, b) => head.split(b).length > head.split(a).length ? b : a), rows = [[]]; let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') quoted = false; else cell += c } else if (c === '"' && !cell.trim()) { quoted = true; cell = '' } else if (c === sep) { rows.at(-1).push(cell); cell = '' } else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]) } else if (c !== '\r') cell += c }
  rows.at(-1).push(cell); if (rows.at(-1).length === 1 && !rows.at(-1)[0]) rows.pop()
  const wide = Math.max(1, ...rows.map(r => r.length)); return rows.map(r => [...r, ...Array(wide - r.length).fill('')])
}
const day = v => { const p = x => String(x).padStart(2, '0'); let m; if ((m = v.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/)) && +m[2] < 13) return `${m[3]}-${p(m[2])}-${p(m[1])}`; if ((m = v.match(/^(\d{1,2}) ([a-z]{3})[a-z]*\.? (\d{4})$/i))) { const k = MON.indexOf(m[2].toLowerCase()); if (k >= 0 && k % 3 === 0) return `${m[3]}-${p(k / 3 + 1)}-${p(m[1])}` } return v }
const cells = f => ([h, ...l]) => [h, ...l.map(r => r.map((v, k) => f(v, h[k])))]
const STEPS = [
  { id: 'trim', name: 'Trim spaces', about: 'At both ends, and doubled ones inside', run: l => l.map(r => r.map(v => v.trim().replace(/ {2,}/g, ' '))) },
  { id: 'empty', name: 'Drop empty rows', about: 'Rows in which no cell has a value', run: l => l.filter((r, i) => !i || r.some(v => v.trim())) },
  { id: 'none', name: 'Empty means empty', about: 'n/a, null, none and – become nothing', run: cells(v => /^(n\/?a|null|none|nil|-|–)$/i.test(v.trim()) ? '' : v) },
  { id: 'dates', name: 'Dates as 2025-11-03', about: '3/11/2025 is read as day, then month', run: cells(v => day(v.trim()) === v.trim() ? v : day(v.trim())) },
  { id: 'numbers', name: 'Plain numbers', about: '1,200 becomes 1200', run: cells(v => /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v.trim()) ? v.trim().replaceAll(',', '') : v) },
  { id: 'mail', name: 'Small letters in addresses', about: 'Only in cells with an @', run: cells(v => /^\S+@\S+$/.test(v.trim()) ? v.toLowerCase() : v) },
  { id: 'same', name: 'One spelling for each word', about: 'Where a column repeats few words, the commonest case wins', run: ([h, ...l]) => { const pick = h.map((_, k) => { const by = Object.groupBy(l.map(r => r[k]).filter(v => v && !/\d|@/.test(v)), v => v.toLowerCase()), many = Object.values(by); return many.some(g => g.length > 1) ? Object.fromEntries(Object.entries(by).map(([w, g]) => [w, g.toSorted((a, b) => g.filter(x => x === b).length - g.filter(x => x === a).length || (a.toLowerCase() === a ? -1 : 1))[0]])) : {} }); return [h, ...l.map(r => r.map((v, k) => pick[k][v.toLowerCase()] ?? v))] } },
  { id: 'heads', name: 'Tidy headings', about: 'E-mail becomes e_mail', run: ([h, ...l]) => [h.map(v => v.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_')), ...l] },
  { id: 'twice', name: 'Drop doubles', about: 'Rows that are the same as one above', run: l => { const seen = new Set(); return l.filter(r => { const k = JSON.stringify(r); return seen.has(k) ? false : !!seen.add(k) }) } } ]
const quote = v => /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v

export default function CsvRinse() {
  const n = screen.narrow
  const [text, setText] = useSaved('text', FIRST)
  const [on, setOn] = useSaved('steps', ['trim', 'empty', 'none', 'dates', 'mail', 'same', 'twice'])
  const [edit, setEdit] = useState(false)
  const raw = useMemo(() => read(text), [text])
  // Each step works on what the one before it left, and says how much it changed.
  let now = raw.length ? raw.map((r, i) => ({ r, i })) : []; const did = {}
  STEPS.forEach(s => { const from = now.map(x => x.r), to = from.length ? s.run(from) : [], left = []; if (to.length < from.length) { let k = 0; from.forEach((r, i) => { if (k < to.length && to[k] === r) { left.push(now[i]); k++ } }) } else to.forEach((r, i) => left.push({ r, i: now[i].i }))
    did[s.id] = to.length < from.length ? from.length - to.length : to.reduce((a, r, i) => a + r.filter((v, k) => v !== from[i][k]).length, 0); if (on.includes(s.id)) now = left })
  const out = now.map(x => x.r.map(quote).join(',')).join('\n'), [head, ...rows] = now, touched = now.reduce((a, x) => a + x.r.filter((v, k) => v !== raw[x.i][k]).length, 0), W = n ? 128 : 0, wide = (raw[0] ?? []).map((_, k) => Math.max(7, Math.min(24, ...[Math.max(...now.map(x => x.r[k].length))])))
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : 36} gap={n ? 18 : 36} align="start" wrap={n}>
      <Col w={n ? '100%' : 330} gap={n ? 14 : 20}>
        <Col gap={4}><Text size={n ? 28 : 38} weight={600} leading={1.1}>{raw.length - now.length ? `${raw.length - now.length} rows gone, ` : ''}{touched} cells changed</Text><Text color="muted">{Math.max(0, now.length - 1)} clean rows are left of {Math.max(0, raw.length - 1)}.</Text></Col>
        <Col w="fill" gap={0}>{STEPS.map(s => { const is = on.includes(s.id); return (
          <Row key={s.id} w="fill" gap={12} pad={[0, n ? 9 : 7]} border="line" borders="b" align="start" label={s.name} onPress={() => setOn(is ? on.filter(x => x !== s.id) : [...on, s.id])}>
            <Stack w={20} h={20} radius={10} bg={is ? 'accent' : 'surface'} border={is ? 'accent' : 'line'} borderW={1.5} align="center" justify="center">{is && <Icon name="check" size={13} stroke={2.6} color="onAccent" />}</Stack>
            <Col grow gap={0}><Text weight={500}>{s.name}</Text><Text size="xs" color="muted">{s.about}</Text></Col><Text weight={600} color={did[s.id] ? (is ? 'accent' : 'warn') : 'muted'}>{did[s.id]}</Text>
          </Row>) })}</Col>
      </Col>
      <Col w={n ? '100%' : undefined} grow={!n} gap={16}>
        <Row w="fill" gap={8}><Text grow color="muted" size="sm">{edit ? 'As it came' : 'Changed cells are tinted.'}</Text><Button size="sm" onPress={() => setEdit(!edit)} icon={edit ? 'table' : 'edit'}>{edit ? 'Show the table' : 'Put in a CSV'}</Button><Button size="sm" kind="primary" icon="copy" onPress={() => app.copy(out)}>Copy</Button></Row>
        <Col w="fill" bg="surface" radius="card" clip>
          {edit ? <Entry w="fill" lines={22} font="mono" size="sm" label="CSV" placeholder="name,city" value={text} onChange={setText} pad={18} /> : rows.length ? (
            <Scroll dir="x" w="fill"><Col w={n ? Math.max(W * head.r.length, screen.width - 28) : '100%'} grow={!n} gap={0}>
              <Row w="fill" h={46} pad={[18, 0]} gap={12} bg="raised">{head.r.map((h, k) => <Text key={k} grow={wide[k]} weight={600} lines={1} color={h !== raw[head.i][k] ? 'accent' : 'text'}>{h || 'no heading'}</Text>)}</Row>
              {rows.slice(0, 80).map(x => <Row key={x.i} w="fill" minH={44} pad={[18, 0]} gap={12} border="raised" borders="b">{x.r.map((v, k) => { const new1 = v !== raw[x.i][k]; return <Row key={k} grow={wide[k]}><Row w="hug" pad={new1 ? [7, 3] : 0} radius={5} bg={new1 ? '#fff0c9' : undefined}><Text size="sm" lines={1} color={v ? 'text' : 'warn'}>{v || 'empty'}</Text></Row></Row> })}</Row>)}
            </Col></Scroll>) : <Empty icon="table" title="No rows yet">Put in a CSV with its headings on the first line.</Empty>}
        </Col>
        {!edit && <Text w="fill" mono size="xs" color="muted" leading={1.7} lines={n ? 5 : 9}>{out}</Text>}
      </Col>
    </Row>
  )
}
