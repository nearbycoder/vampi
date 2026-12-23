// Clear panes over a pale morning sky. Nothing has an outline; light and depth tell things apart.
import { WideFrame as Wide, PhoneFrame as Phone, ChatState, PageTitle } from 'screens/shell'
import { Picture } from 'screens/pictures'
import { ago } from 'kit/words'

export const style = {
  title: 'Haze', about: 'Soft clear panes over a pale sky', dark: false,
  colors: { bg: '#eef4fbb8', surface: '#ffffffe6', raised: '#fffffff2', line: '#5a789829', text: '#1c2a3a', muted: '#3e4f64', accent: '#2b5fd0', onAccent: '#ffffff', good: '#176b52', warn: '#7a4900', bad: '#b02a45' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 36, hero: 60 }, weights: { title: 500, label: 500 },
  radius: { control: 18, card: 26, pill: 999 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: '#ffffff', pad: 22, shadow: { y: 10, blur: 34, color: '#3a5b861f' } },
  shadow: { card: { y: 10, blur: 34, color: '#3a5b861f' }, pop: { y: 24, blur: 70, color: '#2c486d45' } }, chart: ['accent', '#e0708a', '#2f9f86', '#c98a2b', '#8a6fd8', '#4da3cf'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const SOFT = { y: 8, blur: 26, color: '#3a5b8626' }, LOW = { y: 2, blur: 8, color: '#3a5b8626' }
const SKY = { from: '#d6e4f7', to: '#f7e6e4', angle: 155 }
// Blue from above and a warm light from below, so that the panes have something to let through.
const Sky = ({ children }) => {
  const W = screen.width, H = screen.height
  return <Stack w="fill" h="fill" bg={SKY}><Col x={0} y={0} w={W} h={H} bg={{ from: '#ffd9b800', to: '#ffd2b8', angle: 40 }} opacity={0.6} /><Col x={0} y={0} w={W} h={Math.round(H * 0.6)} bg={{ from: '#bcd6f8', to: '#bcd6f800', angle: 180 }} opacity={0.6} />{children}</Stack>
}
export function WideFrame({ frame }) { return <Sky><Wide frame={frame} /></Sky> }
export function PhoneFrame({ frame }) { return <Sky><Phone frame={frame} /></Sky> }

export function PageSheet({ w }) { return <Col w={w} h="fill" radius={28} bg="#ffffff40" shadow={SOFT}><Outlet w={w} h="fill" radius={28} /></Col> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return <Row w="fill" minH={36} gap={11} pad={[13, about ? 6 : 0]} radius={18} bg={on ? 'raised' : undefined} shadow={on ? LOW : undefined} hover={on ? undefined : { bg: '#ffffff80' }} motion="smooth" label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={17} stroke={1.5} color={on ? 'accent' : 'muted'} />}<Col grow gap={0}><Text size={up(14)} lines={1} color={tone ?? 'text'} weight={on ? 600 : 400}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row>
}
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={2} pad={[18, 0, 0, 0]}><Row w="fill" h={28} pad={[0, 0, 0, 13]}><Text size="sm" weight={500} color="muted" grow>{title}</Text>{action}</Row>{children}</Col> }
export function PhoneTabs({ frame }) {
  const chats = useRecords('chats'), waits = chats.some(c => c.waits), at = frame.browse ? 'browse' : frame.at
  const tab = (icon, title, on, go, hot) => <Row key={icon} h={48} grow={on ? 2 : 1} gap={8} justify="center" radius={24} bg={on ? 'accent' : undefined} motion="spring" label={title} onPress={go}><Icon name={icon} size={20} stroke={1.6} color={on ? 'onAccent' : hot ? 'warn' : 'muted'} />{on && <Text size={up(14)} weight={600} color="onAccent" lines={1}>{title}</Text>}{hot && !on && <Dot tone="warn" size={8} />}</Row>
  return <Row w="fill" pad={[8, 14, 14, 14]}><Row w="fill" h={60} pad={6} gap={2} radius={30} bg="raised" shadow={SOFT} frost={24}>{tab('home', 'Home', at === 'home', () => frame.go('home'))}{tab('layers', 'Pages', at === 'browse', () => frame.setBrowse(!frame.browse))}{tab('edit', 'Change', false, () => { frame.setBrowse(false); frame.setBar(true) })}{tab('chat', waits ? 'Needs you' : 'Chat', at === 'chat', () => frame.go('chat', {}), waits)}</Row></Row>
}
export function PhoneTop({ frame }) { return <Row w="fill" h={56} pad={[10, 0]}><PageTitle frame={frame} /><Space /><Stack w={44} h={44} radius={22} bg="raised" shadow={LOW} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={19} stroke={1.6} /></Stack></Row> }

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised/50', color: 'muted' } : { primary: { bg: { from: '#2f66d8', to: '#2452bd', angle: 180 }, color: 'onAccent', shadow: { y: 6, blur: 16, color: '#2b5fd04d' }, hover: { opacity: 0.92 } }, plain: { bg: 'raised', color: 'text', shadow: LOW, hover: { bg: '#ffffff' } }, outline: { bg: 'raised/40', color: 'text', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'raised/60', color: 'text' } }, danger: { bg: 'raised', color: 'bad', shadow: LOW, hover: { bg: '#ffffff' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 13 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={99} w={wide ? 'fill' : 'hug'} label={label} motion="smooth" onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={17} stroke={1.6} />}{words && <Text size={size === 'lg' ? 'md' : 14} weight={500} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} stroke={1.6} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle()
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 42)} gap={10} pad={[17, rest.lines ? 12 : 0]} bg="#ffffffc4" radius={rest.lines ? 22 : 99} shadow={LOW}>{icon && <Icon name={icon} size={17} stroke={1.6} color="muted" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={12} pad={20} bg="surface" radius={24} shadow={SOFT} motion="smooth" onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}>{children}</Col> }
export function Switch({ checked, onChange, children, label, off }) {
  return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={54} h={30} radius={15} bg={checked ? 'accent' : '#6f87a3'} motion="smooth"><Col x={checked ? 25 : 3} y={3} w={26} h={24} radius={12} bg="#ffffff" shadow={LOW} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Stack w={24} h={24} radius={12} bg={checked ? 'accent' : '#ffffff'} border={checked ? 'accent' : '#6f87a3'} borderW={1.5} align="center" justify="center" motion="spring">{checked && <Icon name="check" size={14} color="onAccent" stroke={2.4} />}</Stack>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row>
}
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) {
  return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 46 : 40} pad={4} gap={2} radius={99} bg="accent/12">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[14, 0]} radius={99} bg={on ? 'raised' : undefined} shadow={on ? LOW : undefined} motion="smooth" label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} color={on ? 'accent' : 'muted'} />}{(o.label || !o.icon) && <Text size={14} weight={500} lines={1} color={on ? 'text' : 'muted'}>{o.label}</Text>}</Row> })}</Row>
}
export function Tabs(props) { return <Choice {...props} /> }
export function Progress({ value = 0, color = 'accent', h = 10 }) { const high = Math.max(10, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => <><Rect x={0} y={0} w={w} h={high} r={high / 2} fill="#b9cade" />{at > 0 && <Rect x={0} y={0} w={Math.max(high, w * at)} h={high} r={high / 2} fill={color} motion="smooth" />}</>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={26} pad={[11, 0]} gap={6} radius={99} bg="raised" shadow={LOW} {...rest}>{icon ? <Icon name={icon} size={13} color={ink} /> : tone && <Dot tone={ink} size={7} />}<Text size="xs" weight={600} color={ink} lines={1}>{children}</Text></Row> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  // Each row floats by itself.
  return <Col w="fill" gap={12}>{(title || action) && <Row w="fill" gap={12} pad={[14, 0]}><Col grow gap={2}>{title && <Text size="lg" weight={500}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" gap={8}>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" pad={[4, 4]} bg="surface" radius={24} shadow={LOW}>{r}</Col>)}</Col>}</Col>
}
export function ListRow({ icon, title, about, end, onPress, on, ...rest }) { return <Row w="fill" gap={14} pad={[16, 11]} radius={20} bg={on ? 'raised' : '#ffffff80'} shadow={on ? LOW : undefined} onPress={onPress} hover={onPress ? { bg: 'raised' } : undefined} {...rest}>{typeof icon === 'string' ? <Icon name={icon} color="accent" stroke={1.6} /> : icon}<Col grow gap={1}>{typeof title === 'string' ? <Text weight={500} lines={1}>{title}</Text> : title}{about && (typeof about === 'string' ? <Text size="sm" color="muted" lines={1}>{about}</Text> : about)}</Col>{typeof end === 'string' || typeof end === 'number' ? <Text size="sm" color="muted">{end}</Text> : end}</Row> }

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return <Row w="fill" gap={10} align="end" pad={[12, 12, 12, 26]} bg="raised" radius={34} shadow={{ y: 18, blur: 50, color: '#3a5b8633' }}><Col grow minH={44} justify="center"><Entry w="fill" lines={phone || words.length > 70 ? 2 : 1} focus={!phone} size={18} label="Ask for anything" placeholder={phone ? 'A page, a change, a question' : 'A page, a change to one, a question, or something to do'} value={words} onChange={onChange} onEnter={onSend} /></Col><Stack w={46} h={46} radius={23} align="center" justify="center" bg={words.trim() ? { from: '#2f66d8', to: '#2452bd', angle: 180 } : '#dbe5f1'} motion="smooth" label="Ask" onPress={onSend}><Icon name="arrow-up" size={20} color={words.trim() ? 'onAccent' : 'muted'} /></Stack></Row>
}
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill"><Text size={21} weight={400} grow>{title}</Text>{action}</Row>{children}</Col> }
export function NowRow({ mark, title, about, onPress }) { return <Col w="fill" pad={[0, 0, 8, 0]}><Row w="fill" minH={60} gap={14} pad={[18, 10]} radius={22} bg="surface" shadow={LOW} label={title} hover={{ bg: 'raised' }} onPress={onPress}>{mark}<Col grow gap={1}><Text size={up(14)} weight={500} lines={1}>{title}</Text><Text size="sm" color="muted" lines={2}>{about}</Text></Col></Row></Col> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 2 : w > 620 ? 3 : 2, gap = phone ? 12 : 18, each = Math.floor((w - gap * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, phone ? 4 : 6).map(p => <Col key={p.id} w={each} gap={0} pad={7} radius={26} bg="surface" shadow={SOFT} hover={{ bg: 'raised' }} motion="smooth" label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Picture of={p} w={each - 14} view={phone ? [390, 340] : [960, 600]} /><Row w="fill" h={44} gap={9} pad={[10, 0]}><Icon name={p.icon ?? 'file'} size={16} stroke={1.6} color="accent" /><Text size={up(14)} weight={500} lines={1} grow>{p.title}</Text>{!phone && <Text size="xs" color="muted">{ago(p.opened_ms)}</Text>}</Row></Col>)}</Grid></HomeSection>
}
export function RecentChats({ chats }) { return <HomeSection title="Chats" action={<Button kind="outline" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Col w="fill" gap={0} pad={8} radius={26} bg="surface" shadow={SOFT}>{chats.map(c => <Row key={c.id} w="fill" h={screen.narrow ? 50 : 42} gap={10} pad={[14, 0]} radius={18} hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Text size={up(14)} lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Col></HomeSection> }
export function Prompt({ message, last, docked, onEdit }) { return <Col w="fill" align="end" gap={6}><Col w="hug" maxW={docked || screen.narrow ? '88%' : 560} pad={[20, 13]} radius={[24, 24, 6, 24]} bg={{ from: '#2f66d8', to: '#2452bd', angle: 160 }} shadow={{ y: 8, blur: 22, color: '#2b5fd040' }}><Text select color="onAccent">{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col> }
export function Answer({ message }) { return <Col w="fill" pad={[20, 16]} radius={[6, 24, 24, 24]} bg="surface" shadow={LOW}><Markdown w="fill" text={message.text ?? ''} />{message.status === 'stopped' && <Text size="sm" color="muted">You stopped it here.</Text>}</Col> }
