export const page = { title: 'Pipe table', icon: 'table', about: 'Write a table as a table, take it away as Markdown', style: {
  dark: false, colors: { bg: '#d8e4f0', surface: '#ffffff', raised: '#eaf1f8', line: '#b4c6da', text: '#12263c', muted: '#566d87', accent: '#d6336c', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 30, hero: 44 }, radius: { control: 8, card: 14 }, weights: { title: 800, label: 700 } } }
const FIRST = { heads: ['Plan', 'Seats', 'Price', 'Support'], sides: ['left', 'right', 'right', 'center'], rows: [['Free', '1', '0 €', 'forum'], ['Team', '10', '18 €', 'mail, 2 days'], ['Firm', '100', '140 €', 'phone, 1 hour']] }
const SIDES = ['left', 'center', 'right'], pad = (s, w, side) => { const n = w - [...s].length; return side === 'right' ? ' '.repeat(n) + s : side === 'center' ? ' '.repeat(Math.floor(n / 2)) + s + ' '.repeat(Math.ceil(n / 2)) : s + ' '.repeat(n) }, esc = s => s.replaceAll('|', '\\|').replaceAll('\n', '<br>')
const bar = { left: w => ':' + '-'.repeat(w - 1), right: w => '-'.repeat(w - 1) + ':', center: w => ':' + '-'.repeat(w - 2) + ':' }
function mark({ heads, sides, rows }, tight) {
  const all = [heads, ...rows].map(r => r.map(esc)), w = heads.map((_, k) => tight ? 3 : Math.max(3, ...all.map(r => [...r[k]].length))), line = r => `| ${r.map((c, k) => tight ? c : pad(c, w[k], sides[k])).join(' | ')} |`
  return [line(all[0]), `| ${sides.map((s, k) => bar[s](w[k])).join(' | ')} |`, ...all.slice(1).map(line)].join('\n')
}
const html = ({ heads, sides, rows }) => { const e = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;'), row = (r, t) => `  <tr>${r.map((c, k) => `<${t}${sides[k] === 'left' ? '' : ` align="${sides[k]}"`}>${e(c)}</${t}>`).join('')}</tr>`; return `<table>\n${row(heads, 'th')}\n${rows.map(r => row(r, 'td')).join('\n')}\n</table>` }
// Reads Markdown, or cells apart by tabs, semicolons or commas.
function read(text) {
  const l = text.split('\n').map(s => s.trim()).filter(Boolean); if (!l.length) return null
  const pipe = l[0].includes('|'), sep = l[0].includes('\t') ? '\t' : l[0].includes(';') ? ';' : ',', cut = s => pipe ? s.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replaceAll('\\|', '|')) : s.split(sep).map(c => c.trim())
  const all = l.map(cut), at = all.findIndex((r, i) => i === 1 && r.every(c => /^:?-+:?$/.test(c))), rule = at > 0 ? all.splice(at, 1)[0] : null, n = Math.min(12, Math.max(...all.map(r => r.length))), fill = r => Array.from({ length: n }, (_, k) => r[k] ?? '')
  const isNum = k => all.length > 1 && all.slice(1).every(r => !r[k] || /^[-+]?[\d.,]+\s*[%€$£]?$/.test(r[k]))
  return { heads: fill(all[0]), rows: all.slice(1, 80).map(fill), sides: fill([]).map((_, k) => rule?.[k] ? (/^:.*:$/.test(rule[k]) ? 'center' : rule[k].endsWith(':') ? 'right' : 'left') : isNum(k) ? 'right' : 'left') }
}

export default function PipeTable() {
  const n = screen.narrow
  const [t, setT] = useSaved('table', FIRST)
  const [as, setAs] = useSaved('as', 'Aligned')
  const [at, setAt] = useState(null)
  const [paste, setPaste] = useState(null)
  const cols = t.heads.length, out = as === 'HTML' ? html(t) : mark(t, as === 'Tight'), W = n ? Math.max(362, cols * 118 + 44) : undefined, swap = (l, a, b) => l.map((x, i) => i === a ? l[b] : i === b ? l[a] : x)
  const each = f => setT({ heads: f(t.heads, ''), sides: f(t.sides, 'left'), rows: t.rows.map(r => f(r, '')) }), moveCol = d => { if (t.heads[at + d] !== undefined) { each(l => swap(l, at, at + d)); setAt(at + d) } }
  const sort = () => { const up = t.rows.toSorted((a, b) => a[at].localeCompare(b[at], undefined, { numeric: true })); setT({ ...t, rows: JSON.stringify(up) === JSON.stringify(t.rows) ? up.toReversed() : up }) }
  const cell = (r, k, v) => setT({ ...t, rows: t.rows.map((x, i) => i === r ? x.map((c, j) => j === k ? v : c) : x) }), got = paste !== null && read(paste)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [48, 40]} gap={n ? 16 : 28} align="center"><Col w="fill" maxW={1040} gap={n ? 16 : 26}>
      <Scroll dir="x" w="fill"><Col w={W ?? '100%'} grow={!n} bg="surface" radius="card" clip gap={0}>
        <Row w="fill" gap={0} bg="text">{t.heads.map((h, k) => <Row key={k} grow bg={at === k ? 'accent' : undefined} gap={0} pad={[6, 4]}><Entry grow label={`Heading ${k + 1}`} placeholder="Heading" color="#ffffff" weight={800} align={t.sides[k]} value={h} onChange={v => setT({ ...t, heads: t.heads.map((x, j) => j === k ? v : x) })} pad={[8, 10]} /><Icon name="more" size={18} color="#ffffff" label={`Column ${k + 1}`} onPress={() => setAt(at === k ? null : k)} /></Row>)}<Stack w={44} h={48} align="center" justify="center" label="Add a column" onPress={() => cols < 12 && each((l, e) => [...l, e])}><Icon name="plus" size={18} color="#ffffff" /></Stack></Row>
        {t.rows.map((r, i) => <Row key={i} w="fill" gap={0} border="line" borders="b">{r.map((c, k) => <Row key={k} grow pad={[6, 0]} bg={at === k ? 'raised' : undefined}><Entry grow label={`Row ${i + 1}, ${t.heads[k]}`} align={t.sides[k]} value={c} onChange={v => cell(i, k, v)} pad={[8, 13]} /></Row>)}<Stack w={44} h={46} align="center" justify="center"><Icon name="close" size={14} color="muted" label={`Remove row ${i + 1}`} onPress={() => setT({ ...t, rows: t.rows.filter((_, j) => j !== i) })} /></Stack></Row>)}
        <Row w="fill" h={46} gap={8} pad={[14, 0]} label="Add a row" onPress={() => t.rows.length < 80 && setT({ ...t, rows: [...t.rows, Array(cols).fill('')] })}><Icon name="plus" size={16} color="accent" /><Text weight={700} color="accent">Add a row</Text></Row>
      </Col></Scroll>
      <Row w="fill" gap={8} minH={40} wrap>{at !== null && t.heads[at] !== undefined ? <><Text weight={800}>{t.heads[at] || `Column ${at + 1}`}</Text>{SIDES.map(s => <Button key={s} size="sm" kind={t.sides[at] === s ? 'primary' : 'plain'} onPress={() => setT({ ...t, sides: t.sides.map((x, k) => k === at ? s : x) })}>{s === 'center' ? 'Middle' : s === 'left' ? 'Left' : 'Right'}</Button>)}<Button size="sm" icon="arrow-left" label="Move left" onPress={() => moveCol(-1)} /><Button size="sm" icon="arrow-right" label="Move right" onPress={() => moveCol(1)} /><Button size="sm" onPress={sort}>Sort by it</Button><Button size="sm" kind="danger" off={cols < 2} onPress={() => { each(l => l.filter((_, k) => k !== at)); setAt(null) }}>Remove</Button></>
        : <Text color="muted">Press the dots of a column to align it, move it or sort by it.</Text>}</Row>
      <Col w="fill" bg="raised" radius="card" pad={n ? 16 : 24} gap={16}>
        <Row w="fill" gap={10} wrap><Choice value={as} options={['Aligned', 'Tight', 'HTML']} onChange={setAs} />{!n && <Space />}<Button icon="clipboard" onPress={() => setPaste('')}>Bring a table</Button><Button kind="primary" icon="copy" onPress={() => app.copy(out)}>Copy</Button></Row>
        <Scroll dir="x" w="fill"><Text mono size={n ? 13 : 15} leading={1.6} minW={n ? 620 : 900} select>{out}</Text></Scroll>
      </Col>
    </Col>
      <Dialog open={paste !== null} w={560} title="Bring a table" onClose={() => setPaste(null)} actions={<Button kind="primary" off={!got} onPress={() => { setT(got); setPaste(null); setAt(null) }}>Use it</Button>}><Input lines={9} label="Table" placeholder="Markdown, or cells from a spreadsheet" value={paste ?? ''} onChange={setPaste} /><Text size="sm" color="muted">{got ? `${got.heads.length} columns and ${got.rows.length} rows. It takes the place of the table now here.` : 'The first line gives the headings.'}</Text></Dialog>
    </Col>
  )
}
