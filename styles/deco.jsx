// Black, brass and one green enamel. Everything stands on an axis: the name in the middle, what there is on both sides of it.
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
  title: 'Deco', about: 'Black, brass and fans, set on an axis in tall thin capitals', dark: true,
  colors: { bg: '#0e0d0b', surface: '#161410', raised: '#262117', line: '#5d4c29', text: '#f4ead4', muted: '#bfb08f', accent: '#dcb765', onAccent: '#15110a', good: '#8fcaa8', warn: '#f3c879', bad: '#f29a86' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { xs: 13, sm: 15, md: 17, lg: 20, xl: 26, title: 50, hero: 84 }, weights: { title: 600, label: 500 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'line', pad: 20, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 10, blur: 24, color: '#00000099' } }, chart: ['accent', '#5fae9b', '#f4ead4', '#c9784e', '#8f8157', '#9fb6c4'], motion: 'smooth',
}
const ENAMEL = '#0f332d'
const spot = (cx, cy, r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
// Wedges between two radii, `n` of them from one angle to another: a fan, or the rays behind a name.
const rays = (cx, cy, r0, r1, n, from = Math.PI, to = 2 * Math.PI, part = 0.5) => Array.from({ length: n }, (_, i) => { const s = (to - from) / n, a = from + s * (i + (1 - part) / 2), b = a + s * part; return `M${spot(cx, cy, r0, a)}L${spot(cx, cy, r1, a)}L${spot(cx, cy, r1, b)}L${spot(cx, cy, r0, b)}Z` }).join('')
function Fan({ w, h, n = 17 }) {
  const c = w / 2, r = Math.min(w / 2, h)
  return <Draw w={w} h={h}><Path d={rays(c, h, r * 0.34, r * 0.94, n)} fill="accent" /><Arc cx={c} cy={h} r={r - 1} from={180} to={360} stroke="accent" strokeW={1.5} /><Arc cx={c} cy={h} r={r * 0.28} from={180} to={360} stroke="accent" strokeW={1.5} /><Path d={rays(c, h, 0, r * 0.2, 5)} fill="accent" /></Draw>
}
const Gem = ({ size = 9, color = 'accent', hollow }) => <Draw w={size} h={size}><Path d={`M${size / 2} 0.7L${size - 0.7} ${size / 2}L${size / 2} ${size - 0.7}L0.7 ${size / 2}Z`} fill={hollow ? undefined : color} stroke={color} strokeW={1.2} /></Draw>
const Caps = ({ children, size = 15, color, weight = 500, track = 2, lines = 1, ...rest }) => <Text upper size={size} weight={weight} track={track} lines={lines} color={color} {...rest}>{children}</Text>
// A line that stops for a word in the middle of it.
const Between = ({ children }) => <Row w="fill" gap={14}><Col grow h={3} border="line" borders="tb" /><Gem size={8} />{children}<Gem size={8} /><Col grow h={3} border="line" borders="tb" /></Row>
// Corners cut in steps, and a second line inside the first.
function Steps({ fill = 'surface' }) {
  return <Draw x={0} y={0} w="fill" h="fill">{({ w, h }) => { const run = (o, s) => `M${o + 2 * s} ${o}H${w - o - 2 * s}V${o + s}H${w - o - s}V${o + 2 * s}H${w - o}V${h - o - 2 * s}H${w - o - s}V${h - o - s}H${w - o - 2 * s}V${h - o}H${o + 2 * s}V${h - o - s}H${o + s}V${h - o - 2 * s}H${o}V${o + 2 * s}H${o + s}V${o + s}H${o + 2 * s}Z`; return <><Path d={run(1, 7)} fill={fill} stroke="accent" strokeW={1.5} /><Path d={run(6, 7)} stroke="line" strokeW={1} /></> }}</Draw>
}

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { border: 'line', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { bg: 'text', color: 'bg' } }, plain: { color: 'text', border: 'accent', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { border: 'accent' } }, quiet: { color: 'text', hover: { bg: 'raised', color: 'accent' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/15' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (kind === 'quiet' ? 10 : size === 'sm' ? 14 : s.control.pad) : 0, 0]} gap={9} justify="center" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.3} />}{words && <Text upper size={size === 'lg' ? 'md' : 'sm'} weight={500} track={1.4} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.3} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 40)} gap={10} pad={[12, rest.lines ? 9 : 0]} bg="surface" border="accent" borders="tb">{icon && <Icon name={icon} size={16} stroke={1.3} color="accent" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, pad = 18, gap = 10, ...rest }) { return <Col w="fill" pad={4} bg="surface" border="line" onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} {...rest}><Col w="fill" gap={gap} pad={Math.max(4, (typeof pad === 'number' ? pad : 18) - 4)} border="line">{children}</Col></Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={22} h={22}><Path d="M11 1L21 11L11 21L1 11Z" stroke="accent" strokeW={1.4} />{checked && <Path d="M11 5.4L16.6 11L11 16.6L5.4 11Z" fill="accent" />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={14} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={54} h={24}><Col x={0} y={4} w={54} h={16} bg={checked ? 'accent/35' : 'raised'} border="accent" /><Col x={checked ? 31 : 0} y={0} w={24} h={24} motion="smooth"><Draw w={24} h={24}><Path d="M12 1L23 12L12 23L1 12Z" fill={checked ? 'accent' : 'bg'} stroke="accent" strokeW={1.4} /></Draw></Col></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 34} gap={0} border="accent" borders="tb">{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 14, 0]} bg={on ? 'text' : undefined} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} stroke={1.4} color={on ? 'surface' : 'muted'} />}{(o.label || !o.icon) && <Caps size={14} track={tight ? 0.4 : 1.2} color={on ? 'surface' : 'text'}>{o.label}</Caps>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={6} justify="center" border="line" borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} align="center" gap={7} pad={[9, 14, 0, 14]} label={o.label} onPress={() => onChange?.(o.value)}><Caps color={on ? 'accent' : 'muted'} hover={{ color: 'text' }}>{o.label}</Caps><Col w={32} h={4} bg={on ? 'accent' : 'accent/0'} /></Col> })}</Row> }
export function Progress({ value = 0, color = 'accent', h = 9 }) { const high = Math.max(9, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => <><Rect x={0.5} y={0.5} w={w - 1} h={high - 1} stroke="line" strokeW={1} /><Rect x={3} y={3} w={(w - 6) * at} h={high - 6} fill={color} /></>}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={24} gap={7} pad={[4, 0]} {...rest}>{icon ? <Icon name={icon} size={12} color={ink} /> : <Gem size={7} color={ink} />}<Caps size={13} track={1.4} color={ink}>{children}</Caps></Row> }
export function Page({ title, about, actions, children, maxW = 1060, pad, gap = 28, ...rest }) {
  const s = useStyle()
  return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [18, 24] : [36, 34])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Col w="fill" align="center" gap={12}>{title && <Text upper align="center" size={titleSize(s, title)} weight={300} track={screen.narrow ? 3 : 7} leading={1.05}>{title}</Text>}<Between>{about ? <Text color="muted" align="center" maxW={screen.narrow ? 230 : 520}>{about}</Text> : <Gem size={11} hollow />}</Between>{actions && <Row gap={10} wrap justify="center">{actions}</Row>}</Col>}{children}</Col></Col>
}
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={12}>{title && <Caps size={18} track={3}>{title}</Caps>}<Col grow h={3} border="line" borders="tb" />{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [34, 32, 72, 32]}><Col w="fill" maxW={740} gap={36}><Col w="fill" gap={14} align="center">{back && <Row w="fill"><SettingsBack onPress={onBack}>{back}</SettingsBack></Row>}{mark}<Text upper align="center" size={titleSize(s, title)} weight={300} track={screen.narrow ? 3 : 7} leading={1.05}>{title}</Text><Between><Gem size={11} hollow /></Between>{typeof about === 'string' ? <Text color="muted" align="center" maxW={540}>{about}</Text> : about}{actions && <Row w="fill" justify="center" gap={6}>{actions}</Row>}</Col>{children}</Col></Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={12}>{title && <Between><Caps size={18} track={3} weight={400}>{title}</Caps></Between>}{about && <Text size="sm" color="muted" align="center" w="fill">{about}</Text>}{action && <Row w="fill" justify="center"><Row w="hug">{action}</Row></Row>}{plain ? children : <Col w="fill" bg="surface" border="accent" borders="tb">{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Col>}</Col>
}

// ---- the frame: the name in the middle of the top, rays behind it, places on its left and right

const Wing = ({ title, on, mark, label, onPress }) => <Col h="fill" align="center" justify="center" gap={5} pad={[9, 4, 0, 4]} label={label ?? title} onPress={onPress}><Row gap={6}><Caps size={16} track={2.4} color={on ? 'accent' : 'text'} hover={{ color: 'accent' }}>{title}</Caps>{mark && <Gem size={8} color="warn" />}</Row><Col w={26} h={3} bg={on ? 'accent' : 'accent/0'} /></Col>
function Name({ frame, w, h }) {
  const here = useRecord('session', 'this')
  return <Stack w={w} h={h}><Row w={w} h={h} gap={11} justify="center" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} /><Caps size={27} track={6} weight={400} maxW={w - 60}>{here?.env_name ?? 'Vampi'}</Caps>{here && here.link !== 'online' && <Gem size={9} color="warn" />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the names of the pages` }])
  const { pages, waits, busy, asks } = usePlaces(), W = screen.width, dock = frame.docked ? Math.min(400, Math.round(W * 0.34)) : 0, w = W - 40 - (dock ? dock + 14 : 0), high = 70, name = 250, tight = W < 1000
  const go = (id, title, mark) => <Wing title={title} on={frame.at === id} mark={mark} onPress={() => frame.go(id, {})} />, room = pages.reduce((n, p) => n + p.title.length * 9.4 + 46, 0) < W - 60
  const strip = pages.map((p, i) => <Fragment key={p.id}>{i > 0 && <Gem size={6} color="line" />}<Row h={36} gap={6} pad={[14, 0]} label={p.title} onPress={() => frame.go(p.id)}><Caps size={15} track={1.2} color={frame.at === p.id ? 'accent' : p.broken ? 'bad' : 'muted'} hover={{ color: 'text' }}>{p.title}</Caps></Row></Fragment>)
  return (
    <Col w="fill" h="fill" gap={0} align="center">
      <Stack w="fill" h={high}>
        <Draw x={0} y={0} w={W} h={high} bg={ENAMEL}><Path d={rays(W / 2, high + 6, 124, W, 40, Math.PI, 2 * Math.PI, 0.22)} fill="#1b4f45" /><Path d={rays(W / 2, high + 6, 0, 132, 1, Math.PI, 2 * Math.PI, 1)} fill={ENAMEL} /><Rect x={0} y={high - 4} w={W} h={1.5} fill="accent" /><Rect x={0} y={high - 1} w={W} h={1} fill="accent" /></Draw>
        <Row w={W} h={high - 4} gap={0} color="#f4ead4"><Row grow h="fill" gap={tight ? 16 : 34} justify="end" pad={[tight ? 8 : 26, 0]}>{go('home', 'Home')}{go('library', 'Library')}{go('chat', 'Chats', waits)}</Row><Name frame={frame} w={name} h={high - 4} /><Row grow h="fill" gap={tight ? 16 : 34} pad={[tight ? 8 : 26, 0]}>{go('styles', 'Styles')}{go('settings', 'Settings')}<Wing title="Search" onPress={() => frame.setOver('search')} /></Row></Row>
      </Stack>
      {!frame.slim && pages.length > 0 && (room ? <Row w="fill" h={38} justify="center" gap={0}>{strip}</Row> : <Scroll dir="x" w="fill" h={38} align="center" gap={0} pad={[16, 0]}>{strip}</Scroll>)}
      <Row w={W - 40} h="fill" gap={14} align="stretch" pad={[0, frame.slim ? 16 : 0, 16, 0]}>
        <Col w={w} h="fill" gap={0} border="accent">
          <Row w="fill" h={42} gap={0} pad={[8, 0]} border="line" borders="b">
            <Row grow gap={2}><Button kind="quiet" size="sm" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button><Button kind="quiet" size="sm" label="Undo the last change" onPress={() => app.do('undo')}>Undo</Button>{frame.slim && <Button kind="quiet" size="sm" label="Show the names of the pages" onPress={() => frame.fold(false)}>Pages</Button>}</Row>
            <Stack w="hug"><Row h={36} gap={10} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Gem size={7} /><Caps size={17} track={3}>{frame.title}</Caps><Gem size={7} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
            <Row grow gap={2} justify="end">{busy && <Spinner size={14} color="accent" />}{asks > 0 && <Button kind="quiet" size="sm" color="warn" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question' : `${asks} questions`}</Button>}{frame.at !== 'chat' && <Button kind="quiet" size="sm" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat}>{frame.docked ? 'Hide chat' : 'Chat'}</Button>}</Row>
          </Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w - 2} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 8, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col>
        {dock > 0 && <Col w={dock} h="fill" gap={0} border="accent"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
    </Col>
  )
}
export function PhoneTop({ frame }) {
  return <Row w="fill" h={56} gap={0} pad={[4, 0]} bg={ENAMEL} color="#f4ead4" border="accent" borderW={2} borders="b"><Stack w={48} h={48} align="center" justify="center" label="Undo the last change" onPress={() => app.do('undo')}><Icon name="undo" size={18} stroke={1.3} /></Stack><Row grow justify="center"><Stack w="hug"><Row h={48} gap={10} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Gem size={7} /><Caps size={19} track={3} maxW={screen.width - 170}>{frame.title}</Caps><Gem size={7} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack></Row><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={19} stroke={1.3} /></Stack></Row>
}
export function PhoneTab({ title, on, dot, onPress }) {
  const w = Math.floor(screen.width / 4)
  return <Stack grow h="fill" align="center" label={title} onPress={onPress}><Draw w={w} h={58} x={0} y={0}>{on && <Path d={rays(w / 2, 58, 5, 17, 9)} fill="accent" />}<Rect x={0} y={0} w={w} h={on ? 3 : 1} fill={on ? 'accent' : 'line'} /></Draw><Row w="fill" h={58} justify="center" gap={5} pad={[0, 0, 12, 0]}><Caps size={14} track={1.4} color={on ? 'accent' : 'text'}>{title}</Caps>{dot && <Gem size={7} color={dot} />}</Row></Stack>
}
export function BrowseTile({ title, onPress }) { return <Stack w="fill" h={56} align="center" justify="center" label={title} onPress={onPress}><Steps /><Caps size={17} track={2.4}>{title}</Caps></Stack> }
export function BrowseRow({ page, on, onPress }) { return <Row w="fill" minH={56} gap={14} border="line" borders="b" label={page.title} onPress={onPress}><Gem size={9} hollow={!on} color={page.broken ? 'bad' : 'accent'} /><Col grow gap={0}><Caps size={17} track={1.6}>{page.title}</Caps>{page.about && <Text size="sm" color="muted" lines={1}>{page.about}</Text>}</Col></Row> }

// ---- home: a fan, the question, and under it pages in arches

const Arch = ({ p, w, h, onPress }) => <Col w={w} gap={10} align="center" label={`Open ${p.title}`} hover={{ opacity: 0.88 }} onPress={onPress}><Col w={w} pad={5} border="accent" radius={[w / 2, w / 2, 0, 0]}><Preview page={p.path ?? ''} w={w - 12} h={h - 12} view={[Math.round(640 * (w - 12) / (h - 12)), 640]} radius={[w / 2 - 6, w / 2 - 6, 0, 0]} label={p.title}><Cover look={p.look} name={p.title} w={w - 12} h={h - 12} /></Preview></Col><Caps size={16} track={2} align="center" maxW={w}>{p.title}</Caps><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Col>
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, w = Math.min(980, screen.width - (phone ? 32 : 72)), cols = phone ? 2 : w > 820 ? 4 : 3, gap = phone ? 16 : 28, each = Math.floor((w - gap * (cols - 1)) / cols), more = [...working, ...chats].slice(0, phone ? 5 : 8)
  const fan = phone ? 180 : 250
  return (
    <Col w="fill" align="center" pad={[phone ? 24 : 26, phone ? 16 : 36, 64, phone ? 16 : 36]}><Col w={w} gap={phone ? 34 : 44}>
      <Col w="fill" align="center" gap={phone ? 16 : 18}><Fan w={fan} h={fan / 2} n={phone ? 15 : 19} /><Text upper align="center" size={phone ? 32 : 46} weight={300} track={phone ? 3 : 8} leading={1.1}>What do you want to make?</Text>
        {able ? <Stack w="fill" maxW={700}><Steps /><Col w="fill" gap={6} pad={[20, 26]}><Entry w="fill" lines={2} focus={!phone} size={phone ? 18 : 20} align="center" label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" justify="center"><Button kind="primary" off={!words.trim()} onPress={send}>Ask</Button></Row></Col></Stack> : <SetUp agents={agents} />}</Col>
      {(asks.length > 0 || trouble.length > 0) && <Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>All</Button>}>{asks[0] && <Card><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section>}
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {pages.length > 0 && <Col w="fill" gap={20}><Between><Caps size={20} track={5} weight={400}>Pages</Caps></Between><Row w="fill" gap={[gap, 26]} wrap justify="center">{pages.slice(0, cols * 2).map(p => <Arch key={p.id} p={p} w={each} h={Math.round(each * 1.18)} onPress={() => app.open(p.id)} />)}</Row></Col>}
      {more.length > 0 && <Col w="fill" gap={14}><Between><Caps size={20} track={5} weight={400}>Chats</Caps></Between><Grid cols={phone ? 1 : 2} gap={[40, 0]}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 50 : 42} gap={12} border="line" borders="b" label={c.title} hover={{ border: 'accent' }} onPress={() => app.open('chat', { chat: c.id })}><Text lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Grid><Row w="fill" justify="center"><Button onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button></Row></Col>}
    </Col></Col>
  )
}
export function LibraryHead({ q, onChange, n, pad }) { const phone = screen.narrow; return <Col w="fill" align="center" gap={14} pad={[phone ? 16 : 28, pad, phone ? 12 : 22, pad]}>{!phone && <Text upper size={46} weight={300} track={8} leading={1.05}>Library</Text>}<Input icon="search" label="Search the library" placeholder={`Search ${n} apps`} value={q} onChange={onChange} w={phone ? 'fill' : 420} end={q ? <Icon name="close" size={14} label="Clear" onPress={() => onChange('')} /> : null} /></Col> }
export function Prompt({ message, last, onEdit }) { return <Col w="fill" align="center" gap={10} pad={[0, 8]}><Between><Text select align="center" size={21} weight={400} leading={1.25} color="accent" maxW={screen.narrow ? 240 : 470}>{message.text}</Text></Between>{last && <Button kind="quiet" size="sm" label="Edit and send again" onPress={onEdit}>Edit</Button>}</Col> }
export function DayLine({ children }) { return <Between><Caps size={13} color="muted">{children}</Caps></Between> }
export function MenuRow({ icon, title, end, danger, onPress }) { return <Row w="fill" h={screen.narrow ? 46 : 34} gap={12} pad={[12, 0]} hover={{ bg: 'accent', color: 'onAccent' }} color={danger ? 'bad' : 'text'} label={title} onPress={onPress}><Icon name={icon} size={15} stroke={1.3} /><Text upper size="sm" track={1.2} weight={500} grow>{title}</Text>{end}</Row> }
