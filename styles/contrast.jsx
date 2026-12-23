// For eyes that see little: black, white and one yellow, thick lines, large bold words, and never a sign without its word.
import { PageMenu } from 'screens/page-bar'
import { SettingsBack } from 'screens/settings-parts'
import { ago } from 'kit/words'

export const style = {
  title: 'High contrast', about: 'Black, white and yellow, thick lines, large bold words', dark: true,
  colors: { bg: '#000000', surface: '#000000', raised: '#2a2a2a', line: '#ffffff', text: '#ffffff', muted: '#e6e6e6', accent: '#ffe600', onAccent: '#000000', good: '#7dff9b', warn: '#ffe600', bad: '#ffb0a8' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 15, sm: 16, md: 18, lg: 21, xl: 26, title: 40, hero: 64 }, weights: { title: 800, label: 700 },
  radius: { control: 6, card: 8, pill: 6 }, control: { h: 44, touch: 54, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 2,
  shadow: { card: null, pop: { y: 0, blur: 0, spread: 4, color: '#ffe600' } }, chart: ['accent', '#ffffff', '#7dff9b', '#7ecbff', '#ffb0a8', '#e3b5ff'], motion: 'none',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
// What is chosen turns round: yellow, with black words. Nothing is said by a shade alone.
const ON = { bg: 'accent', color: 'onAccent' }

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), words = children !== undefined && children !== null, high = { sm: 38, md: s.control.h, lg: 56 }[size], { h, minW, ...more } = rest
  const skin = off ? { color: 'muted', border: '#8f8f8f' } : { primary: { ...ON, border: 'accent', hover: { bg: 'text' } }, plain: { bg: 'bg', color: 'text', border: 'text', hover: ON }, outline: { color: 'text', border: 'text', hover: ON }, quiet: { color: 'text', hover: ON }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad', color: 'onAccent' } } }[kind]
  return <Row h={Math.max(typeof h === 'number' ? Math.max(h, 34) : high, screen.narrow ? 46 : 0)} minW={words ? undefined : Math.max(minW ?? 0, 36)} pad={[words ? (kind === 'quiet' ? 10 : size === 'sm' ? 12 : s.control.pad) : 0, 0]} gap={9} justify="center" radius={6} borderW={2} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...more} >{icon && <Icon name={icon} size={20} stroke={2.6} />}{words && <Text size="sm" weight={700} underline={kind === 'quiet'} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={20} stroke={2.6} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? 52} gap={11} pad={[15, rest.lines ? 12 : 0]} bg="bg" border="text" borderW={3} radius={6}>{icon && <Icon name={icon} size={21} stroke={2.8} color="accent" />}<Entry grow size="md" weight={600} label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={12} pad={18} bg="bg" border="text" borderW={2} radius={8} onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={14} minH={44} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Stack w={30} h={30} radius={4} bg={checked ? 'accent' : 'bg'} border={checked ? 'accent' : 'text'} borderW={3} align="center" justify="center">{checked && <Icon name="check" size={22} color="onAccent" stroke={4} />}</Stack>{children !== undefined && (typeof children === 'string' ? <Text weight={600}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) {
  const half = (t, on) => <Stack w={50} h={36} align="center" justify="center" bg={on ? 'accent' : undefined}><Text size={16} weight={800} color={on ? 'onAccent' : 'text'}>{t}</Text></Stack>
  return <Row gap={14} minH={44} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row w="hug" gap={0} border="text" borderW={3} radius={6} clip>{half('On', checked)}{half('Off', !checked)}</Row>{typeof children === 'string' ? <Text weight={600}>{children}</Text> : children}</Row>
}
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { return <Row w={wide ? 'fill' : 'hug'} minH={46} gap={8} wrap>{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} h={46} justify="center" gap={8} pad={[14, 0]} radius={6} border={on ? 'accent' : 'text'} borderW={2} {...(on ? ON : { color: 'text' })} label={o.label} onPress={() => onChange?.(o.value)}>{on ? <Icon name="check" size={19} stroke={3.4} /> : o.icon && <Icon name={o.icon} size={19} stroke={2.4} />}{(o.label || !o.icon) && <Text size="sm" weight={700} lines={1}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs(props) { return <Choice {...props} /> }
export function Progress({ value = 0, h = 18 }) { const high = Math.max(18, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => <><Rect x={1.5} y={1.5} w={w - 3} h={high - 3} stroke="text" strokeW={3} /><Rect x={3} y={3} w={(w - 6) * at} h={high - 6} fill="accent" /></>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'text'; return <Row w="hug" h={30} pad={[10, 0]} gap={7} radius={4} border={ink} borderW={2} {...rest}>{icon && <Icon name={icon} size={16} color={ink} stroke={2.6} />}<Text size="xs" weight={800} color={ink} lines={1}>{children}</Text></Row> }
export function Divider({ color = 'line', vertical, ...rest }) { return vertical ? <Col w={2} h="fill" bg={color} {...rest} /> : <Col w="fill" h={2} bg={color} {...rest} /> }
export function Dot({ tone = 'accent', size = 12, label }) { const n = Math.max(12, size); return <Col w={n} h={n} radius={n / 2} bg={tone} border="text" borderW={2} label={label} /> }
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={8}>{title && <Text size="xl" weight={800} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function ListRow({ icon, title, about, end, onPress, on, ...rest }) { return <Row w="fill" gap={14} minH={56} pad={[14, 10]} radius={6} border={on ? 'accent' : 'text'} borderW={on ? 4 : 2} onPress={onPress} hover={onPress ? { border: 'accent' } : undefined} {...rest}>{typeof icon === 'string' ? <Icon name={icon} size={22} stroke={2.4} /> : icon}<Col grow gap={2}>{typeof title === 'string' ? <Text weight={700} lines={2}>{title}</Text> : title}{about && (typeof about === 'string' ? <Text size="sm" lines={2}>{about}</Text> : about)}</Col>{typeof end === 'string' || typeof end === 'number' ? <Text size="sm" weight={700}>{end}</Text> : end}</Row> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={12}>{(title || action) && <Row w="fill" gap={12} wrap={screen.narrow}><Col grow gap={3} minW={180}>{title && <Text size="xl" weight={800}>{title}</Text>}{about && <Text size="sm">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" gap={10}>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border="text" borderW={2} radius={8} clip>{r}</Col>)}</Col>}</Col>
}

// ---- the frame's parts

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={42} gap={11} pad={[9, about ? 6 : 0]} radius={6} {...(on ? ON : { hover: { bg: 'raised' } })} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={20} stroke={2.4} color={on ? 'onAccent' : 'text'} />}<Col grow gap={0}><Text size={up(17)} lines={1} color={on ? 'onAccent' : tone ?? 'text'} weight={on ? 800 : 600}>{title}</Text>{about && <Text size="xs" lines={1} color={on ? 'onAccent' : 'muted'}>{about}</Text>}</Col>{!on && end}</Row> }
export function SidebarNav({ frame }) { return <Col w="fill" gap={2}><SidebarRow icon="search" title="Search" onPress={() => frame.setOver('search')} /><SidebarRow icon="home" title="Home" on={frame.at === 'home'} onPress={() => frame.go('home')} /><SidebarRow icon="grid" title="Library" on={frame.at === 'library'} onPress={() => frame.go('library')} /><SidebarRow icon="chat" title="Chats" on={frame.at === 'chat'} onPress={() => frame.go('chat', {})} /></Col> }
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={2} pad={[14, 0, 0, 0]}><Divider /><Row w="fill" h={42} pad={[9, 0]}><Text size="md" weight={800} color="accent" grow>{title}</Text>{action}</Row>{children}</Col> }
export function SidebarFoot({ frame }) { return <Col w="fill" gap={2} pad={[4, 0, 8, 0]} border="line" borderW={2} borders="t"><SidebarRow icon="settings" title="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} /><SidebarRow icon="palette" title="Styles" on={frame.at === 'styles'} onPress={() => frame.go('styles')} /><SidebarRow icon="undo" title="Undo" label="Undo the last change" onPress={() => app.do('undo')} /></Col> }
export function TopBar({ frame }) { return <Row w="fill" h={64} gap={10} pad={[4, 0]}><PageTitle frame={frame} /><Space /><Button icon="edit" kind={frame.bar ? 'primary' : 'plain'} onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button icon="chat" kind={frame.docked ? 'primary' : 'plain'} label={frame.docked ? 'Hide the chat' : 'Show the chat'} onPress={frame.toggleChat}>Chat</Button>}</Row> }
export function PageTitle({ frame }) { return <Stack w="hug"><Row h={46} gap={8} pad={[8, 0]} radius={6} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={frame.phone ? 22 : 24} weight={800} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={20} stroke={3} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack> }
export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={8} border="text" borderW={3} /> }
export function PhoneTop({ frame }) { return <Row w="fill" h={60} pad={[8, 0]} border="text" borderW={3} borders="b"><PageTitle frame={frame} /><Space /><Button icon="search" kind="quiet" onPress={() => frame.setOver('search')}>Search</Button></Row> }
export function PhoneTab({ title, icon, on, dot, onPress }) { return <Stack grow h="fill" align="center" justify="center" {...(on ? ON : {})} label={title} onPress={onPress}><Col w="hug" align="center" gap={3}><Icon name={icon} size={24} stroke={2.6} color={on ? 'onAccent' : dot ? 'accent' : 'text'} /><Text size="xs" weight={800} lines={1} color={on ? 'onAccent' : dot === 'warn' ? 'accent' : 'text'}>{title}</Text></Col></Stack> }
export function PhoneTabs({ frame }) {
  const waits = useRecords('chats').some(c => c.waits), at = frame.browse ? 'browse' : frame.at
  return <Row w="fill" h={74} gap={0} bg="bg" border="text" borderW={3} borders="t"><PhoneTab icon="home" title="Home" on={at === 'home'} onPress={() => frame.go('home')} /><PhoneTab icon="layers" title="Pages" on={at === 'browse'} onPress={() => frame.setBrowse(!frame.browse)} /><PhoneTab icon="edit" title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} /><PhoneTab icon="chat" title={waits ? 'Needs you' : 'Chat'} dot={waits && 'warn'} on={at === 'chat'} onPress={() => frame.go('chat', {})} /></Row>
}

// ---- home, search and chats

export function AskBox({ words, onChange, onSend }) { const phone = screen.narrow; return <Col w="fill" gap={12}><Col w="fill" border="accent" borderW={4} radius={8}><Entry w="fill" lines={3} focus={!phone} size={phone ? 20 : 24} weight={600} pad={[16, 18, 12, 18]} label="Ask for anything" placeholder="A page, a change, a question" value={words} onChange={onChange} onEnter={onSend} /></Col><Button kind={words.trim() ? 'primary' : 'plain'} size="lg" wide={phone} onPress={onSend}>Ask</Button></Col> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Section title={title} action={action} gap={gap}>{children}</Section> }
export const More = ({ children, onPress }) => <Text weight={700} underline hover={{ color: 'accent' }} onPress={onPress}>{children}</Text>
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 2 : 1, gap = 12, each = Math.floor((w - gap * (cols - 1)) / cols)
  // Names, not small pictures: a small picture says nothing to somebody who sees little.
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, 8).map(p => <Row key={p.id} w={each} minH={72} gap={16} pad={[18, 10]} radius={8} border="text" borderW={2} hover={ON} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={30} stroke={2.4} /><Col grow gap={0}><Text size="lg" weight={800} lines={1}>{p.title}</Text><Text size="xs" lines={1}>{ago(p.opened_ms)}</Text></Col></Row>)}</Grid></HomeSection>
}
export function SearchRow({ row, on, onPress }) { return <Row w="fill" minH={54} gap={14} pad={[14, 4]} radius={6} {...(on ? ON : { hover: { bg: 'raised' } })} label={row.title} onPress={onPress}><Icon name={row.icon} size={22} stroke={2.4} /><Text weight={700} lines={1}>{row.title}</Text><Text size="sm" lines={1} grow>{row.words ? `“${row.words}”` : row.detail ?? ''}</Text></Row> }
export function Prompt({ message, last, onEdit }) { return <Col w="fill" gap={8}><Text size="sm" weight={800} color="accent">You asked</Text><Col w="fill" pad={[18, 14]} border="accent" borderW={4} radius={8}><Text select weight={700} size="lg">{message.text}</Text></Col>{last && <Button icon="edit" size="sm" label="Edit and send again" onPress={onEdit}>Edit</Button>}</Col> }
