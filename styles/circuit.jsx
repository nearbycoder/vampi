// A white circuit board: gold tracks, black chips with legs, everything lettered in small capitals.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection as Plain, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Circuit', about: 'A white board, gold tracks and black chips', dark: false, tags: ['light', 'science', 'computer', 'geometric'],
  colors: { bg: '#f3f4f1', surface: '#fcfcfa', raised: '#e3e5df', line: '#c3a55c', text: '#17191a', muted: '#565b58', accent: '#1b1d1e', onAccent: '#f3d98c', good: '#1b6b3f', warn: '#7d5408', bad: '#9f2620' },
  fonts: { body: 'sans', title: 'mono' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 22, title: 28, hero: 42 }, weights: { title: 500, label: 500 },
  radius: { control: 3, card: 3, pill: 99 }, control: { h: 34, touch: 45, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: null }, line: 1.5,
  chart: ['#b98a2b', '#17191a', '#3f7f6b', '#c4543f', '#5a78b0', '#b9bcb4'], motion: 'none',
}
const SIDE = { dark: true, colors: { bg: '#11503a', surface: '#1c5842', raised: '#28604b', line: '#56816b', text: '#f6f3df', muted: '#c8d2bf', accent: '#f0cd74', onAccent: '#1c1503', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffc1b7' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const GOLD = '#c99a35', turns = (x, y, l) => `M${x} ${y}` + l.map(([a, b]) => `l${a} ${b}`).join('')
// Tracks run in bundles, turn at half right angles, and end on a drilled pad.
const Tracks = ({ w, h }) => { const n = 11, at = i => w - 60 - i * 15, end = i => 60 + i * 17; return <Draw w={w} h={h}><Path d={Array.from({ length: n }, (_, i) => turns(at(i), 0, [[0, 30 + i * 6], [-46, 46], [0, end(i)]])).join('') + Array.from({ length: 6 }, (_, i) => turns(w, 150 + i * 14, [[-40 - i * 8, 0], [-34, 34], [0, 40 + (i * 37) % 90]])).join('')} stroke={GOLD} strokeW={3} /><Path d={Array.from({ length: n }, (_, i) => { const x = at(i) - 46, y = 76 + i * 6 + end(i); return `M${x - 7} ${y}a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM${x - 3} ${y}a3 3 0 1 1 6 0a3 3 0 1 1 -6 0Z` }).join('')} fill={GOLD} evenodd /></Draw> }
export function HomeSection({ title, ...p }) { return <Plain title={<Text mono upper size={11} track={1.2}>{title}</Text>} {...p} /> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, gap = 26, each = Math.floor((w - gap * (cols - 1)) / cols), high = Math.min(150, Math.round(each * 0.66)), pins = Math.floor((each - 24) / 18)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[gap, 22]}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high + 24} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high + 24}><Path d={Array.from({ length: pins }, (_, k) => { const x = (each - pins * 18) / 2 + k * 18 + 5; return `M${x} 0h8v14h-8ZM${x} ${high + 10}h8v14h-8Z` }).join('')} fill={GOLD} /><Rect x={0} y={11} w={each} h={high + 2} r={4} fill="#1b1d1e" /><Path d={`M0 ${high / 2 + 2}a10 10 0 0 1 0 20Z`} fill="#3a3e40" /><Circle cx={20} cy={30} r={3.5} fill="#5b6062" /></Draw><Col w={each} h={high + 24} pad={[26, 26, 24, 34]} justify="between"><Row w="fill"><Space /><Icon name={p.icon ?? 'file'} size={22} color="#f3d98c" stroke={1.6} /></Row><Col w="fill" gap={3}><Text mono size={each > 220 ? 15 : 12} weight={500} color="#ffffff" lines={2} leading={1.2}>{p.title}</Text><Text mono size={11} color="#b9bdbb">{`U${i + 1}`}</Text></Col></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad)
  return <Stack w="fill">{!phone && <Tracks w={screen.width} h={360} />}<Col w="fill" align="center" pad={[phone ? 28 : 72, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 56}><Col w="fill" gap={20}><Text size={phone ? 27 : 'hero'} font="mono" weight={500} leading={1.15} track={-1} maxW={phone ? undefined : 620}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
