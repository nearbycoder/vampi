// A quilt: every page a block of pieced cloth, sewn with a running stitch.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox as Box, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Quilt', about: 'Pieced blocks of red, navy and mustard cloth, stitched by hand', dark: false, tags: ['light', 'craft', 'warm', 'colourful'],
  colors: { bg: '#f1e6d2', surface: '#faf3e4', raised: '#e4d4b8', line: '#c4ad87', text: '#22304f', muted: '#545250', accent: '#a8322a', onAccent: '#fdf6e8', good: '#466237', warn: '#784f0c', bad: '#892822' },
  fonts: { body: 'serif', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 25, title: 36, hero: 54 }, weights: { title: 700, label: 600 },
  radius: { control: 6, card: 6, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#22304f', '#d99f36', '#7a9068', '#c77d5e', '#8fa3bf'],
}
const SIDE = { dark: true, colors: { bg: '#22304f', surface: '#2d3a56', raised: '#38445e', line: '#646a7b', text: '#fdf3e0', muted: '#cdc8c0', accent: '#f0b94a', onAccent: '#1a2440', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const R = '#a8322a', N = '#22304f', M = '#d99f36', S = '#7a9068', C = '#faf3e4'
// Six old blocks, each on a square of 80: the ground, then what lies on it.
const BLOCKS = [
  [C, [[N, 'M0 20L20 20L20 0ZM60 0L60 20L80 20ZM80 60L60 60L60 80ZM20 80L20 60L0 60Z'], [R, 'M20 20L40 0L60 20ZM60 20L80 40L60 60ZM20 60L40 80L60 60ZM20 20L0 40L20 60Z'], [M, 'M40 22L58 40L40 58L22 40Z']]],
  [N, [[R, 'M0 0H40L0 40ZM80 80H40L80 40Z'], [C, 'M40 0H80V40ZM40 80H0V40Z'], [M, 'M40 40L40 14L66 40ZM40 40L40 66L14 40Z']]],
  [S, [[C, 'M0 0H26V26H0ZM54 0H80V26H54ZM27 27H53V53H27ZM0 54H26V80H0ZM54 54H80V80H54Z'], [N, 'M6 6H20V20H6ZM60 6H74V20H60ZM33 33H47V47H33ZM6 60H20V74H6ZM60 60H74V74H60Z']]],
  [C, [[M, 'M0 20L40 0L80 20ZM0 60L40 40L80 60Z'], [R, 'M0 40L40 20L80 40ZM0 80L40 60L80 80Z']]],
  [M, [[N, 'M0 0H80V10H10V80H0Z'], [R, 'M10 70H70V10H80V80H10Z'], [S, 'M10 10H70V20H20V70H10Z'], [C, 'M20 60H60V20H70V70H20Z'], [R, 'M34 34H50V50H34Z']]],
  [R, [[C, 'M0 0L40 40L0 80ZM80 0L40 40L80 80Z'], [N, 'M14 28L26 40L14 52ZM66 28L54 40L66 52Z'], [M, 'M28 14L40 26L52 14ZM28 66L40 54L52 66Z']]],
]
const Block = ({ i, w, h = w }) => { const [bg, l] = BLOCKS[i % 6]; return <Draw w={w} h={h} view={[80, 80]}><Rect x={0} y={0} w={80} h={80} fill={bg} />{l.map(([c, d], k) => <Path key={k} d={d} fill={c} />)}<Path d="M4 4H76V76H4Z" stroke="#fdf6e8" strokeW={0.8} dash={[3, 2.4]} opacity={0.75} /></Draw> }
const Stitch = ({ w, h, color = 'line' }) => <Draw w={w} h={h}>{s => <Rect x={6} y={6} w={s.w - 12} h={s.h - 12} r={4} stroke={color} strokeW={1.6} dash={[7, 5]} />}</Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function Card(p) { return <Slab border="line" {...p} /> }
export function AskBox(p) { return <Stack w="fill" bg="#22304f" radius={8}><Stitch w="fill" h="fill" color="#d99f36" /><Col w="fill" pad={14}><Box {...p} /></Col></Stack> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={10}><Draw w={16} h={16} view={[16, 16]}><Path d="M0 0H16L0 16Z" fill="accent" /><Path d="M16 0V16H0Z" fill="#d99f36" /></Draw><Text font="slab" weight={700} grow>{title}</Text>{action}</Row>{children}</Col> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} radius={6} bg="surface" clip hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Block i={i} w={each} /><Row w="fill" gap={8} pad={[12, 11]}><Icon name={p.icon ?? 'file'} size={16} color="accent" /><Text font="slab" size="sm" weight={700} lines={1} grow>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1040, screen.width - 2 * pad), side = phone ? 44 : 60, n = Math.ceil(screen.width / side)
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={side} clip><Draw w={n * side} h={side} view={[n * 60, 60]}><Path d={Array.from({ length: n }, (_, i) => `M${i * 60} 60L${i * 60 + 30} 0L${i * 60 + 60} 60Z`).join('')} fill={R} /><Path d={Array.from({ length: n }, (_, i) => `M${i * 60 + 30} 0H${i * 60 + 90}L${i * 60 + 60} 60Z`).join('')} fill={N} /><Path d={Array.from({ length: n }, (_, i) => `M${i * 60 + 15} 60L${i * 60 + 30} 30L${i * 60 + 45} 60Z`).join('')} fill={M} /></Draw></Stack><Col w="fill" align="center" pad={[phone ? 28 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 48}><Col w="fill" gap={22}><Text size={phone ? 33 : 'hero'} font="title" weight={700} leading={1.08}>What do you want to make?</Text>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
