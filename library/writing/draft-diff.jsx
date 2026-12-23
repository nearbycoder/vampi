export const page = { title: 'Two drafts', icon: 'git-merge', about: 'What changed between one draft and the next, word by word' }
const ONE = 'The house was very quiet when I came in. I put my keys down on the table by the door and stood there for a moment, listening. There was nothing at all to hear. In the kitchen somebody had left the tap running, and the sink was almost full.\nI turned it off. I remember thinking that whoever it was must have been in a great hurry.'
const TWO = 'The house was quiet when I came in. I put my keys on the table and stood there, listening. In the kitchen somebody had left the tap running, and the sink was full to the brim.\nI turned it off. I remember thinking that whoever it was could not have gone far.'
export const samples = { './pairs': [{ title: 'Opening, chapter one', old: ONE, now: TWO }] }
const LIMIT = 420
const words = t => t.match(/\n+|[^\s]+/g)?.slice(0, LIMIT) ?? []
// The longest run of words both drafts share; everything else was taken out or put in.
const compare = (a, b) => {
  const n = b.length + 1, t = Array(n * (a.length + 1)).fill(0), out = []
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i * n + j] = a[i] === b[j] ? t[(i + 1) * n + j + 1] + 1 : Math.max(t[(i + 1) * n + j], t[i * n + j + 1])
  let i = 0, j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { const l = out.at(-1); if (l?.same) l.same.push(a[i]); else out.push({ same: [a[i]] }); i++; j++; continue }
    let l = out.at(-1)
    if (!l || l.same) out.push(l = { cut: [], put: [], at: j })
    if (j >= b.length || (i < a.length && t[(i + 1) * n + j] >= t[i * n + j + 1])) l.cut.push(a[i++]); else l.put.push(b[j++])
  }
  return out
}
const joined = l => l.join(' ').replace(/ ?(\n+) ?/g, '$1')

export default function TwoDrafts() {
  const pairs = useRecords('./pairs')
  const [open, setOpen] = useState(null)
  const [view, setView] = useState('Both')
  const [on, setOn] = useState(null)
  const p = pairs.get(open) ?? pairs[0], old = p?.old ?? '', now = p?.now ?? ''
  const bits = useMemo(() => compare(words(old), words(now)), [old, now]), edits = bits.filter(b => !b.same), kept = bits.reduce((n, b) => n + (b.same?.length ?? 0), 0), was = words(old).length, is = words(now).length
  const undo = b => { const w = words(now); setOn(null); pairs.put(p.id, { now: joined([...w.slice(0, b.at), ...b.cut, ...w.slice(b.at + b.put.length)]) }) }
  const accept = b => { const a = []; for (const x of bits) a.push(...(x === b ? x.put : x.same ?? x.cut)); setOn(null); pairs.put(p.id, { old: joined(a) }) }
  const start = () => { const blank = pairs.find(x => !x.old && !x.now); setOpen(blank ? blank.id : pairs.add({ title: 'New pair', old: '', now: '' })); setView('Write'); setOn(null) }
  const size = screen.narrow ? 18 : 23, mark = on === null ? null : edits[on]
  let k = -1
  return (
    <Page maxW={900} pad={screen.narrow ? [16, 20, 40, 16] : [36, 44]} gap={screen.narrow ? 20 : 28}>
      <Row w="fill" gap={10} wrap>
        <Col grow minW={200}>{p ? <Entry size="xl" weight={600} value={p.title} onChange={title => pairs.put(p.id, { title })} label="Name" placeholder="Name" /> : <Text size="xl" weight={600}>Two drafts</Text>}</Col>
        <Choice value={view} options={['Both', 'Clean', 'Write']} onChange={v => { setView(v); setOn(null) }} /><Menu items={[...pairs.filter(x => x.id !== p?.id).map(x => ({ label: x.title || 'Untitled', icon: 'file', onPress: () => { setOpen(x.id); setOn(null) } })), { label: 'Another pair', icon: 'plus', onPress: start }, p && { label: 'New draft from this one', icon: 'copy', onPress: () => pairs.put(p.id, { old: now }) }, p && { label: 'Remove', icon: 'trash', danger: true, onPress: () => { pairs.remove(p.id); setOpen(null) } }]} />
      </Row>
      <Col w="fill" gap={10}>
        <Draw w="fill" h={screen.narrow ? 34 : 44} label="Where the changes are">{({ w }) => { const all = Math.max(1, bits.reduce((n, b) => n + (b.same?.length ?? b.cut.length + b.put.length), 0)); let x = 0; return bits.flatMap((b, i) => (b.same ? [['line', b.same]] : [['bad', b.cut], ['good', b.put]]).map(([ink, l], q) => { const at = x; x += l.length / all * w; return l.length > 0 && <Rect key={i + ':' + q} x={at} y={ink === 'line' ? 14 : 0} w={Math.max(2, x - at - 1.5)} h={ink === 'line' ? 6 : screen.narrow ? 34 : 44} r={2} fill={ink} motion="smooth" /> })) }}</Draw>
        <Text color="muted">{edits.length ? `${edits.length} ${edits.length === 1 ? 'change' : 'changes'}. ${was} word${was === 1 ? '' : 's'} became ${is}, and ${Math.round(kept / Math.max(1, was) * 100)}% of the first draft is still there.` : old || now ? 'The two drafts are the same.' : 'Press Write and put a draft on each side.'}</Text>
      </Col>
      {view === 'Write' ? <Grid cols={screen.narrow ? 1 : 2} gap={16}>{[['old', 'Before'], ['now', 'After']].map(([f, name]) => <Field key={f} label={name}><Input lines={screen.narrow ? 9 : 16} value={p?.[f] ?? ''} label={name} placeholder={`Paste the draft, up to ${LIMIT} words`} onChange={v => p ? pairs.put(p.id, { [f]: v }) : setOpen(pairs.add({ title: 'New pair', old: '', now: '', [f]: v }))} /></Field>)}</Grid>
        : <Text size={size} font="serif" leading={1.7}>{bits.map((b, i) => { if (b.same) return <Text key={i}>{joined(b.same) + ' '}</Text>; const me = ++k, lit = on === me; return <Fragment key={i}>
          {view === 'Both' && b.cut.length > 0 && <Text strike color="bad" bg={lit ? 'bad/25' : undefined} onPress={() => setOn(lit ? null : me)}>{joined(b.cut)}</Text>}{view === 'Both' && b.cut.length > 0 ? ' ' : ''}
          {b.put.length > 0 && <Text color={view === 'Both' ? 'good' : 'text'} bg={lit ? 'good/25' : undefined} onPress={() => view === 'Both' && setOn(lit ? null : me)}>{joined(b.put)}</Text>}{b.put.length > 0 ? ' ' : ''}</Fragment> })}</Text>}
      {view === 'Both' && edits.length > 0 && (
        <Row w="fill" gap={8} wrap border="line" borders="t" pad={[0, 14]}>
          <Button kind="quiet" icon="chevron-left" label="Change before" onPress={() => setOn(((on ?? 0) - 1 + edits.length) % edits.length)} /><Button kind="quiet" icon="chevron-right" label="Next change" onPress={() => setOn(on === null ? 0 : (on + 1) % edits.length)} />
          <Text grow minW={150} color="muted">{mark ? `Change ${on + 1} of ${edits.length}` : 'Press a change, or step through them'}</Text>
          {mark && <><Button onPress={() => undo(mark)} icon="undo">Put it back</Button><Button kind="primary" icon="check" onPress={() => accept(mark)}>Settle it</Button></>}
        </Row>)}
    </Page>
  )
}
