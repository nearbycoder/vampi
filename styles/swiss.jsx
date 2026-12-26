// A grid, one typeface, one red. Size and position say what belongs where; there are no boxes and no icons where a word will do.
import { ChatState, PageTitle } from 'screens/shell'
import { SettingsBack } from 'screens/settings-parts'
import { Picture } from 'screens/pictures'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'

export const style = {
  title: 'Swiss', about: 'White, black, one red, and large type on a strict grid', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececea', line: '#111111', text: '#111111', muted: '#5c5c5c', accent: '#d9200f', onAccent: '#ffffff', good: '#0c6b3c', warn: '#8a4f00', bad: '#c2170a' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 20, xl: 28, title: 64, hero: 112 }, weights: { title: 700, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 16 }, card: { bg: 'surface', border: 'line/0', pad: 0, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 0, blur: 0, color: '#00000000' } }, chart: ['accent', 'text', '#8c8c8c', '#f0a79f', '#c8c8c6', '#5c5c5c'], motion: 'none',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const Rule = ({ h = 1, color = 'text' }) => <Col w="fill" h={h} bg={color} />
const big = () => (screen.narrow ? 42 : screen.width < 900 ? 52 : 64)

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 8, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { bg: 'text' } }, plain: { bg: 'text', color: 'bg', hover: { bg: 'accent' } }, outline: { bg: 'raised', color: 'text', hover: { bg: 'text', color: 'bg' } }, quiet: { color: 'text', hover: { color: 'accent' } }, danger: { bg: 'raised', color: 'bad', hover: { bg: 'bad', color: 'onAccent' } } }[kind]
  const labelSize = size === 'lg' ? 'md' : size === 'sm' && screen.narrow ? Math.min(s.sizes.xs, 12) : 'sm'
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (kind === 'quiet' ? 4 : size === 'sm' ? (screen.narrow ? 9 : 11) : s.control.pad) : 0, 0]} gap={size === 'sm' ? 6 : 10} justify={words ? 'start' : 'center'} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && !words && <Icon name={icon} size={17} stroke={2} />}{words && <Text size={labelSize} weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={15} stroke={2.2} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle(), long = screen.narrow && (rest.placeholder ?? '').length > 22
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={10} pad={[0, rest.lines ? 8 : 0]} border="text" borderW={2} borders="b"><Entry grow size={rest.size ?? (long ? Math.min(s.sizes.xs, 12) : undefined)} label={label ?? rest.placeholder} {...rest} />{end ?? (icon && <Icon name={icon} size={16} stroke={2.2} />)}</Row>
}
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={8} pad={[14, 0, 18, 0]} border="text" borderW={2} borders="t" onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={14} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Col w={18} h={18} bg={checked ? 'accent' : undefined} border={checked ? 'accent' : 'text'} borderW={2} />{children !== undefined && (typeof children === 'string' ? <Text weight={checked ? 400 : 700} color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={14} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={52} h={22} bg={checked ? 'accent' : 'raised'} border={checked ? 'accent' : 'text'} borderW={2}><Col x={checked ? 26 : 0} y={0} w={22} h={18} bg={checked ? 'bg' : 'text'} motion="smooth" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) {
  const s = useStyle(), opts = options.map(optionOf), tight = screen.narrow && (opts.length > 2 || s.sizes.sm > 15)
  return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 32} gap={screen.narrow ? (opts.length > 2 ? 10 : 12) : 16}>{opts.map(o => { const on = o.value === value; return <Col key={o.value} grow={wide} h="fill" justify="center" gap={3} label={o.label} onPress={() => onChange?.(o.value)}><Text size={tight ? 'xs' : 'sm'} weight={700} lines={1} color={on ? 'accent' : 'text'}>{o.label}</Text><Col w="fill" h={3} bg={on ? 'accent' : 'line/0'} /></Col> })}</Row>
}
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={28} align="end" wrap>{options.map(optionOf).map(o => <Text key={o.value} size={30} weight={700} leading={1.1} color={o.value === value ? 'text' : '#767676'} hover={{ color: 'accent' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.label}</Text>)}</Row> }
export function Progress({ value = 0, color = 'accent', h = 6 }) { return <Draw w="fill" h={Math.max(6, h)}>{({ w }) => <><Rect x={0} y={Math.max(6, h) - 1} w={w} h={1} fill="text" /><Rect x={0} y={0} w={w * Math.max(0, Math.min(1, value))} h={Math.max(6, h)} fill={color} /></>}</Draw> }
export function Badge({ tone, children, color, icon, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'text'; return <Row w="hug" h={20} gap={5} {...rest}><Col w={6} h={6} bg={ink} /><Text size="xs" weight={700} color={ink} lines={1}>{children}</Text></Row> }
export function Divider({ color = 'line', vertical, ...rest }) { return vertical ? <Col w={1} h="fill" bg={color} {...rest} /> : <Col w="fill" h={1} bg={color} {...rest} /> }
export function Page({ title, about, actions, children, maxW = 1180, pad, gap = 32, ...rest }) {
  return <Col w="fill" pad={pad ?? (screen.narrow ? [16, 18] : [32, 26])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Col w="fill" gap={12}>{title && <Text size={big()} weight={700} leading={0.95} track={-2}>{title}</Text>}<Row w="fill" gap={12} wrap={screen.narrow}>{<Col grow minW={140}>{about && <Text size={17}>{about}</Text>}</Col>}{actions && <Row gap={8}>{actions}</Row>}</Row></Col>}{children}</Col></Col>
}
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}><Rule h={2} />{(title || action) && <Row w="fill" gap={8}>{title && <Text size="lg" weight={700} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function ListRow({ icon, title, about, end, onPress, on, ...rest }) { return <Row w="fill" gap={16} pad={[0, 11]} border="text" borders="t" onPress={onPress} hover={onPress ? { color: 'accent' } : undefined} {...rest}>{typeof icon === 'string' ? null : icon}<Col grow gap={1}>{typeof title === 'string' ? <Text weight={700} color={on ? 'accent' : undefined} lines={1}>{title}</Text> : title}{about && (typeof about === 'string' ? <Text size="sm" color="muted" lines={1}>{about}</Text> : about)}</Col>{typeof end === 'string' || typeof end === 'number' ? <Text size="sm" weight={700}>{end}</Text> : end}</Row> }

// ---- settings: the heading in the left column, what it heads in the right

export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return <Col w="fill" pad={screen.narrow ? [20, 16, 48, 16] : [26, 28, 72, 28]}><Col w="fill" maxW={1040} gap={40}><Col w="fill" gap={14}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16} align="end" wrap={screen.narrow}>{mark}<Text grow size={screen.narrow ? Math.min(42, titleSize(s, title, mark ? 56 : 0)) : big()} weight={700} leading={0.95} track={-2}>{title}</Text>{actions && <Row gap={4} wrap={screen.narrow}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text size={up(17)} maxW={600}>{about}</Text> : about}</Col>{children}</Col></Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== ''), split = screen.width >= 960
  if (!rows.length) return null
  const head = (title || action) && <Col w={split ? 176 : 'fill'} gap={6} align="start"><Text size={up(17)} weight={700}>{title}</Text>{about && <Text size="sm" color="muted">{about}</Text>}{action}</Col>
  const body = <Col grow={split} w={split ? undefined : 'fill'} gap={0}>{plain ? children : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line/25' : undefined} borders="t">{r}</Col>)}</Col>
  return <Col w="fill" gap={14}><Rule h={2} />{split ? <Row w="fill" gap={24} align="start">{head}{body}</Row> : <>{head}{body}</>}</Col>
}
export function SettingRow({ icon, title, about, end, under, onPress, open, children, label, more = !!onPress, tone }) {
  const s = useStyle(), tall = Math.round(s.control.h * 0.34), low = under && screen.narrow
  return (
    <Col w="fill">
      <Row w="fill" gap={12} pad={[0, tall]} minH={s.control.h + tall} onPress={onPress} hover={onPress ? { bg: 'raised/60' } : undefined} label={onPress ? label ?? (typeof title === 'string' ? title : undefined) : undefined}>
        {typeof icon === 'string' ? <Icon name={icon} size={18} color="muted" /> : icon}
        <Col grow gap={2}>
          {typeof title === 'string' ? <Text weight={s.weights.label}>{title}</Text> : title}
          {about && (typeof about === 'string' ? <Text size="sm" color={tone ?? 'muted'}>{about}</Text> : about)}
          {low && end && <Col w="fill" pad={[8, 0, 2, 0]}>{end}</Col>}
        </Col>
        {!low && (typeof end === 'string' ? <Text size="sm" color="muted" align="end" maxW={280}>{end}</Text> : end)}
        {more && <Icon name={open === undefined ? 'chevron-right' : open ? 'chevron-up' : 'chevron-down'} size={15} color="muted" />}
      </Row>
      {open && children && <Col w="fill" gap={14} pad={[4, 0, 16, 0]} enter="fade">{children}</Col>}
    </Col>
  )
}

// ---- the frame's parts: words, set flush left

export function SidebarRow({ title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={about ? 40 : 28} gap={8} pad={[8, 0]} label={label ?? title} onPress={onPress}><Col w={8} h={8} bg={on ? 'accent' : 'accent/0'} /><Col grow gap={0}><Text size="md" lines={1} color={on ? 'accent' : tone ?? 'text'} weight={700} hover={{ color: 'accent' }}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={0} pad={[20, 0, 0, 0]}><Row w="fill" pad={[8, 0]}><Rule h={2} /></Row><Row w="fill" h={34} pad={[8, 0]}><Text size="xs" color="muted" grow>{title}</Text>{action}</Row>{children}</Col> }
export function PageSheet({ w }) { return <Col w={w} h="fill" gap={0}><Rule h={2} /><Outlet w={w} h="fill" /></Col> }
export function RailButton({ icon, title, on, dot, onPress }) { return <Stack w={44} h={34} align="center" justify="center" bg={on ? 'accent' : undefined} hover={{ bg: on ? 'accent' : 'raised' }} label={title} tip={title} onPress={onPress}><Icon name={icon} size={18} stroke={2} color={on ? 'onAccent' : 'text'} />{dot && <Col x={34} y={4} w={7} h={7} bg={dot} />}</Stack> }
export function PhoneTop({ frame }) { return <Row w="fill" h={52} pad={[8, 0]} border="text" borderW={2} borders="b"><PageTitle frame={frame} /><Space /><Button kind="quiet" onPress={() => frame.setOver('search')}>Search</Button></Row> }
export function PhoneTab({ title, on, dot, onPress }) { return <Col grow h="fill" gap={8} pad={[12, 0]} border={on ? 'accent' : 'text'} borderW={on ? 5 : 2} borders="t" justify="center" label={title} onPress={onPress}><Text size="md" weight={700} color={on || dot === 'warn' ? 'accent' : 'text'} lines={1}>{title}</Text></Col> }
export function PhoneTabs({ frame }) {
  const waits = useRecords('chats').some(c => c.waits), at = frame.browse ? 'browse' : frame.at
  return <Row w="fill" h={58} gap={8} pad={[16, 0]} bg="bg"><PhoneTab title="Home" on={at === 'home'} onPress={() => frame.go('home')} /><PhoneTab title="Pages" on={at === 'browse'} onPress={() => frame.setBrowse(!frame.browse)} /><PhoneTab title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} /><PhoneTab title={waits ? 'Waits' : 'Chat'} dot={waits && 'warn'} on={at === 'chat'} onPress={() => frame.go('chat', {})} /></Row>
}

// ---- home, search and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return <Col w="fill" gap={14}><Rule h={phone ? 3 : 4} /><Row w="fill" gap={16} align="end"><Entry grow lines={phone ? 3 : 2} focus={!phone} size={phone ? 22 : 30} label="Ask for anything" placeholder="A page, a change, a question" value={words} onChange={onChange} onEnter={onSend} /><Stack w={phone ? 60 : 84} h={phone ? 60 : 84} bg={words.trim() ? 'accent' : 'text'} align="center" justify="center" label="Ask" onPress={onSend}><Icon name="arrow-right" size={phone ? 28 : 38} color="bg" stroke={2} /></Stack></Row></Col>
}
export function HomeSection({ title, action, children, gap = 12 }) { return <Col w="fill" gap={gap}><Rule h={2} /><Row w="fill"><Text size="lg" weight={700} grow>{title}</Text>{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  if (!pages.length) return null
  const phone = screen.narrow, [first, ...rest] = pages, half = phone ? w : Math.floor(w * 0.52)
  // The last one large, the others as a numbered list beside it.
  return <HomeSection title="Pages"><Row w="fill" gap={24} align="start" wrap={phone}><Col w={half} gap={10} label={`Open ${first.title}`} onPress={() => app.open(first.id)}><Picture of={first} w={half} view={[960, 700]} /><Text size={30} weight={700} leading={1} hover={{ color: 'accent' }}>{first.title}</Text></Col><Col w={phone ? 'fill' : undefined} grow={!phone} gap={0}>{rest.slice(0, 7).map((p, i) => <Row key={p.id} w="fill" h={46} gap={14} border={i ? 'line/25' : undefined} borders="t" label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text size="md" color="accent" weight={700} w={22}>{i + 2}</Text><Text weight={700} grow lines={1} hover={{ color: 'accent' }}>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Row>)}</Col></Row></HomeSection>
}
export function SearchRow({ row, on, onPress }) { return <Row w="fill" h={screen.narrow ? 50 : 40} gap={14} pad={[10, 0]} bg={on ? 'accent' : undefined} color={on ? 'onAccent' : 'text'} hover={on ? undefined : { bg: 'raised' }} label={row.title} onPress={onPress}><Text weight={700} lines={1}>{row.title}</Text><Text size="sm" color={on ? 'onAccent' : 'muted'} lines={1} grow>{row.words ? `“${row.words}”` : row.detail ?? ''}</Text>{row.keys && !screen.narrow && <Text size="xs" weight={700}>{row.keys.replace('mod', app.mac ? 'Cmd' : 'Ctrl')}</Text>}</Row> }
export function Prompt({ message, last, onEdit }) { return <Col w="fill" gap={8} pad={[18, 0, 6, 0]}><Rule h={3} color="accent" /><Row w="fill" gap={12} align="start"><Text select grow size={screen.narrow ? 21 : 25} weight={700} leading={1.15}>{message.text}</Text>{last && <Button kind="quiet" size="sm" onPress={onEdit} label="Edit and send again">Edit</Button>}</Row></Col> }
export function ChatRow({ chat, on, tall, onOpen, onMore }) { const about = tall ? chat.match || chat.page_title : ''; return <Row w="fill" h="fill" pad={[0, 4, 0, 10]} gap={8} label={chat.title || 'New chat'} onPress={onOpen}><Col w={8} h={8} bg={on ? 'accent' : 'accent/0'} /><Col grow gap={0}><Text lines={1} size="sm" weight={on || chat.unread ? 700 : 400} color={on ? 'accent' : 'text'}>{chat.title || 'New chat'}</Text>{about && <Text size="xs" color="muted" lines={1}>{about}</Text>}</Col><ChatState chat={chat} /><Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} /></Row> }
