// A printed comic: black outlines, flat inks, dots for the shades, and what is asked for goes in a speech balloon.
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox as Box, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Comic', about: 'Black outlines, flat inks and dots, in panels', dark: false, tags: ['light', 'print', 'playful', 'loud'],
  colors: { bg: '#fffdf5', surface: '#ffffff', raised: '#ffeb99', line: '#111111', text: '#111111', muted: '#54524a', accent: '#d8202a', onAccent: '#ffffff', good: '#0b6b3f', warn: '#8a4a00', bad: '#ad111c' },
  fonts: { body: 'rounded', title: 'black' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 38, hero: 62 }, weights: { title: 400, label: 800 },
  radius: { control: 8, card: 2, pill: 99 }, control: { h: 40, touch: 48, pad: 17 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 3,
  shadow: { card: null, pop: { x: 7, y: 7, blur: 0, color: '#111111' } }, chart: ['#d8202a', '#1b6fd0', '#f7c600', '#14a05a', '#8a3fb5', '#111111'],
}
const SIDE = { dark: false, colors: { bg: '#ffd400', surface: '#f3ca01', raised: '#e7c102', line: '#b89905', text: '#111111', muted: '#453c0d', accent: '#111111', onAccent: '#ffd400', good: '#195939', warn: '#6c4408', bad: '#932217' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const INKS = [['#ffd400', '#ff9d00'], ['#46b8f0', '#1b83d6'], ['#ff7d6b', '#e0343c'], ['#7fd67a', '#3cab53'], ['#c79bf0', '#9660d2'], ['#ffb03b', '#f07c1a']]
// Dots that grow towards one side, as shades were printed.
const Dots = ({ w, h, color, gap = 13 }) => <Draw w={w} h={h}>{[0, 1, 2, 3].map(k => <Path key={k} d={Array.from({ length: Math.ceil(h / gap) + 1 }, (_, j) => Math.floor(j / (h / gap) * 4) === k ? Array.from({ length: Math.ceil(w / gap) + 1 }, (_, i) => `M${i * gap + (j % 2) * gap / 2} ${j * gap}h.01`).join('') : '').join('')} stroke={color} strokeW={2 + k * 2.6} />)}</Draw>
const HARD = { x: 4, y: 4, blur: 0, color: '#111111' }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} borderW={2.5} {...(p.off ? {} : { primary: { border: 'line', shadow: { x: 3, y: 3, blur: 0, color: 'line' }, hover: { shadow: { x: 1, y: 1, blur: 0, color: 'line' } } }, plain: { bg: 'surface', border: 'line', hover: { bg: 'raised' } } }[kind])} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={32} gap={10} pad={[9, about ? 5 : 0]} radius={8} bg={on ? '#ffd400' : undefined} border={on ? 'line' : 'line/0'} borderW={2.5} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} stroke={2.4} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 800 : 600} color={on ? 'text' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill"><Row w="hug" h={30} pad={[12, 0]} bg="#ffd400" border="line" borderW={2.5}><Text size="sm" weight={900} upper>{title}</Text></Row><Space />{action}</Row>{children}</Col> }
// The balloon, with its tail.
export function AskBox(p) { return <Col w="fill" gap={0}><Styled with={{ radius: { card: 26 } }}><Box {...p} /></Styled><Draw w={90} h={30}><Path d="M34 -3L22 26L66 -3" fill="surface" stroke="line" strokeW={3} /></Draw></Col> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, gap = 12, high = phone ? 132 : 168, row = [0.42, 0.58, 0.58, 0.42, 0.42, 0.58]
  return <HomeSection title="Pages"><Row w="fill" gap={gap} wrap>{pages.slice(0, 6).map((p, i) => { const each = Math.floor((w - gap) * row[i]); return <Stack key={p.id} w={each} h={high} bg={INKS[i][0]} border="line" borderW={3} clip hover={{ opacity: 0.9 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Dots w={each} h={high} color={INKS[i][1]} /><Col x={each / 2 - 34} y={phone ? 20 : 30} w={68} h={68} radius={34} bg="#ffffff" border="line" borderW={3} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={34} stroke={2.4} color="#111111" /></Col><Row x={-3} y={high - 37} w="hug" maxW={each - 12} h={34} pad={[12, 0]} bg="#ffffff" border="line" borderW={3}><Text weight={800} size="sm" lines={1}>{p.title}</Text></Row></Stack> })}</Row></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 14 : 36, w = Math.min(1080, screen.width - 2 * pad), big = useStyle().sizes.hero, high = phone ? 176 : Math.round(big * 2.1) + 84
  return <Col w="fill" align="center" pad={[phone ? 14 : 28, pad, 64, pad]}><Col w={w} gap={phone ? 24 : 32}><Col w="fill" gap={phone ? 14 : 18}><Stack w={w} h={high} bg="#46b8f0" border="line" borderW={3} clip><Dots w={w} h={high} color="#1b83d6" gap={16} /><Draw w={w} h={high}><Path d={Array.from({ length: 22 }, (_, i) => { const a = i * Math.PI / 11, x = w * 0.84, y = high * 0.5, r = (i % 2 ? 0.27 : 0.52) * high; return `${i ? 'L' : 'M'}${x + r * 1.25 * Math.cos(a)} ${y + r * Math.sin(a)}` }).join('') + 'Z'} fill="#ffd400" stroke="line" strokeW={3} /></Draw><Col x={phone ? 14 : 28} y={phone ? 22 : 34} w="hug" bg="#ffffff" border="line" borderW={3} pad={phone ? [14, 10] : [22, 14]} shadow={HARD}><Text font="black" size={phone ? 30 : 'hero'} leading={1.02} w={phone ? 220 : Math.round(big * 8.4)}>What do you want to make?</Text></Col></Stack>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
