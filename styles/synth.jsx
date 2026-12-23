// The front of an instrument from the eighties: a dark panel, coloured keys, printed legends and a lit display.
import { ChatState } from 'screens/shell'
import { PageMenu } from 'screens/page-bar'
import { SettingsBack } from 'screens/settings-parts'
import { Picture } from 'screens/pictures'

export const style = {
  title: 'Instrument', about: 'A dark panel with coloured keys and a lit display', dark: true,
  colors: { bg: '#1d1c21', surface: '#28272d', raised: '#37353d', line: '#4c4954', text: '#f1ede4', muted: '#b9b3ad', accent: '#ff7a3d', onAccent: '#1d0a02', good: '#8fe07a', warn: '#ffc94d', bad: '#ff8f85' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 13, sm: 14, md: 16, lg: 18, xl: 23, title: 32, hero: 56 }, weights: { title: 700, label: 600 },
  radius: { control: 4, card: 6, pill: 3 }, control: { h: 34, touch: 46, pad: 15 }, card: { bg: 'surface', border: '#0f0e12', pad: 16, shadow: { y: 1, blur: 0, color: '#55525e' } }, line: 1,
  shadow: { card: { y: 1, blur: 0, color: '#55525e' }, pop: { y: 16, blur: 44, color: '#000000b0' } }, chart: ['accent', '#54c6c0', '#ffc94d', '#e0689a', '#8fe07a', '#8a9cf0'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const KEYS = ['#ff7a3d', '#ffc94d', '#54c6c0', '#e0689a'], GLASS = '#0d1513', LIT = '#7ff0c4'
const DOWN = { y: 3, blur: 0, color: '#0b0a0d' }
const Stripes = ({ w = 'fill' }) => <Row w={w} h={5} gap={0} align="stretch">{KEYS.map(k => <Col key={k} grow h={5} bg={k} />)}</Row>
const Lamp = ({ on, color = '#ff5a48' }) => <Col w={8} h={8} radius={4} bg={on ? color : '#5a2a28'} shadow={on ? { y: 0, blur: 8, color } : undefined} />

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 5, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'surface', color: 'muted', border: 'line' } : { primary: { bg: 'accent', color: 'onAccent', shadow: DOWN, hover: { bg: '#ff9562' } }, plain: { bg: '#d9d3c6', color: '#1d1c21', shadow: DOWN, hover: { bg: '#f1ede4' } }, outline: { bg: 'raised', color: 'text', shadow: DOWN, hover: { bg: 'line' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { bg: 'raised', color: 'bad', shadow: DOWN, hover: { bg: 'line' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={3} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={2} />}{words && <Text size={size === 'lg' ? 17 : 15} weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={2} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={9} pad={[13, rest.lines ? 9 : 0]} bg={GLASS} border="#000000" radius={3} shadow={{ y: 1, blur: 0, color: '#55525e' }}>{icon && <Icon name={icon} size={16} color={LIT} />}<Entry grow font="terminal" size={18} color={LIT} label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={10} pad={15} bg="surface" border="#0f0e12" radius={5} shadow={{ y: 1, blur: 0, color: '#55525e' }} onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Row w={34} h={22} justify="center" radius={2} bg={checked ? 'accent' : 'raised'} shadow={checked ? undefined : DOWN}><Lamp on={checked} color="#fff3c2" /></Row>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) {
  return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Lamp on={checked} /><Stack w={46} h={22} radius={2} bg="#0b0a0d" border="line"><Col x={checked ? 22 : 1} y={1} w={21} h={18} radius={1} bg={checked ? 'accent' : '#d9d3c6'} motion="smooth" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 46 : 36} gap={3} align="start">{options.map(optionOf).map((o, i) => { const on = o.value === value; return <Col key={o.value} grow={wide} gap={0} h="fill" bg={on ? 'text' : 'raised'} shadow={on ? undefined : DOWN} radius={2} clip label={o.label} onPress={() => onChange?.(o.value)}><Col w="fill" h={4} bg={on ? KEYS[i % 4] : '#5b5865'} /><Row w="fill" h="fill" justify="center" gap={6} pad={[12, 0]}>{o.icon && <Icon name={o.icon} size={15} color={on ? 'bg' : 'muted'} />}{(o.label || !o.icon) && <Text size={14} weight={600} lines={1} color={on ? 'bg' : 'text'}>{o.label}</Text>}</Row></Col> })}</Row> }
export function Tabs(props) { return <Choice {...props} /> }
export function Slider({ value, min = 0, max = 100, step = 1, onChange, label = 'Slider' }) {
  const at = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0
  const move = e => { const raw = min + Math.max(0, Math.min(1, (e.x - 10) / Math.max(1, e.w - 20))) * (max - min); onChange?.(Number((Math.round((raw - min) / step) * step + min).toFixed(6))) }
  return <Draw w="fill" h={38} label={label} onPress={move} onDrag={move} cursor="pointer">{({ w }) => <>{Array.from({ length: 11 }, (_, i) => <Line key={i} x1={10 + i * (w - 20) / 10} x2={10 + i * (w - 20) / 10} y1={2} y2={i % 5 ? 7 : 11} stroke="muted" strokeW={1.2} />)}<Rect x={4} y={22} w={w - 8} h={5} fill="#0b0a0d" /><Rect x={at * (w - 20)} y={13} w={20} h={23} r={2} fill="#d9d3c6" /><Rect x={at * (w - 20) + 9} y={13} w={2} h={23} fill="accent" /></>}</Draw>
}
export function Progress({ value = 0, h = 12 }) { const high = Math.max(12, h); return <Draw w="fill" h={high}>{({ w }) => { const n = Math.max(8, Math.floor(w / 9)); return <><Rect x={0} y={0} w={w} h={high} r={2} fill={GLASS} />{Array.from({ length: n }, (_, i) => <Rect key={i} x={2 + i * (w - 3) / n} y={2} w={(w - 3) / n - 2} h={high - 4} fill={(i + 0.5) / n < value ? (i / n > 0.85 ? '#ff5a48' : i / n > 0.65 ? '#ffc94d' : LIT) : '#22302c'} />)}</> }}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: '#8fe07a', warn: '#ffc94d', bad: '#ff8f85', accent: '#ff7a3d' }[tone] ?? '#b9b3ad'; return <Row w="hug" h={22} pad={[8, 0]} gap={7} radius={2} bg={GLASS} {...rest}>{icon ? <Icon name={icon} size={12} color={ink} /> : <Col w={6} h={6} radius={3} bg={ink} />}<Text size="xs" weight={600} color={ink} lines={1}>{children}</Text></Row> }
export function Stat({ label, value, about, icon, trend, ...rest }) { return <Col w="fill" gap={4} pad={14} bg={GLASS} radius={4} border="#000000" {...rest}><Text size="sm" color="#9ec9ba">{label}</Text><Text font="pixel" size={30} color={LIT} lines={1}>{value}</Text>{(about || trend !== undefined) && <Text size="sm" color="#9ec9ba" lines={1}>{[trend !== undefined && `${trend >= 0 ? '+' : ''}${trend}%`, about].filter(Boolean).join('  ')}</Text>}</Col> }

const Plate = ({ title, about, actions, mark }) => <Col w="fill" gap={12}><Row w="fill" gap={14} align="end" wrap={screen.narrow}>{mark}<Col grow gap={4} minW={160}>{title && <Text font="display" size={screen.narrow ? 27 : 'title'} weight={700} upper track={1} leading={1.05}>{title}</Text>}{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row><Stripes /></Col>
export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 24, ...rest }) { return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [34, 32])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Plate title={title} about={about} actions={actions} />}{children}</Col></Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { return <Col w="fill" align="center" pad={screen.narrow ? [20, 16, 48, 16] : [34, 32, 72, 32]}><Col w="fill" maxW={760} gap={30}><Col w="fill" gap={12}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Plate title={title} about={about} actions={actions} mark={mark} /></Col>{children}</Col></Col> }
export function Section({ title, action, children, gap = 12, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={10}>{title && <Text size={15} weight={700} upper track={1.4} color="accent">{title}</Text>}<Col grow h={1} bg="line" />{action}</Row>}{children}</Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={10}>{(title || action) && <Row w="fill" gap={12}><Col grow gap={2}>{title && <Text size={up(15)} weight={700} upper track={1.4} color="accent">{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Stack w="fill"><Col w="fill" gap={0} pad={[0, 4]} bg="surface" border="#0f0e12" radius={5} shadow={{ y: 1, blur: 0, color: '#55525e' }}>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? '#17161a' : undefined} borderW={2} borders="t">{r}</Col>)}</Col></Stack>}</Col>
}

// ---- the frame's parts: a bank of keys with a lamp each

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={34} gap={10} pad={[9, about ? 4 : 0]} radius={3} bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'surface' }} label={label ?? title} onPress={onPress}><Lamp on={on} />{icon && <Icon name={icon} size={16} color={on ? 'accent' : 'muted'} stroke={1.8} />}<Col grow gap={0}><Text size="md" lines={1} color={tone ?? 'text'} weight={on ? 700 : 500}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={2} pad={[16, 0, 0, 0]}><Row w="fill" h={28} gap={10} pad={[9, 0]}><Text size="sm" weight={700} upper track={1.4} color="accent">{title}</Text><Col grow h={1} bg="line" />{action}</Row>{children}</Col> }
export function TopBar({ frame }) {
  return <Row w="fill" h={52} gap={10} pad={[2, 0]}><PageTitle frame={frame} /><Space /><Button kind={frame.bar ? 'primary' : 'outline'} size="sm" icon="edit" tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind={frame.docked ? 'primary' : 'outline'} size="sm" icon="chat" label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat}>Chat</Button>}</Row>
}
export function PageTitle({ frame }) { return <Stack w="hug"><Row h={frame.phone ? 38 : 34} minW={frame.phone ? 170 : 300} gap={10} pad={[12, 0]} bg={GLASS} border="#000000" radius={3} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="pixel" size={up(frame.phone ? 17 : 18)} color={LIT} lines={1} grow>{frame.title}</Text><Icon name="chevron-down" size={13} color={LIT} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack> }
export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={5} border="#0b0a0d" borderW={2} /> }
export function PhoneTop({ frame }) { return <Col w="fill" gap={0}><Row w="fill" h={52} pad={[10, 0]}><PageTitle frame={frame} /><Space /><Button kind="outline" icon="search" minW={44} label="Search" onPress={() => frame.setOver('search')} /></Row><Stripes /></Col> }
export function PhoneTabs({ frame }) {
  const waits = useRecords('chats').some(c => c.waits), at = frame.browse ? 'browse' : frame.at
  const key = (title, on, go, i) => <Col key={title} grow gap={0} h={46} radius={3} clip bg={on ? 'text' : '#3d3b44'} shadow={on ? undefined : DOWN} label={title} onPress={go}><Col w="fill" h={7} bg={KEYS[i]} /><Row w="fill" h="fill" justify="center"><Text size="md" weight={700} color={on ? 'bg' : title === 'Needs you' ? 'warn' : 'text'} lines={1}>{title}</Text></Row></Col>
  return <Row w="fill" h={66} gap={6} pad={[10, 8]} align="start" bg="#141317">{key('Home', at === 'home', () => frame.go('home'), 0)}{key('Pages', at === 'browse', () => frame.setBrowse(!frame.browse), 1)}{key('Change', false, () => { frame.setBrowse(false); frame.setBar(true) }, 2)}{key(waits ? 'Needs you' : 'Chat', at === 'chat', () => frame.go('chat', {}), 3)}</Row>
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return <Col w="fill" gap={12} pad={phone ? 12 : 16} bg="surface" border="#0f0e12" radius={6} shadow={{ y: 1, blur: 0, color: '#55525e' }}><Col w="fill" pad={[16, 12]} bg={GLASS} border="#000000" borderW={2} radius={4}><Entry w="fill" lines={2} focus={!phone} font="terminal" size={24} color={LIT} label="Ask for anything" placeholder={phone ? 'A page, a change, a question' : 'A page, a change to one, a question, or something to do'} value={words} onChange={onChange} onEnter={onSend} /></Col><Row w="fill" gap={12}><Col grow maxW={180}><Stripes /></Col><Space /><Button kind="primary" size="lg" off={!words.trim()} onPress={onSend}>Ask</Button></Row></Col>
}
export function HomeSection({ title, action, children, gap = 14 }) { return <Section title={title} action={action} gap={gap}>{children}</Section> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 2 : w > 620 ? 4 : 3, gap = 12, each = Math.floor((w - gap * (cols - 1)) / cols)
  // Pads: the picture is the lit part, the name is printed under it.
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, phone ? 6 : 8).map((p, i) => <Col key={p.id} w={each} gap={0} bg="#3d3b44" radius={4} shadow={DOWN} clip hover={{ bg: 'line' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Col w="fill" h={6} bg={KEYS[i % 4]} /><Col w="fill" gap={8} pad={8}><Picture of={p} w={each - 16} view={phone ? [390, 300] : [960, 620]} /><Text size={up(15)} weight={700} lines={1}>{p.title}</Text></Col></Col>)}</Grid></HomeSection>
}
export function Prompt({ message, last, docked, onEdit }) { return <Col w="fill" align="end" gap={6}><Col w="hug" maxW={docked || screen.narrow ? '92%' : 600} pad={[16, 11]} bg={GLASS} border="#000000" borderW={2} radius={4}><Text select font="terminal" size={20} color={LIT} leading={1.2}>{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col> }
export function StepMark({ status }) { return <Lamp on={status === 'running' || status === 'streaming' || status === 'waiting' || status === 'failed'} color={status === 'waiting' ? '#ffc94d' : status === 'failed' ? '#ff5a48' : LIT} /> }
export function ChatRow({ chat, on, tall, onOpen, onMore }) { const about = tall ? chat.match || chat.page_title : ''; return <Row w="fill" h="fill" pad={[0, 4, 0, 9]} gap={9} radius={3} bg={on ? 'raised' : undefined} hover={{ bg: 'surface' }} label={chat.title || 'New chat'} onPress={onOpen}><Lamp on={on} /><Col grow gap={0}><Text lines={1} size={up(15)} weight={on || chat.unread ? 700 : 500}>{chat.title || 'New chat'}</Text>{about && <Text size="xs" color="muted" lines={1}>{about}</Text>}</Col><ChatState chat={chat} /><Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} /></Row> }
