export const page = { title: 'Commit ruler', icon: 'edit', about: 'A commit message measured against its 50 and 72 columns', style: {
  dark: false, colors: { bg: '#ecebf4', surface: '#ffffff', raised: '#dfdcef', line: '#bdb8da', text: '#17142b', muted: '#67628a', accent: '#5a35c8', onAccent: '#ffffff', good: '#1c7a4c', bad: '#c42a4f' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 14, lg: 16, xl: 20, title: 26, hero: 40 }, radius: { control: 3, card: 3 } } }
export const samples = { './kept': [{ kind: 'fix', scope: 'invoices', say: 'round the total once, not each line' }, { kind: 'feat', scope: 'login', say: 'accept a passkey' }, { kind: 'perf', scope: 'search', say: 'read the new index first' }] }
const KINDS = { feat: 'something new for people', fix: 'something broken works again', perf: 'the same, but faster', refactor: 'other code, same behaviour', docs: 'words only', test: 'tests only', chore: 'upkeep' }
const PAST = { added: 'add', adds: 'add', adding: 'add', fixed: 'fix', fixes: 'fix', fixing: 'fix', changed: 'change', changes: 'change', removed: 'remove', removes: 'remove', removing: 'remove', updated: 'update', updates: 'update', made: 'make', makes: 'make', moved: 'move', moves: 'move', used: 'use', uses: 'use', using: 'use', renamed: 'rename', renames: 'rename' }
// Breaks each paragraph at 72 columns. Lists keep their indent, and indented code is left as it is.
function wrap(text, at = 72) {
  return text.split('\n').flatMap(l => {
    if (/^( {4}|\t)/.test(l) || l.length <= at) return [l]
    const lead = l.match(/^\s*(?:[-*] )?/)[0], out = []; let row = lead
    for (const w of l.slice(lead.length).split(' ')) { if (row.trim().length > (lead.trim().length) && (row + w).length > at) { out.push(row.trimEnd()); row = ' '.repeat(lead.length) } row += w + ' ' }
    return [...out, row.trimEnd()]
  })
}

export default function CommitRuler() {
  const n = screen.narrow, kept = useRecords('./kept')
  const [m, setM] = useSaved('message', { kind: 'fix', scope: 'pool', say: 'give connections back when a request is cancelled', why: 'A cancelled request kept its connection until the timeout, so a burst of closed tabs could empty the pool and stop every other request for thirty seconds.\n\n- return the connection in the same place for success, error and cancel\n- count the free ones in the health answer', hard: false, refs: '815' })
  const set = f => setM({ ...m, ...f }), head = `${m.kind}${m.scope.trim() ? `(${m.scope.trim()})` : ''}${m.hard ? '!' : ''}: ${m.say.trim()}`, first = m.say.trim().split(/\s/)[0]?.toLowerCase() ?? '', body = m.why.trim() ? wrap(m.why.trimEnd()) : []
  const refs = m.refs.match(/\d+/g) ?? [], foot = [m.hard && 'BREAKING CHANGE: see above', refs.length && `Refs: ${refs.map(r => '#' + r).join(', ')}`].filter(Boolean), lines = [head, ...(body.length ? ['', ...body] : []), ...(foot.length ? ['', ...foot] : [])]
  const checks = [[head.length <= 50, `Subject has ${head.length} of 50 letters`, head.length <= 72 ? `${head.length - 50} over: still fits in 72` : 'Cut it, or move words to the reason'], [!!first && !PAST[first] && !/(ed|ing)$/.test(first), 'Begins as an order', first ? `Say “${PAST[first] ?? first.replace(/(ed|ing)$/, '')}”, not “${first}”` : 'Say what it does'], [!/[.!…]$/.test(m.say.trim()) && !!first, 'No full stop at the end', 'Take the last sign off'], [!first || m.say.trim()[0] === m.say.trim()[0].toLowerCase(), 'Small first letter', 'After the colon it goes on in small letters'], [m.why.trim().length > 20 || ['docs', 'test', 'chore'].includes(m.kind), 'Says why', 'One sentence: what went wrong before?']]
  const good = checks.filter(c => c[0]).length, U = n ? 8.1 : 10.2, fs = U / 0.6, W = Math.round(U * 76) + 40, H = 26
  const keep = () => { if (m.say.trim()) kept.add({ kind: m.kind, scope: m.scope, say: m.say.trim(), why: m.why, refs: m.refs, hard: m.hard }) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [40, 32]} gap={n ? 16 : 24}>
      <Scroll dir="x" w="fill"><Draw w={n ? W : Math.max(W, 1120)} h={Math.max(n ? 230 : 300, 66 + lines.length * H)} bg="surface" label="The message on its ruler">{({ w, h }) => (<>
        <Rect x={0} y={0} w={w} h={30} fill="raised" />
        <Path d={Array.from({ length: Math.floor((w - 20) / U) }, (_, i) => `M${(20 + i * U).toFixed(1)} 30v${i % 10 === 0 ? -14 : i % 5 === 0 ? -9 : -5}`).join('')} stroke="muted" strokeW={1} cap="butt" />
        {[10, 20, 30, 40, 50, 60, 72].map(c => <Label key={c} x={20 + c * U + 4} y={13} size={11} color={c === 50 || c === 72 ? 'accent' : 'muted'} weight={c === 50 || c === 72 ? 700 : 400}>{c}</Label>)}
        {[50, 72].map(c => <Line key={c} x1={20 + c * U} x2={20 + c * U} y1={30} y2={h} stroke="accent" strokeW={1.5} dash={c === 72 ? undefined : [4, 5]} />)}
        {lines.map((l, i) => <Fragment key={i}>{i === 0 && l.length > 50 && <Rect x={20 + 50 * U} y={41} w={Math.min(l.length - 50, 60) * U} h={H - 2} fill="bad/15" />}<Label x={20} y={44 + i * H + H / 2 - 4} base="middle" size={fs} font="mono" weight={i ? 400 : 700}>{l}</Label></Fragment>)}
      </>)}</Draw></Scroll>
      <Row w="fill" gap={n ? 18 : 40} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={14}>
          <Row w="fill" gap={6} wrap>{Object.keys(KINDS).map(k => <Button key={k} size="sm" kind={k === m.kind ? 'primary' : 'outline'} onPress={() => set({ kind: k })}>{k}</Button>)}<Text size="sm" color="muted">{KINDS[m.kind]}</Text></Row>
          <Row w="fill" gap={10} wrap={n}><Input w={n ? '100%' : 130} label="Where" placeholder="where" value={m.scope} onChange={v => set({ scope: v.replace(/[()\s]/g, '') })} /><Input label="What it does" placeholder="what it does, as an order" value={m.say} onChange={v => set({ say: v })} /></Row>
          <Input lines={6} label="Why" placeholder="Why was this needed? What was wrong before?" value={m.why} onChange={v => set({ why: v })} />
          <Row w="fill" gap={n ? 12 : 20} wrap={n}><Row gap={8}><Text color="muted">Closes</Text><Input w={130} label="Issue numbers" placeholder="815, 820" value={m.refs} onChange={v => set({ refs: v })} /></Row><Switch checked={m.hard} onChange={v => set({ hard: v })}>Breaks older callers</Switch></Row>
        </Col>
        <Col w={n ? '100%' : 380} gap={n ? 16 : 20}>
          <Col w="fill" gap={8}>{checks.map(([ok, say, else1]) => <Row key={say} w="fill" gap={10} align="start"><Icon name={ok ? 'check' : 'alert'} size={16} color={ok ? 'good' : 'bad'} /><Text grow size="sm" color={ok ? 'muted' : 'bad'}>{ok ? say : else1}</Text></Row>)}</Col>
          <Row gap={8}><Button kind="primary" icon="copy" onPress={() => { app.copy(lines.join('\n')); keep() }}>Copy{good < checks.length ? ' anyway' : ''}</Button><Button kind="quiet" onPress={() => setM({ kind: 'feat', scope: '', say: '', why: '', hard: false, refs: '' })}>New message</Button></Row>
          <Col w="fill" gap={0} border="line" borders="t">{kept.toReversed().slice(0, 6).map(k => <Row key={k.id} w="fill" minH={n ? 44 : 34} gap={8} border="line" borders="b"><Text grow size="sm" lines={1} label={`Use ${k.say}`} onPress={() => setM({ why: '', refs: '', hard: false, ...k })}>{k.kind}{k.scope ? `(${k.scope})` : ''}: {k.say}</Text><Icon name="close" size={14} color="muted" label="Remove from the list" onPress={() => kept.remove(k.id)} /></Row>)}</Col>
        </Col>
      </Row>
    </Col>
  )
}
