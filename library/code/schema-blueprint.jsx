export const page = { title: 'Schema blueprint', icon: 'database', about: 'Draw tables, join them, take the SQL', style: {
  colors: { bg: '#0f3b78', surface: '#0f3b78', raised: '#1c4c8f', line: '#5b86bf', text: '#eef5ff', muted: '#a9c6ea', accent: '#ffe27a', onAccent: '#102a50', bad: '#ffb3a1' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 16, xl: 24 }, radius: { control: 0, card: 0 } } }
export const samples = { './tables': [
  { id: 'reader', name: 'reader', x: 0.04, y: 0.08, cols: [{ n: 'id', t: 'uuid' }, { n: 'name', t: 'text' }, { n: 'joined', t: 'date' }] },
  { id: 'loan', name: 'loan', x: 0.42, y: 0.56, cols: [{ n: 'id', t: 'uuid' }, { n: 'reader_id', t: 'uuid', to: 'reader' }, { n: 'copy_id', t: 'uuid', to: 'copy' }, { n: 'due', t: 'date' }, { n: 'returned', t: 'date' }] },
  { id: 'copy', name: 'copy', x: 0.92, y: 0.12, cols: [{ n: 'id', t: 'uuid' }, { n: 'book_id', t: 'uuid', to: 'book' }, { n: 'shelf', t: 'text' }] },
  { id: 'book', name: 'book', x: 0.94, y: 0.94, cols: [{ n: 'id', t: 'uuid' }, { n: 'title', t: 'text' }, { n: 'pages', t: 'int' }] } ] }
const TYPES = ['uuid', 'text', 'int', 'date', 'time', 'boolean', 'json'], R = 24, HEAD = 32
const clean = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
// Tables come after the ones they point at.
function sql(tables) {
  const done = [], put = (t, seen) => { if (done.includes(t) || seen.includes(t.id)) return; t.cols.forEach(c => { const o = c.to && tables.find(x => x.id === c.to); if (o) put(o, [...seen, t.id]) }); done.push(t) }
  tables.forEach(t => put(t, []))
  const later = []
  const all = done.map((t, i) => `create table ${t.name} (\n${t.cols.map((c, k) => { const o = c.to && tables.find(x => x.id === c.to), ready = o && done.indexOf(o) <= i; if (o && !ready) later.push(`alter table ${t.name} add foreign key (${c.n}) references ${o.name} (${o.cols[0]?.n ?? 'id'});`); return `  ${c.n} ${c.t}${k ? '' : ' primary key'}${ready ? ` references ${o.name} (${o.cols[0]?.n ?? 'id'})` : ''}` }).join(',\n')}\n);`)
  return [...all, ...later].join('\n\n')
}

export default function SchemaBlueprint() {
  const n = screen.narrow, tables = useRecords('./tables')
  const [on, setOn] = useState('loan')
  const [grab, setGrab] = useState(null)
  const [show, setShow] = useState(false)
  const [word, setWord] = useState('')
  const t = tables.get(on), W = n ? 136 : 196, H = n ? 520 : Math.max(520, screen.height - 150)
  const high = q => HEAD + q.cols.length * R + 6
  const spot = (q, w) => { const p = grab?.id === q.id ? grab : q; return { x: 8 + p.x * (w - W - 16), y: 8 + p.y * (H - high(q) - 16) } }
  const hit = (e, w) => [...tables].reverse().find(q => { const s = spot(q, w); return e.x >= s.x && e.x <= s.x + W && e.y >= s.y && e.y <= s.y + high(q) })
  const drag = e => {
    if (e.phase === 'start') { const q = hit(e, e.w); if (q) { setOn(q.id); const s = spot(q, e.w); setGrab({ id: q.id, x: q.x, y: q.y, ox: e.x - s.x, oy: e.y - s.y }) } return }
    const q = grab && tables.get(grab.id); if (!q) return
    const fit = (v, room) => Math.max(0, Math.min(1, (Math.round(v / 12) * 12 - 8) / (room - 16))), x = fit(e.x - grab.ox, e.w - W), y = fit(e.y - grab.oy, H - high(q))
    if (e.phase === 'end') { tables.put(q.id, { x, y }); setGrab(null) } else setGrab({ ...grab, x, y })
  }
  const setCol = (i, f) => tables.put(t.id, { cols: t.cols.map((c, k) => k === i ? { ...c, ...f } : c) })
  const addTable = () => { const w = clean(word) || 'table'; let name = w, k = 2; while (tables.some(q => q.name === name)) name = `${w}_${k++}`; setOn(tables.add({ name, x: 0.5, y: 0.02, cols: [{ n: 'id', t: 'uuid' }] })); setWord('') }
  const drop = () => { tables.filter(q => q.id !== t.id && q.cols.some(c => c.to === t.id)).forEach(q => tables.put(q.id, { cols: q.cols.map(c => c.to === t.id ? { ...c, to: undefined } : c) })); tables.remove(t.id); setOn('') }
  const joins = tables.flatMap(q => q.cols.map((c, i) => ({ from: q, i, to: tables.get(c.to) })).filter(j => j.to))
  return (
    <Col w="fill" minH={screen.height} pad={n ? 12 : 24} gap={0}>
      <Row w="fill" align="stretch" border="text" borderW={2} wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n}>
          <Draw w="fill" h={H} label="Plan" cursor="move" onDrag={drag} onPress={e => { const q = hit(e, e.w); setOn(q ? q.id : '') }}>{({ w }) => (<>
            <Path d={Array.from({ length: Math.ceil(w / 24) }, (_, i) => `M${i * 24} 0V${H}`).join('') + Array.from({ length: Math.ceil(H / 24) }, (_, i) => `M0 ${i * 24}H${w}`).join('')} stroke="line" strokeW={0.5} opacity={0.4} />
            {joins.map(({ from, i, to }) => { const a = spot(from, w), b = spot(to, w), right = b.x + W / 2 > a.x + W / 2, over = Math.abs(a.x - b.x) < W + 40, x1 = right ? a.x + W : a.x, y1 = a.y + HEAD + (i + 0.5) * R, x2 = over ? (right ? b.x + W : b.x) : right ? b.x : b.x + W, y2 = b.y + HEAD + R / 2, mid = over ? (right ? Math.max(x1, x2) + 22 : Math.min(x1, x2) - 22) : (x1 + x2) / 2, d = mid > x1 ? 1 : -1, z = mid > x2 ? 1 : -1, hot = from.id === on || to.id === on
              return <Path key={from.id + i} d={`M${x1} ${y1}H${mid}V${y2}H${x2}M${x1} ${y1 - 5}L${x1 + d * 10} ${y1}L${x1} ${y1 + 5}M${x2 + z * 8} ${y2 - 6}v12`} stroke={hot ? 'accent' : 'text'} strokeW={hot ? 2.2 : 1.4} /> })}
            {tables.map(q => { const { x, y } = spot(q, w), me = q.id === on; return (<Fragment key={q.id}>
              <Rect x={x} y={y} w={W} h={high(q)} fill="bg" stroke={me ? 'accent' : 'text'} strokeW={me ? 2.4 : 1.4} />
              <Line x1={x} y1={y + HEAD} x2={x + W} y2={y + HEAD} stroke={me ? 'accent' : 'text'} strokeW={1.2} />
              <Label x={x + 10} y={y + HEAD / 2} base="middle" size={n ? 16 : 19} weight={600} color={me ? 'accent' : 'text'}>{q.name}</Label>
              {q.cols.map((c, i) => <Fragment key={i}><Label x={x + 10} y={y + HEAD + (i + 0.5) * R + 2} base="middle" size={n ? 13 : 15} weight={i ? 400 : 600}>{c.n}</Label><Label x={x + W - 10} y={y + HEAD + (i + 0.5) * R + 2} anchor="end" base="middle" size={n ? 12 : 14} color="muted">{c.to ? 'key' : c.t}</Label></Fragment>)}
            </Fragment>) })}
          </>)}</Draw>
        </Col>
        <Col w={n ? '100%' : 330} border="text" borders={n ? 't' : 'l'} borderW={2} pad={n ? 14 : 20} gap={14}>
          {show ? <><Row w="fill" gap={8}><Text grow size="xl" weight={600}>SQL</Text><Button size="sm" icon="copy" onPress={() => app.copy(sql(tables))}>Copy</Button></Row><Scroll w="fill" maxH={H - 110}><Text w="fill" mono size={13} leading={1.55} select>{sql(tables) || 'No tables yet'}</Text></Scroll></> : t ? <>
            <Row w="fill" gap={8}><Entry grow label="Table name" size="xl" weight={600} color="accent" value={t.name} onChange={v => tables.put(t.id, { name: clean(v) })} /><Button kind="quiet" size="sm" icon="trash" label="Delete table" onPress={drop} /></Row>
            {t.cols.map((c, i) => (
              <Col key={i} w="fill" gap={4} pad={[0, 0, 8, 0]} border="line" borders="b">
                <Row w="fill" gap={6}><Entry grow label={`Column ${i + 1}`} pad={0} value={c.n} onChange={v => setCol(i, { n: clean(v) })} weight={600} />{i > 0 ? <Icon name="close" size={16} color="muted" label={`Remove ${c.n}`} onPress={() => tables.put(t.id, { cols: t.cols.filter((_, k) => k !== i) })} /> : <Text size="xs" color="muted">primary key</Text>}</Row>
                <Row w="fill" gap={14} minH={n ? 40 : 24}><Menu label={`Type of ${c.n}`} items={TYPES.map(k => ({ label: k, onPress: () => setCol(i, { t: k }) }))}><Text size="sm" color="muted" underline>{c.t}</Text></Menu>
                  {i > 0 && <Menu label={`Key of ${c.n}`} items={[{ label: 'nothing', onPress: () => setCol(i, { to: undefined }) }, ...tables.map(q => ({ label: q.name, onPress: () => setCol(i, { to: q.id, t: q.cols[0]?.t ?? 'uuid' }) }))]}><Text size="sm" color={c.to ? 'accent' : 'muted'} underline>{c.to ? `points at ${tables.get(c.to)?.name ?? 'nothing'}` : 'points at nothing'}</Text></Menu>}</Row>
              </Col>))}
            <Button size="sm" icon="plus" off={t.cols.length > 11} onPress={() => tables.put(t.id, { cols: [...t.cols, { n: `column_${t.cols.length + 1}`, t: 'text' }] })}>Add a column</Button>
          </> : <Text color="muted">Press a table to change it, or drag it.</Text>}
        </Col>
      </Row>
      <Row w="fill" border="text" borderW={2} borders="lrb" pad={[n ? 14 : 20, 12]} gap={n ? 12 : 28} wrap={n}>
        <Text size="xl" weight={600} lines={1}>Schema</Text><Text grow color="muted" lines={1}>{tables.length} table{tables.length === 1 ? '' : 's'}, {joins.length} joins</Text>
        <Row w={n ? '100%' : 260} gap={8}><Input h={36} label="New table" placeholder="Name of a new table" value={word} onChange={setWord} onEnter={addTable} /><Button icon="plus" label="Add table" onPress={addTable} /></Row>
        <Button kind="primary" onPress={() => setShow(!show)}>{show ? 'Columns' : 'Show the SQL'}</Button>
      </Row>
    </Col>
  )
}
