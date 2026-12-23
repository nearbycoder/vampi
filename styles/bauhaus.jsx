// Circle, square and triangle in red, blue and yellow, heavy small letters, and a black column on the right to steer by.
import { useHome, SetUp, Start, NowRow } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { Picture } from 'screens/library'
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
  title: 'Bauhaus', about: 'Circle, square and triangle in three plain colours', dark: false,
  colors: { bg: '#f1ebdd', surface: '#fbf8f0', raised: '#dfd7c5', line: '#141414', text: '#141414', muted: '#57514a', accent: '#b4200f', onAccent: '#ffffff', good: '#17603c', warn: '#7a4d00', bad: '#b01c0c' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 27, title: 42, hero: 104 }, weights: { title: 700, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 2,
  shadow: { card: null, pop: { x: 0, y: 0, blur: 0, color: '#00000000' } }, chart: ['#c9230f', '#1c4c9c', '#f0b310', '#141414', '#8a8172', '#e58a7c'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const RED = '#d32a15', BLUE = '#1c4c9c', SUN = '#f0b310', INK = '#141414', PAPER = '#f6f0e2', FORMS = ['round', 'square', 'peak', 'half', 'quarter', 'bars'], COLOURS = [RED, BLUE, SUN]
const formOf = i => ({ form: FORMS[i % FORMS.length], color: COLOURS[(i + Math.floor(i / 3)) % 3] })
// One plain form in its square.
function Form({ form, color, size = 22, ...rest }) {
  const r = size / 2, d = { square: `M0 0H${size}V${size}H0Z`, peak: `M${r} 0L${size} ${size}H0Z`, half: `M${r * 0.5} 0A${r} ${r} 0 0 1 ${r * 0.5} ${size}Z`, quarter: `M0 ${size}V0A${size} ${size} 0 0 1 ${size} ${size}Z`, bars: `M0 0H${size}V${size * 0.24}H0ZM0 ${size * 0.38}H${size}V${size * 0.62}H0ZM0 ${size * 0.76}H${size}V${size}H0Z` }[form]
  return <Draw w={size} h={size} {...rest}>{d ? <Path d={d} fill={color} /> : <Circle cx={r} cy={r} r={r} fill={color} />}</Draw>
}
const Heavy = ({ children, size = 20, ...rest }) => <Text size={size} weight={800} track={size > 30 ? -1.5 : -0.3} leading={size > 30 ? 0.95 : 1.15} {...rest}>{typeof children === 'string' ? children.toLowerCase() : children}</Text>

// A page says its name louder than anything inside it.
const loud = s => ({ ...s, sizes: { ...s.sizes, title: Math.round(s.sizes.title * 1.38) } })

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { bg: 'text', color: 'bg' } }, plain: { bg: 'text', color: 'bg', hover: { bg: 'accent', color: 'onAccent' } }, outline: { color: 'text', border: 'text', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad', color: 'onAccent' } } }[kind]
  // A square on the left, a round end on the right.
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={words ? [0, size === 'sm' ? 15 : 20, 0, size === 'sm' ? 11 : 14] : 0} gap={9} justify={words && !wide ? 'start' : 'center'} radius={words && kind !== 'quiet' ? [0, 99, 99, 0] : 0} borderW={2} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={17} stroke={2.2} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} stroke={2.2} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(), high = h ?? (screen.narrow ? s.control.touch : 40); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={high} gap={12} pad={[0, 12, 0, icon ? 0 : 12]} bg="surface" border="text" borderW={2}>{icon && <Stack w={high - 4} h={high - 4} bg="text" align="center" justify="center"><Icon name={icon} size={17} stroke={2.3} color="bg" /></Stack>}<Col grow pad={[0, rest.lines ? 9 : 0]}><Entry w="fill" label={label ?? rest.placeholder} {...rest} /></Col>{end}</Row> }
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={10} pad={16} bg="surface" border="text" borderW={2} onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={24} h={24}><Rect x={1} y={1} w={22} h={22} stroke="text" strokeW={2} />{checked && <Circle cx={12} cy={12} r={8} fill="accent" />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text weight={checked ? 400 : 600} color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
// Off it is a square, on it is a circle.
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={56} h={28} bg={checked ? 'text' : 'raised'} radius={checked ? [0, 14, 14, 0] : 0} border="text" borderW={2}><Col x={checked ? 29 : 3} y={3} w={18} h={18} radius={checked ? 9 : 0} bg={checked ? 'accent' : 'text'} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 36} gap={0} border="text" borderW={2}>{options.map(optionOf).map((o, i) => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 14, 0]} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon ? <Icon name={o.icon} size={16} stroke={2.1} color={on ? 'bg' : 'text'} /> : on && !tight && <Form {...formOf(i)} size={9} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={700} lines={1} color={on ? 'bg' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={24} wrap border="text" borderW={2} borders="b">{options.map(optionOf).map((o, i) => { const on = o.value === value; return <Col key={o.value} gap={6} label={o.label} onPress={() => onChange?.(o.value)}><Heavy size={20} color={on ? 'text' : 'muted'} hover={{ color: 'accent' }}>{o.label}</Heavy><Col w="fill" h={8} bg={on ? formOf(i).color : 'text/0'} /></Col> })}</Row> }
export function Progress({ value = 0, color = 'accent', h = 12 }) { const high = Math.max(12, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => { const x = high / 2 + (w - high) * at; return <><Rect x={0} y={high / 2 - 1} w={w} h={2} fill="text" /><Rect x={0} y={high / 2 - 3} w={x} h={6} fill={color} /><Circle cx={x} cy={high / 2} r={high / 2} fill={color} /></> }}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'text'; return <Row w="hug" h={24} gap={7} {...rest}>{icon ? <Icon name={icon} size={13} stroke={2.2} color={ink} /> : <Form form={{ good: 'round', warn: 'peak', bad: 'square' }[tone] ?? 'half'} color={ink} size={11} />}<Text size="xs" weight={700} color={ink} lines={1}>{children}</Text></Row> }
export function Divider({ color = 'line/30', vertical, ...rest }) { return vertical ? <Col w={2} h="fill" bg={color} {...rest} /> : <Col w="fill" h={2} bg={color} {...rest} /> }
const Bars = ({ w = 'fill', h = 10 }) => <Row w={w} h={h} gap={0}><Col grow={5} h={h} bg={RED} /><Col grow={2} h={h} bg={INK} /><Col grow={3} h={h} bg={BLUE} /><Col grow={1} h={h} bg={SUN} /></Row>
export function Page({ title, about, actions, children, maxW = 1100, pad, gap = 28, ...rest }) {
  const s = useStyle(), i = String(title ?? '').length
  return <Col w="fill" pad={pad ?? (screen.narrow ? [16, 22] : [36, 30])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Col w="fill" gap={10}><Row w="fill" gap={16} align="end" wrap={screen.narrow}><Row grow gap={14} align="center" minW={180}>{!screen.narrow && title && <Form {...formOf(i)} size={44} />}{title && <Heavy grow size={titleSize(loud(s), title)}>{title}</Heavy>}</Row>{actions && <Row gap={8}>{actions}</Row>}</Row>{about && <Text size={17} color="muted">{about}</Text>}</Col>}{children}</Col></Col>
}
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={10} minH={36} border="text" borderW={2} borders="t" pad={[0, 6, 0, 0]}>{title && <Heavy size={20} grow>{title}</Heavy>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return <Col w="fill" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [34, 32, 72, 36]}><Col w="fill" maxW={760} gap={34}><Col w="fill" gap={12}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark ?? <Form {...formOf(title.length)} size={screen.narrow ? 34 : 46} />}<Heavy grow size={titleSize(loud(s), title, 60)}>{title}</Heavy>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== ''), { form, color } = formOf(String(title ?? '').length)
  if (!rows.length) return null
  return <Col w="fill" gap={10}>{(title || action) && <Row w="fill" gap={12}><Col grow gap={3}>{title && <Row w="hug" gap={10}><Form form={form} color={color} size={16} /><Heavy size={21}>{title}</Heavy></Row>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" bg="surface" border="text" borderW={2}>{rows.map((r, i) => <Fragment key={r.props?.key ?? i}>{i > 0 && <Divider />}{r}</Fragment>)}</Col>}</Col>
}

// ---- the frame: pages on the left, and on the right a black column where every place is a form

const Place = ({ i, title, on, dot, onPress }) => <Row w="fill" minH={36} gap={14} pad={[18, 0]} bg={on ? PAPER : undefined} hover={on ? undefined : { bg: '#2e2c2a' }} label={title} onPress={onPress}><Form {...formOf(i)} size={18} /><Text size="md" weight={on ? 800 : 500} color={on ? INK : PAPER} lines={1} grow>{title}</Text>{dot && <Form form="round" color={dot} size={9} />}</Row>
const Tool = ({ icon, label, on, onPress }) => <Stack grow h={48} align="center" justify="center" bg={on ? PAPER : undefined} hover={{ bg: on ? PAPER : '#2e2c2a' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={19} stroke={2} color={on ? INK : PAPER} /></Stack>
function Mark({ frame, w, h }) {
  const here = useRecord('session', 'this')
  return <Stack w={w} h={h}><Stack w={w} h={h} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Draw w={w} h={h} bg={SUN}><Rect x={0} y={0} w={w * 0.4} h={h} fill={BLUE} /><Circle cx={w * 0.4} cy={h * 0.42} r={h * 0.36} fill={RED} /><Path d={`M${w * 0.62} ${h}L${w} ${h * 0.3}V${h}Z`} fill={INK} /></Draw><Row x={0} y={h - 36} w={w} h={36} pad={[16, 0]} gap={9} bg={INK} justify={frame.slim ? 'center' : 'start'}><Logo size={15} color={SUN} />{!frame.slim && <Heavy size={18} color={PAPER} lines={1} grow>{here?.env_name ?? 'Vampi'}</Heavy>}{here && here.link !== 'online' && <Form form="peak" color={SUN} size={11} />}</Row></Stack>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names` }])
  const { pages, chats, waits, busy, asks } = usePlaces(), side = frame.slim ? 64 : 226, dock = frame.docked ? Math.min(390, Math.round(screen.width * 0.32)) : 0, w = screen.width - side - dock, slim = frame.slim
  const own = [['home', 'Home', 'home'], ['library', 'Library', 'grid'], ['chat', 'Chats', 'chat'], ['styles', 'Styles', 'palette'], ['settings', 'Settings', 'settings']]
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      {dock > 0 && <Col w={dock} h="fill" gap={0} border="text" borderW={2} borders="r"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      <Col w={w} h="fill" gap={0}>
        <Bars /><Row w="fill" h={50} gap={4} pad={[24, 0]}><Stack w="hug"><Row h={40} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Heavy size={19} lines={1} hover={{ color: 'accent' }}>{frame.title}</Heavy><Icon name="chevron-down" size={14} stroke={2.6} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />{busy && <Spinner size={15} color="text" />}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat}>Chat</Button>}</Row>
        <Col w="fill" h={2} bg="text" /><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 24, 10, 24]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      </Col>
      <Col w={side} h="fill" gap={0} bg={INK}>
        <Mark frame={frame} w={side} h={slim ? 92 : 136} />
        {slim ? <Scroll w="fill" h="fill" gap={0} pad={[0, 10]}>{asks > 0 && <Stack w="fill" h={42} align="center" justify="center" bg={SUN} label="Open questions" tip="Open questions" onPress={() => frame.go('questions')}><Form form="peak" color={INK} size={20} /></Stack>}{[...own, ...pages.map(p => [p.id, p.title])].map(([id, title, icon], i) => <Stack key={id} w="fill" h={42} align="center" justify="center" bg={frame.at === id ? PAPER : undefined} label={title} tip={title} onPress={() => frame.go(id, {})}>{icon ? <Icon name={icon} size={19} stroke={2.2} color={frame.at === id ? INK : PAPER} /> : <Form {...formOf(i)} size={22} />}</Stack>)}</Scroll>
          : <Scroll w="fill" h="fill" gap={0} pad={[0, 12]}>{own.slice(0, 3).map(([id, title], i) => <Place key={id} i={i} title={title} on={frame.at === id} dot={id === 'chat' && waits && SUN} onPress={() => frame.go(id, {})} />)}{asks > 0 && <Row w="fill" h={42} pad={[18, 0]} gap={14} bg={SUN} label="Open questions" onPress={() => frame.go('questions')}><Form form="peak" color={INK} size={18} /><Text weight={800} color={INK}>{asks === 1 ? 'One question' : `${asks} questions`}</Text></Row>}{pages.length > 0 && <Col w="fill" pad={[18, 10]}><Col w="fill" h={2} bg={PAPER} /></Col>}{pages.map((p, i) => <Place key={p.id} i={i + 3} title={p.title} on={frame.at === p.id} dot={p.broken && RED} onPress={() => frame.go(p.id)} />)}{chats.length > 0 && <Col w="fill" pad={[18, 10]}><Col w="fill" h={2} bg={PAPER} /></Col>}{chats.slice(0, 6).map(c => <Row key={c.id} w="fill" h={32} gap={8} pad={[18, 0]} hover={{ bg: '#2e2c2a' }} label={c.title} onPress={() => frame.openChat(c.id)}><Text size="sm" color={PAPER} lines={1} grow>{c.title || 'New chat'}</Text>{(c.waits || c.unread) && <Form form={c.waits ? 'peak' : 'round'} color={c.waits ? SUN : RED} size={9} />}</Row>)}</Scroll>}
        {slim ? <Col w="fill" gap={0}><Row w="fill"><Tool icon="search" label="Search" onPress={() => frame.setOver('search')} /></Row><Row w="fill"><Tool icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /></Row><Row w="fill"><Tool icon="sidebar" label="Show the names" onPress={() => frame.fold(false)} /></Row></Col>
          : <Row w="fill" gap={0} border={PAPER} borderW={2} borders="t"><Tool icon="search" label="Search" onPress={() => frame.setOver('search')} /><Tool icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Tool icon="palette" label="Styles" on={frame.at === 'styles'} onPress={() => frame.go('styles')} /><Tool icon="settings" label="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} /><Tool icon="sidebar" label="Hide the names" onPress={() => frame.fold(true)} /></Row>}
      </Col>
    </Row>
  )
}
export function PhoneTop({ frame }) { return <Col w="fill" gap={0}><Bars h={8} /><Row w="fill" h={50} pad={[0, 0, 0, 16]} border="text" borderW={2} borders="b"><Stack grow><Row h={48} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Heavy size={22} lines={1}>{frame.title}</Heavy><Icon name="chevron-down" size={15} stroke={2.6} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" bg="text" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={19} stroke={2.3} color="bg" /></Stack></Row></Col> }
export function PhoneTab({ title, on, dot, onPress }) { const { form, color } = { Home: { form: 'round', color: RED }, Pages: { form: 'square', color: BLUE }, Change: { form: 'peak', color: SUN } }[title] ?? { form: 'half', color: dot ? SUN : PAPER }; return <Stack grow h="fill" align="center" justify="center" bg={on ? PAPER : INK} label={title} onPress={onPress}><Col w="hug" align="center" gap={5}><Form form={form} color={on && color === PAPER ? INK : color} size={20} /><Text size="xs" weight={700} color={on ? INK : PAPER} lines={1}>{title}</Text></Col></Stack> }
export function BrowseTile({ title, onPress }) { const at = { Library: 0, Styles: 2, Settings: 1 }[title] ?? 3; return <Row w="fill" h={64} gap={12} pad={[14, 0]} bg={[RED, BLUE, SUN, INK][at]} label={title} onPress={onPress}><Form form={FORMS[at]} color={at === 2 ? INK : PAPER} size={20} /><Text size={up(18)} weight={800} color={at === 2 ? INK : '#ffffff'}>{title}</Text></Row> }

// ---- home: a poster, and under it the pages, each with its form

function Poster({ w, h }) {
  const r = h * 0.36
  return <Draw w={w} h={h}><Rect x={w * 0.52} y={0} w={w * 0.48} h={h} fill={BLUE} /><Circle cx={w * 0.52} cy={r + h * 0.06} r={r} fill={RED} /><Path d={`M${w * 0.52} ${h * 0.06}A${r} ${r} 0 0 1 ${w * 0.52} ${h * 0.06 + r * 2}Z`} fill={INK} /><Path d={`M${w * 0.18} ${h}L${w * 0.6} ${h * 0.52}L${w * 1.02} ${h}Z`} fill={SUN} />{[0, 1, 2, 3].map(i => <Rect key={i} x={w * 0.8} y={h * (0.08 + i * 0.07)} w={w * 0.2} h={h * 0.03} fill={PAPER} />)}</Draw>
}
// The same forms in a line, for a narrow screen.
const Band = ({ w, h }) => <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={BLUE} /><Path d={`M${w - h * 1.5} 0H${w}V${h}H${w - h * 1.5}Z`} fill={INK} /><Circle cx={h * 0.5} cy={h / 2} r={h / 2} fill={RED} /><Path d={`M${h} ${h}L${h * 1.75} 0L${h * 2.5} ${h}Z`} fill={SUN} /><Path d={[0.16, 0.42, 0.68].map(y => `M${w - h * 1.5} ${h * y}H${w - h * 0.4}V${h * (y + 0.14)}H${w - h * 1.5}Z`).join('')} fill={PAPER} /></Draw>
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 16 : 36, w = Math.min(1180, screen.width - pad * 2), art = phone ? w : Math.round(w * 0.36), cols = phone ? 2 : w > 760 ? 4 : 3, gap = phone ? 14 : 20, each = Math.floor((w - gap * (cols - 1)) / cols)
  const big = phone ? 48 : Math.min(94, Math.round((w - art) / 6.4)), more = [...working, ...chats].slice(0, 6)
  return (
    <Col w="fill" pad={[phone ? 16 : 0, pad, 64, pad]} gap={phone ? 30 : 40}>
      <Row w="fill" gap={0} align="stretch" wrap={phone}>
        <Col grow gap={22} pad={phone ? 0 : [36, 32, 0, 0]} minW={260} justify="between"><Text size={big} weight={800} leading={0.92} track={-big * 0.035}>what do you want to make?</Text></Col>
        {!phone && <Poster w={art} h={Math.round(art * 0.98)} />}
      </Row>
      {phone && <Band w={w} h={84} />}
      {able ? <Row w="fill" gap={0} align="stretch" bg={INK} color={PAPER}><Entry grow lines={2} focus={!phone} size={phone ? 18 : 21} weight={500} color={PAPER} pad={phone ? 16 : [22, 20]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /><Stack w={phone ? 76 : 104} h="fill" align="center" justify="center" bg={RED} hover={{ bg: BLUE }} label="Ask" onPress={send}><Text size={phone ? 21 : 26} weight={800} color="#ffffff">ask</Text></Stack></Row> : <SetUp agents={agents} />}
      {(asks.length > 0 || trouble.length > 0) && <Row w="fill" gap={20} align="start" wrap>{asks[0] && <Col grow={3} minW={280} gap={0}><Row w="fill" h={36} pad={[14, 0]} gap={10} bg={SUN}><Form form="peak" color={INK} size={15} /><Text weight={800} color={INK} grow>{asks.length === 1 ? 'one question waits' : `${asks.length} questions wait`}</Text>{asks.length > 1 && <Text weight={700} color={INK} underline onPress={() => app.open('questions')}>All</Text>}</Row><Card><Question ask={asks[0]} /></Card></Col>}{trouble.length > 0 && <Col grow={2} minW={260}>{trouble.map(t => <NowRow key={t.id} mark={<Form form="square" color="bad" size={12} />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Col>}</Row>}
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {pages.length > 0 && <Section title="pages" action={<Button kind="quiet" size="sm" iconEnd="arrow-right" onPress={() => app.open('library')}>Library</Button>}><Grid w="fill" cols={cols} gap={[gap, 24]}>{pages.slice(0, 8).map((p, i) => <Col key={p.id} w={each} gap={0} label={`Open ${p.title}`} hover={{ opacity: 0.88 }} onPress={() => app.open(p.id)}><Picture of={p} w={each} view={phone ? [390, 300] : [960, 640]} /><Row w="fill" gap={10} pad={[0, 10]} align="start"><Col pad={[0, 3, 0, 0]}><Form {...formOf(i + 3)} size={18} /></Col><Col grow gap={0}><Text size={up(17)} weight={800} leading={1.2} lines={2}>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Col></Row></Col>)}</Grid></Section>}
      {more.length > 0 && <Section title="chats" action={<Button kind="quiet" size="sm" icon="plus" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Grid cols={phone ? 1 : 2} gap={[32, 0]}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 50 : 44} gap={12} border="line/30" borderW={2} borders="b" label={c.title} hover={{ color: 'accent' }} onPress={() => app.open('chat', { chat: c.id })}><Text weight={600} lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Grid></Section>}
    </Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={0} align="stretch" justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Row w="hug" maxW={docked || screen.narrow ? '86%' : 580} pad={[14, 28, 14, 18]} radius={[0, 60, 60, 0]} bg={BLUE}><Text select weight={600} color="#ffffff" leading={1.35}>{message.text}</Text></Row></Row> }
export function LibraryHead({ q, onChange, n, pad }) { const phone = screen.narrow, field = <Input icon="search" label="Search the library" placeholder="Search the library" value={q} onChange={onChange} w={phone ? 'fill' : 320} end={q ? <Icon name="close" size={15} stroke={2.2} label="Clear" onPress={() => onChange('')} /> : null} />; return phone ? <Col w="fill" pad={[14, pad, 8, pad]}>{field}</Col> : <Row w="fill" gap={16} align="end" pad={[26, pad, 24, pad]}><Form form="bars" color={RED} size={48} /><Heavy size={58}>Library</Heavy><Text size={up(17)} weight={600} grow color="muted">{`${n} apps`}</Text>{field}</Row> }
