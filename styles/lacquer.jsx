// Red and black lacquer with a thin line of gold. Places are the tiers of a stacked box; pages stand as the panels of a screen.
import { useHome, SetUp, Start, NowRow } from 'screens/home'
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
  title: 'Lacquer', about: 'Deep red and black, thin gold, stacked boxes and a folding screen', dark: true,
  colors: { bg: '#100807', surface: '#1a0e0c', raised: '#321713', line: '#54332a', text: '#f6ead8', muted: '#c9b09a', accent: '#ea5a45', onAccent: '#1b0604', good: '#a5c795', warn: '#edc06a', bad: '#ff9b8a' },
  fonts: { body: 'sans', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 44, hero: 70 }, weights: { title: 500, label: 500 },
  radius: { control: 6, card: 6, pill: 99 }, control: { h: 36, touch: 46, pad: 17 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 18, blur: 44, color: '#000000b0' } }, chart: ['accent', '#d9b66c', '#a5c795', '#c98a6a', '#8fa9b5', '#f6ead8'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
// The two lacquers with the light on them, the gold, and the words that stand on both.
const RED = { from: '#a3211a', via: '#8a1712', to: '#6e100d', angle: 180 }, BLACK = { from: '#2b1613', via: '#170b09', to: '#0d0605', angle: 180 }, GROUND = { from: '#7d1511', to: '#430908', angle: 200 }
const GOLD = '#d9b66c', PALE = '#fbeed6', DIM = '#e6cfae'
// Waves in rows, each half a wave from the one above.
function Waves({ w, h, size = 44, color = GOLD, opacity = 0.5 }) {
  const r = size / 2, high = r * 0.55, rows = Math.ceil(h / high) + 1, cols = Math.ceil(w / size) + 2, half = (cx, cy, q) => `M${cx - q} ${cy}A${q} ${q} 0 0 1 ${cx + q} ${cy}`
  const cap = (cx, cy, q) => { const a = q > r * 0.9 ? 0 : 1; return a ? half(cx, cy, q) : `M${(cx - q).toFixed(1)} ${cy}A${q} ${q} 0 0 1 ${(cx + q).toFixed(1)} ${cy}` }
  return <Draw w={w} h={h}>{Array.from({ length: rows }, (_, j) => { const cy = Math.round((j + 1) * high), off = j % 2 ? r : 0; return <Fragment key={j}><Path d={Array.from({ length: cols }, (_, i) => half(i * size - off, cy, r) + 'Z').join('')} fill="#430908" /><Path d={Array.from({ length: cols }, (_, i) => [1, 0.68, 0.36].map(k => cap(i * size - off, cy, r * k)).join('')).join('')} stroke={color} strokeW={0.9} opacity={opacity} /></Fragment> })}</Draw>
}
const Gold = ({ h = 1, ...rest }) => <Col w="fill" h={h} bg={GOLD} {...rest} />

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', border: GOLD, hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', border: 'line', hover: { border: GOLD } }, outline: { color: 'text', border: 'line', hover: { border: GOLD } }, quiet: { color: 'muted', hover: { color: 'text', bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/15' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 12 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={6} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.4} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={500} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.4} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={10} pad={[13, rest.lines ? 9 : 0]} bg="#080403" color={PALE} border="line" radius={6}>{icon && <Icon name={icon} size={16} stroke={1.4} color={GOLD} />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={10} pad={17} bg="surface" border="line" radius={6} onPress={onPress} hover={onPress ? hover ?? { border: GOLD } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={22} h={22}><Circle cx={11} cy={11} r={10} stroke={GOLD} strokeW={1.2} fill={checked ? 'accent' : undefined} />{checked && <Circle cx={11} cy={11} r={3.4} fill={PALE} />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={26} h={38} radius={5} bg="#080403" border={GOLD}><Col x={3} y={checked ? 3 : 17} w={18} h={16} radius={3} bg={checked ? 'accent' : 'muted'} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 46 : 36} pad={3} gap={3} radius={6} bg="#080403" border="line">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 13, 0]} radius={4} bg={on ? RED : undefined} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} stroke={1.4} color={on ? PALE : DIM} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={500} lines={1} color={on ? PALE : DIM}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={26} border="line" borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} gap={8} align="center" label={o.label} onPress={() => onChange?.(o.value)}><Text font="didone" size={19} color={on ? 'text' : 'muted'} hover={{ color: 'text' }}>{o.label}</Text><Col w="fill" h={2} bg={on ? GOLD : '#d9b66c00'} /></Col> })}</Row> }
export function Progress({ value = 0, color = 'accent', h = 8 }) { const high = Math.max(8, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => <><Rect x={0.5} y={0.5} w={w - 1} h={high - 1} r={high / 2} fill="#080403" stroke={GOLD} strokeW={0.8} />{at > 0 && <Rect x={2} y={2} w={Math.max(high - 4, (w - 4) * at)} h={high - 4} r={(high - 4) / 2} fill={color} />}</>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={24} gap={7} pad={[9, 0]} radius={4} bg="bg" border={ink} {...rest}>{icon ? <Icon name={icon} size={12} color={ink} /> : <Col w={6} h={6} radius={3} bg={ink} />}<Text size="xs" weight={500} color={ink} lines={1}>{children}</Text></Row> }
const Head = ({ title, about, size }) => <Col grow gap={8} minW={180}><Row w="hug" gap={16} align="start"><Col w={3} h={Math.round(size * 0.95)} bg="accent" /><Text font="didone" size={size} weight={400} leading={1.02}>{title}</Text></Row>{about && (typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about)}</Col>
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 28, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 22] : [36, 36])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} align="end" wrap={screen.narrow}>{title ? <Head title={title} about={about} size={titleSize(s, title, actions ? 150 : 30)} /> : <Space />}{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={14}>{title && <Text font="didone" size={22}>{title}</Text>}<Col grow h={1} bg="line" />{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [38, 32, 72, 32]}><Col w="fill" maxW={740} gap={34}><Col w="fill" gap={12}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16} align="end">{mark}<Head title={title} about={about} size={titleSize(s, title, mark ? 90 : 30)} />{actions && <Row gap={4}>{actions}</Row>}</Row></Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  // The lid is red and the tiers under it are black.
  return <Col w="fill" gap={0} radius={8} border="line" clip>{(title || action) && <Row w="fill" minH={46} gap={12} pad={[16, 8]} bg={RED} border={GOLD} borders="b"><Col grow gap={2}>{title && <Text font="didone" size={19} color={PALE}>{title}</Text>}{about && <Text size="sm" color={PALE}>{about}</Text>}</Col>{action && <Row w="hug" bg="surface" radius={6}>{action}</Row>}</Row>}<Col w="fill" gap={0} bg="surface" pad={plain ? 14 : 0}>{plain ? children : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Col></Col>
}

// ---- the frame: tiers of a box on red ground, the open one drawn out to the page

function Tier({ icon, title, on, mark, w, h, first, last, onPress }) {
  return <Row w={on ? w : w - 22} h={h} gap={12} pad={[16, 0]} radius={[first ? 10 : 3, on ? 0 : first ? 10 : 3, on ? 0 : last ? 10 : 3, last ? 10 : 3]} bg={on ? RED : BLACK} border={on ? GOLD : '#7a5a33'} motion="smooth" hover={{ border: GOLD }} label={title} onPress={onPress}><Icon name={icon} size={17} stroke={1.3} color={GOLD} /><Text size={up(14)} weight={on ? 600 : 400} lines={1} grow color={PALE}>{title}</Text>{mark && <Col w={8} h={8} radius={4} bg={mark} />}</Row>
}
const Key = ({ icon, label, on, size = 38, onPress }) => <Stack w={size} h={size} radius={size / 2} align="center" justify="center" bg={on ? RED : BLACK} border={GOLD} hover={{ opacity: 0.85 }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={16} stroke={1.4} color={PALE} /></Stack>
function Name({ frame, h = 50 }) { const here = useRecord('session', 'this'); return <Stack w="hug"><Row h={h} gap={11} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} color={GOLD} /><Text font="didone" size={24} lines={1} color={PALE}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack> }
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names` }])
  const { pages, waits, busy, asks } = usePlaces(), W = screen.width, H = screen.height, slim = frame.slim, side = slim ? 74 : 240, dock = frame.docked ? Math.min(390, Math.round(W * 0.33)) : 0, w = W - side - 18 - (dock ? dock + 12 : 0)
  const tiers = [{ id: 'home', icon: 'home', title: 'Home' }, { id: 'library', icon: 'grid', title: 'Library' }, { id: 'chat', icon: 'chat', title: 'Chats', mark: waits && 'warn' }, ...pages.map(p => ({ id: p.id, icon: p.icon ?? 'file', title: p.title, mark: p.broken && 'bad' })), { id: 'styles', icon: 'palette', title: 'Styles' }, { id: 'settings', icon: 'settings', title: 'Settings' }]
  const h = Math.max(36, Math.min(54, Math.floor((H - 250) / tiers.length)))
  return (
    <Stack w="fill" h="fill" bg={GROUND}>
      {!slim && <Col x={0} y={H - 108} w={side + 30} h={108}><Waves w={side + 30} h={108} /></Col>}
      <Row w={W} h={H} gap={0} align="stretch">
        <Col w={side} h="fill" gap={12} pad={[14, 0, 18, 16]}>
          {slim ? <Col h={50} justify="center"><Key icon="sidebar" label="Show the names" onPress={() => frame.fold(false)} /></Col> : <Name frame={frame} />}
          <Scroll w="fill" h="fill" gap={3}>{tiers.map((t, i) => slim ? <Stack key={t.id} w={frame.at === t.id ? 58 : 46} h={Math.min(h, 46)} align="center" justify="center" radius={3} bg={frame.at === t.id ? RED : BLACK} border={frame.at === t.id ? GOLD : '#7a5a33'} label={t.title} tip={t.title} onPress={() => frame.go(t.id, {})}><Icon name={t.icon} size={17} stroke={1.3} color={t.mark ? '#edc06a' : GOLD} /></Stack> : <Tier key={t.id} {...t} on={frame.at === t.id} w={side - 16} h={h} first={i === 0} last={i === tiers.length - 1} onPress={() => frame.go(t.id, {})} />)}</Scroll>
          {slim ? <Col gap={8}><Key icon="search" label="Search" onPress={() => frame.setOver('search')} /><Key icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /></Col> : <Row gap={10}><Key icon="search" label="Search" onPress={() => frame.setOver('search')} /><Key icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Key icon="plus" label="New chat" onPress={frame.newChat} /><Key icon="sidebar" label="Hide the names" onPress={() => frame.fold(true)} /></Row>}
        </Col>
        <Col w={w} h="fill" pad={[14, 0, 18, 0]}><Col w={w} h="fill" gap={0} bg="bg" radius={6} border={GOLD} shadow={{ y: 10, blur: 34, color: '#1a020280' }}>
          <Row w="fill" h={48} gap={6} pad={[0, 10, 0, 18]}><Stack w="hug"><Row h={36} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="didone" size={19} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={13} color={GOLD} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />{busy && <Spinner size={14} color={GOLD} />}{asks > 0 && <Button size="sm" border="warn" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}</Row>
          <Col w="fill" pad={[18, 0]}><Gold opacity={0.45} /></Col><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w - 2} h="fill" radius={[0, 0, 5, 5]} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 8, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col></Col>
        {dock > 0 && <Col w={dock + 12} h="fill" pad={[14, 0, 18, 12]}><Col w="fill" h="fill" gap={0} bg="bg" radius={6} border={GOLD} clip><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col></Col>}
      </Row>
    </Stack>
  )
}
export function PhoneTop({ frame }) { return <Col w="fill" gap={0} bg={RED} color={PALE}><Row w="fill" h={54} pad={[0, 4, 0, 18]}><Stack grow><Row h={50} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text font="didone" size={23} lines={1} color={PALE}>{frame.title}</Text><Icon name="chevron-down" size={14} color={GOLD} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={19} stroke={1.5} color={PALE} /></Stack></Row><Gold h={2} /></Col> }
export function PhoneTab({ icon, title, on, dot, onPress }) { return <Col grow h="fill" gap={4} align="center" justify="center" bg={on ? RED : BLACK} border={on ? GOLD : '#7a5a33'} borders="tr" label={title} onPress={onPress}><Stack w={26} h={20} align="center"><Icon name={icon} size={19} stroke={1.4} color={GOLD} />{dot && <Col x={22} y={0} w={7} h={7} radius={4} bg={dot} />}</Stack><Text size="xs" weight={500} lines={1} color={PALE}>{title}</Text></Col> }
export function BrowseTile({ icon, title, onPress }) { return <Row w="fill" h={58} gap={13} pad={[16, 0]} radius={6} bg={RED} border={GOLD} label={title} onPress={onPress}><Icon name={icon} size={18} stroke={1.3} color={GOLD} /><Text font="didone" size="lg" color={PALE}>{title}</Text></Row> }

// ---- home: a folding screen with one picture in gold over all of its panels

// Moon, two ridges and the water. It lies at the foot, under the words of no panel.
function Scene({ w, h }) {
  const ridge = (base, tall, steps, seed) => { const pts = Array.from({ length: steps + 1 }, (_, i) => [w * i / steps, h * (base - tall * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + seed))) * (i % 2 ? 1 : 0.4))]); return 'M0 ' + h + pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join('') + `L${w} ${h}Z` }
  return <Draw w={w} h={h}><Circle cx={w * 0.72} cy={h * 0.3} r={h * 0.2} fill={GOLD} /><Path d={ridge(0.86, 0.6, 9, 0.4)} fill="#0d0605" opacity={0.55} /><Path d={ridge(0.86, 0.6, 9, 0.4)} stroke={GOLD} strokeW={1.2} /><Path d={ridge(0.98, 0.34, 13, 2.2)} fill="#0d0605" /><Path d={ridge(0.98, 0.34, 13, 2.2)} stroke={GOLD} strokeW={1} /><Path d={[0.82, 0.88, 0.94].map((y, j) => Array.from({ length: Math.ceil(w / 46) + 1 }, (_, i) => `${i ? '' : `M${-j * 14} ${(h * y).toFixed(1)}`}q11.5 -7 23 0t23 0`).join('')).join('')} stroke={GOLD} strokeW={0.8} opacity={0.7} /></Draw>
}
function Screen({ pages, w }) {
  const phone = screen.narrow, some = pages.slice(0, phone ? 6 : Math.max(4, Math.min(7, Math.floor(w / 138)))), n = some.length, each = phone ? 148 : Math.floor((w - 2) / n), h = phone ? 330 : 400, foot = phone ? 104 : 132
  const panels = (
    <Stack w={each * n} h={h} radius={6} border={GOLD}>
      <Row w={each * n} h={h} gap={0}>{some.map((p, i) => <Col key={p.id} w={each} h={h} bg={{ from: i % 2 ? '#5c0d0a' : '#96201a', to: i % 2 ? '#8a1712' : '#680f0c', angle: 90 }} border={GOLD} borders={i ? 'l' : ''} />)}</Row>
      <Col x={0} y={h - foot} w={each * n} h={foot}><Scene w={each * n} h={foot} /></Col>
      {some.map((p, i) => <Col key={p.id} x={each * i} y={0} w={each} h={h} gap={12} pad={[13, 18]} hover={{ bg: '#ffffff12' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={20} stroke={1.2} color={GOLD} /><Col w="fill" h={54}><Text font="didone" size={each > 160 ? 20 : 18} leading={1.15} color={PALE} lines={2}>{p.title}</Text></Col><Preview page={p.path ?? ''} w={each - 28} h={h - foot - 140} view={[Math.round(660 * (each - 28) / (h - foot - 140)), 660]} radius={3} border={GOLD} label={p.title}><Cover look={p.look} name={p.title} w={each - 28} h={h - foot - 140} /></Preview><Text size="xs" color={PALE}>{ago(p.opened_ms)}</Text></Col>)}
    </Stack>
  )
  return phone ? <Scroll dir="x" w="fill" h={h}>{panels}</Scroll> : panels
}
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - pad * 2), more = [...working, ...chats].slice(0, 5), split = w > 800
  return (
    <Col w="fill" align="center" pad={[phone ? 26 : 40, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 38}>
      <Col w="fill" gap={18}><Text font="didone" size={phone ? 34 : 46} weight={400} leading={1.06}>What do you want to make?</Text>
        {able ? <Row w="fill" gap={12} pad={10} align="stretch" radius={12} bg={RED} border={GOLD} shadow={{ y: 10, blur: 26, color: '#00000080' }}><Col grow bg="#100605" radius={6} border="#5c1a14"><Entry w="fill" lines={phone ? 3 : 2} focus={!phone} color={PALE} size={phone ? 17 : 18} pad={[18, 14]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Stack w={phone ? 58 : 84} h="fill" align="center" justify="center" radius={6} bg={BLACK} border={GOLD} hover={{ opacity: 0.88 }} label="Ask" onPress={send}><Text font="didone" size={phone ? 18 : 22} color={PALE}>Ask</Text></Stack></Row> : <SetUp agents={agents} />}</Col>
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {pages.length > 0 && <Screen pages={pages} w={w} />}
      <Row w="fill" gap={40} align="start" wrap={!split}>
        {(asks.length > 0 || trouble.length > 0) && <Col grow minW={280} gap={14}><Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>All</Button>}>{asks[0] && <Card border="warn"><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section></Col>}
        {more.length > 0 && <Col grow minW={280}><Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Col w="fill" gap={0}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 50 : 42} gap={12} border="line" borders="b" label={c.title} hover={{ border: GOLD }} onPress={() => app.open('chat', { chat: c.id })}><Text lines={1} grow size="sm">{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Col></Section></Col>}
      </Row>
    </Col></Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '86%' : 570} pad={[18, 13]} radius={6} bg={RED} border={GOLD}><Text select color={PALE}>{message.text}</Text></Col></Row> }
