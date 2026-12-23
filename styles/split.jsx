// The screen is shared out between panes. Split one, swap two, pull the line between them; every move has a key, and the foot says which.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock, count } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Split', about: 'Panes that divide the screen, with a key for every move', dark: true,
  colors: { bg: '#26292c', surface: '#2e3236', raised: '#3b4045', line: '#4a5056', text: '#eef1f3', muted: '#b0b8bf', accent: '#86c5ff', onAccent: '#0c1a26', good: '#9bd3a2', warn: '#f2c76e', bad: '#ff9d92' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 12, md: 13, lg: 15, xl: 18, title: 22, hero: 38 }, weights: { title: 600, label: 500 },
  radius: { control: 4, card: 4, pill: 4 }, control: { h: 28, touch: 44, pad: 11 }, card: { bg: 'surface', border: 'surface', pad: 12, shadow: null },
  shadow: { card: null, pop: { y: 12, blur: 40, color: '#000000aa' } }, chart: ['accent', '#f2c76e', '#9bd3a2', '#ff9d92', '#c5aef0', '#b0b8bf'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const GAP = 5, BACK = '#141618', HEAD = 28, BAR = 30
const PLACES = [['home', 'home', 'Home'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]

// ---- the division: a leaf is a pane's number, a branch is { d: 'x' or 'y', r: the share of the first, a, b }
const leaves = t => (typeof t === 'number' ? [t] : [...leaves(t.a), ...leaves(t.b)])
const swapIn = (t, f) => (typeof t === 'number' ? f(t) : { ...t, a: swapIn(t.a, f), b: swapIn(t.b, f) })
const drop = (t, n) => (typeof t === 'number' ? t : t.a === n ? t.b : t.b === n ? t.a : { ...t, a: drop(t.a, n), b: drop(t.b, n) })
const share = (t, way, r) => (way ? { ...t, [way[0]]: share(t[way[0]], way.slice(1), r) } : { ...t, r })
// Where every pane stands, and the lines between them that can be pulled.
function lay(t, x, y, w, h, way = '') {
  if (typeof t === 'number') return { panes: [{ n: t, x, y, w, h }], lines: [] }
  const across = t.d === 'x', full = (across ? w : h) - GAP, first = Math.round(full * t.r)
  const a = across ? lay(t.a, x, y, first, h, way + 'a') : lay(t.a, x, y, w, first, way + 'a'), b = across ? lay(t.b, x + first + GAP, y, full - first, h, way + 'b') : lay(t.b, x, y + first + GAP, w, full - first, way + 'b')
  return { panes: [...a.panes, ...b.panes], lines: [{ way, across, r: t.r, full, x: across ? x + first : x, y: across ? y : y + first, w: across ? GAP : w, h: across ? h : GAP }, ...a.lines, ...b.lines] }
}

function usePanes(frame, W, H) {
  const { pages, chats, waits, busy, asks, pathOf } = usePlaces(), at = frame.at
  const [tree, setTree] = useState(() => (W > 1000 ? { d: 'x', r: 0.7, a: 0, b: 1 } : 0))
  const [shown, setShown] = useState(() => ({ 0: { id: at }, 1: { id: at === 'chat' ? 'home' : 'chat' } })), [now_, setNow] = useState(0), [last, setLast] = useState([]), [big, setBig] = useState(false)
  // What opens takes the pane in use, unless another pane shows it already.
  const has = leaves(tree).find(n => shown[n]?.id === at), cur = shown[now_]?.id === at && leaves(tree).includes(now_) ? now_ : has ?? (leaves(tree).includes(now_) ? now_ : leaves(tree)[0]), all = { ...shown, [cur]: { id: at, params: shown[cur]?.id === at ? shown[cur].params : undefined } }
  useEffect(() => { setShown({ ...all, [cur]: { id: at, params: { ...app.params } } }); setNow(cur); setLast([at, ...last.filter(x => x !== at)].slice(0, 12)) }, [at])
  const order = leaves(tree), { panes, lines } = big ? { panes: [{ n: cur, x: 0, y: 0, w: W, h: H }], lines: [] } : lay(tree, 0, 0, W, H), box = panes.find(p => p.n === cur)
  const go = n => { if (n === cur) return; setNow(n); setShown(all); frame.go(all[n].id, all[n].params) }
  const spare = () => [...last, ...pages.map(p => p.id), 'home', 'library', 'chat'].find(x => !order.some(n => all[n].id === x)) ?? 'home'
  return {
    pages, chats, waits, busy, asks, pathOf, order, panes, lines, cur, all, big, go, tree,
    whole: () => setBig(!big && order.length > 1),
    split: d => { if (order.length > 5) return; const n = Math.max(...order) + 1; setBig(false); setShown({ ...all, [n]: { id: spare() } }); setTree(swapIn(tree, x => (x === cur ? { d, r: 0.5, a: cur, b: n } : x))) },
    shut: n => { if (order.length < 2) return; const rest = drop(tree, n), to = leaves(rest)[0]; setBig(false); setTree(rest); if (n === cur) { setNow(to); frame.go(all[to].id, all[to].params) } },
    swap: () => { const to = order[(order.indexOf(cur) + 1) % order.length]; if (to !== cur) setTree(swapIn(tree, x => (x === cur ? to : x === to ? cur : x))) },
    step: (dx, dy) => { const cx = box.x + box.w / 2, cy = box.y + box.h / 2, far = p => Math.abs(p.x + p.w / 2 - cx) + Math.abs(p.y + p.h / 2 - cy), to = panes.filter(p => p.n !== cur && (p.x + p.w / 2 - cx) * dx + (p.y + p.h / 2 - cy) * dy > 30).sort((a, b) => far(a) - far(b))[0]; if (to) go(to.n) },
    pull: (l, r) => setTree(share(tree, l.way, Math.max(0.15, Math.min(0.85, r)))), number: k => order[k - 1] !== undefined && go(order[k - 1]),
  }
}

const Key = ({ k, children, onPress, on, label }) => <Row h={24} gap={6} pad={[7, 0]} radius={3} bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={label ?? children} onPress={onPress}><Text font="mono" size={up(11)} weight={500} color="accent" lines={1}>{k}</Text><Text size="sm" color="muted" lines={1}>{children}</Text></Row>
const Knob = ({ icon, label, front, on, onPress }) => <Stack w={24} h={22} align="center" justify="center" radius={3} bg={on ? '#0c1a2633' : undefined} hover={{ bg: front ? '#0c1a2626' : 'line' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={14} color={front ? 'onAccent' : 'muted'} stroke={1.9} /></Stack>

export function WideFrame({ frame }) {
  const W = screen.width - GAP * 2, H = screen.height - BAR - GAP, t = usePanes(frame, W, H), here = useRecord('session', 'this'), at = useNow(20000), [held, setHeld] = useState(null), mod = app.mac ? '⌘' : 'Ctrl', body = frame.room(t.panes.find(p => p.n === t.cur).h - HEAD - 2)
  const name = id => (id === frame.at ? frame.title : PLACES.find(p => p[0] === id)?.[2] ?? t.pages.find(p => p.id === id)?.title ?? id.split('/').pop()), icon = id => PLACES.find(p => p[0] === id)?.[1] ?? t.pages.find(p => p.id === id)?.icon ?? 'file'
  useKey('mod+x', () => {}); useKey('mod+b', t.whole)
  useCommands(frame, [{ id: 'side', title: t.big ? 'Show all panes' : 'This pane alone', icon: 'maximize', keys: 'mod+enter', also: 'zoom full', run: t.whole }, { id: 'split', title: 'Split to the right', icon: 'columns', keys: 'mod+d', also: 'pane divide', run: () => t.split('x') }, { id: 'split-down', title: 'Split downwards', icon: 'layout', keys: 'mod+shift+d', also: 'pane divide', run: () => t.split('y') },
    { id: 'swap', title: 'Swap with the next pane', icon: 'refresh', keys: 'mod+shift+x', run: t.swap }, { id: 'shut', title: 'Close this pane', icon: 'close', keys: 'mod+w', run: () => t.shut(t.cur) }, { id: 'left', title: 'The pane to the left', icon: 'arrow-left', keys: 'mod+left', run: () => t.step(-1, 0) }, { id: 'right', title: 'The pane to the right', icon: 'arrow-right', keys: 'mod+right', run: () => t.step(1, 0) },
    { id: 'up', title: 'The pane above', icon: 'arrow-up', keys: 'mod+up', run: () => t.step(0, -1) }, { id: 'down', title: 'The pane below', icon: 'arrow-down', keys: 'mod+down', run: () => t.step(0, 1) }])
  useKey('mod+1', () => t.number(1)); useKey('mod+2', () => t.number(2)); useKey('mod+3', () => t.number(3)); useKey('mod+4', () => t.number(4))
  const pull = l => e => { if (e.phase === 'start') { setHeld(l.r); return } t.pull(l, (held ?? l.r) + (l.across ? e.dx : e.dy) / l.full); if (e.phase === 'end') setHeld(null) }
  return (
    <Col w="fill" h="fill" gap={0} bg={BACK}>
      <Stack w="fill" h={H + GAP} clip={!frame.menu}>
        {t.panes.map(p => {
          const id = t.all[p.n].id, front = p.n === t.cur, title = name(id), wide = p.w > 460, page = t.pages.find(x => x.id === id), talk = frame.docked && !front && id === 'chat', dock = front && frame.docked && p.w > 640 && !t.order.some(n => n !== p.n && t.all[n].id === 'chat') ? Math.min(360, p.w * 0.42) : 0
          return (
            <Col key={p.n} x={p.x + GAP} y={p.y + GAP} w={p.w} h={p.h} gap={0} bg="bg" radius={5} border={front ? 'accent' : '#383d42'} clip={!(front && frame.menu)}>
              <Row w="fill" h={HEAD} gap={2} pad={[0, 4, 0, 9]} bg={front ? 'accent' : 'surface'} radius={[4, 4, 0, 0]}>
                <Row h={HEAD} gap={8} grow label={front ? `Pane ${t.order.indexOf(p.n) + 1}, ${title}` : `Go to pane ${t.order.indexOf(p.n) + 1}, ${title}`} onPress={() => (front ? frame.setOver('search') : t.go(p.n))}><Text font="mono" size={up(11)} weight={600} color={front ? 'onAccent' : 'accent'}>{t.order.indexOf(p.n) + 1}</Text><Icon name={icon(id)} size={13} stroke={2} color={front ? 'onAccent' : 'muted'} /><Text size="sm" weight={600} lines={1} color={front ? 'onAccent' : 'text'}>{title}</Text>{(page?.broken || id === 'chat' && t.waits) && <Dot tone={front ? 'onAccent' : 'warn'} size={7} />}</Row>
                {front && <><Knob front icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{id !== 'chat' && <Knob front icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat in this pane'} on={frame.docked} onPress={frame.toggleChat} />}<Stack w="hug"><Knob front icon="more" label={`${title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')} />{frame.menu && <PageMenu frame={frame} />}</Stack>{wide && <><Knob front icon="columns" label="Split to the right" onPress={() => t.split('x')} /><Knob front icon="rows" label="Split below" onPress={() => t.split('y')} /></>}</>}
                {t.order.length > 1 && <Knob front={front} icon="close" label={`Close pane ${t.order.indexOf(p.n) + 1}`} onPress={() => t.shut(p.n)} />}
              </Row>
              {front && <><OfflineBar /><PageTrouble page={id} /></>}
              {talk ? <Col w="fill" h="fill"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col> : <Row w="fill" h={front ? 'fill' : p.h - HEAD - 2} gap={0} align="stretch"><Outlet key="page" page={front && app.page.id.includes('/') ? app.page.id : t.pathOf(id)} params={front ? app.params : t.all[p.n].params} keys={front} w={p.w - 2 - dock} h={front ? body : p.h - HEAD - 2} radius={[0, 0, 4, 4]}><Row pad={16}><Spinner /></Row></Outlet>
                {dock > 0 && <Col w={dock} h="fill" border="line" borders="l"><Chat docked chat={frame.chat} about={{ id, title }} onClose={() => frame.setDock(false)} /></Col>}</Row>}
              {front && <TryBar />}{front && frame.bar && <Col w="fill" pad={[0, 6, 6, 6]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
            </Col>
          )
        })}
        {t.lines.map(l => <Stack key={'line' + l.way} x={l.x + GAP - 2} y={l.y + GAP - 2} w={l.w + (l.across ? 4 : 0)} h={l.h + (l.across ? 0 : 4)} align="center" justify="center" radius={3} cursor={l.across ? 'ew-resize' : 'ns-resize'} hover={{ bg: 'accent/50' }} label="Pull to share out the room" onDrag={pull(l)}><Col w={l.across ? 3 : 36} h={l.across ? 36 : 3} radius={2} bg="#5a6168" /></Stack>)}
      </Stack>
      <Row w="fill" h={BAR} gap={0} pad={[5, 0]}>
        <Stack w="hug"><Row h={24} gap={7} pad={[8, 0]} radius={3} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={13} /><Text size="sm" weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={7} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Space w={6} />
        <Row grow gap={0} clip><Key k={`${mod} K`} label="Search" onPress={() => frame.setOver('search')}>go anywhere</Key><Key k={`${mod} D`} label="Split to the right with the key" onPress={() => t.split('x')}>split</Key>{W > 900 && <Key k={`${mod} ⇧ D`} label="Split below with the key" onPress={() => t.split('y')}>split below</Key>}{t.order.length > 1 && <><Key k={`${mod} ⇧ X`} onPress={t.swap}>swap</Key><Key k={`${mod} ↵`} on={t.big} label={t.big ? 'Show all panes' : 'Only this pane'} onPress={t.whole}>{t.big ? 'all panes' : 'only this'}</Key></>}<Key k={`${mod} E`} label="Change it" onPress={() => frame.setBar(!frame.bar)}>change</Key></Row>
        {PLACES.map(([id, ic, title]) => <Stack key={id} w={28} h={24} align="center" justify="center" radius={3} bg={frame.at === id ? 'raised' : undefined} hover={{ bg: 'raised' }} label={title} tip={title} onPress={() => frame.go(id, {})}><Icon name={ic} size={15} color={id === 'chat' && t.waits ? 'warn' : frame.at === id ? 'accent' : 'muted'} /></Stack>)}
        <Stack w={28} h={24} align="center" justify="center" radius={3} hover={{ bg: 'raised' }} label="Undo the last change" tip="Undo the last change" onPress={() => app.do('undo')}><Icon name="undo" size={15} color="muted" /></Stack>
        {t.busy && <Row w={24} justify="center"><Spinner size={13} color="accent" /></Row>}
        {t.asks > 0 && <Row h={22} pad={[9, 0]} radius={3} bg="warn" label="Open questions" onPress={() => frame.go('questions')}><Text size="sm" weight={600} color="onAccent">{t.asks === 1 ? 'One question' : `${t.asks} questions`}</Text></Row>}
        <Text font="mono" size="sm" color="muted">{`  ${clock(at)} `}</Text>
      </Row>
    </Col>
  )
}

// On a phone there are two panes at most, one over the other. The line between them is pulled with a thumb, or to the end to put one away.
export function PhoneFrame({ frame }) {
  const { pages, waits, asks, chats, pathOf } = usePlaces(), W = screen.width, H = screen.height, here = useRecord('session', 'this'), room = H - 54, at = frame.at
  const [two, setTwo] = useState(false), [other, setOther] = useState('home'), [r, setR] = useState(0.5), [held, setHeld] = useState(null), [flip, setFlip] = useState(false)
  const low = other === at ? at === 'home' ? 'chat' : 'home' : other, name = id => (id === at ? frame.title : PLACES.find(p => p[0] === id)?.[2] ?? pages.find(p => p.id === id)?.title ?? id), split = two && !frame.bar && !frame.browse
  const full = room - 26, mine = split ? Math.round(full * (flip ? 1 - r : r)) : room, high = frame.room(mine - 44)
  const pull = e => { if (e.phase === 'start') { setHeld(r); return } const to = Math.max(0.08, Math.min(0.92, (held ?? r) + e.dy / full)); setR(to); if (e.phase === 'end') { setHeld(null); if (to < 0.16 || to > 0.84) { setTwo(false); setR(0.5); if ((to < 0.16) !== flip) { setOther(at); setFlip(false); frame.go(low) } } } }
  const Tab = ({ icon, title, on, hot, onPress }) => <Col grow h={54} align="center" justify="center" gap={3} label={title} onPress={onPress}><Icon name={icon} size={19} color={hot ? 'warn' : on ? 'accent' : 'text'} /><Text size="sm" weight={500} lines={1} color={hot ? 'warn' : on ? 'accent' : 'muted'}>{title}</Text></Col>
  const mark = (icon, label, go, on) => <Stack w={42} h={44} align="center" justify="center" label={label} onPress={go}><Icon name={icon} size={18} color="onAccent" stroke={1.9} opacity={on === false ? 0.5 : 1} /></Stack>
  const front = (
    <Col key="front" w="fill" h={split ? mine : 'fill'} gap={0}>
      <Row w="fill" h={44} gap={0} pad={[0, 2, 0, 0]} bg="accent"><Stack grow><Row w="fill" h={44} gap={9} pad={[14, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size="lg" weight={600} color="onAccent" lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="onAccent" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>{mark('edit', 'Change this page', () => frame.setBar(!frame.bar))}{mark('rows', split ? 'Only this pane' : 'Split the screen', () => setTwo(!two))}</Row>
      <OfflineBar /><PageTrouble page={at} /><Outlet w={W} h={high} /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
    </Col>
  ), back = split && <Col key="back" w="fill" h={full - mine} gap={0}><Row w="fill" h={44} gap={9} pad={[14, 0]} bg="surface" label={`Go to ${name(low)}`} onPress={() => { setFlip(!flip); setOther(at); frame.go(low) }}><Text size="lg" weight={600} lines={1} grow>{name(low)}</Text><Text size="md" color="muted">Use this one</Text></Row><Outlet page={pathOf(low)} keys={false} w={W} h={Math.max(40, full - mine - 44)}><Row pad={16}><Spinner /></Row></Outlet></Col>
  const line = split && <Row key="line" w="fill" h={26} justify="center" bg={BACK} label="Pull to share out the room" onDrag={pull}><Col w={56} h={5} radius={3} bg="#78818a" /></Row>
  const row = (id, icon, title, end, hot, go) => <Row key={id} w="fill" h={48} gap={13} pad={[14, 0]} bg={id === at ? 'raised' : 'surface'} radius={4} label={title} onPress={go ?? (() => frame.go(id))}><Icon name={icon} size={18} color={hot ? 'warn' : id === at ? 'accent' : 'muted'} /><Text size="lg" weight={500} grow lines={1}>{title}</Text><Text size="md" color={hot ? 'warn' : 'muted'} lines={1}>{end}</Text></Row>
  return (
    <Col w="fill" h="fill" gap={0} bg={BACK}>
      {frame.browse ? (
        <Scroll w="fill" h="fill" gap={4} pad={[8, 8, 20, 8]}>
          <Row w="fill" h={48} gap={4}><Stack grow><Row h={48} gap={10} pad={[8, 0]} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver('environments')}><Logo size={17} /><Text size={up(17)} weight={600}>{here?.env_name ?? 'Vampi'}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack><Button kind="quiet" icon="undo" onPress={() => app.do('undo')}>Undo</Button></Row>
          {asks > 0 && row('questions', 'help', asks === 1 ? 'One question waits' : `${asks} questions wait`, '', true)}
          <Grid cols={2} gap={4}>{PLACES.map(([id, icon, title]) => row(id, icon, title, '', id === 'chat' && waits, () => frame.go(id, {})))}</Grid>
          <Row h={34} pad={[8, 0, 0, 8]}><Text size="md" weight={600} color="muted">Pages</Text></Row>{pages.map(p => row(p.id, p.icon ?? 'file', p.title, p.broken ? 'Broken' : ago(p.opened_ms), p.broken))}
          <Row h={34} pad={[8, 0, 0, 8]}><Text size="md" weight={600} color="muted">Chats</Text></Row>{chats.slice(0, 5).map(c => row(c.id, 'note', c.title || 'New chat', c.waits ? 'Needs you' : ago(c.at_ms), c.waits, () => frame.openChat(c.id)))}
        </Scroll>
      ) : <Col w="fill" h="fill" gap={0}>{flip && split ? [back, line, front] : [front, line, back]}</Col>}
      {!frame.bar && <Row w="fill" h={54} gap={0} bg={BACK}><Tab icon="layers" title="Pages" on={frame.browse} hot={asks > 0 && !frame.browse} onPress={() => frame.setBrowse(!frame.browse)} /><Tab icon="search" title="Search" onPress={() => frame.setOver('search')} /><Tab icon="rows" title={split ? 'One pane' : 'Split'} on={split} onPress={() => { frame.setBrowse(false); setTwo(!two) }} /><Tab icon="chat" title={waits ? 'Needs you' : 'Chats'} hot={waits} on={at === 'chat' && !frame.browse} onPress={() => frame.go('chat', {})} /></Row>}
    </Col>
  )
}

// ---- parts: small and close together

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 8 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'surface', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/15' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 8 : s.control.pad) : 0, 0]} gap={6} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={14} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={14} />}</Row>
}
export function Kbd({ children }) { const mac = app.mac; return <Text font="mono" size={11} weight={500} color="accent" lines={1}>{String(children).replace('mod', mac ? '⌘' : 'Ctrl').replace('shift', '⇧').replace(/\b[a-z]/g, l => l.toUpperCase())}</Text> }

// Home is divided like the rest: a pane to ask in, and one each for pages, chats and what goes on.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), W = screen.width, phone = W < 560, two = W >= 720
  const pane = (title, end, kids, more) => <Col w="fill" gap={0} radius={4} bg="surface" clip {...more}><Row w="fill" h={phone ? 40 : 30} pad={[0, 4, 0, 12]} gap={8} border="bg" borders="b" borderW={2}><Text size="sm" weight={600} grow>{title}</Text>{end}</Row>{kids}</Col>
  const row = (key, mark, a, b, end, go) => <Row key={key} w="fill" h={phone ? 46 : 36} gap={11} pad={[12, 0]} hover={{ bg: 'raised' }} label={a} onPress={go}>{mark}<Text weight={500} lines={1} w={two && b ? Math.min(230, W * 0.24) : undefined} grow={!(two && b)}>{a}</Text>{two && b && <Text size="sm" color="muted" lines={1} grow>{b}</Text>}<Text size="xs" color="muted" lines={1}>{end}</Text></Row>
  const ask = able ? <Col w="fill" gap={0} radius={4} bg="surface" border="accent"><Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 16 : 15} pad={[14, 14, 6, 14]} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" pad={[4, 8, 8, 14]}><Text size="sm" color="muted" grow lines={1}>{asks.length ? '' : count(working.length, 'chat') + ' at work'}</Text><Button kind="primary" onPress={send}>Ask</Button></Row></Col> : <SetUp agents={agents} />
  const wait = asks[0] && pane(asks.length === 1 ? 'One question waits for you' : `${asks.length} questions wait for you`, asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>All</Button>, <Col w="fill" pad={14}><Question ask={asks[0]} /></Col>)
  const going = (working.length > 0 || trouble.length > 0) && pane('Going on', null, <Col w="fill" gap={0} pad={[4, 0]}>{working.map(c => row(c.id, <Spinner size={13} color="accent" />, c.title, '', c.activity || 'Working', () => app.open('chat', { chat: c.id })))}{trouble.map(t => row(t.id, <Icon name="alert" size={14} color="bad" />, t.title, '', 'Failed', () => app.open('settings', { section: 'automations', item: t.id })))}</Col>)
  const mine = pane('Pages', <Button size="sm" kind="quiet" onPress={() => app.open('library')}>Library</Button>, <Col w="fill" gap={0} pad={[4, 0]}>{pages.map(p => row(p.id, <Icon name={p.icon ?? 'file'} size={15} color="accent" />, p.title, p.about, ago(p.opened_ms), () => app.open(p.id)))}{!pages.length && <Row pad={[12, 8]}><Text color="muted">Pages you make or keep stand here.</Text></Row>}</Col>)
  const talk = pane('Chats', <Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New</Button>, <Col w="fill" gap={0} pad={[4, 0]}>{chats.slice(0, 8).map(c => row(c.id, <Icon name="chat" size={14} color={c.unread ? 'accent' : 'muted'} />, c.title || 'New chat', '', c.unread ? 'New answer' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))}{!chats.length && <Row pad={[12, 8]}><Text color="muted">No chats yet.</Text></Row>}</Col>)
  return <Col w="fill" gap={8} pad={8}>{two ? <Row w="fill" gap={8} align="start"><Col grow gap={8}>{ask}{mine}</Col><Col w={Math.round(W * 0.38)} gap={8}>{wait}{going}{talk}</Col></Row> : <>{ask}{wait}{going}{mine}{talk}</>}</Col>
}
