export const page = { title: 'Branch lines', icon: 'git-merge', about: 'Git commands drawn as the map of an underground', style: {
  dark: false, colors: { bg: '#f7f6f0', surface: '#ffffff', raised: '#e9e8df', line: '#d2d1c6', text: '#101c4a', muted: '#626989', accent: '#101c4a', onAccent: '#ffffff', bad: '#cf2217' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 30, hero: 48 }, radius: { control: 20, card: 0 }, line: 2 } }
const INK = ['#d9261c', '#0b62c1', '#0a8f4d', '#f0a400', '#8b2f97', '#0aa3b5', '#ec6fa4', '#7a5230']
const FIRST = `commit "Set up the shop"
commit "List of goods"
switch -c basket
commit "Add to basket"
commit "Change amounts"
switch main
commit "Correct a price"
tag v1.0
switch -c search
commit "Search box"
switch basket
commit "Count the total"
switch main
merge basket
switch search
commit "Search by colour"
rebase main
switch main
merge --no-ff search
tag v1.1`
// Plays the commands. A commit knows its parents; a branch is only a name for one commit.
function play(text) {
  const c = [], br = { main: null }, order = ['main'], tags = []; let on = 'main'; const wrong = []
  const up = id => { const seen = new Set(), go = [id]; while (go.length) { const x = go.pop(); if (x === null || x === undefined || seen.has(x)) continue; seen.add(x); go.push(...c[x].from) } return seen }
  const make = (say, from, more) => { c.push({ id: c.length, say, from: from.filter(x => x !== null), on, ...more }); br[on] = c.length - 1 }
  text.split('\n').forEach((raw, i) => {
    const t = raw.trim().replace(/^\$?\s*(git\s+)?/, ''); if (!t || t[0] === '#') return; const w = (t.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map(x => x.replace(/^["']|["']$/g, '')), [cmd, ...r] = w, a = r.filter(x => x[0] !== '-' || x === '-'), flag = f => r.includes(f), no = why => { wrong.push({ i, why }) }
    const known = b => b in br && br[b] !== null, begin = b => { if (!b) return no('needs a name'); if (b in br) return no(`${b} is there already`); if (br[on] === null) return no('needs a first commit'); br[b] = br[on]; order.push(b); return true }
    if (cmd === 'commit') make(a.join(' ') || 'No message', [br[on]])
    else if (cmd === 'branch') begin(a[0])
    else if (cmd === 'switch' || cmd === 'checkout') { if (flag('-c') || flag('-b')) { if (begin(a[0])) on = a[0] } else if (a[0] in br) on = a[0]; else no(`there is no branch ${a[0] ?? ''}`) }
    else if (cmd === 'tag') { if (!a[0] || br[on] === null) no('needs a name and a commit'); else tags.push([a[0], br[on]]) }
    else if (cmd === 'merge') { if (!known(a[0]) || a[0] === on) return no('needs another branch'); const me = br[on], it = br[a[0]]; if (up(me).has(it)) no('has nothing new'); else if (up(it).has(me) && !flag('--no-ff')) br[on] = it; else make(`Merge ${a[0]}`, [me, it], { merge: true }) }
    else if (cmd === 'rebase') { if (!known(a[0]) || a[0] === on) return no('needs another branch'); const it = br[a[0]], old = up(it), mine = [...up(br[on])].filter(x => !old.has(x) && !c[x].merge).sort((x, y) => x - y); br[on] = it; mine.forEach(x => make(c[x].say, [br[on]], { again: true })) }
    else no('is not known here')
  })
  const live = new Set([...Object.values(br), ...tags.map(t => t[1])].flatMap(x => [...up(x)])); return { c, br, order, tags, on, wrong, live }
}

export default function BranchLines() {
  const n = screen.narrow
  const [text, setText] = useSaved('commands', FIRST)
  const [at, setAt] = useState(null)
  const [name, setName] = useState('')
  const { c, br, order, tags, on, wrong, live } = useMemo(() => play(text), [text]), me = c[at], say = l => setText(`${text.trimEnd()}\n${l}`.trim()), word = name.trim(), slug = word.replace(/\s+/g, '-'), others = order.filter(b => b !== on && br[b] !== null)
  const room = (n ? 390 : 1200) - 200, dx = Math.max(n ? 46 : 56, Math.min(110, room / Math.max(1, c.length - 1))), dy = n ? 56 : 80, W = Math.max(n ? 390 : 1200, 90 + dx * (c.length - 1) + 170), H = 84 + dy * (order.length - 1) + 52, X = i => 50 + i * dx, Y = b => 64 + order.indexOf(b) * dy, ink = b => INK[order.indexOf(b) % 8]
  const track = (p, q, second) => { const [x, y, u, v] = [X(p.id), Y(p.on), X(q.id), Y(q.on)], d = Math.min(Math.abs(v - y), u - x, dx); return y === v ? `M${x} ${y}H${u}` : second ? `M${x} ${y}H${u - d}L${u} ${v}` : `M${x} ${y}L${x + d} ${v}H${u}` }
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 26} pad={n ? [0, 10] : [0, 26]}>
      <Scroll dir="x" w="fill"><Draw w={W} h={H} label="The map. Press a station to read it" onPress={e => { const s = c.find(k => Math.hypot(X(k.id) - e.x, Y(k.on) - e.y) < 24); setAt(s && s.id !== at ? s.id : null) }}>
        {c.flatMap(q => q.from.map((p, k) => <Path key={`${q.id}-${k}`} d={track(c[p], q, k > 0)} stroke={live.has(q.id) ? ink(k ? c[p].on : q.on) : 'line'} strokeW={n ? 8 : 10} cap="round" />))}
        {c.map(k => { const big = k.merge || k.id === br[on]; return <Fragment key={k.id}><Circle cx={X(k.id)} cy={Y(k.on)} r={big ? 11 : 7.5} fill="#ffffff" stroke={live.has(k.id) ? 'text' : 'muted'} strokeW={k.id === at ? 5 : 3} />{k.id === br[on] && <Circle cx={X(k.id)} cy={Y(k.on)} r={4.5} fill="text" />}</Fragment> })}
        {!c.length && <><Path d={`M50 64H${W - 170}`} stroke="line" strokeW={n ? 8 : 10} cap="round" dash={[1, 22]} /><Label x={50} y={64 + (n ? 29 : 34)} size={n ? 14 : 16} weight={700} color={ink('main')}>main</Label></>}
        {tags.map(([t, k], i) => <Fragment key={t + i}><Line x1={X(k)} x2={X(k)} y1={Y(c[k].on) - 13} y2={Y(c[k].on) - 24} stroke="text" strokeW={2} /><Label x={X(k)} y={Y(c[k].on) - 30} anchor="center" size={13} weight={700}>{tags.filter(x => x[1] === k).map(x => x[0]).join(', ')}</Label></Fragment>)}
        {order.map(b => { const own = c.filter(k => k.on === b), l = own[own.length - 1], tip = l && !c.some(k => k.from.includes(l.id)); return l && <Label key={b} x={X(l.id) + (tip ? 22 : 0)} y={Y(b) + (tip ? 5 : n ? 29 : 34)} anchor={tip ? 'start' : 'center'} size={n ? 14 : 16} weight={700} color={ink(b)}>{b}</Label> })}
      </Draw></Scroll>
      <Row w="fill" pad={[n ? 16 : 44, 0]} gap={n ? 24 : 60} align="start" wrap={n}>
        <Col w={n ? '100%' : 440} gap={12}>
          <Row w="fill" gap={8}><Text size="xl" weight={700}>You are on</Text><Text size="xl" weight={700} color={ink(on)}>{on}</Text></Row>
          <Input value={name} onChange={setName} placeholder="A message, or a name" onEnter={() => { if (word) { say(`commit "${word.replace(/"/g, "'")}"`); setName('') } }} />
          <Row w="fill" gap={8} wrap><Button kind="primary" off={!word} onPress={() => { say(`commit "${word.replace(/"/g, "'")}"`); setName('') }}>Commit</Button><Button off={!word || slug in br || !c.length} onPress={() => { say(`switch -c ${slug}`); setName('') }}>New branch</Button><Button off={!word || !c.length} onPress={() => { say(`tag ${slug}`); setName('') }}>Tag</Button></Row>
          {others.map(b => <Row key={b} w="fill" minH={40} gap={8} border="line" borders="t"><Col w={12} h={12} radius={6} bg={ink(b)} /><Text grow weight={600} lines={1}>{b}</Text><Button size="sm" kind="quiet" onPress={() => say(`switch ${b}`)}>Switch</Button><Button size="sm" kind="quiet" onPress={() => say(`merge ${b}`)}>Merge</Button><Button size="sm" kind="quiet" onPress={() => say(`rebase ${b}`)}>Rebase</Button></Row>)}
          <Row w="fill" minH={60} border="line" borders="t"><Text leading={1.5} color={me ? 'text' : 'muted'}>{me ? `${me.say}. Station ${me.id + 1}, made on ${me.on}${me.again ? ', a fresh copy made by the rebase' : ''}${live.has(me.id) ? '' : '. No branch leads here any more'}.` : c.length ? 'Press a station to read its message. Grey track is left behind: no branch leads there.' : 'Make a first commit, and the line begins.'}</Text></Row>
        </Col>
        <Col w={n ? '100%' : undefined} grow={!n} gap={8}><Entry w="fill" lines={n ? 12 : 15} font="mono" size={14} label="Commands" placeholder={'commit "First"\nswitch -c idea'} value={text} onChange={v => { setText(v); setAt(null) }} bg="surface" border="line" pad={14} />
          {wrong.slice(0, 3).map(w => <Text key={w.i} color="bad">Line {w.i + 1}: “{text.split('\n')[w.i].trim()}” {w.why}.</Text>)}<Row w="fill" gap={8}><Button size="sm" kind="quiet" icon="undo" off={!text.trim()} onPress={() => setText(text.trimEnd().split('\n').slice(0, -1).join('\n'))}>Take back</Button><Button size="sm" kind="quiet" icon="copy" onPress={() => app.copy(text.split('\n').filter(l => l.trim()).map(l => /^\s*git /.test(l) ? l : `git ${l.trim()}`).join('\n'))}>Copy</Button><Button size="sm" kind="quiet" onPress={() => setText('')}>Clear</Button></Row></Col>
      </Row>
    </Col>
  )
}
