// Brown, orange and cream. Five stripes run up beside the places, turn the corner and go on over the page.
import { useHome, SetUp, Start, NowRow } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { Cover } from 'screens/library'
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
  title: 'Seventies', about: 'Brown, orange and cream stripes with fat round letters', dark: false,
  colors: { bg: '#fbecca', surface: '#fff7e2', raised: '#f4d9a2', line: '#dcb36c', text: '#42200f', muted: '#744021', accent: '#ab3508', onAccent: '#fff7e2', good: '#4d5c12', warn: '#8a4700', bad: '#a3160f' },
  fonts: { body: 'geo', title: 'rounded' }, sizes: { xs: 13, sm: 14, md: 15, lg: 19, xl: 26, title: 38, hero: 78 }, weights: { title: 800, label: 600 },
  radius: { control: 14, card: 22, pill: 99 }, control: { h: 40, touch: 48, pad: 19 }, card: { bg: 'surface', border: null, pad: 20, shadow: null }, line: 2,
  shadow: { card: null, pop: { y: 12, blur: 34, color: '#42200f66' } }, chart: ['#b43a0a', '#eda02a', '#42200f', '#e8732e', '#7c7a1e', '#c98a4a'], motion: 'springy',
}
const BROWN = '#42200f', RUST = '#a8330a', ORANGE = '#e8732e', GOLD = '#f0aa33', CREAM = '#fbecca', BANDS = [RUST, ORANGE, GOLD, CREAM]
const Fat = ({ children, size = 20, ...rest }) => <Text font="rounded" weight={900} size={size} leading={1.02} track={size > 30 ? -1.2 : -0.2} {...rest}>{children}</Text>
// Stripes that lie flat, one on another.
const Stripes = ({ h = 4 }) => <Col w="fill" gap={0}>{[RUST, ORANGE, GOLD].map(c => <Col key={c} w="fill" h={h} bg={c} />)}</Col>
const Bars = ({ h = 20 }) => <Row gap={3} h={h}>{[RUST, ORANGE, GOLD].map((c, i) => <Col key={c} w={6} h={h - i * 5} radius={3} bg={c} />)}</Row>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 14 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { bg: 'text' } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'text', borderW: 2, hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', borderW: 2, hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 14 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={99} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={17} stroke={2.4} />}{words && <Text font="rounded" size={{ sm: 14, md: 16, lg: 21 }[size]} weight={800} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} stroke={2.4} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 42)} gap={10} pad={[16, rest.lines ? 11 : 0]} bg="surface" border="text" borderW={2} radius={rest.lines ? 18 : 24}>{icon && <Icon name={icon} size={17} stroke={2.4} color="accent" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, border, ...rest }) { return <Col w="fill" gap={10} pad={19} radius={22} bg="surface" border={border} borderW={border ? 3 : undefined} onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 44 : 32} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={26} h={26}><Circle cx={13} cy={13} r={12} fill={checked ? 'accent' : 'surface'} stroke={checked ? 'accent' : 'text'} strokeW={2} />{checked && <><Circle cx={13} cy={13} r={7.6} fill={GOLD} /><Circle cx={13} cy={13} r={3.6} fill={BROWN} /></>}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 44 : 32} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={58} h={32} radius={16} bg={checked ? 'accent' : 'muted'} motion="smooth"><Col x={checked ? 29 : 3} y={3} w={26} h={26} radius={13} bg={checked ? GOLD : 'surface'} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 48 : 40} pad={4} gap={2} radius={99} bg="raised">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 15, 0]} radius={99} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'line' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={16} stroke={2.4} color={on ? 'bg' : 'text'} />}{(o.label || !o.icon) && <Text font="rounded" size={15} weight={800} lines={1} color={on ? 'bg' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={22}>{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} gap={6} label={o.label} onPress={() => onChange?.(o.value)}><Fat size={19} color={on ? 'text' : 'muted'}>{o.label}</Fat><Col h={12} w="fill">{on && <Stripes />}</Col></Col> })}</Row> }
export function Progress({ value = 0, color, h = 15 }) { const at = Math.max(0, Math.min(1, value)), high = Math.max(12, h); return <Draw w="fill" h={high}>{({ w }) => <><Rect x={0} y={0} w={w} h={high} r={high / 2} fill="raised" />{at > 0 && (color ? [color] : [RUST, ORANGE, GOLD]).map((c, i, l) => <Rect key={c} x={0} y={i * high / l.length / 2} w={Math.max(high, w * at) - i * high / 2.4} h={high - i * high / l.length} r={(high - i * high / l.length) / 2} fill={c} />)}</>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'text'; return <Row w="hug" h={26} gap={6} pad={[11, 0]} radius={99} bg={ink} {...rest}>{icon && <Icon name={icon} size={13} stroke={2.4} color="surface" />}<Text font="rounded" size={13} weight={800} color="surface" lines={1}>{children}</Text></Row> }
// Page titles are larger than the title of a small form.
const loud = s => ({ ...s, sizes: { ...s.sizes, title: Math.round(s.sizes.title * 1.2) } })
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 26, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [38, 34])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} align="end" wrap={screen.narrow}><Col grow gap={6} minW={180}>{title && <Fat size={titleSize(loud(s), title, actions ? 130 : 0)}>{title}</Fat>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={36} gap={11}>{title && <Bars />}{title && <Fat size={23} grow>{title}</Fat>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [38, 32, 72, 32]}><Col w="fill" maxW={740} gap={34}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Fat grow size={titleSize(loud(s), title, mark ? 72 : 0)}>{title}</Fat>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={13}>{(title || action) && <Row w="fill" gap={12}>{title && <Bars />}<Col grow gap={3}>{title && <Fat size={23}>{title}</Fat>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" gap={0} radius={22} bg="surface" clip>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'raised' : undefined} borderW={2} borders="t">{r}</Col>)}</Col>}</Col>
}

// ---- the frame: stripes round the corner of the page

function Place({ icon, title, on, mark, slim, h, onPress }) {
  return <Row w={slim ? 48 : 'fill'} h={h} gap={12} justify={slim ? 'center' : 'start'} pad={[slim ? 0 : 15, 0]} radius={99} bg={on ? GOLD : undefined} hover={on ? undefined : { bg: '#6b3417' }} label={title} tip={slim ? title : undefined} onPress={onPress}><Icon name={icon} size={18} stroke={2.4} color={on ? BROWN : GOLD} />{!slim && <Fat size={17} lines={1} grow color={on ? BROWN : CREAM}>{title}</Fat>}{mark && <Col w={10} h={10} radius={5} bg={on ? RUST : mark} />}</Row>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names` }])
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, H = screen.height, slim = frame.slim, side = slim ? 72 : 224, b = 11, turn = 96, in_ = b * 4, dock = frame.docked ? Math.min(390, Math.round(W * 0.33)) : 0, w = W - side - in_ - dock, h = Math.max(32, Math.min(44, Math.floor((H - 170) / (pages.length + 6))))
  const place = (id, icon, title, mark) => <Place key={id} icon={icon} title={title} mark={mark} slim={slim} h={h} on={frame.at === id} onPress={() => frame.go(id, {})} />, tool = (icon, label, go) => <Stack w={46} h={44} radius={22} align="center" justify="center" hover={{ bg: '#6b3417' }} label={label} tip={label} onPress={go}><Icon name={icon} size={18} stroke={2.4} color={CREAM} /></Stack>
  return (
    <Stack w="fill" h="fill" bg={BROWN}>
      {BANDS.map((c, i) => <Col key={c} x={side + i * b} y={(i + 1) * b} w={W - side - i * b} h={H - (i + 1) * b} radius={[turn - i * b, 0, 0, 0]} bg={i === 3 ? 'bg' : c} />)}
      <Row x={0} y={0} w={W} h={H} gap={0} align="stretch">
        <Col w={side} h="fill" gap={12} pad={[18, 12, 14, 12]}>
          <Stack w="fill"><Row w="fill" h={48} gap={11} pad={[slim ? 13 : 12, 0]} radius={99} hover={{ bg: '#6b3417' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={22} color={ORANGE} />{!slim && <Fat size={26} lines={1} color={CREAM}>{here?.env_name ?? 'Vampi'}</Fat>}{here && here.link !== 'online' && <Dot tone="warn" size={9} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
          <Scroll w="fill" h="fill" gap={2}>{place('home', 'home', 'Home')}{place('library', 'grid', 'Library')}{place('chat', 'chat', 'Chats', waits && ORANGE)}<Col h={9} />{pages.map(p => place(p.id, p.icon ?? 'file', p.title, p.broken && '#ff9a80'))}<Col h={9} />{place('styles', 'palette', 'Styles')}{place('settings', 'settings', 'Settings')}</Scroll>
          <Row w="fill" gap={2} wrap={slim} justify="between">{tool('search', 'Search', () => frame.setOver('search'))}{tool('plus', 'New chat', frame.newChat)}{tool('undo', 'Undo the last change', () => app.do('undo'))}{tool('sidebar', slim ? 'Show the names' : 'Hide the names', () => frame.fold(!slim))}</Row>
        </Col>
        <Col w={w + in_} h="fill" gap={0} pad={[b * 4, 0, 0, b * 3]}>
          <Row w="fill" h={56} gap={6} pad={[0, 16, 0, 46]}><Stack w="hug"><Row h={40} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Fat size={21} lines={1}>{frame.title}</Fat><Icon name="chevron-down" size={15} stroke={3} color="accent" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />{busy && <Spinner size={16} color="accent" />}{asks > 0 && <Button size="sm" kind="primary" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}</Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w + b} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 10, 12, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col>
        {dock > 0 && <Col w={dock} h="fill" gap={0} pad={[b * 4, 14, 14, 0]}><Col w="fill" h="fill" gap={0} radius={26} bg="surface" clip><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col></Col>}
      </Row>
    </Stack>
  )
}
export function PhoneTop({ frame }) { return <Col w="fill" gap={0} bg={BROWN}><Row w="fill" h={56} pad={[0, 4, 0, 18]}><Stack grow><Row h={52} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Fat size={25} lines={1} color={CREAM}>{frame.title}</Fat><Icon name="chevron-down" size={16} stroke={3} color={GOLD} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={21} stroke={2.6} color={GOLD} /></Stack></Row><Stripes h={5} /></Col> }
export function PhoneTab({ icon, title, on, dot, onPress }) { return <Col grow h="fill" gap={3} align="center" justify="center" bg={BROWN} label={title} onPress={onPress}><Stack w={58} h={32} radius={16} align="center" justify="center" bg={on ? GOLD : undefined} motion="smooth"><Icon name={icon} size={19} stroke={2.4} color={on ? BROWN : CREAM} />{dot && <Col x={40} y={2} w={10} h={10} radius={5} bg={on ? RUST : ORANGE} />}</Stack><Text font="rounded" size="xs" weight={800} lines={1} color={on ? GOLD : CREAM}>{title}</Text></Col> }
export function BrowseTile({ icon, title, onPress }) { return <Row w="fill" h={64} gap={12} pad={[18, 0]} radius={32} bg={{ library: GOLD, settings: GOLD }[title.toLowerCase()] ?? '#f08a45'} color={BROWN} label={title} onPress={onPress}><Icon name={icon} size={20} stroke={2.4} color={BROWN} /><Fat size={19} color={BROWN}>{title}</Fat></Row> }

// ---- home: the stripes sweep under the question and up the wall

function Sweep({ w, h }) {
  const phone = screen.narrow, t = phone ? 13 : 21, q = phone ? 8 : 14, r = h * 0.6, cx = w - r - (phone ? 22 : 74), cy = h - r - t / 2, top = q + t * 3.5
  return <Draw x={0} y={0} w={w} h={h}>{[BROWN, RUST, ORANGE, GOLD].map((c, i) => { const a = r - i * t, b = q + i * t; return <Path key={c} d={`M0 ${cy + a}H${cx}A${a} ${a} 0 0 0 ${cx + a} ${cy}V${top}A${b} ${b} 0 0 1 ${cx + r + q} ${top - b}H${w}`} stroke={c} strokeW={t + 0.6} /> })}{w > 700 && <Circle cx={cx + r - t * 4 - 62} cy={cy - 22} r={32} fill={ORANGE} />}</Draw>
}
const PANELS = [[RUST, '#fff7e2'], [GOLD, BROWN], [BROWN, CREAM], ['#f08a45', BROWN]]
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - pad * 2), high = phone ? 236 : 292, cols = phone ? 2 : w > 860 ? 4 : 3, gap = phone ? 12 : 16, each = Math.floor((w - gap * (cols - 1)) / cols), split = w > 780, more = [...working, ...chats].slice(0, 5)
  return (
    <Col w="fill" align="center" gap={phone ? 24 : 32} pad={[0, 0, 60, 0]}>
      <Stack w="fill" h={high}><Sweep w={screen.width} h={high} /><Col x={(screen.width - w) / 2} y={phone ? 22 : 24} w={phone ? w * 0.72 : w * 0.62}><Fat size={phone ? 42 : Math.min(74, w * 0.075)} leading={0.95}>What do you want to make?</Fat></Col></Stack>
      <Col w={w} gap={phone ? 32 : 38}>
        {able ? <Row w="fill" gap={12} pad={[10, 10, 10, 24]} align="end" radius={34} bg="surface" border="text" borderW={3}><Col grow pad={[0, 9]}><Entry w="fill" lines={2} focus={!phone} size={phone ? 17 : 19} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Button kind="primary" size="lg" onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />}
        {!pages.length && <Start onPick={able && setWords} w={w} />}
        {pages.length > 0 && <Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, 8).map((p, i) => { const [bg, ink] = PANELS[(i + Math.floor(i / cols)) % 4]; return <Col key={p.id} w={each} gap={10} pad={12} radius={26} bg={bg} hover={{ y: -3 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Preview page={p.path ?? ''} w={each - 24} h={Math.round(each * 0.56)} view={phone ? [390, Math.round(390 * each * 0.56 / (each - 24))] : [860, Math.round(860 * each * 0.56 / (each - 24))]} radius={17} label={p.title}><Cover look={p.look} name={p.title} w={each - 24} h={Math.round(each * 0.56)} /></Preview><Col w="fill" gap={2} pad={[5, 2]}><Fat size={phone ? 17 : 19} lines={1} color={ink}>{p.title}</Fat><Text size="xs" color={ink}>{ago(p.opened_ms)}</Text></Col></Col> })}</Grid>}
        <Row w="fill" gap={32} align="start" wrap={!split}>
          {(asks.length > 0 || trouble.length > 0) && <Col grow minW={280}><Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length}`}</Button>}>{asks[0] && <Card border="accent"><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={17} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section></Col>}
          {more.length > 0 && <Col grow minW={280}><Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Col w="fill" gap={0} pad={8} radius={22} bg="surface">{more.map(c => <Row key={c.id} w="fill" h={phone ? 52 : 44} gap={12} pad={[13, 0]} radius={16} hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Text size="sm" weight={600} lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Col></Section></Col>}
        </Row>
      </Col>
    </Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '86%' : 580} gap={0} radius={[24, 24, 6, 24]} bg={BROWN} clip><Col w="fill" pad={[19, 13]}><Text select color={CREAM}>{message.text}</Text></Col><Stripes h={3} /></Col></Row> }
