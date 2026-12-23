// A low screen of four tones. Every edge is a hard step, places are slots along the foot, and Vampi speaks in boxes.
import { useHome, SetUp, Start } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { Picture } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { SettingsBack } from 'screens/settings-parts'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Four tones', about: 'A low screen in hard square steps, with slots and speech boxes', dark: false,
  colors: { bg: '#fdeccf', surface: '#fdeccf', raised: '#f2a883', line: '#1f1a38', text: '#1f1a38', muted: '#4d3473', accent: '#4d3473', onAccent: '#fdeccf', good: '#4d3473', warn: '#4d3473', bad: '#4d3473' },
  fonts: { body: 'terminal', title: 'terminal', mono: 'terminal' }, sizes: { xs: 17, sm: 18, md: 20, lg: 22, xl: 24, title: 26, hero: 44 }, weights: { title: 700, label: 400 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 14 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: null }, line: 2,
  shadow: { card: null, pop: { x: 8, y: 8, blur: 0, color: '#1f1a38' } }, chart: ['#4d3473', '#f2a883', '#1f1a38', '#4d3473', '#f2a883', '#1f1a38'], motion: 'none',
}
const INK = '#1f1a38', MID = '#4d3473', WARM = '#f2a883', PALE = '#fdeccf', P = 4
// Letters made of squares are wide: on a phone the longest word sets the size.
const big = (title, most = 26, beside = 0) => Math.max(12, Math.min(most, Math.floor((screen.width - 40 - beside) / Math.max(1, ...String(title ?? '').split(' ').map(w => w.length)))))
const Big = ({ children, size = 14, ...rest }) => <Text font="pixel" size={size} leading={1.5} {...rest}>{children}</Text>
// A box whose corners are missing one square.
function Box({ children, bg = 'surface', edge = 'line', w = 'fill', foot, inner, ...rest }) {
  const cap = c => <Row w="fill" pad={[P, 0]}><Col w="fill" h={P} bg={c} /></Row>
  return <Col w={w} gap={0} {...rest}>{cap(edge)}<Col w="fill" grow={rest.h !== undefined} bg={bg} border={edge} borderW={P} borders="lr" {...inner}>{children}</Col>{foot && <Col w="fill" h={P} bg={foot} border={edge} borderW={P} borders="lr" />}{cap(edge)}</Col>
}
// Squares set like a chessboard: the tone between two tones.
const dither = (w, h, q = P) => Array.from({ length: Math.ceil(h / q) }, (_, j) => Array.from({ length: Math.ceil(w / q / 2) }, (_, i) => `M${(i * 2 + j % 2) * q} ${j * q}h${q}v${q}h${-q}z`).join('')).join('')
// Signs of eight by eight squares, one for each kind of thing.
const SIGNS = { home: '183c7effff7e6666', library: 'eeeeee00eeeeee00', chat: '7effffff7e302010', styles: 'f0f0f0f00f0f0f0f', settings: '5aff7ec3c37eff5a', search: '3c4242423c060300', undo: '10307efe33030e7c', edit: '060f1e3c78f0e080', alert: '183c24667e66ffff', file: '787c7e427e427e7e',
  board: 'dbdbdbdbd8d8c0c0', merge: 'e7e74242427ee0e0', music: '3f3f21212167e7e6', receipt: '7e7e427e467e7e5a', book: '66ffdbdbdbdbff18', calendar: '24ffff81b581adff', chart: '03031b1bdbdb00ff', clock: '3c7eefefe3ff7e3c', check: '0003078edcf87020', users: '3c3c3c187effffff', target: '3c4299bdbd99423c', leaf: '0f3f7e7e7cb84080', coins: '187ed87e1b1b7e18', mail: 'ffc3e7bd9981ff00', flame: '10183c3c7e7e7e3c', sun: '995a3cffff3c5a99', flag: 'c0fefffffec0c0c0', box: '7effff00ffe7ffff', mountain: '00081c1e3e7fffff', food: 'a6a6aee646464646' }
const SAME = { grid: 'library', layers: 'library', palette: 'styles', pen: 'edit', 'git-pull-request': 'merge', 'git-merge': 'merge', 'git-branch': 'merge', columns: 'board', table: 'board', timer: 'clock', hourglass: 'clock', drop: 'flame', sprout: 'leaf', package: 'box', utensils: 'food', newspaper: 'receipt', activity: 'chart', wallet: 'coins', dollar: 'coins', user: 'users' }
const bits = id => (SIGNS[id] ?? SIGNS[SAME[id]] ?? SIGNS.file).match(/../g).map(x => parseInt(x, 16))
function Sprite({ id, size = 24, color = 'text' }) { const q = size / 8; return <Draw w={size} h={size}><Path d={bits(id).map((row, y) => Array.from({ length: 8 }, (_, x) => row >> (7 - x) & 1 ? `M${x * q} ${y * q}h${q}v${q}h${-q}z` : '').join('')).join('') || 'M0 0'} fill={color} /></Draw> }

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, h, minW, bg, color, w, ...rest }) {
  const s = useStyle(), high = h ?? Math.max({ sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 10 }[size], screen.narrow ? 42 : 0), words = children !== undefined && children !== null
  const [ground, ink, edge] = off ? ['surface', 'muted', 'muted'] : { primary: ['accent', 'onAccent', 'text'], plain: ['raised', 'text', 'text'], outline: ['surface', 'text', 'text'], quiet: [undefined, 'text'], danger: ['surface', 'bad', 'bad'] }[kind]
  const row = <Row w={kind === 'quiet' ? w ?? (wide ? 'fill' : 'hug') : 'fill'} h={kind === 'quiet' ? high : Math.max(8, high - P * 2)} minW={words ? undefined : (minW ?? high) - (kind === 'quiet' ? 0 : P * 2)} pad={[words ? (size === 'sm' ? 10 : 14) : 0, 0]} gap={8} justify="center">{icon && <Icon name={icon} size={18} stroke={2.4} />}{words && <Text size={size === 'sm' ? 'sm' : 'md'} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={18} stroke={2.4} />}</Row>
  if (kind === 'quiet') return <Row w={w ?? (wide ? 'fill' : 'hug')} bg={bg} color={off ? 'muted' : color === 'muted' ? 'text' : color ?? ink} hover={{ bg: 'raised', color: 'text' }} label={label} onPress={off ? undefined : onPress} {...rest}>{row}</Row>
  return <Box w={w ?? (wide ? 'fill' : 'hug')} bg={bg ?? ground} edge={edge} color={color ?? ink} label={label} hover={off ? undefined : { opacity: 0.85 }} onPress={off ? undefined : onPress} {...rest}>{row}</Box>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(), high = (h ?? (screen.narrow ? s.control.touch : 40)) - P * 2; return <Box w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow}><Row w="fill" minH={high} gap={9} pad={[10, rest.lines ? 6 : 0]}>{icon && <Icon name={icon} size={18} stroke={2.4} />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row></Box> }
export function Card({ children, onPress, hover, pad = 14, gap = 10, border, bg, ...rest }) { return <Box bg={typeof bg === 'string' ? bg : 'surface'} edge={border === 'warn' ? 'accent' : 'line'} foot="raised" onPress={onPress} hover={onPress ? hover ?? { opacity: 0.85 } : hover} inner={{ pad, gap }} {...rest}>{children}</Box> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={24} h={24}><Rect x={0} y={0} w={24} h={24} fill="text" /><Rect x={3} y={3} w={18} h={18} fill={checked ? 'raised' : 'surface'} />{checked && <Path d="M6 12h3v3h3v-3h3v-3h3v3h-3v3h-3v3h-3v-3h-3z" fill="text" />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 30} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={56} h={28} bg={checked ? 'accent' : 'surface'} border="text" borderW={P}><Col x={checked ? 28 : 0} y={0} w={20} h={20} bg={checked ? 'raised' : 'text'} /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3, near = screen.narrow && options.length > 2; return <Row w={wide ? 'fill' : 'hug'} gap={near ? 2 : 6} h={screen.narrow ? 44 : 36}>{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : near ? 6 : 12, 0]} bg={on ? 'text' : undefined} color={on ? 'bg' : 'text'} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={17} stroke={2.4} color={on ? 'bg' : 'text'} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} lines={1} color={on ? 'bg' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={0} border="text" borderW={P} borders="b"><Choice value={value} options={options} onChange={onChange} /></Row> }
export function Progress({ value = 0, color = 'accent', h = 16 }) { const high = Math.max(16, h), at = Math.max(0, Math.min(1, value)); return <Draw w="fill" h={high}>{({ w }) => { const n = Math.max(3, Math.floor((w - 8) / 12)); return <><Rect x={0} y={0} w={w} h={high} fill="text" /><Rect x={3} y={3} w={w - 6} h={high - 6} fill="surface" /><Path d={Array.from({ length: Math.round(n * at) }, (_, i) => `M${5 + i * (w - 8) / n} 5h${(w - 8) / n - 3}v${high - 10}h${3 - (w - 8) / n}z`).join('') || 'M0 0'} fill={color} /></> }}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const loud = tone === 'warn' || tone === 'bad'; return <Row w="hug" h={24} gap={6} pad={[8, 0]} bg={loud ? 'text' : 'raised'} {...rest}>{icon && <Icon name={icon} size={14} stroke={2.4} color={loud ? 'bg' : 'text'} />}<Text size="xs" color={loud ? 'bg' : 'text'} lines={1}>{children}</Text></Row> }
export function Divider({ color = 'line', vertical, ...rest }) { return vertical ? <Col w={2} h="fill" bg={color} {...rest} /> : <Col w="fill" h={2} bg={color} {...rest} /> }
export function Spinner({ size = 18, color = 'text' }) { const t = Math.floor(useNow(260) / 260) % 4, q = Math.max(3, Math.floor(size / 3)), at = [[0, 0], [1, 0], [1, 1], [0, 1]][t]; return <Draw w={size} h={size} label="Working">{[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y], i) => <Rect key={i} x={x * (size - q)} y={y * (size - q)} w={q} h={q} fill={x === at[0] && y === at[1] ? 'muted/0' : color} />)}</Draw> }
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 24, ...rest }) { return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [32, 30])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} wrap={screen.narrow}><Col grow gap={4} minW={200}>{title && <Big size={big(title, 26, actions ? 130 : 0)}>{title}</Big>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 12, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={10}>{title && <Big size={13}>{title}</Big>}<Col grow h={P} bg="raised" />{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 20, 16, 48, 16] : [32, 32, 72, 32]}><Col w="fill" maxW={740} gap={32}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Big grow size={big(title, mark ? 18 : 26)}>{title}</Big>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={600}>{about}</Text> : about}</Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={10}>{(title || action) && <Row w="fill" gap={12}><Col grow gap={2}>{title && <Big size={13}>{title}</Big>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Box foot="raised">{rows.map((r, i) => <Fragment key={r.props?.key ?? i}>{i > 0 && <Divider />}{r}</Fragment>)}</Box>}</Col>
}

// ---- the frame: a dark strip of slots along the foot, one for every place

const Slot = ({ sign, title, on, mark, w = 104, onPress }) => <Col w={w} h={70} align="center" justify="center" gap={5} bg={on ? PALE : MID} border={on ? WARM : INK} borderW={P} hover={on ? undefined : { bg: INK }} label={title} tip={title} onPress={onPress}><Stack w={34} h={26} align="center"><Sprite id={sign} size={24} color={on ? INK : PALE} />{mark && <Col x={30} y={0} w={8} h={8} bg={WARM} />}</Stack><Text size="xs" leading={1} lines={1} color={on ? INK : PALE} maxW={w - 14}>{title}</Text></Col>
const Say = ({ children, label, on, onPress }) => <Row h={36} pad={[12, 0]} bg={on ? WARM : undefined} color={on ? INK : PALE} hover={{ bg: WARM, color: INK }} label={label} onPress={onPress}><Text size={20} lines={1}>{children}</Text></Row>
export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the slots` }])
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, dock = frame.docked ? Math.min(400, Math.round(W * 0.34)) : 0, w = W - dock, n = pages.length + 5, each = Math.max(92, Math.min(150, Math.floor((W - 32 - n * 4) / n))), go = (id, title, mark, sign = id) => <Slot key={id} w={each} sign={sign} title={title} mark={mark} on={frame.at === id} onPress={() => frame.go(id, {})} />
  return (
    <Col w="fill" h="fill" gap={0}>
      <Row w="fill" h={44} gap={0} pad={[8, 0]} bg={INK}>
        <Stack w="hug"><Row h={36} gap={10} pad={[8, 0]} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} color={WARM} /><Big size={13} color={PALE}>{here?.env_name ?? 'Vampi'}</Big>{here && here.link !== 'online' && <Col w={8} h={8} bg={WARM} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Text size={20} color={WARM}>/</Text>
        <Stack w="hug"><Row h={36} gap={8} pad={[10, 0]} label={`${frame.title}: page menu`} hover={{ bg: MID }} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={20} lines={1} color={PALE}>{frame.title}</Text><Icon name="chevron-down" size={14} stroke={3} color={WARM} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Space />{busy && <Row pad={[10, 0]}><Spinner size={14} color={WARM} /></Row>}{asks > 0 && <Row h={32} pad={[12, 0]} bg={WARM} label="Open questions" onPress={() => frame.go('questions')}><Text size={20} color={INK}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Text></Row>}
        <Say on={frame.over === 'search'} onPress={() => frame.setOver('search')}>Search</Say><Say on={frame.bar} onPress={() => frame.setBar(!frame.bar)}>Change</Say><Say label="Undo the last change" onPress={() => app.do('undo')}>Undo</Say>{frame.at !== 'chat' && <Say on={frame.docked} label={frame.docked ? 'Hide the chat' : 'Show the chat'} onPress={frame.toggleChat}>Chat</Say>}<Say label={frame.slim ? 'Show the slots' : 'Hide the slots'} onPress={() => frame.fold(!frame.slim)}>{frame.slim ? 'Slots' : 'Hide'}</Say>
      </Row>
      <OfflineBar /><PageTrouble page={frame.at} />
      <Row w="fill" h="fill" gap={0} align="stretch"><Outlet w={w} h="fill" />{dock > 0 && <Col w={dock} h="fill" gap={0} border={INK} borderW={P} borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}</Row>
      <TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 8, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      {!frame.slim && <Scroll dir="x" w="fill" h={86} gap={4} pad={8} align="center" bg={INK}>{go('home', 'Home')}{go('library', 'Library')}{go('chat', 'Chats', waits)}<Col w={P} h={70} bg={WARM} />{pages.map(p => go(p.id, p.title, p.broken, p.icon))}<Col w={P} h={70} bg={WARM} />{go('styles', 'Styles')}{go('settings', 'Settings')}</Scroll>}
    </Col>
  )
}
export function PhoneTop({ frame }) { return <Row w="fill" h={52} pad={[0, 2, 0, 14]} bg={INK}><Stack grow><Row h={48} gap={8} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Big size={13} lines={1} color={PALE}>{frame.title}</Big><Icon name="chevron-down" size={14} stroke={3} color={WARM} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Sprite id="search" size={24} color={PALE} /></Stack></Row> }
export function PhoneTabs({ frame }) {
  const { waits, busy } = usePlaces(), at = frame.browse ? 'browse' : frame.at, w = Math.floor((screen.width - 28) / 4)
  return <Row w="fill" h={84} gap={4} pad={8} bg={INK}><Slot w={w} sign="home" title="Home" on={at === 'home'} onPress={() => frame.go('home')} /><Slot w={w} sign="library" title="Pages" on={at === 'browse'} onPress={() => frame.setBrowse(!frame.browse)} /><Slot w={w} sign="edit" title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} /><Slot w={w} sign="chat" title={waits ? 'Needs you' : busy ? 'Working' : 'Chat'} mark={waits || busy} on={at === 'chat'} onPress={() => frame.go('chat', {})} /></Row>
}
export function BrowseTile({ title, onPress }) { return <Box bg="raised" label={title} onPress={onPress}><Row w="fill" h={48} gap={12} pad={[12, 0]}><Sprite id={title.toLowerCase()} size={24} /><Text>{title}</Text></Row></Box> }
export function BrowseRow({ page, on, onPress }) { return <Row w="fill" minH={58} gap={14} pad={[8, 0]} bg={on ? 'raised' : undefined} border="line" borderW={2} borders="b" label={page.title} onPress={onPress}><Sprite id={page.icon} size={24} /><Col grow gap={0}><Text lines={1}>{page.title}</Text>{page.about && <Text size="xs" lines={1}>{page.about}</Text>}</Col>{page.broken && <Sprite id="alert" size={16} />}</Row> }

// ---- home: a place to stand in, and a box that speaks

// Sky, sun, hills in steps, all in the four tones.
function Land({ w, h }) {
  const q = 8, n = Math.ceil(w / q), hill = (f, d = q) => Array.from({ length: n }, (_, i) => { const y = Math.round(f(i / n) * h / d) * d; return `M${i * q} ${y}h${q}V${h}h${-q}z` }).join('')
  const sun = Math.min(9, Math.floor(h / 26)), cx = Math.floor(n * 0.72), cy = Math.floor(h * 0.36 / q)
  return <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={INK} /><Rect x={0} y={h * 0.3} w={w} h={h} fill={MID} /><Path d={dither(w, h * 0.09, q)} fill={INK} /><Path d={Array.from({ length: Math.ceil(w / 16) }, (_, i) => `M${i * 16} ${Math.round(h * 0.3 / q) * q}h8v8h-8zM${i * 16 + 8} ${Math.round(h * 0.3 / q) * q + 8}h8v8h-8z`).join('')} fill={INK} /><Path d={Array.from({ length: 34 }, (_, i) => `M${Math.floor((i + 0.9 * (Math.abs(Math.sin(i * 12.9)) * 437 % 1)) / 34 * n) * q} ${Math.floor((Math.abs(Math.sin(i * 78.2 + 1)) * 437 % 1) * h * 0.27 / q) * q}h4v4h-4z`).join('')} fill={PALE} /><Path d={Array.from({ length: sun * 2 + 1 }, (_, j) => { const y = j - sun, x = Math.round(Math.sqrt(sun * sun + sun - y * y)); return x > 0 && !(y > 1 && y % 3 === 0) ? `M${(cx - x) * q} ${(cy + y) * q}h${2 * x * q}v${q}h${-2 * x * q}z` : '' }).join('')} fill={WARM} /><Path d={hill(x => 0.62 - 0.13 * Math.sin(x * 9 + 0.6) - 0.05 * Math.sin(x * 23))} fill={WARM} /><Path d={hill(x => 0.74 - 0.08 * Math.sin(x * 6 + 2.4))} fill={PALE} /></Draw>
}
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 16 : 36, w = Math.min(1080, screen.width - pad * 2), land = phone ? 240 : 270, cols = phone ? 2 : w > 900 ? 4 : 3, gap = 16, each = Math.floor((w - gap * (cols - 1)) / cols), more = [...working, ...chats].slice(0, 6), split = w > 820
  const line = (key, id, title, about, go, end) => <Row key={key} w="fill" minH={phone ? 50 : 40} gap={12} pad={[8, 5]} hover={{ bg: 'raised' }} label={title} onPress={go}><Sprite id={id} size={16} /><Col grow gap={0}><Text lines={1}>{title}</Text>{about && <Text size="xs" color="muted" lines={2}>{about}</Text>}</Col>{end}</Row>
  return (
    <Col w="fill" gap={phone ? 26 : 34} align="center" pad={[0, 0, 60, 0]}>
      <Stack w="fill" h={land + (phone ? 96 : 66)}><Col x={0} y={0} w={screen.width} h={land}><Land w={screen.width} h={land} /></Col>
        <Col x={(screen.width - w) / 2} y={land - (phone ? 84 : 86)} w={w}>{able ? <Box foot="raised"><Col w="fill" gap={8} pad={phone ? 14 : [22, 16]}><Big size={phone ? 13 : 19}>What do you want to make?</Big><Row w="fill" gap={12} align="start"><Text size={22} color="accent">{'>'}</Text><Entry grow lines={phone ? 3 : 2} focus={!phone} size={22} label="Ask for anything" placeholder="A page, a change, a question, or something to do" value={words} onChange={setWords} onEnter={send} /><Button kind="primary" size={phone ? 'md' : 'lg'} off={!words.trim()} onPress={send}>Ask</Button></Row></Col></Box> : <SetUp agents={agents} />}</Col></Stack>
      <Col w={w} gap={phone ? 28 : 34}>
        <Row w="fill" gap={28} align="start" wrap={!split}>
          {(asks.length > 0 || trouble.length > 0) && <Col grow={3} minW={280} gap={12}>{asks[0] && <Card><Row gap={10}><Sprite id="alert" size={24} color="accent" /><Big size={12}>{asks.length === 1 ? 'A question' : `${asks.length} questions`}</Big></Row><Question ask={asks[0]} />{asks.length > 1 && <Row><Button kind="quiet" size="sm" onPress={() => app.open('questions')}>See all of them</Button></Row>}</Card>}{trouble.map(t => line(t.id, 'alert', t.title, t.why, () => app.open('settings', { section: 'automations', item: t.id })))}</Col>}
          {more.length > 0 && <Col grow={2} minW={280}><Section title="Chats" gap={4} action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New</Button>}><Col w="fill" gap={0}>{more.map(c => line(c.id, 'chat', c.title || 'New chat', '', () => app.open('chat', { chat: c.id }), <ChatState chat={c} />))}</Col></Section></Col>}
        </Row>
        {!pages.length && <Start onPick={able && setWords} w={w} />}
        {pages.length > 0 && <Section title="Pages"><Grid w="fill" cols={cols} gap={gap}>{pages.slice(0, 8).map(p => <Box key={p.id} w={each} bg="raised" label={`Open ${p.title}`} hover={{ opacity: 0.85 }} onPress={() => app.open(p.id)}><Picture of={p} w={each - 8} view={phone ? [390, 280] : [900, 600]} /><Row w="fill" gap={10} pad={[10, 8]}><Sprite id={p.icon} size={24} /><Col grow gap={0}><Text lines={1} leading={1.1}>{p.title}</Text><Text size="xs" lines={1} leading={1.1}>{ago(p.opened_ms)}</Text></Col></Row></Box>)}</Grid></Section>}
      </Col>
    </Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end" align="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Box w="hug" maxW={docked || screen.narrow ? '86%' : 580} bg="raised"><Col w="fill" pad={[14, 9]}><Text select color="text">{message.text}</Text></Col></Box></Row> }
export function SearchRow({ row, on, onPress }) { return <Row w="fill" h={screen.narrow ? 50 : 40} gap={12} pad={[10, 0]} bg={on ? 'text' : undefined} color={on ? 'bg' : 'text'} hover={on ? undefined : { bg: 'raised' }} label={row.title} onPress={onPress}><Icon name={row.icon} size={18} stroke={2.4} color={on ? 'raised' : 'text'} /><Text lines={1}>{row.title}</Text><Text size="sm" lines={1} grow color={on ? 'bg' : 'muted'}>{row.words ? `“${row.words}”` : row.detail ?? ''}</Text>{row.keys && !screen.narrow && <Text size="xs">{row.keys.replace('mod', app.mac ? 'Cmd' : 'Ctrl')}</Text>}</Row> }
