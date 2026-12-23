// Pen on paper: outlines drawn by hand, typed text, and a red and a blue pen for what matters.
import { Question } from 'screens/questions'
import { ChatState } from 'screens/shell'
import { Picture } from 'screens/pictures'
import { SettingsBack } from 'screens/settings-parts'
import { ago } from 'kit/words'

export const style = {
  title: 'Pen and paper', about: 'Drawn outlines, typed text, two coloured pens', dark: false,
  colors: { bg: '#f6f2e8', surface: '#fbf9f2', raised: '#e9e3d3', line: '#8b8473', text: '#1d1b17', muted: '#5b5649', accent: '#1f3f9c', onAccent: '#fbf9f2', good: '#2c6b34', warn: '#8a4b00', bad: '#b3221c' },
  fonts: { body: 'type', title: 'hand' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 24, title: 42, hero: 64 }, weights: { title: 700, label: 700 },
  radius: { control: 5, card: 6, pill: 14 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'text', pad: 18, shadow: null }, line: 1.5,
  shadow: { card: null, pop: { x: 4, y: 5, blur: 0, color: '#1d1b1733' } }, chart: ['accent', 'bad', 'text', '#2c6b34', '#8a4b00', 'muted'],
}
// Corners no ruler made. Every drawn thing takes one of these.
const A = [16, 5, 18, 6], B = [5, 17, 6, 15], C = [9, 14, 4, 18]

// A stroke of the pen under words.
const Stroke = ({ color = 'accent', h = 7, w = 'fill' }) => <Draw w={w} h={h}>{({ w: wide }) => { const n = Math.max(2, Math.round(wide / 26)); return <Path d={`M1 ${h * 0.55}` + Array.from({ length: n }, (_, i) => `Q${((i + 0.5) * wide / n).toFixed(1)} ${(i % 2 ? h * 0.95 : h * 0.1).toFixed(1)} ${((i + 1) * wide / n - 1).toFixed(1)} ${(h * (0.4 + (i % 3) * 0.12)).toFixed(1)}`).join('')} stroke={color} strokeW={1.8} /> }}</Draw>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { color: 'muted', border: 'line' } : { primary: { bg: 'text', color: 'bg', border: 'text', hover: { bg: 'accent', border: 'accent' } }, plain: { bg: 'surface', color: 'text', border: 'text', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'text', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={A} borderW={1.6} w={wide ? 'fill' : 'hug'} label={label ?? (typeof children === 'string' ? children : undefined)} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.8} />}{words && <Text font="hand" size={size === 'lg' ? 21 : 19} weight={700} leading={1} lines={1}>{children}{'\u2009'}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.8} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle()
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={9} pad={[13, rest.lines ? 9 : 0]} bg="surface" border="text" borderW={1.5} radius={B}>{icon && <Icon name={icon} size={16} color="muted" stroke={1.8} />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Card({ children, onPress, hover, ...rest }) {
  return <Col w="fill" gap={10} pad={16} bg="surface" border="text" borderW={1.5} radius={C} onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}>{children}</Col>
}
export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return <Row gap={11} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}>
    <Draw w={22} h={22}><Path d="M3 4L18 3L19 18L4 19Z" stroke="text" strokeW={1.6} />{checked && <Path d="M5 11L10 17Q14 7 21 1" stroke="bad" strokeW={2.8} />}</Draw>
    {children !== undefined && (typeof children === 'string' ? <Text strike={checked} color={checked ? 'muted' : 'text'}>{children}</Text> : children)}
  </Row>
}
export function Switch({ checked, onChange, children, label, off }) {
  const word = (t, on) => <Stack w={42} h={28} align="center" justify="center"><Text font="hand" size={18} weight={700} color={on ? 'text' : 'muted'}>{t}</Text>{on && <Draw x={0} y={0} w={42} h={28}><Path d="M8 6C18 -1 38 3 39 13C40 25 14 29 5 22C-1 16 5 5 20 3" stroke="accent" strokeW={1.9} /></Draw>}</Stack>
  return <Row gap={10} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row w="hug" gap={0}>{word('on', checked)}{word('off', !checked)}</Row>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) {
  return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 36} gap={4}>{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={6} pad={[11, 0]} radius={A} border={on ? 'text' : 'line/0'} borderW={1.6} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} color={on ? 'text' : 'muted'} />}{(o.label || !o.icon) && <Text size="sm" weight={on ? 700 : 400} lines={1} color={on ? 'text' : 'muted'}>{o.label}</Text>}</Row> })}</Row>
}
export function Tabs({ value, options, onChange }) {
  return <Row w="fill" gap={22}>{options.map(optionOf).map(o => <Col key={o.value} gap={0} label={o.label} onPress={() => onChange?.(o.value)}><Text font="hand" size={22} weight={700} color={o.value === value ? 'text' : 'muted'}>{o.label}</Text>{o.value === value ? <Stroke /> : <Space h={7} />}</Col>)}</Row>
}
export function Progress({ value = 0, h = 14 }) {
  const high = Math.max(12, h), at = Math.max(0, Math.min(1, value))
  return <Draw w="fill" h={high}>{({ w }) => <><Rect x={1} y={1} w={w - 2} h={high - 2} r={4} stroke="text" strokeW={1.4} />{Array.from({ length: Math.floor((w - 8) * at / 6) }, (_, i) => <Line key={i} x1={4 + i * 6} x2={8 + i * 6} y1={high - 3} y2={3} stroke="accent" strokeW={1.8} />)}</>}</Draw>
}
export function Badge({ tone, icon, children, color, ...rest }) {
  const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'
  return <Row w="hug" h={24} pad={[9, 0]} gap={5} radius={B} border={ink} borderW={1.4} {...rest}>{icon && <Icon name={icon} size={12} color={ink} />}<Text size="xs" weight={700} color={ink} lines={1}>{children}</Text></Row>
}
export function Divider({ color = 'line', vertical, ...rest }) {
  return vertical ? <Col w={1} h="fill" bg={color} {...rest} /> : <Draw w="fill" h={2} {...rest}>{({ w }) => <Line x1={0} x2={w} y1={0.6} y2={1.4} stroke={color} strokeW={1.1} dash={[7, 4]} />}</Draw>
}
const Title = ({ children, size }) => <Col w="hug" gap={0}><Text size={size ?? (screen.narrow ? 36 : 'title')} font="hand" weight={700} leading={1.05}>{children}</Text><Stroke w="fill" color="bad" /></Col>
export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 24, ...rest }) {
  return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [34, 34])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={12} wrap={screen.narrow} align="end"><Col grow gap={6} minW={160}>{title && <Title>{title}</Title>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col>
}
export function Section({ title, action, children, gap = 12, ...rest }) {
  return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={8}>{title && <Text font="hand" size={26} weight={700} leading={1.1} grow>{title}</Text>}{action}</Row>}{children}</Col>
}
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  return <Col w="fill" align="center" pad={screen.narrow ? [20, 16, 48, 16] : [36, 32, 72, 32]}><Col w="fill" maxW={740} gap={34}><Col w="fill" gap={12}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={14} align="end">{mark}<Col grow gap={8}><Title>{title}</Title>{typeof about === 'string' ? <Text color="muted" maxW={540}>{about}</Text> : about}</Col>{actions && <Row gap={4}>{actions}</Row>}</Row></Col>{children}</Col></Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={8}>{(title || action) && <Row w="fill" gap={12} align="end"><Col grow gap={1}>{title && <Text font="hand" size={25} weight={700} leading={1.1}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" gap={0} bg="surface" border="text" borderW={1.5} radius={C} clip>{rows.map((r, i) => <Fragment key={r.props?.key ?? i}>{i > 0 && <Divider />}{r}</Fragment>)}</Col>}</Col>
}

// ---- the frame's parts: a notebook in the margin

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return <Col w="fill" gap={0} label={label ?? title} onPress={onPress} radius={A} hover={on ? undefined : { bg: 'raised' }}><Row w="fill" minH={30} gap={10} pad={[8, about ? 5 : 0]}>{icon && <Icon name={icon} size={16} stroke={1.8} color={on ? 'accent' : 'text'} />}<Col grow gap={0}><Text size="sm" lines={1} color={on ? 'accent' : tone ?? 'text'} weight={on ? 700 : 400}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row>{on && <Col w="fill" pad={[8, 0]}><Stroke h={5} /></Col>}</Col>
}
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={1} pad={[16, 0, 0, 0]}><Row w="fill" h={28} pad={[8, 0]}><Text font="hand" size={21} weight={700} grow>{title}</Text>{action}</Row>{children}</Col> }
export function PageSheet({ w }) { return <Col w={w} h="fill" bg="surface" radius={12}><Outlet w={w} h="fill" radius={12} border="text" borderW={1.6} /></Col> }
export function PhoneTab({ icon, title, on, dot, onPress }) {
  return <Stack grow h="fill" align="center" justify="center" label={title} onPress={onPress}><Col w="hug" align="center" gap={1}><Text font="hand" size={19} weight={700} color={dot === 'warn' ? 'warn' : on ? 'accent' : 'text'} lines={1}>{title}{'\u2009'}</Text>{on ? <Draw w={44} h={6}><Path d="M1 4Q12 0 22 3T43 2" stroke="accent" strokeW={1.9} /></Draw> : <Space h={6} />}</Col></Stack>
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return <Col w="fill" gap={0} bg="surface" border="text" borderW={2} radius={[22, 8, 26, 9]} shadow={{ x: 4, y: 5, blur: 0, color: '#1d1b1726' }}><Entry w="fill" lines={3} focus={!phone} size={phone ? 16 : 17} pad={[18, 20, 4, 20]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={onChange} onEnter={onSend} /><Row w="fill" justify="end" pad={[0, 12, 12, 12]}><Button kind="primary" off={!words.trim()} onPress={onSend}>Ask</Button></Row></Col>
}
export function HomeSection({ title, action, children, gap = 12 }) { return <Col w="fill" gap={gap}><Row w="fill"><Text font="hand" size={27} weight={700} leading={1.1} grow>{title}</Text>{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 2 : w > 620 ? 3 : 2, gap = phone ? 14 : 22, each = Math.floor((w - gap * (cols - 1)) / cols)
  // Prints held to the sheet with a strip of tape.
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[gap, 26]}>{pages.slice(0, phone ? 4 : 6).map((p, i) => <Stack key={p.id} w={each}><Col w={each} gap={8} pad={8} bg="surface" border="text" borderW={1.4} radius={[A, B, C][i % 3]} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Picture of={p} w={each - 19} view={phone ? [390, 340] : [960, 640]} /><Text font="hand" size={21} weight={700} leading={1.05} lines={1}>{p.title}</Text><Text size="xs" color="muted" lines={1}>{ago(p.opened_ms)}</Text></Col><Col x={Math.round(each * (0.36 + (i % 3) * 0.08))} y={-8} w={54} h={16} bg="#d8c98ecc" /></Stack>)}</Grid></HomeSection>
}
export function Prompt({ message, last, docked, onEdit }) {
  return <Col w="fill" align="end" gap={4}><Col w="hug" maxW={docked || screen.narrow ? '92%' : 580} pad={[4, 4]} gap={0}><Text select font="hand" size={25} weight={700} color="accent" leading={1.15}>{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col>
}
export function ChatRow({ chat, on, tall, onOpen, onMore }) {
  const about = tall ? chat.match || chat.page_title : ''
  return <Row w="fill" h="fill" pad={[0, 4, 0, 10]} gap={8} radius={A} border={on ? 'text' : 'line/0'} borderW={1.5} hover={{ bg: 'raised' }} label={chat.title || 'New chat'} onPress={onOpen}><Col grow gap={0}><Text lines={1} size="sm" weight={on || chat.unread ? 700 : 400}>{chat.title || 'New chat'}</Text>{about && <Text size="xs" color="muted" lines={1}>{about}</Text>}</Col><ChatState chat={chat} /><Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} /></Row>
}
export function QuestionCard({ ask }) { return <Col w="fill" gap={12} pad={18} bg="#fdf3a7" border="text" borderW={1.5} radius={B}><Question ask={ask} /></Col> }
