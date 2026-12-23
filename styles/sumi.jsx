// Ink and a brush on white paper: one circle in a single stroke, a red seal, and a great deal of nothing.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox as Box, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { ago } from 'kit/words'

export const style = {
  title: 'Brush', about: 'One circle of ink, a red seal and much empty paper', dark: false, tags: ['light', 'calm', 'craft', 'minimal'],
  colors: { bg: '#f7f5f0', surface: '#fdfcf9', raised: '#e9e5dc', line: '#d3cdc0', text: '#1c1a18', muted: '#5f5a52', accent: '#a82a1f', onAccent: '#fdfcf9', good: '#3a6149', warn: '#7c5110', bad: '#9b261d' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, title: 40, hero: 56 }, weights: { title: 300, label: 400 },
  radius: { control: 1, card: 0, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'bg', border: 'line/0', pad: [0, 14], shadow: null },
  chart: ['#1c1a18', '#a82a1f', '#8d867a', '#5c6f63', '#b9a37a', '#c9c3b6'], motion: 'smooth',
}
// The stroke starts wet and heavy and runs dry: hairs of the brush that end one after the other.
const Circle_ = ({ size, x, y }) => <Draw x={x} y={y} w={size} h={size} view={[200, 200]}>{Array.from({ length: 15 }, (_, i) => <Arc key={i} cx={100 + (i % 4) * 0.5} cy={101 - (i % 3) * 0.7} r={72 + i * 1.35} from={118 + (i % 5) * 3} to={372 + ((i * 7) % 11) * 8} stroke="text" strokeW={i % 4 === 2 ? 1.1 : 1.9} cap="round" opacity={0.92} />)}</Draw>
const Seal = ({ size = 38 }) => <Stack w={size} h={size} radius={4} bg="accent" align="center" justify="center"><Logo size={size * 0.52} color="onAccent" /></Stack>
const Dash = ({ w = 26, color = 'text' }) => <Draw w={w} h={8}><Path d={`M1 5Q${w * 0.4} 1.6 ${w - 1} 3.4Q${w * 0.5} 6.6 1 5Z`} fill={color} stroke={color} strokeW={1} /></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function AskBox(p) { return <Styled with={{ colors: { line: '#1c1a18' }, line: 1 }}><Box {...p} /></Styled> }
export function SidebarRow({ title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={32} gap={8} pad={[8, about ? 5 : 0]} label={label ?? title} onPress={onPress}><Col w={18}>{on && <Dash w={16} color="accent" />}</Col><Col grow gap={0}><Text lines={1} size="sm" color={tone ?? 'text'} hover={{ color: 'accent' }}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
export function PageSheet({ w }) { return <Row w={w} h="fill" gap={0} align="stretch"><Col w={1} h="fill" bg="line" /><Outlet w={w - 1} h="fill" /></Row> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={10}><Dash /><Text size="sm" italic grow>{title}</Text>{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow
  return <HomeSection title="Pages" gap={6}><Col w="fill" gap={0}>{pages.slice(0, 6).map(p => <Row key={p.id} w="fill" minH={phone ? 60 : 68} gap={16} align="center" label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text size={phone ? 24 : 30} weight={300} lines={1} grow hover={{ color: 'accent' }}>{p.title}</Text><Text size="sm" italic color="muted">{ago(p.opened_ms)}</Text></Row>)}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 22 : 64, w = Math.min(980, screen.width - 2 * pad), size = phone ? 230 : 400
  return <Stack w="fill"><Stack w={screen.width} h={size} clip><Circle_ size={size} x={phone ? screen.width - 170 : screen.width - size - 70} y={phone ? -50 : 4} /></Stack><Col w="fill" align="center" pad={[phone ? 150 : 128, pad, 80, pad]}><Col w={w} gap={phone ? 40 : 84}><Col w="fill" gap={phone ? 22 : 36}><Row w="fill" gap={24} align="end"><Text size={phone ? 36 : 'hero'} font="title" weight={300} leading={1.12} w={phone ? 270 : 430}>What do you want to make?</Text>{!phone && <Seal />}</Row><Col w={phone ? 'fill' : Math.min(w, 620)}>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col></Col><Rest h={h} w={w} /></Col></Col></Stack>
}
