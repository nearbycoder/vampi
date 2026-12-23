// The atomic age: boomerangs, kidney tables and starbursts in mint, coral and mustard, with a script for the sign.
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Fifties', about: 'Boomerangs and starbursts in mint, coral and mustard', dark: false, tags: ['light', 'vintage', 'playful', 'warm'],
  colors: { bg: '#f7efdc', surface: '#fffaee', raised: '#d5e9de', line: '#c9bfa4', text: '#24312f', muted: '#525d57', accent: '#b8402c', onAccent: '#fffaee', good: '#226350', warn: '#7d4c00', bad: '#9c281e' },
  fonts: { body: 'geo', title: 'script' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 36, hero: 60 }, weights: { title: 400, label: 600 },
  radius: { control: 14, card: 18, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1.5,
  chart: ['#d4543c', '#6fb7a5', '#e3a62f', '#24312f', '#9ab56a', '#e79a83'],
}
const SIDE = { dark: false, colors: { bg: '#8ccbbc', surface: '#86c3b5', raised: '#80bcae', line: '#689d91', text: '#13302c', muted: '#284843', accent: '#13302c', onAccent: '#f4fbf8', good: '#164a30', warn: '#5a3808', bad: '#7a1c14' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const INKS = ['#8ccbb9', '#ee8a72', '#f0bd4c', '#a9c686', '#8fbcd0', '#e9a7a0']
// Three soft shapes that fill a square of 100, and a star of thin rays with a ball at every end.
const SOFT = ['M12 38C18 10 58 6 80 20S96 66 74 82S40 74 34 88S4 70 12 38Z', 'M8 24C30 4 50 34 70 22S98 34 90 60S60 92 42 78S-6 60 8 24Z', 'M20 12C46 -2 92 14 92 46S66 96 38 92S28 66 16 58S2 24 20 12Z']
const star = (n, r) => { const at = (i, k) => { const a = i * 2 * Math.PI / n + 0.2, q = (i % 2 ? 0.62 : 1) * r * k; return `${(50 + q * Math.cos(a)).toFixed(1)} ${(50 + q * Math.sin(a)).toFixed(1)}` }; return [Array.from({ length: n }, (_, i) => `M50 50L${at(i, 1)}`).join(''), Array.from({ length: n }, (_, i) => `M${at(i, 1)}h.01`).join('')] }
const Burst = ({ x, y, size, color = 'text', n = 12 }) => { const [rays, balls] = star(n, 44); return <Draw x={x} y={y} w={size} h={size} view={[100, 100]}><Path d={rays} stroke={color} strokeW={1.4} /><Path d={balls} stroke="accent" strokeW={7} /></Draw> }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} radius={[18, 8, 18, 8]} {...(kind === 'plain' && !p.off ? { border: 'raised' } : {})} {...p} /> }
export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) { return <Row w="fill" minH={32} gap={10} pad={[10, about ? 5 : 0]} radius={[18, 8, 18, 8]} bg={on ? '#8ccbb9' : undefined} hover={on ? undefined : { bg: 'raised' }} label={label ?? title} onPress={onPress}>{icon && <Icon name={icon} size={16} color={on ? '#24312f' : 'accent'} />}<Col grow gap={0}><Text lines={1} size="sm" weight={on ? 600 : 400} color={on ? '#24312f' : tone ?? 'text'}>{title}</Text>{about && <Text size="xs" lines={1} color="muted">{about}</Text>}</Col>{end}</Row> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.74)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 22]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={6} label={`Open ${p.title}`} hover={{ opacity: 0.82 }} onPress={() => app.open(p.id)}><Stack w={each} h={high} align="center" justify="center"><Draw w={each} h={high} view={[134, 100]}><Group x={17}><Path d={SOFT[i % 3]} fill={INKS[i]} /></Group><Path d={i % 2 ? 'M8 20q10 -12 20 0M112 84q10 -12 18 0' : 'M112 18h16M120 10v16M8 80h12M14 74v12'} stroke="text" strokeW={1.4} /></Draw><Icon name={p.icon ?? 'file'} size={Math.round(high * 0.32)} stroke={1.5} color="#24312f" /></Stack><Text weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 44, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, m = (W - w) / 2
  return <Stack w="fill">{!phone && <Draw w={W} h={420}><Group x={W - 330} y={-60}><Path d="M40 60C120 -20 330 40 330 190S250 330 190 250S0 180 40 60Z" fill="#8ccbb9" /></Group><Group x={W - 230} y={90}><Path d="M10 40C60 -10 150 10 170 70S120 130 90 100S-20 90 10 40Z" fill="#f0bd4c" /></Group></Draw>}{!phone && <Burst x={W - 330} y={24} size={150} />}{!phone && <Burst x={m + 560} y={14} size={70} n={8} />}<Col w="fill" align="center" pad={[phone ? 28 : 56, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 46}><Col w="fill" gap={phone ? 16 : 26}><Text size={phone ? 34 : 'hero'} font="script" leading={1.25} color="accent" maxW={phone ? 330 : 780}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
