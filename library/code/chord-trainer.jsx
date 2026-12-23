export const page = { title: 'Chord trainer', icon: 'keyboard', about: 'Learn keyboard shortcuts until the hands know them', style: {
  dark: false, colors: { bg: '#b9bdb7', surface: '#e9e6dc', raised: '#d5d2c6', line: '#8f8d82', text: '#23241f', muted: '#54564d', accent: '#e2571b', onAccent: '#ffffff', good: '#2e7d4f', bad: '#b3261e' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 24, title: 32, hero: 56 }, radius: { control: 6, card: 10 } } }
export const samples = { './chords': [['mod+d', 'Select the next same word'], ['mod+shift+k', 'Delete the line'], ['alt+up', 'Move the line up'], ['mod+p', 'Go to a file'], ['mod+shift+p', 'Open the command list'], ['mod+/', 'Turn the line into a comment'], ['mod+b', 'Hide the side bar'], ['mod+shift+f', 'Search in all files'], ['mod+g', 'Go to a line'], ['alt+shift+down', 'Copy the line down'], ['mod+l', 'Select the line'], ['mod+enter', 'New line below']].map(([keys, does]) => ({ keys, does, seen: 0, right: 0 })) }
const ROWS = [[['escape', 'esc', 1], ...'1234567890-='.split('').map(k => [k, k, 1]), ['backspace', 'delete', 2]], [['tab', 'tab', 1.5], ...'qwertyuiop[]'.split('').map(k => [k, k, 1]), ['\\', '\\', 1.5]], [['caps', 'caps', 1.8], ..."asdfghjkl;'".split('').map(k => [k, k, 1]), ['enter', 'enter', 2.2]], [['shift', 'shift', 2.4], ...'zxcvbnm,./'.split('').map(k => [k, k, 1]), ['up', '↑', 1], ['shift', 'shift', 1.6]], [['mod', 'mod', 1.6], ['alt', 'alt', 1.6], ['space', '', 8.2], ['left', '←', 1.2], ['down', '↓', 1.2], ['right', '→', 1.2]]]
const MODS = ['mod', 'alt', 'shift'], ALL = ROWS.flat().map(k => k[0]), order = l => [...MODS.filter(m => l.includes(m)), ...l.filter(k => !MODS.includes(k))].join('+')
const names = { mod: () => app.mac ? 'cmd' : 'ctrl', up: () => '↑', down: () => '↓', left: () => '←', right: () => '→' }, show = k => (names[k]?.() ?? k)
// Chords that were often missed, or never seen, come up more.
const weight = c => 1 + 6 * (1 - (c.right + 0.5) / (c.seen + 1)) + (c.seen ? 0 : 3)
const known = c => c.seen > 2 && c.right / c.seen >= 0.8

export default function ChordTrainer() {
  const n = screen.narrow, chords = useRecords('./chords')
  const [at, setAt] = useState('s2')
  const [held, setHeld] = useState([])
  const [state, setState] = useState('ask')
  const [turn, setTurn] = useState(1)
  const [run, setRun] = useSaved('streak', 0)
  const [adding, setAdding] = useState(null)
  const c = chords.get(at) ?? chords[0], want = c?.keys.split('+') ?? []
  const next = () => { const rest = chords.filter(x => x.id !== c?.id), sum = rest.reduce((a, x) => a + weight(x), 0); let r = ((turn * 0.618034) % 1) * sum; const go = rest.find(x => (r -= weight(x)) < 0) ?? rest[0] ?? c; setAt(go?.id); setTurn(turn + 1); setHeld([]); setState('ask') }
  const answer = keys => { if (!c || state === 'right') return; const ok = order(keys) === order(want), first = state === 'ask'; setHeld(keys); if (first) chords.put(c.id, { seen: c.seen + 1, right: c.right + (ok ? 1 : 0) }); if (first) setRun(ok ? run + 1 : 0); setState(ok ? 'right' : 'wrong') }
  const press = k => { if (adding) { const l = adding.keys.includes(k) ? adding.keys.filter(x => x !== k) : MODS.includes(k) ? [...adding.keys, k] : [...adding.keys.filter(x => MODS.includes(x)), k]; setAdding({ ...adding, keys: l }); return }
    if (state === 'right') { next(); return } const now1 = state === 'wrong' ? [] : held; if (MODS.includes(k)) setHeld(now1.includes(k) ? now1.filter(x => x !== k) : [...now1, k]); else answer([...now1, k]); if (state === 'wrong') setState('again') }
  useKey('*', k => { if (adding || !c) return; if (state === 'right') { next(); return } const l = k.toLowerCase().split('+').map(x => ({ ctrl: 'mod', cmd: 'mod', meta: 'mod', option: 'alt', esc: 'escape', ' ': 'space' }[x] ?? x)); if (l.some(x => ALL.includes(x) && !MODS.includes(x))) answer(l) })
  const save = () => { if (adding.does.trim() && adding.keys.some(k => !MODS.includes(k))) { chords.add({ keys: order(adding.keys), does: adding.does.trim(), seen: 0, right: 0 }); setAdding(null) } }
  const lit = adding ? adding.keys : state === 'wrong' ? want : held, tone = adding ? 'accent' : state === 'right' ? 'good' : state === 'wrong' ? 'accent' : 'text', learned = chords.filter(known).length, KH = n ? 40 : 62
  return (
    <Col w="fill" minH={screen.height} pad={n ? [10, 18] : [44, 32]} gap={n ? 18 : 24} justify="between">
      <Row w="fill" gap={20} align="start" wrap={n}>
        {adding ? <Col grow gap={10} minW={n ? 340 : 0}><Entry w="fill" focus label="What it does" placeholder="What does the shortcut do?" size={n ? 24 : 36} weight={700} value={adding.does} onChange={v => setAdding({ ...adding, does: v })} pad={0} /><Row gap={8}><Text color="muted">{adding.keys.length ? order(adding.keys).split('+').map(show).join(' + ') : 'Press its keys below'}</Text><Button size="sm" kind="primary" onPress={save}>Add it</Button><Button size="sm" kind="quiet" onPress={() => setAdding(null)}>Cancel</Button></Row></Col>
          : <Col grow gap={6} minW={n ? 340 : 0}><Text size={n ? 26 : 44} weight={700} leading={1.1} track={-0.8}>{c?.does ?? 'There are no shortcuts yet'}</Text><Text size="lg" color={state === 'right' ? 'good' : state === 'wrong' ? 'bad' : 'muted'}>{!c ? 'Add the first one.' : state === 'right' ? `Yes, ${want.map(show).join(' + ')}. Press any key to go on.` : state === 'wrong' ? `Not ${held.map(show).join(' + ')}. The lit keys are right: press them once.` : 'Press the keys, on yours or on the one below.'}</Text></Col>}
        <Row gap={28}><Col gap={0} align="end"><Text size="xl" weight={700}>{run}</Text><Text size="sm" color="muted">in a row</Text></Col><Col gap={0} align="end"><Text size="xl" weight={700}>{learned}/{chords.length}</Text><Text size="sm" color="muted">known</Text></Col></Row>
      </Row>
      <Col w="fill" bg="#74776f" radius={n ? 8 : 16} pad={n ? 5 : 16} gap={n ? 4 : 8} shadow={{ y: 10, blur: 22, color: '#3a3c3666' }}>
        {ROWS.map((r, i) => <Row key={i} w="fill" gap={n ? 3 : 8}>{r.map(([k, say, w], j) => { const on = lit.includes(k); return (
          <Col key={j} grow={w} h={KH} radius={n ? 4 : 7} bg={on ? tone : MODS.includes(k) || w > 1 && k !== 'space' ? 'raised' : 'surface'} border={on ? tone : '#a9a697'} borders="b" borderW={n ? 3 : 5} align="center" justify="center" motion="smooth" label={k} onPress={() => press(k)}><Text size={n ? 11 : say.length > 1 ? 13 : 18} weight={600} color={on ? '#ffffff' : 'text'} lines={1}>{n && say.length > 3 ? { delete: 'del', caps: 'cap', enter: 'ent', shift: 'sh' }[k === 'backspace' ? 'delete' : say] ?? say : say === 'mod' ? show('mod') : say.length === 1 ? say.toUpperCase() : say}</Text></Col>) })}</Row>)}
      </Col>
      <Row w="fill" gap={8}><Button onPress={next} iconEnd="arrow-right">Another</Button><Button kind="quiet" icon="plus" onPress={() => setAdding({ does: '', keys: [] })}>Add a shortcut</Button></Row>
      <Grid cols={n ? 1 : 3} gap={[28, 0]}>{chords.map(x => <Row key={x.id} w="fill" minH={n ? 42 : 34} gap={10} border="line" borders="b"><Row grow gap={10} label={x.does} onPress={() => { setAt(x.id); setHeld([]); setState('ask') }}><Col w={8} h={8} radius={4} bg={known(x) ? 'good' : x.seen ? 'accent' : 'line'} /><Text grow size="sm" lines={1} weight={x.id === c?.id ? 700 : 400}>{x.does}</Text><Text size="xs" color="muted">{x.seen ? `${x.right} of ${x.seen}` : 'new'}</Text></Row><Icon name="close" size={13} color="muted" label={`Remove ${x.does}`} onPress={() => chords.remove(x.id)} /></Row>)}</Grid>
    </Col>
  )
}
