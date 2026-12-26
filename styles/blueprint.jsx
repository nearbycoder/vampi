// A technical drawing: white lines on blue squared paper, dimension lines, corner marks and a title block.
import { WideFrame as Wide, PhoneFrame as Phone, ChatState } from 'screens/shell'
import HomePage from 'screens/home'
import { Picture } from 'screens/pictures'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'

export const style = {
  title: 'Blueprint', about: 'White lines on blue squared paper', dark: true,
  colors: { bg: '#123c73', surface: '#1a4683', raised: '#295895', line: '#7fa3d1', text: '#f3f8ff', muted: '#c3d5ee', accent: '#ffe27a', onAccent: '#132c4d', good: '#a9f0c0', warn: '#ffe27a', bad: '#ffc0b5' },
  fonts: { body: 'mono', title: 'condensed' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16, xl: 21, title: 38, hero: 60 }, weights: { title: 600, label: 500 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 34, touch: 46, pad: 14 }, card: { bg: 'bg/0', border: 'line', pad: 16, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 0, blur: 30, color: '#071c3aa0' } }, chart: ['accent', 'text', '#8fd0ff', '#a9f0c0', '#ffc0b5', '#c9b8ff'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
// The squares of the paper, a stronger line every fifth.
const Paper = ({ children, tall }) => {
  const W = screen.width, H = tall ? 3200 : screen.height, one = 16, d = (from, every) => { let p = ''; for (let i = from; i * one <= Math.max(W, H); i += every) p += (i * one <= W ? `M${i * one} 0V${H}` : '') + (i * one <= H ? `M0 ${i * one}H${W}` : ''); return p }
  return <Stack w="fill" h={tall ? undefined : 'fill'} minH={tall ? screen.height : undefined} bg="bg" clip={tall}><Draw x={0} y={0} w={W} h={H}><Path d={d(1, 1)} stroke="#ffffff0d" strokeW={1} /><Path d={d(5, 5)} stroke="#ffffff1f" strokeW={1} /></Draw>{children}</Stack>
}
export function WideFrame({ frame }) { return <Paper><Wide frame={frame} /></Paper> }
export function Home() { return <Paper tall><HomePage /></Paper> }
export function PhoneFrame({ frame }) { return <Paper><Phone frame={frame} /></Paper> }
// How wide something is, as a drawing says it: arrows, a line and the number.
const Measure = ({ words }) => <Row w="fill" h={14} gap={8}><Draw grow h={12}>{({ w }) => <Path d={`M1 1V11M1 6H${w}M7 3L1 6L7 9`} stroke="muted" strokeW={1} />}</Draw><Text size="xs" color="muted" lines={1}>{words}</Text><Draw grow h={12}>{({ w }) => <Path d={`M${w - 1} 1V11M0 6H${w - 1}M${w - 7} 3L${w - 1} 6L${w - 7} 9`} stroke="muted" strokeW={1} />}</Draw></Row>
// Marks past the corners of a frame.
const Marks = ({ w, h, n = 7 }) => <Draw x={-n} y={-n} w={w + n * 2} h={h + n * 2}><Path d={`M${n} 0V${n - 2}M0 ${n}H${n - 2}M${w + n} 0V${n - 2}M${w + n + 2} ${n}H${w + n * 2}M${n} ${h + n + 2}V${h + n * 2}M0 ${h + n}H${n - 2}M${w + n} ${h + n + 2}V${h + n * 2}M${w + n + 2} ${h + n}H${w + n * 2}`} stroke="text" strokeW={1} /></Draw>

export function PageSheet({ w }) { return <Outlet w={w} h="fill" border="text" borderW={1} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={30} gap={10} pad={[8, about ? 4 : 0]} border={on ? 'accent' : 'line/0'} hover={on ? undefined : { border: 'line' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={15} stroke={1.2} color={on ? 'accent' : 'text'} />}<Col grow gap={0}><Text size="sm" lines={1} color={on ? 'accent' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={1} pad={[16, 0, 0, 0]}><Row w="fill" h={28} gap={8} pad={[8, 0]}><Text font="condensed" size={up(15)} weight={600} upper track={1.5}>{title}</Text><Draw grow h={2}>{({ w }) => <Line x1={0} x2={w} y1={1} y2={1} stroke="line" strokeW={1} dash={[10, 3, 2, 3]} />}</Draw>{action}</Row>{children}</Col> }
export function PhoneTabs({ frame }) {
  const waits = useRecords('chats').some(c => c.waits), at = frame.browse ? 'browse' : frame.at
  const cell = (n, title, on, go, hot) => <Col key={title} grow h="fill" gap={1} pad={[6, 0]} justify="center" border={n > 1 ? 'text' : undefined} borders="l" bg={on ? 'text' : undefined} label={title} onPress={go}><Text size="xs" lines={1} color={on ? 'bg' : 'muted'}>{`Sheet ${n}`}</Text><Text font="condensed" size={Math.min(up(17), 19)} weight={600} upper track={0.5} color={on ? 'bg' : hot ? 'accent' : 'text'} lines={1}>{title}</Text></Col>
  return <Row w="fill" h={60} gap={0} border="text" borders="t" align="stretch">{cell(1, 'Home', at === 'home', () => frame.go('home'))}{cell(2, 'Pages', at === 'browse', () => frame.setBrowse(!frame.browse))}{cell(3, 'Change', false, () => { frame.setBrowse(false); frame.setBar(true) })}{cell(4, waits ? 'Reply' : 'Chat', at === 'chat', () => frame.go('chat', {}), waits)}</Row>
}

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { color: 'muted', border: 'line' } : { primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { bg: 'text', border: 'text' } }, plain: { bg: 'bg', color: 'text', border: 'text', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { border: 'text' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'bg', color: 'bad', border: 'bad', hover: { bg: 'raised' } } }[kind]
  const labelSize = size === 'sm' ? 14 : size === 'lg' ? 18 : 16
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? (screen.narrow ? 8 : 10) : s.control.pad) : 0, 0]} gap={size === 'sm' ? 6 : 8} justify="center" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={size === 'sm' ? 14 : 15} stroke={1.3} />}{words && <Text font="condensed" size={labelSize} weight={600} track={0.5} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 14 : 15} stroke={1.3} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle(), long = screen.narrow && (rest.placeholder ?? '').length > 24
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 36)} gap={screen.narrow ? 7 : 9} pad={[screen.narrow ? 9 : 11, rest.lines ? 8 : 0]} bg="bg" border="line">{icon && <Icon name={icon} size={15} stroke={1.3} color="muted" />}<Entry grow font={long ? 'condensed' : undefined} size={rest.size ?? (long ? 12 : undefined)} label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Card({ children, onPress, hover, ...rest }) {
  return <Col w="fill" gap={10} pad={14} bg="surface/60" border="line" onPress={onPress} hover={onPress ? hover ?? { border: 'text' } : hover} {...rest}>{children}</Col>
}
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 26} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={18} h={18}><Rect x={1} y={1} w={16} h={16} stroke="text" strokeW={1.2} />{checked && <Path d="M1 1L17 17M17 1L1 17" stroke="accent" strokeW={1.6} />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) {
  // The sign for a switch in a circuit: open, or closed.
  const narrow = screen.narrow
  return <Row gap={narrow ? 8 : 12} minH={narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Draw w={narrow ? 44 : 56} h={26} view={[56, 26]}><Path d="M0 18H14M42 18H56" stroke={checked ? 'accent' : 'text'} strokeW={1.6} /><Circle cx={17} cy={18} r={3} stroke={checked ? 'accent' : 'text'} strokeW={1.6} /><Circle cx={39} cy={18} r={3} stroke={checked ? 'accent' : 'text'} strokeW={1.6} /><Path d={checked ? 'M20 18H36' : 'M19 16L36 4'} stroke={checked ? 'accent' : 'text'} strokeW={2} /></Draw><Text size="sm" color={checked ? 'accent' : 'muted'} minW={24} lines={1}>{checked ? 'On' : 'Off'}</Text>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide, size = 'md' }) {
  const s = useStyle(), opts = options.map(optionOf), tight = screen.narrow && (opts.length > 2 || opts.some(o => (o.label ?? '').length > 12) || s.sizes.sm > 14)
  const high = (screen.narrow ? 44 : 34) - (size === 'sm' && !screen.narrow ? 4 : 0)
  return <Row w={wide ? 'fill' : 'hug'} h={high} gap={0} border="line" align="stretch">{opts.map((o, i) => { const on = o.value === value; return <Row key={o.value} grow={wide} justify="center" gap={tight ? 4 : 6} pad={[tight ? (opts.length > 2 ? 4 : 7) : 12, 0]} bg={on ? 'text' : undefined} border={i ? 'line' : undefined} borders="l" label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={tight ? 13 : 14} stroke={1.4} color={on ? 'bg' : 'text'} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} lines={1} color={on ? 'bg' : 'text'}>{o.label}</Text>}</Row> })}</Row>
}
export function Tabs(props) { return <Choice {...props} /> }
export function Progress({ value = 0, color = 'accent', h = 12 }) { const high = Math.max(12, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => <><Path d={`M0 ${high / 2}H${w}` + Array.from({ length: 11 }, (_, i) => `M${(i * (w - 1) / 10 + 0.5).toFixed(1)} ${i % 5 ? high * 0.25 : 0}V${i % 5 ? high * 0.75 : high}`).join('')} stroke="line" strokeW={1} /><Rect x={0} y={high / 2 - 2} w={w * at} h={4} fill={color} /></>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={22} pad={[7, 0]} gap={5} border={ink} bg="bg" {...rest}>{icon && <Icon name={icon} size={12} color={ink} />}<Text size="xs" color={ink} lines={1}>{children}</Text></Row> }

const Head = ({ title, about, actions, mark }) => {
  const s = useStyle()
  return <Col w="fill" gap={10}><Row w="fill" gap={14} align="end" wrap={screen.narrow}>{mark}<Col grow gap={2} minW={150}>{title && <Text font="condensed" size={screen.narrow ? Math.min(30, titleSize(s, title, mark ? 56 : 0)) : 'title'} weight={600} upper track={screen.narrow ? 1 : 2} leading={1.05}>{title}</Text>}</Col>{actions && <Row gap={8} wrap={screen.narrow}>{actions}</Row>}</Row><Measure words={typeof about === 'string' && about.length < (screen.narrow ? 24 : 60) ? about : `${Math.round(screen.width)} wide`} />{typeof about === 'string' ? about.length >= (screen.narrow ? 24 : 60) && <Text color="muted" maxW={620}>{about}</Text> : about}</Col>
}
export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 24, ...rest }) { return <Paper tall><Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [34, 30])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Head title={title} about={about} actions={actions} />}{children}</Col></Col></Paper> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { return <Paper tall><Col w="fill" align="center" pad={screen.narrow ? [20, 14, 48, 14] : [30, 32, 72, 32]}><Col w="fill" maxW={780} gap={34}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Head title={title} about={about} actions={actions} mark={mark} /></Col>{children}</Col></Col></Paper> }
export function Section({ title, action, children, gap = 12, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={8}>{title && <Text font="condensed" size={19} weight={600} upper track={1.2} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== ''), phone = screen.narrow
  if (!rows.length) return null
  return <Col w="fill" gap={10}>{(title || action) && <Row w="fill" gap={12} align="end" wrap={phone}><Col grow gap={2} minW={160}>{title && <Text font="condensed" size={19} weight={600} upper track={1.2}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" gap={0} border="text">{rows.map((r, i) => phone ? <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col> : <Row key={r.props?.key ?? i} w="fill" gap={0} align="stretch" border={i ? 'line' : undefined} borders="t"><Stack w={34} align="center" justify="center" border="line" borders="r"><Text size="xs" color="muted">{i + 1}</Text></Stack><Col grow>{r}</Col></Row>)}</Col>}</Col>
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  // A title block: what is wanted, and where it is signed off.
  return <Row w="fill" gap={0} align="stretch" border="text" borderW={2} bg="bg"><Col grow gap={2} pad={phone ? [10, 12, 12, 12] : [10, 14, 12, 14]}><Text size="xs" color="muted">Wanted</Text><Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 15 : 17} label="Ask for anything" placeholder={phone ? 'A page, a change, a question' : 'A page, a change to one, a question, or something to do'} value={words} onChange={onChange} onEnter={onSend} /></Col><Stack w={phone ? 68 : 108} align="center" justify="center" border="text" borderW={2} borders="l" bg={words.trim() ? 'accent' : undefined} label="Ask" onPress={onSend}><Text font="condensed" size={22} weight={600} upper track={1.5} color={words.trim() ? 'onAccent' : 'text'}>Ask</Text></Stack></Row>
}
export function HomeSection({ title, action, children, gap = 14 }) { return <Section title={title} action={action} gap={gap}>{children}</Section> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 1 : 2, gap = 36, each = Math.floor((w - gap * (cols - 1)) / cols) - (phone ? 16 : 8)
  return <HomeSection title="Pages" gap={20}><Grid w="fill" cols={cols} gap={[gap, 26]}>{pages.slice(0, phone ? 3 : 6).map((p, i) => { const h = Math.round(each * (phone ? 0.5 : 0.56)); return <Col key={p.id} w={phone ? 'fill' : each} align={phone ? 'center' : 'start'} gap={12} label={`Open ${p.title}`} hover={{ opacity: 0.85 }} onPress={() => app.open(p.id)}><Stack w={each} h={h}><Picture of={p} w={each} h={h} view={[960, 540]} /><Marks w={each} h={h} /></Stack><Row w={each} gap={8}><Text size="xs" color="accent">{`Fig. ${i + 1}`}</Text><Text font="condensed" size={up(18)} weight={600} track={0.6} lines={1} grow>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Row></Col> })}</Grid></HomeSection>
}
export function Prompt({ message, last, docked, onEdit }) { return <Col w="fill" align="end" gap={6}><Col w="hug" maxW={docked || screen.narrow ? '90%' : 576} pad={[14, 10]} border="accent" bg="bg"><Text select color="accent">{message.text ?? ''}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col> }
export function ChatRow({ chat, on, tall, onOpen, onMore }) { const about = tall ? chat.match || chat.page_title : ''; return <Row w="fill" h="fill" pad={[0, 4, 0, 10]} gap={8} border={on ? 'accent' : 'line/0'} hover={{ border: 'line' }} label={chat.title || 'New chat'} onPress={onOpen}><Col grow gap={0}><Text lines={1} size="sm" color={on || chat.unread ? 'accent' : 'text'}>{chat.title || 'New chat'}</Text>{about && <Text size="xs" color="muted" lines={1}>{about}</Text>}</Col><ChatState chat={chat} /><Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} /></Row> }
