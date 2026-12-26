// Gothic luxury: dark crimson velvet, obsidian surfaces, antique gold filigree and refined serif titles.
import { useHome, SetUp, NowList, RecentChats, QuickActions, SyncBanner, Start } from 'screens/home'
import { ChatState } from 'screens/shell'
import { Picture } from 'screens/pictures'
import { PasteButton } from 'screens/paste'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'

export const style = {
  title: 'Crimson Velvet', about: 'Obsidian velvet, deep crimson, antique gold and refined serif titles', dark: true,
  tags: ['dark', 'warm', 'elegant', 'bold'],
  colors: {
    bg: '#0c0709', surface: '#160d11', raised: '#26141b', line: '#4d2b35',
    text: '#f5ece2', muted: '#c2ab9b', accent: '#d9b166', onAccent: '#14080b',
    good: '#8fc9a3', warn: '#ebc26c', bad: '#f58b8b',
  },
  fonts: { body: 'sans', title: 'didone', mono: 'mono' },
  sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 23, title: 40, hero: 60 },
  weights: { title: 500, label: 500 },
  radius: { control: 4, card: 6, pill: 999 },
  control: { h: 36, touch: 46, pad: 16 },
  card: { bg: 'surface', border: 'line', pad: 18, shadow: 'card' },
  line: 1,
  shadow: { card: { y: 4, blur: 18, color: '#00000070' }, pop: { y: 18, blur: 48, color: '#000000c8' } },
  chart: ['accent', '#b52842', '#8fc9a3', '#c97b8a', '#9c86b8', '#f5ece2'],
  motion: 'smooth',
}

const VELVET = { from: '#5e1224', via: '#440c1a', to: '#2d0711', angle: 165 }
const PLUM = { from: '#241118', to: '#150b0f', angle: 180 }
const GOLD = '#d9b166', CRIMSON = '#8f1a33', IVORY = '#f5ece2'

// Small antique gold diamond pip.
const Diamond = ({ size = 7, color = 'accent' }) => (
  <Draw w={size} h={size} view={[10, 10]}>
    <Path d="M5 0.5L9.5 5L5 9.5L0.5 5Z" fill={color} />
  </Draw>
)

// Antique gold rule with a centered diamond lozenge.
const Filigree = ({ gap = 10 }) => (
  <Row w="fill" gap={gap} align="center">
    <Col grow h={1} bg={{ from: '#d9b16618', to: '#d9b16688', angle: 90 }} />
    <Draw w={12} h={12} view={[12, 12]}>
      <Path d="M6 1L11 6L6 11L1 6Z" fill={GOLD} opacity={0.9} />
    </Draw>
    <Col grow h={1} bg={{ from: '#d9b16688', to: '#d9b16618', angle: 90 }} />
  </Row>
)

// Subtle gothic pointed-arch crest behind the Home masthead.
const ArchCrest = ({ w, h }) => (
  <Draw x={0} y={0} w={w} h={h}>
    <Rect x={0} y={0} w={w} h={h} fill={{ stops: [['#4d0e1e', 0], ['#1b080e', 0.55], ['#0c070900', 1]], round: 0.9, at: [0.5, 0] }} />
    <Path d={`M${(w * 0.14).toFixed(1)} ${h}Q${(w * 0.16).toFixed(1)} ${(h * 0.22).toFixed(1)} ${(w * 0.5).toFixed(1)} 18Q${(w * 0.84).toFixed(1)} ${(h * 0.22).toFixed(1)} ${(w * 0.86).toFixed(1)} ${h}`} stroke={GOLD} strokeW={0.9} opacity={0.28} />
    <Path d={`M${(w * 0.2).toFixed(1)} ${h}Q${(w * 0.22).toFixed(1)} ${(h * 0.3).toFixed(1)} ${(w * 0.5).toFixed(1)} 34Q${(w * 0.78).toFixed(1)} ${(h * 0.3).toFixed(1)} ${(w * 0.8).toFixed(1)} ${h}`} stroke={CRIMSON} strokeW={1} opacity={0.4} />
    <Path d={`M${(w * 0.5).toFixed(1)} 10L${(w * 0.5 + 5).toFixed(1)} 18L${(w * 0.5).toFixed(1)} 26L${(w * 0.5 - 5).toFixed(1)} 18Z`} fill={GOLD} opacity={0.55} />
  </Draw>
)

// Corner filigree ticks for velvet gallery plaques.
const VelvetCorners = ({ w, h }) => (
  <Draw x={0} y={0} w={w} h={h}>
    <Path d={`M1 12V1H12M${w - 12} 1H${w - 1}V12M1 ${h - 12}V${h - 1}H12M${w - 12} ${h - 1}H${w - 1}V${h - 12}`} stroke={GOLD} strokeW={1.3} opacity={0.85} />
  </Draw>
)

// ---- controls

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off
    ? { bg: 'raised/60', color: 'muted', border: 'line/60' }
    : {
        primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { opacity: 0.9 } },
        plain: { bg: VELVET, color: IVORY, border: '#8f4f42', hover: { border: 'accent' } },
        outline: { bg: 'surface', color: 'text', border: 'line', hover: { border: 'accent', bg: 'raised' } },
        quiet: { color: 'muted', hover: { color: 'accent', bg: 'raised/60' } },
        danger: { bg: '#331018', color: 'bad', border: 'bad/60', hover: { border: 'bad' } },
      }[kind]
  const padX = words ? (size === 'sm' ? (screen.narrow ? 9 : 12) : s.control.pad) : 0
  return (
    <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : screen.narrow ? Math.max(high, 42) : high} pad={[padX, 0]} gap={size === 'sm' ? 6 : 8} justify="center" radius="control" borderW={1} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} motion="smooth" {...skin} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 14 : 16} stroke={1.4} />}
      {words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={500} track={0.3} lines={1}>{children}</Text>}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 14 : 16} stroke={1.4} />}
    </Row>
  )
}

export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle(), long = screen.narrow && (rest.placeholder ?? '').length > 24
  return (
    <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={9} pad={[12, rest.lines ? 9 : 0]} bg="#090507" border="line" borderW={1} radius="control">
      {icon && <Icon name={icon} size={15} stroke={1.4} color="accent" />}
      <Entry grow size={rest.size ?? (long ? Math.min(s.sizes.xs, 12) : undefined)} label={label ?? rest.placeholder} {...rest} />
      {end}
    </Row>
  )
}

export function Card({ children, onPress, hover, ...rest }) {
  return (
    <Col w="fill" gap={10} pad={18} bg={PLUM} border="line" borderW={1} radius="card" shadow="card" onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} motion={onPress ? 'smooth' : undefined} {...rest}>
      {children}
    </Col>
  )
}

export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return (
    <Row gap={12} minH={screen.narrow ? 42 : 26} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}>
      <Draw w={18} h={18} view={[18, 18]}>
        <Path d="M9 1L17 9L9 17L1 9Z" fill={checked ? 'accent' : '#0c0709'} stroke={checked ? 'accent' : 'line'} strokeW={1.3} />
        {checked && <Path d="M6 9L8.2 11.2L12.5 6.8" stroke="onAccent" strokeW={1.8} />}
      </Draw>
      {children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}
    </Row>
  )
}

export function Switch({ checked, onChange, children, label, off }) {
  return (
    <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}>
      <Stack w={44} h={24} radius={12} bg={checked ? VELVET : '#090507'} border={checked ? 'accent' : 'line'} borderW={1} motion="smooth">
        <Col x={checked ? 22 : 3} y={3} w={16} h={16} radius={8} bg={checked ? 'accent' : 'muted'} motion="spring" />
      </Stack>
      {typeof children === 'string' ? <Text>{children}</Text> : children}
    </Row>
  )
}

const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide, size = 'md' }) {
  const s = useStyle(), opts = options.map(optionOf), tight = screen.narrow && (opts.length > 2 || s.sizes.sm > 15)
  const high = (screen.narrow ? 42 : s.control.h) - (size === 'sm' && !screen.narrow ? 4 : 0)
  return (
    <Row w={wide ? 'fill' : 'hug'} h={high} pad={3} gap={3} radius="control" bg="#090507" border="line" borderW={1}>
      {opts.map(o => {
        const on = o.value === value
        return (
          <Row key={o.value} grow={wide} h="fill" justify="center" gap={tight ? 4 : 6} pad={[tight ? (opts.length > 2 ? 4 : 8) : 12, 0]} radius={3} bg={on ? VELVET : undefined} border={on ? 'accent/70' : undefined} label={o.label} onPress={() => onChange?.(o.value)} motion="smooth">
            {o.icon && <Icon name={o.icon} size={14} stroke={1.4} color={on ? 'accent' : 'muted'} />}
            {(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={on ? 600 : 400} lines={1} color={on ? IVORY : 'muted'}>{o.label}</Text>}
          </Row>
        )
      })}
    </Row>
  )
}

export function Tabs({ value, options, onChange }) {
  return (
    <Row w="fill" gap={24} border="line" borders="b" wrap={screen.narrow}>
      {options.map(optionOf).map(o => {
        const on = o.value === value
        return (
          <Col key={o.value} gap={8} pad={[6, 0, 0, 0]} align="center" label={o.label} onPress={() => onChange?.(o.value)}>
            <Text font="didone" size={18} color={on ? 'accent' : 'muted'} hover={{ color: 'text' }}>{o.label}</Text>
            <Col w="fill" h={2} bg={on ? 'accent' : 'line/0'} />
          </Col>
        )
      })}
    </Row>
  )
}

export function Progress({ value = 0, color = 'accent', h = 6 }) {
  const high = Math.max(6, h), at = Math.max(0, Math.min(1, value))
  return (
    <Draw w="fill" h={high}>
      {({ w }) => (
        <>
          <Rect x={0} y={0} w={w} h={high} r={high / 2} fill="#090507" stroke="#4d2b35" strokeW={0.8} />
          {at > 0 && <Rect x={1} y={1} w={Math.max(high - 2, (w - 2) * at)} h={high - 2} r={(high - 2) / 2} fill={color} />}
        </>
      )}
    </Draw>
  )
}

export function Badge({ tone, icon, children, color, ...rest }) {
  const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'
  return (
    <Row w="hug" h={22} pad={[8, 0]} gap={5} radius={3} bg="#12080c" border={ink + '/70'} borderW={1} {...rest}>
      {icon ? <Icon name={icon} size={11} color={ink} /> : <Diamond size={6} color={ink} />}
      <Text size="xs" weight={500} color={ink} lines={1}>{children}</Text>
    </Row>
  )
}

// ---- frame & layout

export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius="card" border="line" borderW={1} /> }

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return (
    <Row w="fill" minH={about ? 42 : 34} gap={10} pad={[10, about ? 5 : 0]} radius="control" bg={on ? VELVET : undefined} border={on ? 'accent/60' : 'line/0'} hover={on ? undefined : { bg: 'raised/70' }} label={label ?? title} onPress={onPress}>
      {icon ? <Icon name={icon} size={15} stroke={1.4} color={on ? 'accent' : 'muted'} /> : <Diamond size={6} color={on ? 'accent' : 'line/0'} />}
      <Col grow gap={1}>
        <Text size="sm" weight={on ? 600 : 400} lines={1} color={on ? IVORY : tone ?? 'text'}>{title}</Text>
        {about && <Text size="xs" lines={1} color="muted">{about}</Text>}
      </Col>
      {end}
    </Row>
  )
}

export function SidebarSection({ title, action, children }) {
  return (
    <Col w="fill" gap={2} pad={[16, 0, 0, 0]}>
      <Row w="fill" h={26} gap={8} pad={[10, 0]}>
        <Text size="xs" weight={600} upper track={1.6} color="accent/85" grow lines={1}>{title}</Text>
        {action}
      </Row>
      {children}
    </Col>
  )
}

export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 28, ...rest }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [34, 36])} {...rest}>
      <Col w="fill" maxW={maxW} gap={gap}>
        {(title || actions) && (
          <Col w="fill" gap={12}>
            <Row w="fill" gap={14} align="end" wrap={screen.narrow}>
              <Col grow gap={4} minW={160}>
                {title && <Text font="didone" size={titleSize(s, title, actions ? 140 : 20)} weight={500} leading={1.08}>{title}</Text>}
                {about && <Text color="muted" maxW={560}>{about}</Text>}
              </Col>
              {actions && <Row gap={8} wrap={screen.narrow}>{actions}</Row>}
            </Row>
            <Filigree />
          </Col>
        )}
        {children}
      </Col>
    </Col>
  )
}

export function Section({ title, action, children, gap = 14, ...rest }) {
  return (
    <Col w="fill" gap={gap} {...rest}>
      {(title || action) && (
        <Row w="fill" gap={12} align="center">
          {title && <Text font="didone" size={21} weight={500} color="text">{title}</Text>}
          <Col grow h={1} bg="line" />
          {action}
        </Row>
      )}
      {children}
    </Col>
  )
}

// ---- settings

export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 20, 16, 48, 16] : [36, 32, 72, 32]}>
      <Col w="fill" maxW={760} gap={34}>
        <Col w="fill" gap={12}>
          {back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}
          <Row w="fill" gap={14} align="end" wrap={screen.narrow}>
            {mark}
            <Col grow gap={4} minW={160}>
              <Text font="didone" size={titleSize(s, title, mark ? 80 : 20)} weight={500} leading={1.08}>{title}</Text>
              {typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}
            </Col>
            {actions && <Row gap={6} wrap={screen.narrow}>{actions}</Row>}
          </Row>
          <Filigree />
        </Col>
        {children}
      </Col>
    </Col>
  )
}

export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return (
    <Col w="fill" gap={0} radius="card" border="line" borderW={1} bg="surface" shadow="card" clip>
      {(title || action) && (
        <Row w="fill" minH={44} gap={12} pad={[16, 10]} bg="#260c14" border="accent/50" borders="b" wrap={screen.narrow}>
          <Col grow gap={2} minW={160}>
            {title && <Text font="didone" size={19} weight={500} color={IVORY}>{title}</Text>}
            {about && <Text size="sm" color="muted">{about}</Text>}
          </Col>
          {action}
        </Row>
      )}
      <Col w="fill" gap={0} pad={plain ? 14 : 0}>
        {plain ? children : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line/70' : undefined} borders="t">{r}</Col>)}
      </Col>
    </Col>
  )
}

export function SettingsLink({ section: x, on, needs, onPress }) {
  const s = useStyle()
  return (
    <Col w="fill" pad={x.group ? [14, 0, 0, 0] : 0}>
      <Row w="fill" h={s.control.h} gap={10} pad={[12, 0]} radius="control" bg={on ? VELVET : undefined} border={on ? 'accent/60' : 'line/0'} hover={on ? undefined : { bg: 'raised/60' }} onPress={onPress} label={`${x.title}${needs ? `, ${needs} need you` : ''}`}>
        <Icon name={x.icon} size={15} color={on ? 'accent' : 'muted'} />
        <Text grow lines={1} weight={on ? 600 : 400} color={on ? IVORY : 'muted'}>{x.title}</Text>
        {needs > 0 && <Text size="xs" weight={600} color="accent">{needs}</Text>}
      </Row>
    </Col>
  )
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return (
    <Col w="fill" gap={0} bg={PLUM} border="accent/60" borderW={1} radius="card" shadow="card" clip>
      <Col w="fill" h={2} bg={{ from: '#8f1a33', via: '#d9b166', to: '#8f1a33', angle: 90 }} />
      <Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 15 : 17} pad={[16, 18, 6, 18]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={onChange} onEnter={onSend} />
      <Row w="fill" gap={8} pad={[6, 12, 12, 18]} border="line/50" borders="t">
        <Row grow>{!phone && <Text size="xs" color="muted" lines={1}>Enter sends, shift and enter starts a line</Text>}</Row>
        <PasteButton kind="quiet" />
        <Button kind="primary" iconEnd="arrow-up" off={!words.trim()} onPress={onSend}>Ask</Button>
      </Row>
    </Col>
  )
}

export function HomeSection({ title, action, children, gap = 14 }) {
  return <Section title={title} action={action} gap={gap}>{children}</Section>
}

export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 1 : w > 640 ? 2 : 1, gap = phone ? 16 : 20
  const each = Math.floor((w - gap * (cols - 1)) / cols)
  return (
    <HomeSection title="Pages" gap={16}>
      <Grid w="fill" cols={cols} gap={[gap, 18]}>
        {pages.slice(0, phone ? 4 : 6).map(p => {
          const picW = each - 24, picH = Math.round(picW * (phone ? 0.52 : 0.56))
          return (
            <Col key={p.id} w={each} gap={10} pad={12} radius="card" bg={PLUM} border="line" hover={{ border: 'accent' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}>
              <Stack w={picW} h={picH}>
                <Picture of={p} w={picW} h={picH} view={[960, 540]} />
                <VelvetCorners w={picW} h={picH} />
              </Stack>
              <Row w="fill" gap={8} align="center">
                <Diamond size={6} color="accent" />
                <Text font="didone" size={18} weight={500} lines={1} grow color={IVORY}>{p.title}</Text>
                <Text size="xs" color="muted">{ago(p.opened_ms)}</Text>
              </Row>
            </Col>
          )
        })}
      </Grid>
    </HomeSection>
  )
}

export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1060, screen.width - 2 * pad)
  const split = w >= 860, side = 324, left = split ? w - side - 44 : w
  const now_ = (h.asks.length > 0 || h.working.length > 0 || h.trouble.length > 0) && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />
  const recent = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  return (
    <Stack w="fill" bg="bg" clip>
      <ArchCrest w={screen.width} h={phone ? 210 : 280} />
      <Col w="fill" align="center" pad={[phone ? 26 : 52, pad, 64, pad]}>
        <Col w={w} gap={phone ? 28 : 40}>
          <Col w="fill" gap={phone ? 14 : 18}>
            <Col w="fill" gap={8}>
              <Text size="xs" upper track={2.4} color="accent">Atelier</Text>
              <Text font="didone" size={phone ? 30 : 'title'} weight={500} leading={1.08}>What do you want to make?</Text>
            </Col>
            {h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}
            <SyncBanner conflicts={h.conflicts} pending={h.pending} />
            <QuickActions />
          </Col>
          {h.pages.length < 3 && <Start onPick={h.able ? h.setWords : undefined} w={w} />}
          {split ? (h.pages.length > 0 || now_ || recent) && (
            <Row w="fill" gap={44} align="start">
              <Col w={left}>{h.pages.length > 0 && <RecentPages pages={h.pages} w={left} />}</Col>
              <Col w={side} gap={34}>{now_}{recent}</Col>
            </Row>
          ) : <>{now_}{h.pages.length > 0 && <RecentPages pages={h.pages} w={w} />}{recent}</>}
        </Col>
      </Col>
    </Stack>
  )
}

export function Prompt({ message, last, docked, onEdit }) {
  return (
    <Col w="fill" align="end" gap={6}>
      <Col w="hug" maxW={docked || screen.narrow ? '88%' : 560} pad={[16, 11]} radius="card" bg={VELVET} border="accent/65" borderW={1} shadow="card">
        <Text select color={IVORY}>{message.text ?? ''}</Text>
      </Col>
      {last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}
    </Col>
  )
}

export function Answer({ message }) {
  return (
    <Col w="fill" pad={[2, 0, 2, 14]} gap={8} border="accent/45" borderW={2} borders="l">
      <Markdown w="fill" text={message.text ?? ''} />
      {message.status === 'stopped' && <Text size="sm" color="muted">Stopped by you</Text>}
    </Col>
  )
}

export function ChatRow({ chat, on, tall, onOpen, onMore }) {
  const about = tall ? chat.match || chat.page_title : ''
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 10]} gap={8} radius="control" bg={on ? VELVET : undefined} border={on ? 'accent/60' : 'line/0'} hover={on ? undefined : { bg: 'raised/60' }} label={chat.title || 'New chat'} onPress={onOpen}>
      <Diamond size={6} color={on || chat.unread ? 'accent' : 'line/0'} />
      <Col grow gap={0}>
        <Text lines={1} size="sm" weight={on || chat.unread ? 600 : 400} color={on ? IVORY : 'text'}>{chat.title || 'New chat'}</Text>
        {about && <Text size="xs" color="muted" lines={1}>{about}</Text>}
      </Col>
      <ChatState chat={chat} />
      <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} />
    </Row>
  )
}
