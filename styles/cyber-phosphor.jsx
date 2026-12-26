// High-contrast CRT phosphor telemetry: razor-sharp 0px corners, scanline grid, terminal mono accents and HUD chrome.
import { useHome, SetUp, NowList, RecentChats, QuickActions, SyncBanner, Start } from 'screens/home'
import { usePlaces, ChatState } from 'screens/shell'
import { EnvironmentName, EnvironmentMenu } from 'screens/environments'
import { Picture } from 'screens/pictures'
import { PasteButton } from 'screens/paste'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago, clock } from 'kit/words'

export const style = {
  title: 'Cyber Phosphor', about: 'High-contrast CRT phosphor telemetry with 0px corners and mono HUD chrome', dark: true,
  tags: ['dark', 'cold', 'dense', 'computer', 'science'],
  colors: {
    bg: '#050a0d', surface: '#09141a', raised: '#112530', line: '#1f5466',
    text: '#dcfeff', muted: '#7ec4d4', accent: '#30f2be', onAccent: '#031214',
    good: '#45f59d', warn: '#ffd166', bad: '#ff7b7b',
  },
  fonts: { body: 'mono', title: 'terminal', mono: 'mono' },
  sizes: { xs: 11, sm: 12, md: 13, lg: 16, xl: 22, title: 38, hero: 58 },
  weights: { title: 400, label: 600 },
  radius: { control: 0, card: 0, pill: 0 },
  control: { h: 32, touch: 44, pad: 12 },
  card: { bg: 'surface', border: 'line', pad: 14, shadow: null },
  line: 1,
  shadow: { card: null, pop: { y: 0, blur: 24, color: '#30f2be28' } },
  chart: ['accent', '#5ce1ff', '#ffd166', '#ff7b7b', '#a8ff78', '#b89cff'],
  motion: 'none',
}

// Subtle CRT scanline + telemetry reticle backdrop.
const ScanField = ({ w, h }) => {
  const step = 6
  let lines = ''
  for (let y = step; y < h; y += step) lines += `M0 ${y}H${w}`
  return (
    <Draw x={0} y={0} w={w} h={h}>
      <Path d={lines} stroke="#30f2be" strokeW={1} opacity={0.045} />
      <Path d={`M0 1H${w}M14 14H28M14 14V28M${w - 28} 14H${w - 14}V28`} stroke="#30f2be" strokeW={1} opacity={0.35} />
    </Draw>
  )
}

// Corner reticle ticks for telemetry cards and channel frames.
const Reticle = ({ w, h }) => (
  <Draw x={0} y={0} w={w} h={h}>
    <Path d={`M0 10V0H10M${w - 10} 0H${w}V10M0 ${h - 10}V${h}H10M${w - 10} ${h}H${w}V${h - 10}`} stroke="accent" strokeW={1.4} />
  </Draw>
)

// ---- controls: razor-sharp 0px phosphor telemetry parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off
    ? { bg: 'surface', color: 'muted', border: 'line/50' }
    : {
        primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { bg: 'text', border: 'text' } },
        plain: { bg: 'surface', color: 'accent', border: 'accent/80', hover: { bg: 'raised', border: 'accent' } },
        outline: { bg: 'bg', color: 'text', border: 'line', hover: { border: 'accent', color: 'accent' } },
        quiet: { color: 'muted', hover: { color: 'accent', bg: 'raised' } },
        danger: { bg: '#200a0d', color: 'bad', border: 'bad', hover: { bg: 'bad', color: 'onAccent' } },
      }[kind]
  const labelSize = size === 'sm' ? (screen.narrow ? 11 : 12) : size === 'lg' ? 14 : 12
  const padX = words ? (size === 'sm' ? (screen.narrow ? 7 : 9) : s.control.pad) : 0
  return (
    <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : screen.narrow ? Math.max(high, 40) : high} pad={[padX, 0]} gap={size === 'sm' ? 5 : 7} justify="center" radius={0} borderW={1} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 13 : 15} stroke={1.6} />}
      {words && <Text size={labelSize} weight={600} upper track={0.6} lines={1}>{children}</Text>}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 13 : 15} stroke={1.6} />}
    </Row>
  )
}

export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle(), long = screen.narrow && (rest.placeholder ?? '').length > 24
  return (
    <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 34)} gap={screen.narrow ? 7 : 9} pad={[screen.narrow ? 8 : 10, rest.lines ? 8 : 0]} bg="bg" border="line" borderW={1} radius={0}>
      {icon ? <Icon name={icon} size={14} stroke={1.6} color="accent" /> : <Text size="xs" weight={700} color="accent">{'>'}</Text>}
      <Entry grow font={long ? 'condensed' : 'mono'} size={rest.size ?? (long ? 12 : undefined)} label={label ?? rest.placeholder} {...rest} />
      {end}
    </Row>
  )
}

export function Card({ children, onPress, hover, ...rest }) {
  return (
    <Col w="fill" gap={0} bg="surface" border="line" borderW={1} radius={0} onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} {...rest}>
      <Row w="fill" h={3} gap={0}>
        <Col w={22} h={3} bg="accent" />
        <Col grow h={1} bg="line" />
        <Col w={6} h={3} bg="accent/60" />
      </Row>
      <Col w="fill" gap={10} pad={14}>{children}</Col>
    </Col>
  )
}

export function Check({ checked, onChange, children, label, round, off, ...rest }) {
  return (
    <Row gap={10} minH={screen.narrow ? 42 : 24} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}>
      <Stack w={16} h={16} bg="bg" border={checked ? 'accent' : 'line'} borderW={1.4} align="center" justify="center">
        {checked && <Col w={8} h={8} bg="accent" />}
      </Stack>
      {children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}
    </Row>
  )
}

export function Switch({ checked, onChange, children, label, off }) {
  return (
    <Row gap={10} minH={screen.narrow ? 42 : 26} opacity={off ? 0.5 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}>
      <Row h={24} pad={[6, 0]} gap={6} bg={checked ? 'accent' : 'bg'} border={checked ? 'accent' : 'line'} borderW={1}>
        <Col w={6} h={10} bg={checked ? 'onAccent' : 'muted'} />
        <Text size="xs" weight={700} color={checked ? 'onAccent' : 'muted'} lines={1}>{checked ? 'ON' : 'OFF'}</Text>
      </Row>
      {typeof children === 'string' ? <Text>{children}</Text> : children}
    </Row>
  )
}

const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide, size = 'md' }) {
  const s = useStyle(), opts = options.map(optionOf), tight = screen.narrow && (opts.length > 2 || opts.some(o => (o.label ?? '').length > 12) || s.sizes.sm > 14)
  const high = (screen.narrow ? 42 : s.control.h) - (size === 'sm' && !screen.narrow ? 4 : 0)
  return (
    <Row w={wide ? 'fill' : 'hug'} h={high} gap={0} bg="bg" border="line" borderW={1} align="stretch">
      {opts.map((o, i) => {
        const on = o.value === value
        return (
          <Row key={o.value} grow={wide} justify="center" gap={tight ? 4 : 6} pad={[tight ? (opts.length > 2 ? 4 : 7) : 10, 0]} bg={on ? 'accent' : undefined} border={i ? 'line' : undefined} borders="l" label={o.label} onPress={() => onChange?.(o.value)}>
            {o.icon && <Icon name={o.icon} size={13} stroke={1.6} color={on ? 'onAccent' : 'muted'} />}
            {(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={on ? 700 : 400} lines={1} color={on ? 'onAccent' : 'muted'}>{o.label}</Text>}
          </Row>
        )
      })}
    </Row>
  )
}

export function Tabs({ value, options, onChange }) {
  return (
    <Row w="fill" gap={0} border="line" borders="b" wrap={screen.narrow}>
      {options.map(optionOf).map(o => {
        const on = o.value === value
        return (
          <Row key={o.value} h={34} pad={[12, 0]} bg={on ? 'raised' : undefined} border={on ? 'accent' : 'line/0'} borderW={2} borders="b" label={o.label} onPress={() => onChange?.(o.value)}>
            <Text size="sm" weight={on ? 700 : 400} upper track={0.8} color={on ? 'accent' : 'muted'} hover={{ color: 'text' }}>{o.label}</Text>
          </Row>
        )
      })}
    </Row>
  )
}

export function Progress({ value = 0, color = 'accent', h = 10 }) {
  const high = Math.max(10, h), at = Math.max(0, Math.min(1, value))
  return (
    <Draw w="fill" h={high}>
      {({ w }) => {
        const cells = Math.max(6, Math.floor(w / 8))
        return Array.from({ length: cells }, (_, i) => (
          <Rect key={i} x={i * 8} y={1} w={6} h={high - 2} fill={(i + 0.5) / cells <= at ? color : '#112530'} />
        ))
      }}
    </Draw>
  )
}

export function Badge({ tone, icon, children, color, ...rest }) {
  const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'
  return (
    <Row w="hug" h={20} pad={[6, 0]} gap={5} bg="bg" border={ink} borderW={1} {...rest}>
      {icon ? <Icon name={icon} size={11} color={ink} /> : <Col w={5} h={5} bg={ink} />}
      <Text size="xs" weight={700} upper track={0.4} color={ink} lines={1}>{children}</Text>
    </Row>
  )
}

// ---- custom Sidebar, Rail, PageSheet & Layout

export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={0} border="accent/60" borderW={1} /> }

export function Sidebar({ frame, w, lead }) {
  const { pages, chats, asks } = usePlaces()
  const buttons = useWindowButtons(lead ? 1 : 0)
  const at = frame.at
  return (
    <Col w={w} h="fill" gap={0} bg="surface" border="line" borderW={1} borders="r">
      <Row w="fill" h={44} gap={6} pad={[0, 8, 0, Math.max(10, buttons.w)]} bg="bg" border="line" borders="b">
        <Col w={6} h={6} bg="accent" />
        <Stack grow>
          <EnvironmentName onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')} />
          {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
        </Stack>
        <Button kind="quiet" size="sm" h={26} minW={26} icon="sidebar" label="Fold the sidebar" tip="Fold sidebar (mod+b)" onPress={() => frame.fold(true)} />
      </Row>
      <Row w="fill" h={32} gap={6} pad={[10, 0]} bg="raised/50" border="line" borders="b" label="Search" onPress={() => frame.setOver('search')} hover={{ bg: 'raised' }}>
        <Icon name="search" size={13} color="accent" />
        <Text size="xs" color="muted" grow lines={1}>CMD // SEARCH</Text>
        <Text size="xs" color="accent">{app.mac ? '⌘K' : '^K'}</Text>
      </Row>
      <Scroll w="fill" grow gap={2} pad={[8, 6]}>
        <SidebarRow icon="home" title="HOME" on={at === 'home'} onPress={() => frame.go('home')} />
        <SidebarRow icon="chat" title="CHATS" on={at === 'chat'} onPress={() => frame.go('chat', {})} />
        {asks > 0 && <SidebarRow icon="alert" title={`QUEUE (${asks})`} tone="warn" on={at === 'questions'} onPress={() => frame.go('questions')} />}
        {pages.length > 0 && (
          <SidebarSection title="MODULES">
            {pages.map((p, i) => <SidebarRow key={p.id} icon={p.icon ?? 'file'} title={p.title} on={at === p.id} end={<Text size="xs" color="muted">{String(i + 1).padStart(2, '0')}</Text>} onPress={() => frame.go(p.id)} />)}
          </SidebarSection>
        )}
        {!frame.listed && chats.length > 0 && (
          <SidebarSection title="STREAMS" action={<Button kind="quiet" size="sm" h={22} minW={22} icon="plus" label="New chat" onPress={frame.newChat} />}>
            {chats.slice(0, 8).map(c => <SidebarRow key={c.id} title={c.title || 'New chat'} on={at === 'chat' && frame.chat === c.id} end={<ChatState chat={c} />} onPress={() => frame.openChat(c.id)} />)}
          </SidebarSection>
        )}
      </Scroll>
      <Row w="fill" h={38} gap={4} pad={[8, 0]} bg="bg" border="line" borders="t">
        <SidebarRow icon="palette" title="STYLES" on={at === 'styles'} onPress={() => frame.go('styles')} />
        <Button kind="quiet" size="sm" h={28} minW={28} icon="settings" label="Settings" onPress={() => frame.go('settings')} />
      </Row>
    </Col>
  )
}

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return (
    <Row w="fill" minH={about ? 38 : 30} gap={8} pad={[0, 8, 0, 0]} bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} label={label ?? title} onPress={onPress}>
      <Col w={3} h="fill" bg={on ? 'accent' : 'line/0'} />
      {icon && <Icon name={icon} size={14} stroke={1.6} color={on ? 'accent' : 'muted'} />}
      <Col grow gap={0}>
        <Text size="xs" weight={on ? 700 : 400} lines={1} color={on ? 'accent' : tone ?? 'text'}>{title}</Text>
        {about && <Text size="xs" lines={1} color="muted">{about}</Text>}
      </Col>
      {end}
    </Row>
  )
}

export function SidebarSection({ title, action, children }) {
  return (
    <Col w="fill" gap={2} pad={[12, 0, 0, 0]}>
      <Row w="fill" h={24} gap={6} pad={[6, 0]}>
        <Text size="xs" weight={700} upper track={1.2} color="accent/80">{`// ${title}`}</Text>
        <Col grow h={1} bg="line" />
        {action}
      </Row>
      {children}
    </Col>
  )
}

export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 22, ...rest }) {
  const s = useStyle()
  return (
    <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [14, 16] : [26, 28])} {...rest}>
      <Col w="fill" maxW={maxW} gap={gap}>
        {(title || actions) && (
          <Col w="fill" gap={8} pad={[0, 0, 12, 0]} border="line" borders="b">
            <Row w="fill" gap={12} align="end" wrap={screen.narrow}>
              <Col grow gap={2} minW={160}>
                {title && <Text font="terminal" size={titleSize(s, title, actions ? 140 : 20)} leading={0.95} upper color="accent">{`[ ${title} ]`}</Text>}
                {about && <Text size="sm" color="muted" maxW={600}>{about}</Text>}
              </Col>
              {actions && <Row gap={6} wrap={screen.narrow}>{actions}</Row>}
            </Row>
          </Col>
        )}
        {children}
      </Col>
    </Col>
  )
}

export function Section({ title, action, children, gap = 12, ...rest }) {
  return (
    <Col w="fill" gap={gap} {...rest}>
      {(title || action) && (
        <Row w="fill" gap={8} align="center">
          <Col w={6} h={6} bg="accent" />
          {title && <Text font="terminal" size={22} leading={1} upper color="accent">{title}</Text>}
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
    <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 18, 14, 48, 14] : [28, 28, 68, 28]}>
      <Col w="fill" maxW={780} gap={28}>
        <Col w="fill" gap={10} pad={[0, 0, 12, 0]} border="accent/60" borders="b">
          {back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}
          <Row w="fill" gap={12} align="end" wrap={screen.narrow}>
            {mark}
            <Col grow gap={4} minW={160}>
              <Text font="terminal" size={titleSize(s, title, mark ? 80 : 20)} leading={0.95} upper color="accent">{`// ${title}`}</Text>
              {typeof about === 'string' ? <Text size="sm" color="muted" maxW={600}>{about}</Text> : about}
            </Col>
            {actions && <Row gap={6} wrap={screen.narrow}>{actions}</Row>}
          </Row>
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
    <Col w="fill" gap={0} border="line" borderW={1} bg="surface">
      {(title || action) && (
        <Row w="fill" minH={38} gap={10} pad={[12, 8]} bg="raised" border="accent/50" borders="b" wrap={screen.narrow}>
          <Col grow gap={2} minW={160}>
            {title && (
              <Row w="fill" gap={7} align="center">
                <Col w={6} h={6} bg="accent" />
                <Text size="sm" weight={700} upper track={0.8} color="accent">{title}</Text>
              </Row>
            )}
            {about && <Text size="xs" color="muted">{about}</Text>}
          </Col>
          {action}
        </Row>
      )}
      <Col w="fill" gap={0} pad={plain ? 12 : 0}>
        {plain ? children : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line/70' : undefined} borders="t">{r}</Col>)}
      </Col>
    </Col>
  )
}

export function SettingsLink({ section: x, on, needs, onPress }) {
  const s = useStyle()
  return (
    <Col w="fill" pad={x.group ? [12, 0, 0, 0] : 0}>
      <Row w="fill" h={s.control.h} gap={8} pad={[0, 10, 0, 0]} bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} onPress={onPress} label={`${x.title}${needs ? `, ${needs} need you` : ''}`}>
        <Col w={3} h="fill" bg={on ? 'accent' : 'line/0'} />
        <Icon name={x.icon} size={14} color={on ? 'accent' : 'muted'} />
        <Text grow lines={1} size="xs" weight={on ? 700 : 400} upper track={0.6} color={on ? 'accent' : 'muted'}>{x.title}</Text>
        {needs > 0 && <Text size="xs" weight={700} color="warn">{`[${needs}]`}</Text>}
      </Row>
    </Col>
  )
}

// ---- home and chats

export function AskBox({ words, onChange, onSend }) {
  const phone = screen.narrow
  return (
    <Col w="fill" gap={0} bg="surface" border="accent" borderW={1}>
      <Row w="fill" h={24} pad={[10, 0]} gap={8} bg="raised" border="line" borders="b">
        <Col w={6} h={6} bg="accent" />
        <Text size="xs" weight={700} upper track={1} color="accent" grow lines={1}>INPUT_BUFFER // PROMPT</Text>
        <Text size="xs" color="muted">READY</Text>
      </Row>
      <Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 14 : 15} pad={[12, 12, 6, 12]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={onChange} onEnter={onSend} />
      <Row w="fill" gap={8} pad={[6, 10, 10, 12]} border="line/60" borders="t">
        <Row grow>{!phone && <Text size="xs" color="muted" lines={1}>RET: SEND · SHIFT+RET: NEWLINE</Text>}</Row>
        <PasteButton kind="quiet" />
        <Button kind="primary" iconEnd="arrow-up" off={!words.trim()} onPress={onSend}>Exec</Button>
      </Row>
    </Col>
  )
}

export function HomeSection({ title, action, children, gap = 12 }) {
  return <Section title={title} action={action} gap={gap}>{children}</Section>
}

export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 1 : w > 600 ? 2 : 1, gap = phone ? 12 : 16
  const each = Math.floor((w - gap * (cols - 1)) / cols)
  return (
    <HomeSection title="Active Channels" gap={14}>
      <Grid w="fill" cols={cols} gap={[gap, 14]}>
        {pages.slice(0, phone ? 4 : 6).map((p, i) => {
          const picW = each - 18, picH = Math.round(picW * (phone ? 0.5 : 0.56))
          return (
            <Col key={p.id} w={each} gap={0} bg="surface" border="line" hover={{ border: 'accent' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}>
              <Row w="fill" h={24} pad={[9, 0]} gap={8} bg="raised" border="line" borders="b">
                <Text size="xs" weight={700} color="accent">{`CH-${String(i + 1).padStart(2, '0')}`}</Text>
                <Text size="xs" weight={600} lines={1} grow color="text">{p.title}</Text>
                <Text size="xs" color="muted">{ago(p.opened_ms)}</Text>
              </Row>
              <Col w="fill" pad={8}>
                <Stack w={picW} h={picH}>
                  <Picture of={p} w={picW} h={picH} view={[960, 540]} />
                  <Reticle w={picW} h={picH} />
                </Stack>
              </Col>
            </Col>
          )
        })}
      </Grid>
    </HomeSection>
  )
}

export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 14 : 36, w = Math.min(1080, screen.width - 2 * pad)
  const split = w >= 860, side = 324, left = split ? w - side - 36 : w
  const now_ = (h.asks.length > 0 || h.working.length > 0 || h.trouble.length > 0) && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />
  const recent = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  return (
    <Stack w="fill" bg="bg" clip>
      <ScanField w={screen.width} h={phone ? 260 : 320} />
      <Col w="fill" align="center" pad={[phone ? 20 : 38, pad, 56, pad]}>
        <Col w={w} gap={phone ? 24 : 34}>
          <Col w="fill" gap={phone ? 12 : 16}>
            <Row w="fill" gap={10} pad={[8, 6]} bg="surface" border="line">
              <Col w={7} h={7} bg="accent" />
              <Text size="xs" weight={700} color="accent" lines={1} grow>{`SYS://VAMPI · ${h.pages.length} MOD · ${h.chats.length + h.working.length} LOG`}</Text>
              <Text size="xs" color="muted" lines={1}>{clock(now())}</Text>
            </Row>
            <Text font="terminal" size={phone ? 38 : 'hero'} leading={0.95} upper color="text">What do you want to make?</Text>
            {h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}
            <SyncBanner conflicts={h.conflicts} pending={h.pending} />
            <QuickActions />
          </Col>
          {h.pages.length < 3 && <Start onPick={h.able ? h.setWords : undefined} w={w} />}
          {split ? (h.pages.length > 0 || now_ || recent) && (
            <Row w="fill" gap={36} align="start">
              <Col w={left}>{h.pages.length > 0 && <RecentPages pages={h.pages} w={left} />}</Col>
              <Col w={side} gap={28}>{now_}{recent}</Col>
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
      <Col w="hug" maxW={docked || screen.narrow ? '90%' : 580} gap={4} pad={[12, 9]} bg="raised" border="accent" borderW={1}>
        <Text size="xs" weight={700} color="accent" upper track={0.8}>{'TX › USER'}</Text>
        <Text select color="text">{message.text ?? ''}</Text>
      </Col>
      {last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}
    </Col>
  )
}

export function Answer({ message }) {
  return (
    <Col w="fill" pad={[4, 0, 4, 12]} gap={6} border="line" borderW={2} borders="l">
      <Text size="xs" weight={700} color="muted" upper track={0.8}>{'RX // SYSTEM'}</Text>
      <Markdown w="fill" text={message.text ?? ''} />
      {message.status === 'stopped' && <Text size="xs" color="warn">SIGNAL INTERRUPTED BY OPERATOR</Text>}
    </Col>
  )
}

export function ChatRow({ chat, on, tall, onOpen, onMore }) {
  const about = tall ? chat.match || chat.page_title : ''
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 0]} gap={8} bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} label={chat.title || 'New chat'} onPress={onOpen}>
      <Col w={3} h="fill" bg={on ? 'accent' : 'line/0'} />
      <Col grow gap={0}>
        <Text lines={1} size="xs" weight={on || chat.unread ? 700 : 400} color={on || chat.unread ? 'accent' : 'text'}>{chat.title || 'New chat'}</Text>
        {about && <Text size="xs" color="muted" lines={1}>{about}</Text>}
      </Col>
      <ChatState chat={chat} />
      <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 26} minW={screen.narrow ? 40 : 26} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} />
    </Row>
  )
}
