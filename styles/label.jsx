// Printed labels and tickets: black on white, one roll of paper down the side, holes where things tear, and a code on everything.
import { useHome, SetUp, Start } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { Cover } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Label', about: 'Printed tickets, torn edges, bars and codes', dark: false,
  colors: { bg: '#d9dbd8', surface: '#fcfcfa', raised: '#ebece8', line: '#8f938d', text: '#121311', muted: '#4b4f49', accent: '#121311', onAccent: '#fcfcfa', good: '#17663a', warn: '#7d4e00', bad: '#b3190d' },
  fonts: { body: 'mono', title: 'condensed', mono: 'mono' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 24, title: 52, hero: 92 }, weights: { title: 700, label: 600 },
  radius: { control: 2, card: 3, pill: 3 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: null, pad: 18, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 10, blur: 30, color: '#12131155' } }, chart: ['#121311', '#8f938d', '#4b4f49', '#b9bcb6', '#b3190d', '#17663a'], motion: 'quick',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const Up = ({ children, size = 30, ...rest }) => <Text font="condensed" weight={700} size={size} leading={1} {...rest}>{typeof children === 'string' ? children.toUpperCase() : children}</Text>
// Bars made from the letters of a name: the same name always prints the same bars.
const codeOf = id => String([...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 17)).padStart(4, '0')
function Bars({ of, w, h = 26, color = 'text' }) {
  const n = codeOf(of) + codeOf(of + 'x') + codeOf(of + 'y'), widths = [1, 1, 2, 1, ...[...n].flatMap(d => [1 + Number(d) % 3, 1 + (Number(d) >> 1) % 3, 1 + (Number(d) * 7) % 3, 1 + (Number(d) + 1) % 2]), 1, 1, 2], all = widths.reduce((a, b) => a + b, 0), q = w / all
  let x = 0
  return <Draw w={w} h={h}><Path d={widths.map((k, i) => { const at = x; x += k * q; return i % 2 ? '' : `M${at.toFixed(2)} 0h${(k * q).toFixed(2)}v${h}h${(-k * q).toFixed(2)}z` }).join('')} fill={color} /></Draw>
}
// A row of holes to tear along; the holes show what lies behind.
const Holes = ({ behind = 'bg', color, h = 10 }) => <Draw w="fill" h={h}>{({ w }) => { const n = Math.max(2, Math.floor(w / 13)), r = 2.6; return <><Line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke={color ?? 'line'} strokeW={0.6} /><Path d={Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * w / n; return `M${(x - r).toFixed(1)} ${h / 2}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` }).join('')} fill={behind} /></> }}</Draw>
// Paper cut by a toothed blade.
const Torn = ({ up, paper = 'surface', h = 7 }) => <Draw w="fill" h={h}>{({ w }) => { const n = Math.max(4, Math.round(w / 9)), q = w / n; return <Path d={(up ? `M0 ${h}` : 'M0 0') + Array.from({ length: n }, (_, i) => `L${((i + 0.5) * q).toFixed(1)} ${up ? 0 : h}L${((i + 1) * q).toFixed(1)} ${up ? h : 0}`).join('') + 'Z'} fill={paper} /> }}</Draw>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 14 }[size], words = children !== undefined && children !== null
  const skin = off ? { border: 'line', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.8 } }, plain: { bg: 'surface', color: 'text', border: 'text', hover: { bg: 'text', color: 'surface' } }, outline: { color: 'text', border: 'text', hover: { bg: 'text', color: 'surface' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'surface', color: 'bad', border: 'bad', hover: { bg: 'bad', color: 'surface' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={2} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={2} />}{words && <Text font="condensed" size={{ sm: 15, md: 16, lg: 21 }[size]} weight={600} track={0.3} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={2} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={10} pad={[11, rest.lines ? 9 : 0]} bg="surface" border="text" radius={2}>{icon && <Icon name={icon} size={16} stroke={2} />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, border, pad = 16, gap = 10, ...rest }) { return <Col w="fill" gap={0} radius={3} bg="surface" border={border} borderW={border ? 2 : undefined} onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}><Col w="fill" h={5} radius={[3, 3, 0, 0]} bg={border ?? 'text'} /><Col w="fill" gap={gap} pad={pad}>{children}</Col></Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={11} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={20} h={20}><Rect x={1} y={1} w={18} h={18} stroke="text" strokeW={1.6} fill="surface" />{checked && <Path d="M5 5L15 15M15 5L5 15" stroke="text" strokeW={2.6} />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'} strike={checked}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { const half = (on, word) => <Row w={38} h="fill" justify="center" bg={on ? 'text' : undefined}><Text font="condensed" size={14} weight={700} color={on ? 'surface' : 'muted'}>{word}</Text></Row>; return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row w={78} h={26} gap={0} bg="surface" border="text">{half(!checked, 'OFF')}{half(checked, 'ON')}</Row>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 34} gap={0} bg="surface" border="text" radius={2}>{options.map(optionOf).map((o, i) => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 13, 0]} bg={on ? 'text' : undefined} border={i ? 'text' : undefined} borders="l" hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} stroke={2} color={on ? 'surface' : 'text'} />}{(o.label || !o.icon) && <Text font="condensed" size={16} weight={600} lines={1} color={on ? 'surface' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={4} border="text" borderW={2} borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} h={screen.narrow ? 42 : 34} pad={[14, 0]} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}><Text font="condensed" size={17} weight={600} color={on ? 'surface' : 'text'}>{o.label}</Text></Row> })}</Row> }
// How far something is, printed as bars.
export function Progress({ value = 0, color = 'text', h = 12 }) { const high = Math.max(12, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => { const n = Math.max(6, Math.floor(w / 5)), bars = f => Array.from({ length: n }, (_, i) => f(i) ? `M${(i * w / n).toFixed(1)} 0h${i % 3 ? 1.6 : 3}v${high}h${i % 3 ? -1.6 : -3}z` : '').join('') || 'M0 0'; return <><Path d={bars(i => i >= n * at)} fill="line" opacity={0.5} /><Path d={bars(i => i < n * at)} fill={color} /></> }}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad' }[tone] ?? 'text', full = tone === 'warn' || tone === 'bad'; return <Row w="hug" h={22} gap={5} pad={[7, 0]} radius={2} bg={full ? ink : 'surface'} border={ink} {...rest}>{icon && <Icon name={icon} size={12} stroke={2.2} color={full ? 'surface' : ink} />}<Text font="condensed" size={14} weight={600} color={full ? 'surface' : ink} lines={1}>{children}</Text></Row> }
export function Page({ title, about, actions, children, maxW = 1060, pad, gap = 26, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [14, 18] : [30, 28])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Col w="fill" gap={10}><Row w="fill" gap={14} align="end" wrap={screen.narrow}><Col grow gap={6} minW={200}>{title && <Up size={titleSize(s, title, actions ? 130 : 0)}>{title}</Up>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row><Col w="fill" h={3} bg="text" /></Col>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 12, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={10} border="text" borders="b">{title && <Up size={20} grow>{title}</Up>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 18, 14, 48, 14] : [30, 28, 72, 28]}><Col w="fill" maxW={740} gap={28}><Col w="fill" gap={12}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Up grow size={titleSize(s, title, mark ? 72 : 0)}>{title}</Up>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text size="sm" color="muted" maxW={600}>{about}</Text> : about}</Col>{children}</Col></Col> }
// Settings come as one ticket each, torn off at the foot.
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={0}><Col w="fill" gap={0} bg="surface">{(title || action) && <><Row w="fill" minH={48} gap={12} pad={[14, 8]}><Col grow gap={3}>{title && <Up size={21}>{title}</Up>}{about && <Text size="xs" color="muted">{about}</Text>}</Col>{action}</Row><Holes /></>}{plain ? <Col w="fill" pad={14}>{children}</Col> : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Col><Torn /></Col>
}

// ---- the frame: a roll of paper with one label for each place, printed as it goes

function Tag({ id, no, title, icon, on, mark, onPress }) {
  const ink = on ? 'surface' : 'text'
  return <Row w="fill" h={37} gap={10} pad={[14, 0]} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={title} onPress={onPress}><Text size="xs" color={ink} w={24}>{no}</Text><Text font="condensed" size={up(18)} weight={600} lines={1} grow color={ink}>{title}</Text>{mark ? <Row h={18} pad={[5, 0]} bg={on ? 'surface' : mark}><Text font="condensed" size="sm" weight={700} color={on ? 'text' : 'surface'}>{mark === 'bad' ? 'STOP' : 'WAITS'}</Text></Row> : on ? <Bars of={id} w={46} h={16} color="surface" /> : <Icon name={icon} size={15} stroke={1.8} color="muted" />}</Row>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the roll` }])
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, side = frame.slim ? 0 : 244, dock = frame.docked ? Math.min(380, Math.round(W * 0.33)) : 0, left = side ? side + 32 : 16, w = W - left - 16 - (dock ? dock + 12 : 0)
  const tag = (id, no, title, icon, mark) => <Tag key={id} id={id} no={no} title={title} icon={icon} mark={mark} on={frame.at === id} onPress={() => frame.go(id, {})} />, two = n => String(n).padStart(2, '0'), n = pages.length
  const quick = (icon, label, tip, go) => <Row grow h={36} justify="center" hover={{ bg: 'raised' }} label={label} tip={tip} onPress={go}><Icon name={icon} size={17} stroke={2} /></Row>
  return (
    <Row w="fill" h="fill" gap={0} align="stretch" bg="bg">
      {side > 0 && <Col w={left} h="fill" gap={0} pad={[0, 16, 14, 16]}><Col w="fill" gap={0} bg="surface">
        <Stack w="fill"><Col w="fill" gap={9} pad={[18, 14, 12, 14]} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Row w="fill" gap={10}><Logo size={20} color="text" /><Up size={32} grow lines={1}>{here?.env_name ?? 'Vampi'}</Up>{here && here.link !== 'online' && <Dot tone="warn" size={9} />}</Row><Bars of={here?.env_name ?? 'vampi'} w={side - 28} h={24} /></Col>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Holes /></Col>
        <Scroll w="fill" h="fill" gap={0}><Col w="fill" gap={0} bg="surface" pad={[4, 0]}>{tag('home', '01', 'Home', 'home')}{tag('library', '02', 'Library', 'grid')}{tag('chat', '03', 'Chats', 'chat', waits && 'warn')}</Col><Col w="fill" bg="surface"><Holes /></Col><Col w="fill" gap={0} bg="surface" pad={[4, 0]}>{pages.map((p, i) => tag(p.id, two(i + 4), p.title, p.icon ?? 'file', p.broken && 'bad'))}</Col><Col w="fill" bg="surface"><Holes /></Col><Col w="fill" gap={0} bg="surface" pad={[4, 0]}>{tag('styles', two(n + 4), 'Styles', 'palette')}{tag('settings', two(n + 5), 'Settings', 'settings')}<Row w="fill" gap={0} pad={[4, 0]}>{quick('search', 'Search', 'Search (mod+k)', () => frame.setOver('search'))}{quick('plus', 'New chat', 'New chat', frame.newChat)}{quick('undo', 'Undo the last change', 'Undo', () => app.do('undo'))}{quick('sidebar', 'Put the roll away', 'Hide (mod+b)', () => frame.fold(true))}</Row></Col><Torn /></Scroll>
      </Col>}
      <Col w={w} h="fill" gap={0} pad={[14, 0, 0, 0]}>
        <Torn up /><Row w="fill" h={48} gap={8} pad={[0, 10, 0, 14]} bg="surface">{!side && <Button kind="quiet" size="sm" icon="sidebar" label="Show the roll" onPress={() => frame.fold(false)} />}<Stack w="hug"><Row h={36} gap={12} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Up size={22} lines={1}>{frame.title}</Up><Icon name="chevron-down" size={14} stroke={2.2} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Text size="xs" color="muted">{codeOf(frame.at)}</Text><Space />{busy && <Spinner size={14} />}{asks > 0 && <Button size="sm" kind="primary" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}</Row>
        <Col w="fill" bg="surface"><Holes /></Col><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 8, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      </Col>
      {dock > 0 && <Col w={dock + 12} h="fill" gap={0} pad={[14, 0, 0, 12]}><Torn up /><Col w="fill" h="fill" gap={0} bg="surface"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col></Col>}
    </Row>
  )
}
export function PhoneTop({ frame }) { return <Col w="fill" gap={0} bg="surface"><Row w="fill" h={54} gap={8} pad={[0, 2, 0, 14]}><Stack grow><Row h={50} gap={10} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Up size={26} lines={1}>{frame.title}</Up><Icon name="chevron-down" size={15} stroke={2.2} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Bars of={frame.at} w={64} h={22} /><Stack w={46} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={20} stroke={2} /></Stack></Row><Holes /></Col> }
export function PhoneTab({ icon, title, on, dot, onPress }) { return <Col grow h="fill" gap={3} align="center" justify="center" bg={on ? 'text' : 'surface'} border="line" borders="tl" label={title} onPress={onPress}><Stack w={28} h={20} align="center"><Icon name={icon} size={18} stroke={2} color={on ? 'surface' : 'text'} />{dot && <Col x={23} y={0} w={8} h={8} bg={on ? 'surface' : dot} />}</Stack><Text font="condensed" size={up(15)} weight={600} lines={1} color={on ? 'surface' : 'text'}>{title}</Text></Col> }
export function BrowseTile({ icon, title, onPress }) { return <Row w="fill" h={58} gap={12} pad={[14, 0]} bg="surface" border="text" borderW={2} radius={3} label={title} onPress={onPress}><Up size={22} grow>{title}</Up><Icon name={icon} size={18} stroke={2} /></Row> }

// ---- home: an order slip, then a sheet of tickets

// The stub on the left tears off; the rest is the ticket itself.
function Ticket({ p, w, onPress }) {
  const h = 148, stub = 54, shot = Math.round(Math.min(150, (w - stub) * 0.42))
  return <Row w={w} h={h} gap={0} align="stretch" bg="surface" radius={4} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={onPress}>
    <Col w={stub} h={h} align="center" justify="between" pad={[0, 14]} bg="text" radius={[4, 0, 0, 4]}><Icon name={p.icon ?? 'file'} size={20} stroke={1.8} color="surface" /><Text size="sm" weight={700} color="surface">{codeOf(p.id)}</Text></Col>
    <Draw w={8} h={h}><Path d={Array.from({ length: 11 }, (_, i) => `M-3.4 ${(i + 0.5) * h / 11}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0`).join('')} fill="bg" /></Draw>
    <Col grow gap={6} pad={[14, 12, 12, 8]}><Up size={25} lines={2}>{p.title}</Up><Text size="xs" color="muted" lines={2}>{p.about ?? ''}</Text><Space /><Row w="fill" gap={8}><Bars of={p.id} w={64} h={18} /><Text size="xs" lines={1}>{ago(p.opened_ms)}</Text></Row></Col>
    <Col pad={[10, 10, 10, 0]}><Preview page={p.path ?? ''} w={shot} h={h - 20} view={[Math.round(620 * shot / (h - 20)), 620]} border="line" label={p.title}><Cover look={p.look} name={p.title} w={shot} h={h - 20} /></Preview></Col>
  </Row>
}
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 12 : 32, w = Math.min(1120, screen.width - pad * 2), cols = w > 980 ? 3 : w > 640 ? 2 : 1, gap = 14, each = Math.floor((w - gap * (cols - 1)) / cols), more = [...working, ...chats].slice(0, 6), split = w > 800, Line = phone ? Col : Row
  return (
    <Col w="fill" align="center" pad={[phone ? 14 : 28, pad, 60, pad]}><Col w={w} gap={phone ? 26 : 32}>
      {able ? <Col w="fill" gap={0}><Torn up /><Col w="fill" gap={phone ? 14 : 18} pad={phone ? 14 : [24, 20]} bg="surface"><Row w="fill" gap={20} align="end"><Up size={phone ? 44 : 76} leading={0.92} grow>What do you want to make?</Up>{!phone && w > 760 && <Col gap={5} align="end"><Bars of={'order' + pages.length} w={190} h={52} /><Text size="xs">{`No. ${codeOf('order' + chats.length)}`}</Text></Col>}</Row><Holes />
        <Line w="fill" gap={14} align={phone ? undefined : 'end'}><Col grow={!phone} w={phone ? 'fill' : undefined} border="text" borderW={2} borders="b" pad={[0, 0, 8, 0]}><Entry w="fill" lines={2} focus={!phone} size={phone ? 16 : 18} label="Ask for anything" placeholder="A page, a change, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Button kind="primary" size="lg" iconEnd="arrow-right" wide={phone} onPress={send}>Ask</Button></Line></Col><Torn /></Col> : <SetUp agents={agents} />}
      {(asks.length > 0 || trouble.length > 0 || more.length > 0) && <Row w="fill" gap={gap} align="start" wrap={!split}>
        {(asks.length > 0 || trouble.length > 0) && <Col grow={3} minW={280} gap={12}>{asks[0] && <Col w="fill" gap={0} bg="surface"><Row w="fill" h={38} pad={[14, 0]} bg="warn"><Up size={20} grow color="surface">Waits for you</Up>{asks.length > 1 && <Row h={36} label="See all questions" onPress={() => app.open('questions')}><Text size="sm" color="surface" underline>{`All ${asks.length}`}</Text></Row>}</Row><Col w="fill" pad={14}><Question ask={asks[0]} /></Col></Col>}{trouble.map(t => <Row key={t.id} w="fill" gap={12} pad={14} bg="surface" border="bad" borderW={2} hover={{ bg: 'raised' }} label={t.title} onPress={() => app.open('settings', { section: 'automations', item: t.id })}><Icon name="alert" size={18} color="bad" /><Col grow gap={2}><Text weight={700}>{t.title}</Text><Text size="xs" color="muted">{t.why}</Text></Col></Row>)}</Col>}
        {more.length > 0 && <Col grow={2} minW={280} gap={0}><Col w="fill" gap={0} bg="surface" pad={[6, 14, 12, 14]}><Row w="fill" h={36}><Up size={20} grow>Chats</Up><Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button></Row>{more.map(c => <Row key={c.id} w="fill" h={phone ? 48 : 38} gap={10} border="line" borders="t" hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Text size="sm" lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Col><Torn /></Col>}
      </Row>}
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {pages.length > 0 && <Section title="Pages" action={<Text size="xs" color="muted">{pages.length}</Text>}><Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, 9).map(p => <Ticket key={p.id} p={p} w={each} onPress={() => app.open(p.id)} />)}</Grid></Section>}
    </Col></Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '88%' : 580} gap={0}><Row w="fill" gap={0} align="stretch" bg="text" radius={3}><Col pad={[16, 13]}><Text select size={up(docked ? 14 : 15)} color="surface">{message.text}</Text></Col></Row></Col></Row> }
