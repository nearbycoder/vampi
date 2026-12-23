export const page = { title: 'Payload compare', icon: 'code', about: 'What changed between two JSON answers, field by field' }
const A = { id: 8841, status: 'pending', amount: 129.9, currency: 'EUR', customer: { id: 'c_207', name: 'Noor Haddad', tier: 'standard' }, items: [{ sku: 'TRK-11', qty: 1 }, { sku: 'SOC-03', qty: 3 }], shipping: null, tags: ['web', 'gift'] }
const B = { id: 8841, status: 'paid', amount: '129.90', currency: 'EUR', customer: { id: 'c_207', name: 'Noor Haddad', tier: 'plus', since: '2024-05-02' }, items: [{ sku: 'TRK-11', qty: 1 }, { sku: 'SOC-03', qty: 2 }, { sku: 'CAP-08', qty: 1 }], shipping: { method: 'express' }, tags: ['web'] }
const kind = v => v === null ? 'null' : Array.isArray(v) ? 'list' : typeof v, box = v => v !== null && typeof v === 'object'
const say = v => v === undefined ? '' : box(v) ? JSON.stringify(v) : typeof v === 'string' ? `"${v}"` : String(v)
const deepSame = (a, b, loose) => { if (!box(a) || !box(b)) return a === b; if (Array.isArray(a) !== Array.isArray(b)) return false; const k = Object.keys(a), q = Object.keys(b); return k.length === q.length && (Array.isArray(a) && loose ? a.every(x => b.some(y => deepSame(x, y, loose))) : k.every(i => i in b && deepSame(a[i], b[i], loose))) }
// What a change means for a program that reads the answer.
const weigh = (a, b) => b === undefined ? ['Removed', 'bad', 'Code that reads it will find nothing.'] : a === undefined ? ['Added', 'good', 'Safe: older code does not look at it.'] : kind(a) !== kind(b) ? (a === null || b === null ? [b === null ? 'Now null' : 'No longer null', 'warn', 'Code must accept both.'] : ['Other type', 'bad', `Was a ${kind(a)}, is now a ${kind(b)}.`]) : ['Value', undefined, '']
function compare(a, b, path, loose, out) {
  if (deepSame(a, b, loose)) { out.push({ path, a, b, same: true }); return out }
  if (box(a) && box(b) && Array.isArray(a) === Array.isArray(b)) {
    if (Array.isArray(a) && loose) { const left = [...b]; a.forEach((x, i) => { const at = left.findIndex(y => deepSame(x, y, loose)); if (at < 0) out.push({ path: [...path, i], a: x }); else { left.splice(at, 1); out.push({ path: [...path, i], a: x, b: x, same: true }) } }); left.forEach(y => out.push({ path: [...path, `+${b.indexOf(y)}`], b: y })) }
    else [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach(k => compare(a[k], b[k], [...path, Array.isArray(a) ? +k : k], loose, out))
  } else out.push({ path, a, b })
  return out
}
const parse = t => { try { return { v: JSON.parse(t) } } catch { return { bad: true } } }

export default function PayloadCompare() {
  const n = screen.narrow
  const [left, setLeft] = useSaved('left', JSON.stringify(A, null, 2))
  const [right, setRight] = useSaved('right', JSON.stringify(B, null, 2))
  const [skip, setSkip] = useSaved('skip', 'updatedAt, requestId')
  const [loose, setLoose] = useSaved('loose', false)
  const [all, setAll] = useState(false)
  const [edit, setEdit] = useState(false)
  const a = parse(left), b = parse(right), off = skip.split(',').map(s => s.trim()).filter(Boolean)
  const rows = a.bad || b.bad ? [] : compare(a.v, b.v, [], loose, []).filter(r => !r.path.some(k => off.includes(String(k)))), diff = rows.filter(r => !r.same), breaks = diff.filter(r => weigh(r.a, r.b)[1] === 'bad').length
  const groups = Object.entries(Object.groupBy(all ? rows : diff, r => r.path.length > 1 ? String(r.path[0]) : 'Top level'))
  const Side = ({ title, v, set, bad }) => <Col w={n ? '100%' : undefined} grow={!n} gap={8}><Row w="fill"><Text grow weight={600}>{title}</Text><Text size="sm" color={bad ? 'bad' : 'muted'}>{bad ? 'Not JSON yet' : `${v.length} characters`}</Text></Row><Entry w="fill" lines={n ? 12 : 24} font="mono" size={13} label={title} placeholder="Put JSON here" value={v} onChange={set} bg="surface" border="line" radius="card" pad={16} /></Col>
  return (
    <Col w="fill" align="center" pad={n ? [16, 20] : [32, 40]}><Col w="fill" maxW={1080} gap={n ? 22 : 30}>
      <Row w="fill" gap={n ? 14 : 24} align="end" wrap={n}>
        <Col grow gap={6} minW={n ? 340 : 0}><Text size={n ? 26 : 38} weight={600} leading={1.15} track={-0.6}>{a.bad || b.bad ? 'One side is not JSON yet' : !diff.length ? 'Both answers say the same' : breaks ? <>{breaks} of {diff.length} changes <Text color="bad">can break a reader</Text></> : `${diff.length} ${diff.length === 1 ? 'change' : 'changes'}, none of them breaking`}</Text>
          <Text color="muted">{rows.length} fields read, {rows.length - diff.length} of them the same</Text></Col>
        <Button kind={edit ? 'primary' : 'plain'} icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Compare' : 'Change the JSON'}</Button>
      </Row>
      <Row w="fill" gap={n ? 12 : 24} wrap={n} border="line" borders="tb" pad={[0, 12]}>
        <Switch checked={all} onChange={setAll}>Show what is the same</Switch><Switch checked={loose} onChange={setLoose}>Lists in any order</Switch>
        <Row grow gap={10} minW={n ? 340 : 0}><Text color="muted" lines={1}>Leave out</Text><Input label="Fields to leave out" placeholder="Names of fields" value={skip} onChange={setSkip} /></Row>
      </Row>
      {edit ? <Row w="fill" gap={20} align="start" wrap={n}><Side title="Before" v={left} set={setLeft} bad={a.bad} /><Side title="After" v={right} set={setRight} bad={b.bad} /></Row>
        : groups.map(([name, l]) => (
          <Row key={name} w="fill" gap={n ? 8 : 32} align="start" wrap={n}>
            <Text w={n ? '100%' : 130} weight={600} color="muted" lines={1}>{name}</Text>
            <Col w={n ? '100%' : undefined} grow={!n} gap={0}>{l.map((r, i) => { const [word, tone, why] = r.same ? ['Same', undefined, ''] : weigh(r.a, r.b), key = r.path.length > 1 ? r.path.slice(1).join('.') : r.path[0] ?? 'document'; return (
              <Row key={i} w="fill" gap={n ? 8 : 16} pad={[0, 11]} border="line" borders="b" align="start" wrap={n} opacity={r.same ? 0.6 : 1}>
                <Row w={n ? '100%' : 230} gap={8}><Text grow font="mono" size={13} weight={600} lines={1}>{String(key).replace('+', '')}</Text><Badge tone={tone}>{word}</Badge></Row>
                <Col w={n ? '100%' : undefined} grow={!n} gap={4}><Row w="fill" gap={10} align="start">{r.a !== undefined && <Text grow font="mono" size={13} color={r.same ? 'text' : 'muted'} strike={!r.same} lines={3}>{say(r.a)}</Text>}{!r.same && r.a !== undefined && r.b !== undefined && <Icon name="arrow-right" size={15} color="muted" />}{!r.same && r.b !== undefined && <Text grow font="mono" size={13} color={r.a === undefined ? 'good' : 'text'} weight={600} lines={3}>{say(r.b)}</Text>}</Row>{why && <Text size="sm" color="muted">{why}</Text>}</Col>
              </Row>) })}</Col>
          </Row>))}
      {!edit && !a.bad && !b.bad && !groups.length && <Empty icon="check" title="Nothing differs">Change either side, or take a field off the list of those left out.</Empty>}
    </Col></Col>
  )
}
