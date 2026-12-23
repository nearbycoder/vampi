export const page = { title: 'Essay plan', icon: 'columns', about: 'Give every paragraph its share of the words' }

const P = (id, role, claim, words, wrote, proof) => ({ id, role, claim, words, wrote, proof })
export const samples = { './essays': [{ title: 'Was the League of Nations bound to fail?', limit: 1500, parts: [
  P('a', 'Opening', 'It failed because of how it was built, more than because of who led it', 180, 180, 'Define failure: could not stop aggression by great powers'), P('b', 'Point', 'Every member could say no', 330, 330, 'Unanimity rule in Assembly and Council'),
  P('c', 'Point', 'The strongest powers were outside', 310, 140, 'US Senate votes in 1919 and 1920; Germany in only from 1926'), P('d', 'Point', 'Manchuria and Abyssinia showed it', 340, 0, 'Lytton Report 1932; oil left out of the 1935 sanctions'), P('e', 'Other side', 'It did settle smaller quarrels', 190, 0, 'Aland Islands 1921, Upper Silesia'), P('f', 'Close', 'Built to persuade, asked to compel', 150, 0, '')] }] }
const INK = { Opening: '#6f9df5', Point: 'accent', 'Other side': '#d6a65a', Close: '#7fb394' }

export default function EssayPlan() {
  const essays = useRecords('./essays')
  const [id, setId] = useSaved('essay', null)
  const [at, setAt] = useState('c')
  const [hold, setHold] = useState(null)
  const e = essays.get(id) ?? essays[0], parts = e?.parts ?? [], sum = parts.reduce((s, p) => s + p.words, 0), wrote = parts.reduce((s, p) => s + p.wrote, 0), cur = parts.find(p => p.id === at)
  const narrow = screen.narrow, H = narrow ? 420 : Math.max(460, screen.height - 190), W = narrow ? screen.width - 32 : 430, gap = 4, k = (H - gap * parts.length) / Math.max(1, sum)
  const put = (pid, x) => essays.put(e.id, { parts: parts.map(p => p.id === pid ? { ...p, ...x } : p) })
  let y = 0
  const rows = parts.map(p => { const h = p.words * k, r = { p, y, h }; y += h + gap; return r })
  // Drag the edge between two paragraphs and words pass from one to the other.
  const drag = v => {
    if (v.phase === 'start') { const i = rows.findIndex((r, i) => i < rows.length - 1 && Math.abs(r.y + r.h + 2 - v.y) < 14); if (i >= 0) setHold({ i, a: parts[i].words, b: parts[i + 1].words }); else { const r = rows.find(r => v.y >= r.y && v.y <= r.y + r.h); if (r) setAt(r.p.id) } return }
    if (!hold || !parts[hold.i + 1]) return
    const d = Math.max(40 - hold.a, Math.min(hold.b - 40, Math.round(v.dy / k / 10) * 10))
    essays.put(e.id, { parts: parts.map((p, i) => i === hold.i ? { ...p, words: hold.a + d } : i === hold.i + 1 ? { ...p, words: hold.b - d } : p) })
    if (v.phase === 'end') setHold(null)
  }
  const add = () => { const n = { id: 'p' + now() + parts.length, role: 'Point', claim: '', words: 200, wrote: 0, proof: '' }, i = Math.max(0, parts.length - 1); essays.put(e.id, { parts: [...parts.slice(0, i), n, ...parts.slice(i)] }); setAt(n.id) }
  const move = d => { const i = parts.findIndex(p => p.id === at), j = i + d; if (j < 0 || j >= parts.length) return; const l = [...parts];[l[i], l[j]] = [l[j], l[i]]; essays.put(e.id, { parts: l }) }
  const fit = () => { const f = e.limit / sum; essays.put(e.id, { parts: parts.map(p => ({ ...p, words: Math.max(40, Math.round(p.words * f / 10) * 10) })) }) }
  if (!e) return <Page title="Essay plan"><Empty icon="columns" title="No essay yet" action={<Button kind="primary" onPress={() => setId(essays.add({ title: 'New essay', limit: 1000, parts: [P('a', 'Opening', '', 150, 0, ''), P('b', 'Point', '', 700, 0, ''), P('c', 'Close', '', 150, 0, '')] }))}>Start one</Button>} /></Page>
  const Box = narrow ? Col : Row
  return (
    <Col w="fill" gap={narrow ? 18 : 26} pad={narrow ? [16, 20] : [48, 34]}>
      <Row w="fill" gap={20} align="end" wrap={narrow}>
        <Entry grow minW={260} value={e.title} onChange={title => essays.put(e.id, { title })} size={narrow ? 22 : 30} weight={600} label="Question or title" />
        <Row gap={14}><Text color={sum > e.limit ? 'bad' : 'muted'}>{sum} planned of</Text>
          <Stepper value={e.limit} min={200} max={20000} step={100} onChange={limit => essays.put(e.id, { limit })} />{sum !== e.limit && <Button size="sm" onPress={fit}>Fit</Button>}
          <Menu items={[...essays.map(x => ({ label: x.title.slice(0, 34) || 'Untitled', icon: 'file', onPress: () => { setId(x.id); setAt(null) } })), essays.length < 10 && { label: 'New essay', icon: 'plus', onPress: () => { setId(essays.add({ title: 'New essay', limit: 1000, parts: [P('a', 'Opening', '', 150, 0, ''), P('b', 'Point', '', 700, 0, ''), P('c', 'Close', '', 150, 0, '')] })); setAt('b') } }, { label: 'Remove this one', icon: 'trash', danger: true, onPress: () => { essays.remove(e.id); setId(null) } }]} /></Row>
      </Row>
      <Box w="fill" gap={narrow ? 20 : 56} align="start">
        <Draw w={W} h={H} onDrag={drag} label="The essay as a column of paragraphs" cursor="ns-resize">
          {rows.map(({ p, y, h }) => { const on = p.id === at, ink = INK[p.role]; return <Fragment key={p.id}>
            <Rect x={0} y={y} w={W} h={Math.max(6, h)} r={5} fill={on ? 'raised' : 'surface'} stroke={on ? 'muted' : 'line'} strokeW={1} />
            <Rect x={0} y={y} w={W * Math.min(1, p.wrote / Math.max(1, p.words))} h={Math.max(6, h)} r={5} fill={ink} opacity={0.16} motion="smooth" /><Rect x={0} y={y} w={5} h={Math.max(6, h)} r={2.5} fill={ink} />
            {h > 26 && <><Label x={20} y={y + Math.min(24, h / 2 + 5)} size={14} weight={600}>{(p.claim || p.role).slice(0, narrow ? 34 : 44) + ((p.claim || p.role).length > (narrow ? 34 : 44) ? '...' : '')}</Label>
              <Label x={W - 14} y={y + Math.min(24, h / 2 + 5)} anchor="end" size={13} color="muted">{p.words}</Label></>}
            {h > 58 && <Label x={20} y={y + 44} size={12} color="muted">{p.wrote >= p.words ? `${p.role}, written` : p.wrote ? `${p.role}, ${p.words - p.wrote} to go` : p.role}</Label>}
          </Fragment> })}
        </Draw>
        {cur ? <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={20}>
          <Row w="fill" gap={8} wrap><Choice value={cur.role} options={Object.keys(INK)} onChange={role => put(cur.id, { role })} /><Space /><Button kind="quiet" icon="arrow-up" label="Move up" onPress={() => move(-1)} />
            <Button kind="quiet" icon="arrow-down" label="Move down" onPress={() => move(1)} /><Button kind="quiet" icon="trash" label="Remove this paragraph" onPress={() => { essays.put(e.id, { parts: parts.filter(p => p.id !== cur.id) }); setAt(null) }} /></Row>
          <Entry w="fill" lines={2} value={cur.claim} onChange={claim => put(cur.id, { claim })} size={narrow ? 22 : 28} weight={600} placeholder="What does this paragraph claim?" label="Claim" />
          <Field label="What shows it" value={cur.proof} onChange={proof => put(cur.id, { proof })} lines={3} placeholder="Sources, dates, a quotation" />
          <Row w="fill" gap={24} wrap><Col gap={6}><Text size="sm" color="muted">Words planned</Text><Stepper value={cur.words} min={40} max={3000} step={10} onChange={words => put(cur.id, { words })} /></Col>
            <Col gap={6}><Text size="sm" color="muted">Words written</Text><Stepper value={cur.wrote} min={0} max={5000} step={10} onChange={wrote => put(cur.id, { wrote })} /></Col></Row>
        </Col> : <Text color="muted" grow>Choose a paragraph to work on it. Drag the line between two to pass words across.</Text>}
      </Box>
      <Row w="fill" gap={16}><Button icon="plus" off={parts.length > 13} onPress={add}>Paragraph</Button><Text color="muted" size="sm">{wrote} words written, {Math.max(0, sum - wrote)} to go</Text></Row>
    </Col>
  )
}
