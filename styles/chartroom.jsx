// A sea chart on the table: places are marks along a course, pages are islands with their depths, and magenta says what matters.
import { useHome, SetUp, NowRow } from 'screens/home'
import { usePlaces, ChatState } from 'screens/shell'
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
  title: 'Chart room', about: 'A sea chart: buff land, pale water, depths and a magenta course', dark: false,
  colors: { bg: '#f6eed6', surface: '#fdf9ec', raised: '#eadfbd', line: '#bbae86', text: '#1c2a35', muted: '#4c5650', accent: '#9a1266', onAccent: '#fffaf0', good: '#1c6142', warn: '#7f4a00', bad: '#ae1f1f' },
  fonts: { body: 'sans', title: 'serif' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 38, hero: 62 }, weights: { title: 600, label: 500 },
  radius: { control: 3, card: 2, pill: 99 }, control: { h: 36, touch: 46, pad: 16 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 12, blur: 34, color: '#1c2a3550' } }, chart: ['#9a1266', '#2c6f86', '#b98a2c', '#1c2a35', '#7db0bd', '#6c7a4a'], motion: 'smooth',
}
const INK = '#1c2a35', LAND = '#f3e4b5', DRY = '#fbf4dd', DEEP = '#e4eff0', MID = '#cde2e6', SHOAL = '#add0d9', DEPTH = '#3f6672', COURSE = '#9a1266', PALE = '#fffaf0'
const noise = (seed, i) => { const x = Math.sin(seed * 91.7 + i * 47.3) * 437.58; return x - Math.floor(x) }
// The shore of an island, and the same shore further out for each line of equal depth.
const shore = (cx, cy, rx, ry, seed, out = 0) => {
  const n = 11, p = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 0.76 + 0.3 * noise(seed, i); return [cx + Math.cos(a) * (rx * k + out), cy + Math.sin(a) * (ry * k + out)] }), mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return `M${mid(p[n - 1], p[0])}` + p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, p[(i + 1) % n])}`).join('') + 'Z'
}
// The border of a chart: a scale of black and white steps between two lines.
function Neat({ w, h, step = 44, t = 6 }) {
  const nx = Math.round(w / step), ny = Math.round(h / step), sx = w / nx, sy = h / ny, dark = []
  for (let i = 0; i < nx; i += 2) dark.push(`M${(i * sx).toFixed(1)} 0h${sx.toFixed(1)}v${t}h${(-sx).toFixed(1)}zM${(i * sx).toFixed(1)} ${h - t}h${sx.toFixed(1)}v${t}h${(-sx).toFixed(1)}z`)
  for (let i = 0; i < ny; i += 2) dark.push(`M0 ${(i * sy).toFixed(1)}h${t}v${sy.toFixed(1)}h${-t}zM${w - t} ${(i * sy).toFixed(1)}h${t}v${sy.toFixed(1)}h${-t}z`)
  return <Draw x={0} y={0} w={w} h={h}><Path d={`M0 0H${w}V${h}H0ZM${t} ${t}V${h - t}H${w - t}V${t}Z`} fill={DRY} /><Path d={dark.join('')} fill={INK} /><Rect x={0.5} y={0.5} w={w - 1} h={h - 1} stroke={INK} strokeW={1} /><Rect x={t} y={t} w={w - t * 2} h={h - t * 2} stroke={INK} strokeW={1} /></Draw>
}
// The compass: a scale of degrees and eight points, half of each in shade.
function Rose({ size }) {
  const c = size / 2, at = (r, a) => `${(c + Math.sin(a * Math.PI / 180) * r).toFixed(1)} ${(c - Math.cos(a * Math.PI / 180) * r).toFixed(1)}`, point = (a, r, b, side) => `M${c} ${c}L${at(r, a)}L${at(b, a + side * 22.5)}Z`
  return <Draw w={size} h={size}><Path d={Array.from({ length: 72 }, (_, i) => `M${at(c - 1, i * 5)}L${at(c - (i % 6 ? 6 : 11), i * 5)}`).join('')} stroke={COURSE} strokeW={1} /><Circle cx={c} cy={c} r={c - 1} stroke={COURSE} strokeW={1} /><Circle cx={c} cy={c} r={c * 0.76} stroke={COURSE} strokeW={0.8} />{[[45, 0.55, 0.16], [0, 0.86, 0.2]].map(([off, r, b]) => <Fragment key={off}><Path d={[0, 90, 180, 270].map(a => point(a + off, c * r, c * b, 1) + point(a + off, c * r, c * b, -1)).join('')} fill={DRY} stroke={COURSE} strokeW={1} /><Path d={[0, 90, 180, 270].map(a => point(a + off, c * r, c * b, 1)).join('')} fill={COURSE} /></Fragment>)}</Draw>
}
const Name = ({ children, size = 22, ...rest }) => <Text font="serif" italic weight={600} size={size} leading={1.15} {...rest}>{children}</Text>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.86 } }, plain: { bg: 'surface', color: 'text', border: 'text', hover: { bg: 'raised' } }, outline: { color: 'accent', border: 'accent', hover: { bg: 'accent/10' } }, quiet: { color: 'accent', hover: { bg: 'accent/10' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={3} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.6} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.6} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={10} pad={[12, rest.lines ? 9 : 0]} bg="surface" border="muted" radius={3}>{icon && <Icon name={icon} size={16} stroke={1.6} color="accent" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
// Two thin lines with a gap between them, as round every panel of a chart.
export function Card({ children, onPress, hover, border = 'muted', pad = 15, gap = 10, ...rest }) { return <Col w="fill" pad={3} border={border} radius={2} bg="surface" onPress={onPress} hover={onPress ? hover ?? { bg: 'raised' } : hover} {...rest}><Col w="fill" gap={gap} pad={pad} border="line">{children}</Col></Col> }
export function Check({ checked, onChange, children, label, off, ...rest }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={24} h={24}><Circle cx={12} cy={12} r={8} stroke={checked ? 'accent' : 'text'} strokeW={1.6} fill="surface" />{checked ? <><Circle cx={12} cy={12} r={3.6} fill="accent" /><Path d="M12 1V6M12 18V23M1 12H6M18 12H23" stroke="accent" strokeW={1.6} /></> : <Circle cx={12} cy={12} r={1.2} fill="muted" />}</Draw>{children !== undefined && (typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={50} h={26} radius={13} bg={checked ? 'accent' : 'surface'} border={checked ? 'accent' : 'text'} motion="smooth"><Col x={checked ? 27 : 3} y={3} w={18} h={18} radius={9} bg={checked ? 'onAccent' : 'text'} motion="spring" /></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 34} gap={0} radius={3} bg="surface" border="muted" clip>{options.map(optionOf).map((o, i) => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[14, 0]} bg={on ? 'accent' : undefined} border={i ? 'line' : undefined} borders="l" hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} stroke={1.6} color={on ? 'onAccent' : 'muted'} />}{(o.label || !o.icon) && <Text size="sm" weight={600} lines={1} color={on ? 'onAccent' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={24} border="muted" borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} gap={7} label={o.label} onPress={() => onChange?.(o.value)}><Name size={19} color={on ? 'accent' : 'text'}>{o.label}</Name><Draw w="fill" h={3}>{({ w }) => <Line x1={0} y1={1.5} x2={w} y2={1.5} stroke={on ? 'accent' : 'accent/0'} strokeW={2.4} dash={[9, 4]} />}</Draw></Col> })}</Row> }
// How far something is: a bar of scale, filled from the left.
export function Progress({ value = 0, color = 'accent', h = 9 }) { const at = Math.max(0, Math.min(1, value)), high = Math.max(8, h); return <Draw w="fill" h={high}>{({ w }) => { const n = Math.max(4, Math.min(12, Math.round(w / 26))); return <><Rect x={0} y={0} w={w * at} h={high} fill={color} /><Path d={Array.from({ length: n }, (_, i) => i % 2 ? '' : `M${(i * w / n).toFixed(1)} ${high / 2}h${(w / n).toFixed(1)}v${high / 2}h${(-w / n).toFixed(1)}z`).join('')} fill="text" opacity={0.42} /><Rect x={0.5} y={0.5} w={w - 1} h={high - 1} stroke="text" strokeW={1} /></> }}</Draw> }
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={24} gap={6} pad={[9, 0]} radius={99} bg="surface" border={ink} {...rest}>{icon && <Icon name={icon} size={12} color={ink} />}<Text size="xs" weight={600} color={ink} lines={1}>{children}</Text></Row> }
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 26, ...rest }) { const s = useStyle(); return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [36, 32])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={14} align="end" wrap={screen.narrow}><Col grow gap={5} minW={180}>{title && <Name size={titleSize(s, title)} leading={1.05}>{title}</Name>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col> }
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={12}>{title && <Name>{title}</Name>}<Draw grow h={7}>{({ w }) => <Path d={`M0 6.5H${w}` + Array.from({ length: Math.floor(w / 12) + 1 }, (_, i) => `M${i * 12 + 0.5} 6.5v${i % 5 ? -3 : -6}`).join('')} stroke="line" strokeW={1} />}</Draw>{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) { const s = useStyle(); return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 20, 16, 48, 16] : [36, 32, 72, 32]}><Col w="fill" maxW={740} gap={32}><Col w="fill" gap={10}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Name grow size={titleSize(s, title, mark ? 72 : 0)} leading={1.05}>{title}</Name>{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col> }
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={11}>{(title || action) && <Row w="fill" gap={12}><Col grow gap={3}>{title && <Name>{title}</Name>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Card pad={0} gap={0}>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Card>}</Col>
}

// ---- the frame: water at the side with a course through every place, the page laid beside it

const reach = i => 24 + Math.round(16 * Math.sin(i * 1.35 + 0.4))
function Sea({ w, h }) {
  const deep = Array.from({ length: Math.floor(h / 62) }, (_, i) => [w * (0.72 + 0.22 * noise(i, 2)), 34 + i * 62 + 16 * noise(i, 5)])
  return <Draw x={0} y={0} w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={DEEP} /><Path d={shore(w * 0.2, h * 0.94, w * 0.95, h * 0.17, 5, 42)} fill={MID} /><Path d={shore(w * 0.2, h * 0.94, w * 0.95, h * 0.17, 5, 18)} fill={SHOAL} /><Path d={shore(w * 0.2, h * 0.94, w * 0.95, h * 0.17, 5)} fill={LAND} stroke={INK} strokeW={1.2} /><Path d={[-14, -28, -42].map(o => shore(w * 0.2, h * 0.94, w * 0.95, h * 0.17, 5, o)).join('')} stroke="#a58a4a" strokeW={0.8} />{deep.map(([x, y], i) => y < h * 0.72 && <Label key={i} x={x} y={y} size={11} color="#7499a4">{String(Math.round(4 + noise(i, 9) * 38))}</Label>)}</Draw>
}
export function WideFrame({ frame }) {
  const { pages, waits, busy, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, H = screen.height, t = 6, slim = frame.slim, side = slim ? 82 : 244, dock = frame.docked ? Math.min(390, Math.round(W * 0.33)) : 0, w = W - t * 2 - side - dock
  const all = [{ id: 'home', title: 'Home' }, { id: 'library', title: 'Library' }, { id: 'chat', title: 'Chats', mark: waits && 'warn' }, ...pages.map(p => ({ id: p.id, title: p.title, mark: p.broken && 'bad' })), { id: 'styles', title: 'Styles' }, { id: 'settings', title: 'Settings' }], h = Math.max(32, Math.min(50, Math.floor((H - 190) / all.length))), now = all.findIndex(p => p.id === frame.at), at = i => `${reach(i)} ${h * (i + 0.5)}`
  const tool = (icon, label, go) => <Stack w={slim ? 50 : 44} h={slim ? 34 : 40} align="center" justify="center" hover={{ bg: 'raised' }} label={label} tip={label} onPress={go}><Icon name={icon} size={17} stroke={1.6} /></Stack>
  return (
    <Stack w="fill" h="fill" bg="bg">
      <Row x={t} y={t} w={W - t * 2} h={H - t * 2} gap={0} align="stretch">
        <Stack w={side} h="fill" border={INK} borders="r"><Sea w={side} h={H - t * 2} />
          <Col w="fill" h="fill" gap={12} pad={[14, 12, 16, 12]}>
            <Stack w="fill"><Row w="fill" h={46} gap={10} pad={[slim ? 18 : 12, 0]} bg="surface" border="text" radius={2} label={`${here?.env_name ?? 'Vampi'}: environments`} hover={{ bg: 'raised' }} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} />{!slim && <Name size={22} lines={1}>{here?.env_name ?? 'Vampi'}</Name>}{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
            <Scroll w="fill" h="fill" gap={0}><Stack w="fill" h={h * all.length}>
              <Draw x={0} y={0} w={60} h={h * all.length}><Path d={'M' + all.map((_, i) => at(i)).join('L')} stroke={COURSE} strokeW={1.4} dash={[7, 5]} />{now > 0 && <Path d={'M' + all.slice(0, now + 1).map((_, i) => at(i)).join('L')} stroke={COURSE} strokeW={2} />}</Draw>
              {all.map((p, i) => { const on = p.id === frame.at, x = reach(i); return <Stack key={p.id} x={0} y={h * i} w={side - 24} h={h} label={p.title} tip={slim ? p.title : undefined} onPress={() => frame.go(p.id, {})}><Draw x={x - 12} y={h / 2 - 12} w={24} h={24}><Circle cx={12} cy={12} r={on ? 10 : 6} fill={on ? COURSE : DRY} stroke={COURSE} strokeW={1.6} /><Circle cx={12} cy={12} r={on ? 3 : 1.6} fill={on ? PALE : COURSE} /></Draw>{!slim && <Row x={x + 16} y={(h - 30) / 2} w="hug" maxW={side - x - 44} h={30} gap={8} pad={[8, 0]} radius={2} bg={on ? COURSE : '#fdf9ecd9'} hover={on ? undefined : { bg: '#fffdf5' }}><Name size={16} lines={1} color={on ? PALE : INK}>{p.title}</Name>{p.mark && <Dot tone={p.mark} size={9} />}</Row>}{slim && p.mark && <Col x={x + 8} y={h / 2 - 12}><Dot tone={p.mark} size={9} /></Col>}</Stack> })}
            </Stack></Scroll>
            <Row w={slim ? 58 : 'hug'} gap={0} wrap={slim} justify="center" bg="surface" border="text" radius={2}>{tool('search', 'Search', () => frame.setOver('search'))}{tool('plus', 'New chat', frame.newChat)}{tool('undo', 'Undo the last change', () => app.do('undo'))}{tool('sidebar', slim ? 'Show the names' : 'Hide the names', () => frame.fold(!slim))}</Row>
          </Col>
        </Stack>
        <Col w={w} h="fill" gap={0}>
          <Row w="fill" h={46} gap={6} pad={[0, 10, 0, 18]} border="line" borders="b"><Stack w="hug"><Row h={36} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Name size={18} lines={1}>{frame.title}</Name><Icon name="chevron-down" size={13} color="accent" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />{busy && <Spinner size={14} color="accent" />}{asks > 0 && <Button size="sm" kind="outline" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Button>}<Button kind="quiet" size="sm" icon="edit" bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>{frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}</Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 8, 10, 8]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col>
        {dock > 0 && <Col w={dock} h="fill" gap={0} bg="surface" border={INK} borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
      <Neat w={W} h={H} t={t} />
    </Stack>
  )
}
const Scale = ({ h = 6 }) => <Draw w="fill" h={h}>{({ w }) => { const n = Math.round(w / 32), q = w / n; return <><Rect x={0} y={0} w={w} h={h} fill={DRY} /><Path d={Array.from({ length: n }, (_, i) => i % 2 ? '' : `M${(i * q).toFixed(1)} 0h${q.toFixed(1)}v${h}h${(-q).toFixed(1)}z`).join('')} fill={INK} /><Path d={`M0 0.5H${w}M0 ${h - 0.5}H${w}`} stroke={INK} strokeW={1} /></> }}</Draw>
export function PhoneTop({ frame }) { return <Col w="fill" gap={0} bg={DEEP}><Row w="fill" h={54} pad={[0, 4, 0, 16]}><Stack grow><Row h={50} gap={9} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Name size={23} lines={1} color={INK}>{frame.title}</Name><Icon name="chevron-down" size={14} color={COURSE} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Stack w={48} h={48} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={20} stroke={1.6} color={COURSE} /></Stack></Row><Scale /></Col> }
export function PhoneTabs({ frame }) {
  const { waits, busy } = usePlaces(), at = frame.browse ? 'browse' : frame.at, w = screen.width / 4, ys = [34, 22, 30, 20], tabs = [['home', 'Home', () => frame.go('home')], ['browse', 'Pages', () => frame.setBrowse(!frame.browse)], ['change', 'Change', () => { frame.setBrowse(false); frame.setBar(true) }], ['chat', waits ? 'Needs you' : busy ? 'Working' : 'Chat', () => frame.go('chat', {})]]
  return <Col w="fill" gap={0}><Scale /><Stack w="fill" h={72} bg={DEEP}><Draw x={0} y={0} w={screen.width} h={72}><Path d={shore(screen.width * 0.9, 90, 170, 60, 3, 16)} fill={MID} /><Path d={shore(screen.width * 0.9, 90, 170, 60, 3)} fill={SHOAL} /><Path d={`M0 40L${ys.map((y, i) => `${w * (i + 0.5)} ${y}`).join('L')}L${screen.width} 30`} stroke={COURSE} strokeW={1.4} dash={[7, 5]} />{tabs.map(([id], i) => <Fragment key={id}><Circle cx={w * (i + 0.5)} cy={ys[i]} r={at === id ? 10 : 7} fill={at === id ? COURSE : DRY} stroke={COURSE} strokeW={1.6} /><Circle cx={w * (i + 0.5)} cy={ys[i]} r={at === id ? 3 : 1.8} fill={at === id ? PALE : COURSE} /></Fragment>)}</Draw><Row x={0} y={0} w={screen.width} h={72} gap={0}>{tabs.map(([id, title, go]) => <Col key={id} w={w} h={72} align="center" justify="end" pad={[0, 7]} label={title} onPress={go}><Name size={15} lines={1} color={id === 'chat' && waits ? COURSE : INK}>{title}</Name></Col>)}</Row></Stack></Col>
}
export function BrowseTile({ icon, title, onPress }) { return <Card pad={[12, 13]} label={title} onPress={onPress}><Row w="fill" gap={11}><Icon name={icon} size={18} stroke={1.6} color="accent" /><Name size={18}>{title}</Name></Row></Card> }

// ---- home: the compass, the question, and a chart where every page is an island

function Chart({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 2 : Math.min(4, Math.max(3, Math.floor(w / 230))), some = pages.slice(0, 8), rows = Math.ceil(some.length / cols), cw = w / cols, rh = phone ? 158 : 178, h = rows * rh + 34
  // The course goes to and fro, so each row starts where the last one ended.
  const place = i => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols; return [cw * (c + 0.5), rh * (r + 0.5) + 17 + (c % 2 ? 14 : -10)] }, spots = some.map((p, i) => ({ p, i, x: place(i)[0], y: place(i)[1] })), rx = cw * 0.4, ry = rh * 0.33, lands = out => spots.map(s => shore(s.x, s.y, rx, ry, s.i + 2, out)).join('')
  return (
    <Stack w={w} h={h} clip>
      <Draw x={0} y={0} w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={DEEP} /><Path d={Array.from({ length: cols }, (_, i) => `M${cw * (i + 1)} 0V${h}`).join('') + Array.from({ length: rows }, (_, i) => `M0 ${rh * (i + 1) + 17}H${w}`).join('')} stroke="#9dbcc4" strokeW={0.7} /><Path d={lands(24)} fill={MID} /><Path d={lands(11)} fill={SHOAL} /><Path d={'M' + spots.map(s => `${s.x} ${s.y}`).join('L')} stroke={COURSE} strokeW={1.6} dash={[8, 6]} /><Path d={lands(0)} fill={LAND} stroke={INK} strokeW={1.3} /><Path d={lands(-9)} stroke="#b59a58" strokeW={0.7} />{Array.from({ length: cols * rows * 2 }, (_, i) => { const x = cw * ((i % (cols * 2)) / 2 + 0.03 + 0.05 * noise(i, 1)) + 10, y = 26 + rh * Math.floor(i / (cols * 2)) + (i % 2 ? rh - 26 : 0) + 10 * noise(i, 4); return <Label key={i} x={x} y={y} size={11} color={DEPTH}>{String(Math.round(6 + noise(i, 7) * 46))}</Label> })}</Draw>
      {spots.map(({ p, x, y }) => <Col key={p.id} x={x - rx * 0.86} y={y - ry} w={rx * 1.72} h={ry * 2} gap={3} align="center" justify="center" radius={40} hover={{ bg: '#fffdf080' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={17} stroke={1.5} color={COURSE} /><Name size={phone ? 15 : 18} align="center" lines={2} color={INK}>{p.title}</Name><Text size={12} color={INK}>{ago(p.opened_ms)}</Text></Col>)}
      <Neat w={w} h={h} step={phone ? 32 : 38} />
    </Stack>
  )
}
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 14 : 38, w = Math.min(1080, screen.width - pad * 2), split = w > 780, more = [...working, ...chats].slice(0, 5)
  return (
    <Col w="fill" align="center" pad={[phone ? 24 : 36, pad, 60, pad]}><Col w={w} gap={phone ? 28 : 36}>
      <Row w="fill" gap={40}><Col grow gap={phone ? 16 : 20}><Name size={phone ? 35 : 52} leading={1.04} track={-0.6}>What do you want to make?</Name>
        {able ? <Col w="fill" pad={4} border="text" radius={2} bg="surface"><Row w="fill" gap={12} pad={[10, 10, 10, 16]} align="end" border="line"><Col grow pad={[0, 5]}><Entry w="fill" lines={2} focus={!phone} size={phone ? 16 : 17} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /></Col><Button kind="primary" size="lg" onPress={send}>Ask</Button></Row></Col> : <SetUp agents={agents} />}</Col>{w > 760 && <Rose size={190} />}</Row>
      {pages.length > 0 && <Chart pages={pages} w={w} />}
      <Row w="fill" gap={36} align="start" wrap={!split}>
        {(asks.length > 0 || trouble.length > 0) && <Col grow minW={280}><Section title="Waits for you" action={asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length}`}</Button>}>{asks[0] && <Card border="accent"><Question ask={asks[0]} /></Card>}{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Section></Col>}
        {more.length > 0 && <Col grow minW={280}><Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Col w="fill" gap={0}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 50 : 41} gap={12} border="line" borders="b" hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Text size="sm" lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" color="muted">{ago(c.at_ms)}</Text></Row>)}</Col></Section></Col>}
      </Row>
    </Col></Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Row w="fill" gap={8} justify="end">{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}<Col w="hug" maxW={docked || screen.narrow ? '86%' : 570} pad={3} border={INK} bg={DEEP}><Col w="fill" pad={[15, 10]} border="#7499a4"><Text select color={INK}>{message.text}</Text></Col></Col></Row> }
