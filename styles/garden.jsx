// A plate from a book of plants: pale paper, deep green ink, and a stem that everything grows from.
import { useHome, SetUp, Start, NowRow } from 'screens/home'
import { usePlaces, ChatState, SidebarRow as PlainRow } from 'screens/shell'
import { Picture } from 'screens/pictures'
import { PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { Question } from 'screens/questions'
import { SettingsBack } from 'screens/settings-parts'
import { titleSize } from 'kit/layout'
import { ago } from 'kit/words'

export const style = {
  title: 'Garden', about: 'A botanical plate: green ink, pale paper, leaves that hold it together', dark: false,
  colors: { bg: '#f4f1e2', surface: '#faf8ee', raised: '#e4e6cf', line: '#b9c0a0', text: '#1c3325', muted: '#45574a', accent: '#2c6238', onAccent: '#fbf9ee', good: '#2c6238', warn: '#83520a', bad: '#a3362a' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 13, sm: 14, md: 16, lg: 18, xl: 25, title: 38, hero: 72 }, weights: { title: 500, label: 600 },
  radius: { control: 18, card: 4, pill: 99 }, control: { h: 36, touch: 46, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1,
  shadow: { card: null, pop: { y: 10, blur: 34, color: '#1c332540' } }, chart: ['#2c6238', '#b0503f', '#c39a2e', '#6d8f5a', '#7b5a80', '#43788a'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const LEAF = '#3f7a48', PALE = '#a9c08c', ROSE = '#b3523f'
const n1 = v => v.toFixed(1)
// A leaf from where it grows to its tip, `wide` for its half width; its vein is a line of its own.
const leaf = (x, y, long, angle, wide) => { const a = angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u, v) => `${n1(x + u * c - v * s)} ${n1(y + u * s + v * c)}`; return `M${at(0, 0)}C${at(long * 0.22, -wide * 1.25)} ${at(long * 0.7, -wide)} ${at(long, 0)}C${at(long * 0.62, wide * 0.95)} ${at(long * 0.2, wide * 1.05)} ${at(0, 0)}Z` }
const vein = (x, y, long, angle) => { const a = angle * Math.PI / 180; return `M${n1(x)} ${n1(y)}L${n1(x + long * 0.86 * Math.cos(a))} ${n1(y + long * 0.86 * Math.sin(a))}` }
// A sprig that lies along a line, for the head of a page and the end of one.
function Sprig({ w = 120, h = 30, pairs = 5, color = LEAF }) {
  const y = h / 2, step = (w - 26) / pairs, spots = Array.from({ length: pairs }, (_, i) => [6 + i * step, h * (0.62 - i * 0.05)])
  return <Draw w={w} h={h}><Path d={`M2 ${y}Q${w / 2} ${y - 3} ${w - 16} ${y}`} stroke={color} strokeW={1.2} /><Path d={spots.map(([x, l], i) => leaf(x, y, l, -48, l * 0.26) + leaf(x + step * 0.4, y, l, 48, l * 0.26)).join('') + leaf(w - 18, y, 16, 0, 4)} fill={color} /></Draw>
}
const Small = ({ children, ...rest }) => <Text upper size={up(12)} track={1.6} weight={600} lines={1} {...rest}>{children}</Text>

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { bg: 'text' } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'muted', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised', color: 'accent' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind], r = Math.max(high, screen.narrow ? 42 : 0) / 2
  // Two corners round and two sharp: the outline of a leaf.
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={words ? [r, 3, r, 3] : 99} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.4} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.4} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) { const s = useStyle(); return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : 38)} gap={10} pad={[14, rest.lines ? 9 : 0]} bg="surface" border="muted" radius={[18, 3, 18, 3]}>{icon && <Icon name={icon} size={16} stroke={1.4} color="accent" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row> }
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={10} pad={17} bg="surface" border="line" radius={[22, 3, 22, 3]} onPress={onPress} hover={onPress ? hover ?? { border: 'accent' } : hover} {...rest}>{children}</Col> }
export function Check({ checked, onChange, children, label, round, off, ...rest }) { return <Row gap={11} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Draw w={24} h={24}><Circle cx={12} cy={12} r={10.5} stroke={checked ? 'accent' : 'muted'} strokeW={1.3} />{checked && <><Path d={leaf(6, 18, 17, -45, 5.4)} fill="accent" /><Path d={vein(6, 18, 15, -45)} stroke="onAccent" strokeW={0.9} /></>}</Draw>{children !== undefined && (typeof children === 'string' ? <Text italic={checked} color={checked ? 'muted' : 'text'}>{children}</Text> : children)}</Row> }
export function Switch({ checked, onChange, children, label, off }) { return <Row gap={12} minH={screen.narrow ? 42 : 28} opacity={off ? 0.6 : 1} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Stack w={48} h={26} radius={13} bg={checked ? 'raised' : 'surface'} border={checked ? 'accent' : 'muted'}><Col x={checked ? 23 : 2} y={2} w={20} h={20} motion="spring"><Draw w={20} h={20}>{checked ? <><Path d={leaf(2, 18, 23, -45, 7.4)} fill="accent" /><Path d={vein(2, 18, 20, -45)} stroke="onAccent" strokeW={1} /></> : <Circle cx={10} cy={10} r={5} fill="muted" />}</Draw></Col></Stack>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row> }
const optionOf = o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })
export function Choice({ value, options, onChange, wide }) { const tight = screen.narrow && options.length > 3; return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 44 : 34} gap={4}>{options.map(optionOf).map(o => { const on = o.value === value; return <Row key={o.value} grow={wide} h="fill" justify="center" gap={7} pad={[tight ? 2 : 14, 0]} radius={[17, 3, 17, 3]} bg={on ? 'text' : 'raised/60'} hover={on ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}>{o.icon && <Icon name={o.icon} size={15} stroke={1.4} color={on ? 'surface' : 'muted'} />}{(o.label || !o.icon) && <Text size={tight ? 'xs' : 'sm'} weight={600} lines={1} color={on ? 'surface' : 'text'}>{o.label}</Text>}</Row> })}</Row> }
export function Tabs({ value, options, onChange }) { return <Row w="fill" gap={24} border="line" borders="b">{options.map(optionOf).map(o => { const on = o.value === value; return <Col key={o.value} align="center" gap={2} label={o.label} onPress={() => onChange?.(o.value)}><Text size={18} italic={on} color={on ? 'accent' : 'muted'} weight={on ? 600 : 400}>{o.label}</Text><Draw w={26} h={9}>{on && <Path d={leaf(1, 5, 24, 0, 3.6)} fill="accent" />}</Draw></Col> })}</Row> }
export function Progress({ value = 0, color = 'accent', h = 14 }) {
  const at = Math.max(0, Math.min(1, value)), high = Math.max(14, h)
  return <Draw w="fill" h={high}>{({ w }) => { const n = Math.max(5, Math.min(24, Math.floor(w / 13))), step = (w - 8) / n, full = Math.round(n * at), some = (a, b) => Array.from({ length: b - a }, (_, i) => leaf((a + i) * step + 2, high / 2, step * 1.02, (a + i) % 2 ? 32 : -32, 2.7)).join(''); return <><Line x1={0} x2={w} y1={high / 2} y2={high / 2} stroke="muted" strokeW={1} />{full < n && <Path d={some(full, n)} fill="line" />}{full > 0 && <Path d={some(0, full)} fill={color} />}</> }}</Draw>
}
export function Badge({ tone, icon, children, color, ...rest }) { const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'; return <Row w="hug" h={24} gap={6} pad={[10, 0]} radius={[12, 2, 12, 2]} border={ink} {...rest}>{icon && <Icon name={icon} size={12} color={ink} />}<Text size="xs" italic weight={600} color={ink} lines={1}>{children}</Text></Row> }
// Page titles are larger than the title of a small form.
const loud = s => ({ ...s, sizes: { ...s.sizes, title: Math.round(s.sizes.title * 1.2) } })
export function Page({ title, about, actions, children, maxW = 1040, pad, gap = 26, ...rest }) {
  const s = useStyle()
  return <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 22] : [36, 36])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>{(title || actions) && <Row w="fill" gap={16} align="end" wrap={screen.narrow}><Col grow gap={5} minW={180}>{title && <Row w="fill" gap={18}><Text italic size={titleSize(loud(s), title, actions ? 140 : 20)} weight={400} leading={1.05} track={-0.5}>{title}</Text>{!screen.narrow && <Sprig />}</Row>}{about && <Text color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row>}{children}</Col></Col>
}
export function Section({ title, action, children, gap = 14, ...rest }) { return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={12} border="line" borders="b" pad={[0, 0, 7, 0]}>{title && <Text italic size={22} grow>{title}</Text>}{action}</Row>}{children}</Col> }
export function SettingsColumn({ title, about, mark, actions, back, onBack, children }) {
  const s = useStyle()
  return <Col w="fill" align="center" pad={screen.narrow ? [back ? 4 : 22, 16, 48, 16] : [36, 32, 72, 32]}><Col w="fill" maxW={740} gap={36}><Col w="fill" gap={8}>{back && <SettingsBack onPress={onBack}>{back}</SettingsBack>}<Row w="fill" gap={16}>{mark}<Text italic size={titleSize(loud(s), title, mark ? 72 : 20)} weight={400} leading={1.05} track={-0.5}>{title}</Text>{!mark && !screen.narrow && <Sprig />}<Space />{actions && <Row gap={4}>{actions}</Row>}</Row>{typeof about === 'string' ? <Text color="muted" maxW={560}>{about}</Text> : about}</Col>{children}</Col></Col>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== true && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={10}>{(title || action) && <Row w="fill" gap={12} align="end"><Col grow gap={2}>{title && <Text italic size={22}>{title}</Text>}{about && <Text size="sm" color="muted">{about}</Text>}</Col>{action}</Row>}{plain ? children : <Col w="fill" bg="surface" border="line" radius={[22, 3, 22, 3]} clip>{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Col>}</Col>
}

// ---- the frame: pages are leaves on a stem

const HIGH = 36
// The stem beside a list, a leaf for each line, the open one full.
function Stem({ n, on, w = 46, high = HIGH, bad = [] }) {
  const h = n * high, c = w / 2, x = y => c + 3.5 * Math.sin(y / 34)
  const one = i => { const y = i * high + high / 2 + 6; return [x(y), y, 21, i % 2 ? -148 : -32] }
  const of = keep => Array.from({ length: n }, (_, i) => i).filter(keep).map(i => leaf(...one(i), 5.6)).join('')
  return <Draw w={w} h={h}><Path d={Array.from({ length: Math.ceil(h / 12) + 1 }, (_, i) => `${i ? 'L' : 'M'}${n1(x(Math.min(h, i * 12)))} ${Math.min(h, i * 12)}`).join('')} stroke={LEAF} strokeW={1.6} /><Path d={of(i => i !== on && !bad.includes(i))} fill={PALE} stroke={LEAF} strokeW={1} /><Path d={of(i => bad.includes(i)) || 'M0 0'} fill={ROSE} />{on >= 0 && <Path d={leaf(...one(on), 8)} fill="accent" />}<Path d={Array.from({ length: n }, (_, i) => vein(...one(i))).join('')} stroke={LEAF} strokeW={0.8} /></Draw>
}
export function SidebarPages({ frame }) {
  const { pages } = usePlaces(), [all, setAll] = useState(false), shown = all ? pages : pages.slice(0, 9)
  const head = <Row w="fill" h={30} pad={[6, 0, 0, 10]}><Small color="muted" grow>Pages</Small><Button kind="quiet" size="sm" h={26} minW={30} icon="plus" label="New page" onPress={() => frame.go('home')} /></Row>
  if (!pages.length) return <Col w="fill" gap={0} pad={[10, 0, 0, 0]}>{head}<SidebarNote>No pages yet</SidebarNote></Col>
  return (
    <Col w="fill" gap={0} pad={[10, 0, 0, 0]}>
      {head}
      <Row w="fill" gap={4} align="start"><Stem n={shown.length} on={shown.findIndex(p => p.id === frame.at)} bad={shown.map((p, i) => p.broken ? i : -1)} /><Col grow gap={0}>{shown.map(p => <Row key={p.id} w="fill" h={HIGH} label={p.title} onPress={() => frame.go(p.id)}><Text size="md" lines={1} italic={frame.at === p.id} weight={frame.at === p.id ? 600 : 400} color={frame.at === p.id ? 'accent' : 'text'} hover={{ color: 'accent' }}>{p.title}</Text></Row>)}</Col></Row>
      {pages.length > 9 && <PlainRow title={all ? 'Show fewer' : `Show all ${pages.length}`} tone="muted" onPress={() => setAll(!all)} />}
    </Col>
  )
}
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={31} gap={12} pad={[12, about ? 5 : 0]} radius={[16, 2, 16, 2]} bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} stroke={1.4} color="accent" />}<Col grow gap={0}><Text size={up(15)} lines={1} italic={on} color={tone ?? 'text'} weight={on ? 600 : 400}>{title}</Text>{about && <Text size="xs" lines={1} italic color="muted">{about}</Text>}</Col>{end}</Row> }
export function SidebarNote({ children }) { return <Row w="fill" minH={31} pad={[12, 0]}><Text size="sm" italic lines={1} color="muted">{children}</Text></Row> }
export function SidebarSection({ title, action, children }) { return <Col w="fill" gap={0} pad={[14, 0, 0, 0]}><Row w="fill" h={28} pad={[12, 0]}><Small color="muted" grow>{title}</Small>{action}</Row>{children}</Col> }
// The sheet: two thin lines round it, and what it shows written under it.
export function PageSheet({ w }) {
  const i = usePlaces().pages.findIndex(p => p.id === app.page.id)
  return <Col w={w} h="fill" pad={4} gap={0} border="accent" bg="bg"><Outlet w={w - 10} h="fill" border="line" /><Row w="fill" h={30} gap={12} pad={[12, 0]}><Text size="sm" color="muted">{i < 0 ? 'Plate' : `Plate ${i + 1}`}</Text><Col grow /><Text size="sm" italic color="muted" lines={1}>{app.page.title}</Text></Row></Col>
}
export function PageTitle({ frame }) { return <Stack w="hug"><Row h={frame.phone ? 46 : 34} gap={8} pad={[10, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={frame.phone ? 22 : 18} italic lines={1} hover={{ color: 'accent' }}>{frame.title}</Text><Icon name="chevron-down" size={13} stroke={1.4} color="accent" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack> }
export function EnvironmentName({ onPress }) { const here = useRecord('session', 'this'); return <Row w="hug" maxW="fill" h={44} gap={10} pad={[screen.narrow ? 2 : 12, 0]} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={onPress}><Logo size={18} /><Text size={22} italic weight={500} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row> }
export function PhoneTab({ title, on, dot, onPress }) { return <Stack grow h="fill" align="center" justify="center" label={title} onPress={onPress}><Col w="hug" align="center" gap={3}><Draw w={40} h={16}><Path d={leaf(20, 14, 20, -28, 4.6) + leaf(20, 14, 20, -152, 4.6)} fill={on ? 'accent' : dot ? 'warn' : 'line'} /></Draw><Text size="sm" italic={on} weight={600} lines={1} color={on ? 'accent' : dot === 'warn' ? 'warn' : 'text'}>{title}</Text></Col></Stack> }
export function BrowseTile({ icon, title, onPress }) { return <Row w="fill" h={56} gap={12} pad={[18, 0]} radius={[28, 3, 28, 3]} bg="raised" label={title} onPress={onPress}><Icon name={icon} size={19} stroke={1.4} color="accent" /><Text size="lg" italic>{title}</Text></Row> }

// ---- home: the pages grow left and right from one stem

export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, w = Math.min(960, screen.width - (phone ? 32 : 72)), mid = phone ? 44 : 130, each = phone ? w - mid : (w - mid) / 2, high = phone ? 124 : 118, some = pages.slice(0, phone ? 5 : 8), rows = some.length, x = phone ? 16 : mid / 2, more = [...working, ...chats].slice(0, 5)
  const sway = y => x + (phone ? 3 : 7) * Math.sin(y / 70), h = rows * (phone ? high : high * 0.62) + (phone ? 0 : 60)
  const yOf = i => (phone ? i * high : i * high * 0.62)
  const stem = Array.from({ length: Math.ceil(h / 14) + 1 }, (_, i) => `${i ? 'L' : 'M'}${n1(sway(i * 14))} ${i * 14}`).join(''), twigs = some.map((p, i) => { const y = yOf(i) + 78, left = !phone && i % 2 === 0; return { y, left, d: `M${n1(sway(y))} ${y}Q${n1(sway(y) + (left ? -20 : 16))} ${y - 10} ${left ? 4 : mid - 4} ${y - 26}` } })
  const thumb = phone ? 96 : 138
  return (
    <Col w="fill" align="center" pad={[phone ? 26 : 44, phone ? 16 : 36, 64, phone ? 16 : 36]}><Col w={w} gap={phone ? 30 : 40}>
      <Col w="fill" align="center" gap={14}><Sprig w={150} h={34} pairs={6} /><Text italic align="center" size={phone ? 34 : 50} weight={400} leading={1.05} track={-0.6}>What do you want to make?</Text>
        {able ? <Col w="fill" maxW={660} gap={0} bg="surface" border="accent" radius={[44, 4, 44, 4]}><Entry w="fill" lines={2} focus={!phone} size={18} pad={[22, 26, 4, 30]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" justify="end" pad={[0, 14, 14, 14]}><Button kind="primary" off={!words.trim()} onPress={send}>Ask</Button></Row></Col> : <SetUp agents={agents} />}</Col>
      {(asks.length > 0 || trouble.length > 0) && <Row w="fill" gap={24} align="start" wrap>{asks[0] && <Col grow={3} minW={280} gap={8}><Card border="warn"><Question ask={asks[0]} /></Card>{asks.length > 1 && <Button kind="quiet" size="sm" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button>}</Col>}{trouble.length > 0 && <Col grow={2} minW={240}>{trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Col>}</Row>}
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      {rows > 0 && <Stack w={w} h={h + 70}>
        <Col x={phone ? 0 : each} y={0} w={mid} h={h + 40}><Draw w={mid} h={h + 40}><Path d={stem} stroke={LEAF} strokeW={2.4} /><Path d={twigs.map(t => t.d).join('')} stroke={LEAF} strokeW={1.5} /><Path d={twigs.map(t => leaf(sway(t.y - 34), t.y - 34, phone ? 15 : 34, t.left ? -30 : -150, phone ? 5 : 9) + leaf(sway(t.y - 8), t.y - 8, phone ? 13 : 27, t.left ? 24 : 156, phone ? 4 : 7)).join('') + leaf(sway(8), 14, phone ? 14 : 22, -90, 6)} fill={PALE} stroke={LEAF} strokeW={1} /><Path d={twigs.map(t => leaf(t.left ? 22 : mid - 22, t.y - 21, phone ? 12 : 22, t.left ? 150 : 20, phone ? 4 : 6)).join('')} fill={LEAF} /></Draw></Col>
        {some.map((p, i) => { const left = twigs[i].left; return <Row key={p.id} x={left ? 0 : phone ? mid : each + mid} y={yOf(i)} w={each} h={high - 14} gap={16} justify={left ? 'end' : 'start'} label={`Open ${p.title}`} hover={{ color: 'accent' }} onPress={() => app.open(p.id)}>{left && <Col grow align="end" gap={1}><Text italic size={21} leading={1.1} align="end" lines={2}>{p.title}</Text><Text size="sm" color="muted" align="end" lines={2}>{p.about}</Text></Col>}<Col w={thumb}><Picture of={p} w={thumb} view={[900, 640]} /></Col>{!left && <Col grow gap={1}><Text italic size={up(phone ? 19 : 21)} leading={1.1} lines={2}>{p.title}</Text><Text size="sm" color="muted" lines={2}>{p.about}</Text></Col>}</Row> })}
      </Stack>}
      {more.length > 0 && <Section title="Chats" action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>}><Col w="fill" gap={0}>{more.map(c => <Row key={c.id} w="fill" h={phone ? 48 : 40} gap={12} label={c.title} hover={{ color: 'accent' }} onPress={() => app.open('chat', { chat: c.id })}><Draw w={18} h={12}><Path d={leaf(1, 9, 16, -20, 4)} fill={c.unread || c.waits ? 'accent' : PALE} /></Draw><Text lines={1} grow>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="xs" italic color="muted">{ago(c.at_ms)}</Text></Row>)}</Col></Section>}
    </Col></Col>
  )
}
export function Prompt({ message, last, docked, onEdit }) { return <Col w="fill" align="end" gap={6}><Col w="hug" maxW={docked || screen.narrow ? '88%' : 580} pad={[20, 13]} radius={[28, 3, 28, 3]} bg="accent"><Text select italic size="lg" leading={1.35} color="onAccent">{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col> }
export function DayLine({ children }) { return <Row w="fill" gap={14}><Divider w={undefined} grow /><Text italic size="sm" color="muted">{children}</Text><Divider w={undefined} grow /></Row> }
