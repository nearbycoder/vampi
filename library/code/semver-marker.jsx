export const page = { title: 'Semver marker', icon: 'tag', about: 'Marks every version a range lets in, and says why', style: {
  dark: false, colors: { bg: '#fdfdfb', surface: '#ffffff', raised: '#f1f1ec', line: '#d8d8d0', text: '#17171a', muted: '#6c6c70', accent: '#17171a', onAccent: '#ffffff', bad: '#c02a1c' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 34, hero: 80 }, radius: { control: 0, card: 0 } } }
const MARK = '#fff04d', FIRST = '0.9.0 0.9.4 1.0.0 1.0.1 1.2.0 1.2.3 1.2.8 1.3.0-beta.1 1.3.0 1.4.2 2.0.0-rc.1 2.0.0-rc.2 2.0.0 2.0.5 2.1.0 2.1.1 2.4.0 3.0.0-alpha.2 3.0.0 3.1.0'
const ver = t => { const m = t.trim().match(/^[v=]*(\d+)\.(\d+)\.(\d+)(?:-([\da-z.-]+))?(?:\+[\da-z.-]+)?$/i); return m && { p: [+m[1], +m[2], +m[3]], pre: m[4] ? m[4].split('.') : [], t: t.trim().replace(/^[v=]+/, '') } }
const pre = (a, b) => { if (!a.length || !b.length) return b.length - a.length; for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i], y = b[i]; if (x === undefined) return -1; if (y === undefined) return 1; if (x === y) continue; const p = /^\d+$/.test(x), q = /^\d+$/.test(y); return p && q ? +x - +y : p ? -1 : q ? 1 : x < y ? -1 : 1 } return 0 }
const cmp = (a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1] || a.p[2] - b.p[2] || pre(a.pre, b.pre), V = (a, b, c, q = []) => ({ p: [a, b, c], pre: q }), str = v => v.p.join('.') + (v.pre.length ? `-${v.pre.join('.')}` : '')
// One word of a range becomes one or two bounds: ^1.2 is ≥ 1.2.0 and < 2.0.0-0.
function word(t) {
  const m = t.match(/^(\^|~>?|>=|<=|>|<|=)?v?(\d+|[x*])(?:\.(\d+|[x*]))?(?:\.(\d+|[x*]))?(?:-([\da-z.-]+))?(?:\+[\da-z.-]+)?$/i); if (!m) return null
  const [, op = '', ...r] = m, [a, b, c] = r.slice(0, 3).map(x => x === undefined || /[x*]/i.test(x) ? null : +x), q = r[3] && c !== null ? r[3].split('.') : [], low = V(a ?? 0, b ?? 0, c ?? 0, q), up = b === null ? V(a + 1, 0, 0, ['0']) : V(a, b + 1, 0, ['0'])
  if (a === null) return op === '<' || op === '>' ? [['<', V(0, 0, 0, ['0'])]] : [['>=', V(0, 0, 0)]]
  if (op === '^') return [['>=', low], ['<', a || b === null ? V(a + 1, 0, 0, ['0']) : b || c === null ? V(0, b + 1, 0, ['0']) : V(0, 0, c + 1, ['0'])]]
  if (op[0] === '~') return [['>=', low], ['<', up]]
  if (c !== null) return [[op || '=', low]]
  return op === '>' ? [['>=', { ...up, pre: [] }]] : op === '>=' ? [['>=', low]] : op === '<' ? [['<', { ...low, pre: ['0'] }]] : [...(op === '<=' ? [] : [['>=', low]]), ['<', up]]
}
const range = t => t.split('||').map(s => { const h = s.trim().match(/^(\S+)\s+-\s+(\S+)$/), l = h ? [`>=${h[1]}`, `<=${h[2]}`] : s.trim().replace(/([<>=~^])\s+/g, '$1').split(/\s+/); return l.map(w => word(w || '*')) }).map(s => s.includes(null) ? null : s.flat())
const test = (v, [op, b]) => { const c = cmp(v, b); return op === '>=' ? c >= 0 : op === '<=' ? c <= 0 : op === '>' ? c > 0 : op === '<' ? c < 0 : c === 0 }
// A pre-release only gets in when the range names one of the very same version.
const allows = (sets, v) => sets.some(s => s && s.every(b => test(v, b)) && (!v.pre.length || s.some(([, b]) => b.pre.length && b.pre[0] !== '0' && b.p.join() === v.p.join())))
const SAY = { '>=': 'from', '>': 'above', '<': 'below', '<=': 'up to', '=': 'only' }, plain = s => s.map(([op, b]) => `${SAY[op]} ${str(b).replace(/-0$/, '')}`).join(' and ')

export default function SemverMarker() {
  const n = screen.narrow
  const [text, setText] = useSaved('range', '^1.2.3 || ~2.1')
  const [list, setList] = useSaved('versions', FIRST)
  const [edit, setEdit] = useState(false)
  const [add, setAdd] = useState('')
  const sets = range(text), bad = sets.includes(null), words = list.split(/[\s,;]+/).filter(Boolean), all = words.map(ver).filter(Boolean).filter((v, i, l) => l.findIndex(x => x.t === v.t) === i).sort(cmp), got = bad ? [] : all.filter(v => allows(sets, v)), best = got[got.length - 1], majors = [...new Set(all.map(v => v.p[0]))], top = best ?? [...all].reverse().find(v => !v.pre.length)
  const next = top ? [['patch', V(top.p[0], top.p[1], top.p[2] + (top.pre.length ? 0 : 1)), 'Repairs only'], ['minor', V(top.p[0], top.p[1] + 1, 0), 'New things, nothing broken'], ['major', V(top.p[0] + 1, 0, 0), 'Something old stops working']] : [], one = ver(add), put = () => { if (one) { setList(`${list} ${one.t}`); setAdd('') } }
  return (
    <Col w="fill" minH={screen.height} pad={n ? 16 : [72, 48]} gap={n ? 24 : 38}>
      <Col w="fill" gap={8}><Entry w="fill" label="The range" placeholder="^1.2.3" size={n ? 40 : 84} weight={600} value={text} onChange={setText} color={bad ? 'bad' : 'text'} pad={0} />
        <Text size={n ? 17 : 21} italic color={bad ? 'bad' : 'muted'}>{bad ? 'This is not a range yet.' : `Lets in versions ${sets.map(plain).join(', or ')}.`} {!bad && all.length > 0 && (best ? `It would install ${best.t}.` : 'None of these fits.')}</Text></Col>
      {edit ? <Entry w="fill" lines={8} font="mono" size={14} label="Versions" placeholder="1.0.0 1.1.0 2.0.0" value={list} onChange={setList} border="line" pad={14} /> : <Col w="fill" gap={0}>{majors.map(m => <Row key={m} w="fill" gap={n ? 14 : 34} align="start" border="line" borders="t" pad={[0, n ? 10 : 14]}><Text w={n ? 28 : 60} size={n ? 34 : 54} leading={1} weight={600}>{m}</Text>
        <Row grow gap={[n ? 6 : 12, 6]} wrap pad={[0, n ? 2 : 10]}>{all.filter(v => v.p[0] === m).map(v => { const on = got.includes(v); return <Row key={v.t} gap={4} pad={[n ? 6 : 9, 3]} bg={on ? MARK : undefined} border={v === best ? 'text' : undefined} borderW={2} label={`Remove ${v.t}`} tip="Press to take it off the list" onPress={() => setList(all.filter(x => x !== v).map(x => x.t).join(' '))}><Text size={n ? 17 : 22} weight={on ? 700 : 400} italic={v.pre.length > 0} color={on ? 'text' : 'muted'}>{v.t}</Text></Row> })}</Row></Row>)}{!all.length && <Text color="muted" italic>No versions yet. Add one below.</Text>}</Col>}
      <Row w="fill" gap={8} wrap><Col w={n ? 200 : 260}><Input value={add} onChange={setAdd} onEnter={put} placeholder="Add a version, 2.2.0" /></Col><Button kind="primary" off={!one} onPress={put}>Add</Button><Button kind="outline" onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Edit all'}</Button>{words.length > 0 && words.some(w => !ver(w)) && <Text color="bad">Left out: {words.filter(w => !ver(w)).slice(0, 4).join(', ')}</Text>}</Row>
      <Row w="fill" gap={n ? 24 : 72} align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={0}><Text size="lg" weight={700}>After {top?.t ?? 'the first'}</Text>{next.map(([k, v, why]) => { const on = !bad && allows(sets, v); return <Row key={k} w="fill" gap={14} minH={38} border="line" borders="b"><Text w={52} italic color="muted">{k}</Text><Text w={70} weight={700}>{str(v)}</Text><Text grow color="muted" lines={1}>{n ? '' : why}</Text><Text weight={600} color={on ? 'text' : 'muted'}>{on ? 'comes by itself' : 'has to be asked for'}</Text></Row> })}</Col>
        <Col w={n ? '100%' : 420} gap={0}><Text size="lg" weight={700}>Ways to write it</Text>{[['^1.2.3', 'nothing that breaks'], ['~1.2.3', 'repairs only'], ['1.x || 3.x', 'one or the other'], ['1.0.0 - 2.1', 'both ends belong'], ['>=2.0.0-rc.1 <3', 'with its pre-releases']].map(([r, why]) => <Row key={r} w="fill" gap={14} minH={34} label={`Try ${r}`} onPress={() => setText(r)}><Text w={150} mono size={14} underline>{r}</Text><Text italic color="muted">{why}</Text></Row>)}</Col>
      </Row>
    </Col>
  )
}
