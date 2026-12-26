// Warm Japanese washi paper, ceremonial matcha green accents, generous breathing room and crisp print hierarchy.
import { useHome, SetUp, NowList, RecentChats, QuickActions, SyncBanner, Start } from 'screens/home'
import { ChatState } from 'screens/shell'
import { Picture } from 'screens/pictures'
import { PasteButton } from 'screens/paste'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'

export const style = {
  title: 'Matcha Paper', about: 'Warm Japanese washi paper, calm matcha green and airy print hierarchy', dark: false,
  tags: ['light', 'warm', 'calm', 'paper', 'nature'],
  colors: {
    bg: '#f5f0e4', surface: '#fcfaf3', raised: '#e8e2d2', line: '#cfc6b2',
    text: '#22261e', muted: '#586050', accent: '#3f6340', onAccent: '#faf8f2',
    good: '#2e6644', warn: '#855712', bad: '#a8332a',
  },
  fonts: { body: 'sans', title: 'serif', mono: 'mono' },
  sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 24, title: 38, hero: 54 },
  weights: { title: 400, label: 500 },
  radius: { control: 10, card: 14, pill: 999 },
  control: { h: 38, touch: 46, pad: 18 },
  card: { bg: 'surface', border: 'line', pad: 22, shadow: 'card' },
  line: 1,
  shadow: { card: { y: 2, blur: 10, color: '#2b271c12' }, pop: { y: 14, blur: 36, color: '#2b271c26' } },
  chart: ['accent', '#7a9972', '#b58d52', '#5b7f7c', '#9d6b56', '#3c4237'],
  motion: 'smooth',
}

const SAGE = '#e4ece0', SAGE_LINE = '#b4c7ae', LEAF = '#3f6340'

// Delicate botanical tea-leaf sprig for the top corner of Home.
const TeaSprig = ({ size, x, y }) => (
  <Draw x={x} y={y} w={size} h={size} view={[220, 220]}>
    <Circle cx={152} cy={72} r={58} fill="#dce7d6" opacity={0.65} />
    <Path d="M40 194Q102 142 178 46" stroke="#4d704c" strokeW={1.6} opacity={0.45} />
    <Path d="M114 114Q144 96 168 102Q144 128 114 114Z" fill="#5b7f58" opacity={0.34} />
    <Path d="M138 86Q134 52 154 34Q162 64 138 86Z" fill="#3f6340" opacity={0.32} />
    <Path d="M84 148Q78 116 98 100Q106 130 84 148Z" fill="#6f9169" opacity={0.32} />
    <Path d="M158 64Q182 54 202 60Q180 80 158 64Z" fill="#7fa178" opacity={0.3} />
  </Draw>
)

// Print-inspired matcha bar + hairline rule.
const PrintRule = () => (
  <Row w="fill" gap={0} align="center">
    <Col w={34} h={2} bg="accent" />
    <Col grow h={1} bg="line" />
  </Row>
)

// ---- controls

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off
    ? { bg: 'raised', color: 'muted', border: 'line' }
    : {
        primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { opacity: 0.9 } },
        plain: { bg: 'surface', color: 'text', border: 'line', hover: { bg: SAGE, border: SAGE_LINE } },
        outline: { bg: 'bg/0', color: 'text', border: 'line', hover: { bg: 'surface', border: 'accent' } },
        quiet: { color: 'muted', hover: { color: 'accent', bg: SAGE } },
        danger: { bg: '#f6e7e4', color: 'bad', border: '#dfb8b2', hover: { border: 'bad' } },
      }[kind]
  const padX = words ? (size === 'sm' ? 13 : s.control.pad) : 0
  return (
    <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : screen.narrow ? Math.max(high, 42) : high} pad={[padX, 0]} gap={size === 'sm' ? 6 : 8} justify="center" radius="control" borderW={1} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} motion="smooth" {...skin} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 14 : 16} stroke={1.5} />}
      {words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={500} track={0.2} lines={1}>{children}</Text>}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 14 : 16} stroke={1.5} />}
    </Row>
  )
}

export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle(), long = screen.narrow && (rest.placeholder ?? '').length > 24
  return (
    <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 40)} gap={9} pad={[13, rest.lines ? 10 : 0]} bg="surface" border="line" borderW={1} radius="control">
      {icon && <Icon name={icon} size={15} stroke={1.5} color="accent" />}
      <Entry grow size={rest.size ?? (long ? Math.min(s.sizes.xs, 12) : undefined)} label={label ?? rest.placeholder} {...rest} />
      {end}
    </Row>
  )
}

export function Card({ children, onPress, hover, ...rest }) {
  return (
    <Col w="fill" gap={12} pad={22} bg="surface" border="line" borderW={1} radius="card" shadow="card" onPress={onPress} hover={onPress ? hover ?? { border: SAGE_LINE, bg: '#fefdf9' } : hover} motion={onPress ? 'smooth' : undefined} {...rest}>
      {children}
    </Col>
  )
}

export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return (
    <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}>
      <Stack w={19} h={19} radius={round ? 10 : 5} bg={checked ? 'accent' : 'surface'} border={checked ? 'accent' : 'line'} borderW={1.4} align="center" justify="center" motion="smooth">
        {checked && <Icon name="check" size={12} color="onAccent" stroke={2.4} />}
      </Stack>
      {children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}
    </Row>
  )
}

export function Switch({ checked, onChange, children, label, off }) {
  return (
    <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}>
      <Stack w={44} h={24} radius={12} bg={checked ? 'accent' : 'raised'} border={checked ? 'accent' : 'line'} borderW={1} motion="smooth">
        <Col x={checked ? 22 : 3} y={3} w={16} h={16} radius={8} bg="surface" motion="spring" />
      </Stack>
      {typeof children === 'string' ? <Text>{children}</Text> : children}
    </Row>
  )
}

const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide, size = 'md' }) {
  const s = useStyle(), opts = options.map(optionOf), tight = screen.narrow && (opts.length > 2 || s.sizes.sm > 15)
  const high = (screen.narrow ? 42 : s.control.h) - (size === 'sm' && !screen.narrow ? 6 : 0)
  return (
    <Row w={wide ? 'fill' : 'hug'} h={high} pad={3} gap={3} radius="control" bg="raised" border="line" borderW={1}>
      {opts.map(o => {
        const on = o.value === value
        return (
          <Row key={o.value} grow={wide} h="fill" justify="center" gap={tight ? 4 : 6} pad={[tight ? (opts.length > 2 ? 4 : 8) : 12, 0]} radius={7} bg={on ? 'surface' : undefined} border={on ? SAGE_LINE : undefined} label={o.label} onPress={() => onChange?.(o.value)} motion="smooth">
            {o.icon && <Icon name={o.icon} size={14} stroke={1.5} color={on ? 'accent' : 'muted'} />}
            {(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={on ? 600 : 400} lines={1} color={on ? 'accent' : 'muted'}>{o.label}</Text>}
          </Row>
        )
      })}
    </Row>
  )
}

export function Tabs({ value, options, onChange }) {
  return (
    <Row w="fill" gap={26} border="line" borders="b" wrap={screen.narrow}>
      {options.map(optionOf).map(o => {
        const on = o.value === value
        return (
          <Col key={o.value} gap={8} pad={[6, 0, 0, 0]} align="center" label={o.label} onPress={() => onChange?.(o.value)}>
            <Text font="serif" size={17} weight={on ? 600 : 400} color={on ? 'accent' : 'muted'} hover={{ color: 'text' }}>{o.label}</Text>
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
          <Rect x={0} y={0} w={w} h={high} r={high / 2} fill="#e8e2d2" />
          {at > 0 && <Rect x={0} y={0} w={Math.max(high, w * at)} h={high} r={high / 2} fill={color} />}
        </>
      )}
    </Draw>
  )
}

export function Badge({ tone, icon, children, color, ...rest }) {
  const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'
  const fill = tone === 'accent' ? SAGE : tone === 'good' ? '#e1efe5' : tone === 'warn' ? '#f5ebd6' : tone === 'bad' ? '#f6e4e1' : 'raised'
  return (
    <Row w="hug" h={22} pad={[8, 0]} gap={5} radius="pill" bg={fill} border={ink + '/45'} borderW={1} {...rest}>
      {icon ? <Icon name={icon} size={11} color={ink} /> : <Col w={5} h={5} radius={3} bg={ink} />}
      <Text size="xs" weight={500} color={ink} lines={1}>{children}</Text>
    </Row>
  )
}

// ---- frame & layout

export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius="card" border="line" borderW={1} /> }

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return (
    <Row w="fill" minH={about ? 44 : 36} gap={10} pad={[12, about ? 6 : 0]} radius="control" bg={on ? SAGE : undefined} border={on ? SAGE_LINE : 'line/0'} hover={on ? undefined : { bg: 'raised/80' }} label={label ?? title} onPress={onPress}>
      {icon && <Icon name={icon} size={15} stroke={1.5} color={on ? 'accent' : 'muted'} />}
      <Col grow gap={1}>
        <Text size="sm" weight={on ? 600 : 400} lines={1} color={on ? 'accent' : tone ?? 'text'}>{title}</Text>
        {about && <Text size="xs" lines={1} color="muted">{about}</Text>}
      </Col>
      {end}
    </Row>
  )
}

export function SidebarSection({ title, action, children }) {
  return (
    <Col w="fill" gap={3} pad={[18, 0, 0, 0]}>
      <Row w="fill" h={26} gap={8} pad={[12, 0]}>
        <Text font="serif" size="xs" italic color="muted" grow lines={1}>{title}</Text>
        {action}
      </Row>
      {children}
    </Col>
  )
}

export function Page({ title, about, actions, children, maxW = 1020, pad, gap = 30, ...rest }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [18, 22] : [40, 42])} {...rest}>
      <Col w="fill" maxW={maxW} gap={gap}>
        {(title || actions) && (
          <Col w="fill" gap={12}>
            <Row w="fill" gap={14} align="end" wrap={screen.narrow}>
              <Col grow gap={5} minW={160}>
                {title && <Text font="serif" size={titleSize(s, title, actions ? 140 : 20)} weight={400} leading={1.12}>{title}</Text>}
                {about && <Text color="muted" maxW={560}>{about}</Text>}
              </Col>
              {actions && <Row gap={8} wrap={screen.narrow}>{actions}</Row>}
            </Row>
            <PrintRule />
          </Col>
        )}
        {children}
      </Col>
    </Col>
  )
}

export function Section({ title, action, children, gap = 16, ...rest }) {
  return (
    <Col w="fill" gap={gap} {...rest}>
      {(title || action) && (
        <Col w="fill" gap={8}>
          <Row w="fill" gap={10} align="center">
            <Col w={6} h={6} radius={3} bg="accent" />
            {title && <Text font="serif" size={20} weight={400} grow>{title}</Text>}
            {action}
          </Row>
          <Col w="fill" h={1} bg="line" />
        </Col>
      )}
      {children}
    </Col>
  )
}

// ---- settings

export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 52, 16] : [42, 36, 76, 36]}>
      <Col w="fill" maxW={760} gap={38}>
        <Col w="fill" gap={14}>
          {back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}
          <Row w="fill" gap={14} align="end" wrap={screen.narrow}>
            {mark}
            <Col grow gap={5} minW={160}>
              <Text font="serif" size={titleSize(s, title, mark ? 80 : 20)} weight={400} leading={1.12}>{title}</Text>
              {typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}
            </Col>
            {actions && <Row gap={6} wrap={screen.narrow}>{actions}</Row>}
          </Row>
          <PrintRule />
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
    <Col w="fill" gap={12}>
      {(title || action) && (
        <Row w="fill" gap={12} align="end" wrap={screen.narrow}>
          <Col grow gap={3} minW={160}>
            {title && (
              <Row w="fill" gap={8} align="center">
                <Col w={6} h={6} radius={3} bg="accent" />
                <Text font="serif" size={18} weight={500}>{title}</Text>
              </Row>
            )}
            {about && <Text size="sm" color="muted">{about}</Text>}
          </Col>
          {action}
        </Row>
      )}
      {plain ? children : (
        <Col w="fill" gap={0} bg="surface" border="line" borderW={1} radius="card" shadow="card" clip>
          {rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line/70' : undefined} borders="t">{r}</Col>)}
        </Col>
      )}
    </Col>
  )
}

export function SettingsLink({ section: x, on, needs, onPress }) {
  const s = useStyle()
  return (
    <Col w="fill" pad={x.group ? [16, 0, 0, 0] : 0}>
      <Row w="fill" h={s.control.h} gap={10} pad={[13, 0]} radius="control" bg={on ? SAGE : undefined} border={on ? SAGE_LINE : 'line/0'} hover={on ? undefined : { bg: 'raised/70' }} onPress={onPress} label={`${x.title}${needs ? `, ${needs} need you` : ''}`}>
        <Icon name={x.icon} size={15} color={on ? 'accent' : 'muted'} />
        <Text grow lines={1} weight={on ? 600 : 400} color={on ? 'accent' : 'muted'}>{x.title}</Text>
        {needs > 0 && <Text size="xs" weight={600} color="warn">{needs}</Text>}
      </Row>
    </Col>
  )
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return (
    <Row w="fill" gap={0} align="stretch" bg="surface" border="line" borderW={1} radius="card" shadow="card" clip>
      <Col w={4} bg="accent" />
      <Col grow gap={0}>
        <Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 15 : 17} pad={[18, 18, 6, 18]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={onChange} onEnter={onSend} />
        <Row w="fill" gap={8} pad={[6, 12, 12, 18]}>
          <Row grow>{!phone && <Text size="xs" color="muted" lines={1}>Enter sends, shift and enter starts a line</Text>}</Row>
          <PasteButton kind="quiet" />
          <Button kind="primary" iconEnd="arrow-up" off={!words.trim()} onPress={onSend}>Ask</Button>
        </Row>
      </Col>
    </Row>
  )
}

export function HomeSection({ title, action, children, gap = 16 }) {
  return <Section title={title} action={action} gap={gap}>{children}</Section>
}

export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 1 : w > 640 ? 2 : 1, gap = phone ? 16 : 22
  const each = Math.floor((w - gap * (cols - 1)) / cols)
  return (
    <HomeSection title="Pages" gap={18}>
      <Grid w="fill" cols={cols} gap={[gap, 20]}>
        {pages.slice(0, phone ? 4 : 6).map((p, i) => {
          const picW = each - 28, picH = Math.round(picW * (phone ? 0.5 : 0.56))
          return (
            <Col key={p.id} w={each} gap={12} pad={14} radius="card" bg="surface" border="line" shadow="card" hover={{ border: SAGE_LINE }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}>
              <Picture of={p} w={picW} h={picH} view={[960, 540]} />
              <Row w="fill" gap={10} align="center">
                <Text size="xs" mono color="accent">{String(i + 1).padStart(2, '0')}</Text>
                <Text font="serif" size={17} weight={500} lines={1} grow>{p.title}</Text>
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
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 52, w = Math.min(1020, screen.width - 2 * pad)
  const split = w >= 860, side = 320, left = split ? w - side - 48 : w, sprig = phone ? 180 : 280
  const now_ = (h.asks.length > 0 || h.working.length > 0 || h.trouble.length > 0) && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />
  const recent = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  return (
    <Stack w="fill" bg="bg" clip>
      <TeaSprig size={sprig} x={screen.width - sprig + (phone ? 36 : -24)} y={phone ? -24 : 8} />
      <Col w="fill" align="center" pad={[phone ? 32 : 64, pad, 76, pad]}>
        <Col w={w} gap={phone ? 34 : 50}>
          <Col w="fill" gap={phone ? 16 : 22}>
            <Col w="fill" gap={8}>
              <Row w="hug" gap={8} align="center">
                <Col w={18} h={2} bg="accent" />
                <Text font="serif" size="xs" italic color="accent">Washi Desk</Text>
              </Row>
              <Text font="serif" size={phone ? 30 : 'title'} weight={400} leading={1.12} maxW={phone ? 290 : 560}>What do you want to make?</Text>
            </Col>
            {h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}
            <SyncBanner conflicts={h.conflicts} pending={h.pending} />
            <QuickActions />
          </Col>
          {h.pages.length < 3 && <Start onPick={h.able ? h.setWords : undefined} w={w} />}
          {split ? (h.pages.length > 0 || now_ || recent) && (
            <Row w="fill" gap={48} align="start">
              <Col w={left}>{h.pages.length > 0 && <RecentPages pages={h.pages} w={left} />}</Col>
              <Col w={side} gap={38}>{now_}{recent}</Col>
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
      <Row w="hug" maxW={docked || screen.narrow ? '88%' : 560} gap={0} align="stretch" radius="card" bg={SAGE} border={SAGE_LINE} borderW={1} clip>
        <Col w={3} bg={LEAF} />
        <Col w="hug" pad={[16, 11]}>
          <Text select color="text">{message.text ?? ''}</Text>
        </Col>
      </Row>
      {last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}
    </Col>
  )
}

export function Answer({ message }) {
  return (
    <Col w="fill" pad={[4, 0, 4, 16]} gap={8} border={SAGE_LINE} borderW={2} borders="l">
      <Markdown w="fill" text={message.text ?? ''} />
      {message.status === 'stopped' && <Text size="sm" color="muted">Stopped by you</Text>}
    </Col>
  )
}

export function ChatRow({ chat, on, tall, onOpen, onMore }) {
  const about = tall ? chat.match || chat.page_title : ''
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 10]} gap={8} radius="control" bg={on ? SAGE : undefined} border={on ? SAGE_LINE : 'line/0'} hover={on ? undefined : { bg: 'raised/70' }} label={chat.title || 'New chat'} onPress={onOpen}>
      <Col w={6} h={6} radius={3} bg={on || chat.unread ? 'accent' : 'line/0'} />
      <Col grow gap={0}>
        <Text lines={1} size="sm" weight={on || chat.unread ? 600 : 400} color={on ? 'accent' : 'text'}>{chat.title || 'New chat'}</Text>
        {about && <Text size="xs" color="muted" lines={1}>{about}</Text>}
      </Col>
      <ChatState chat={chat} />
      <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} />
    </Row>
  )
}
