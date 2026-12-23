// White sails and signal flags: every page flies one of its own.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Signal flags', about: 'White sailcloth, navy lines and a bright flag for each page', dark: false, tags: ['light', 'sport', 'travel', 'colourful'],
  colors: { bg: '#ffffff', surface: '#f3f6fa', raised: '#e4eaf3', line: '#bfcbdc', text: '#0b1f44', muted: '#4c5d7e', accent: '#d61f2c', onAccent: '#ffffff', good: '#156b45', warn: '#83530a', bad: '#ab1723' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 24, title: 34, hero: 58 }, weights: { title: 400, label: 600 },
  radius: { control: 3, card: 3, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#1547b0', '#f9c80e', '#0b1f44', '#2f9a6a', '#8fa3c4'],
}
const SIDE = { dark: true, colors: { bg: '#0b1f44', surface: '#132b59', raised: '#1f3b70', line: '#3d588c', text: '#ffffff', muted: '#bccae4', accent: '#f9c80e', onAccent: '#0b1f44', warn: '#ffd98a', bad: '#ffb3ac' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const R = '#d61f2c', B = '#1547b0', Y = '#f9c80e', W = '#ffffff', K = '#0b1f44'
// Flags on a field of 60 by 40: the ground, and what is sewn on it.
const FLAGS = [[B, [[W, 'M10 8H50V32H10Z'], [R, 'M20 14H40V26H20Z']]], [Y, [[B, 'M0 0H30V40H0Z']]], [W, [[R, 'M0 0L60 0L0 40Z'], [Y, 'M60 0V40H0Z']]], [R, [[W, 'M0 0H7L30 15.6L53 0H60V4.6L36.6 20L60 35.4V40H53L30 24.4L7 40H0V35.4L23.4 20L0 4.6Z']]], [Y, [[K, 'M0 0H15V20H0ZM30 0H45V20H30ZM15 20H30V40H15ZM45 20H60V40H45Z']]], [W, [[B, 'M22 0H38V14H60V26H38V40H22V26H0V14H22Z']]], [B, [[W, 'M0 13H60V27H0Z']]], [W, [[R, 'M30 4a16 16 0 1 0 .1 0Z']]], [Y, [[R, 'M0 28L42 0H60L0 40ZM18 40L60 12V24L36 40ZM0 0H18L0 12Z']]]]
const Flag = ({ i, w, h, turn }) => { const [bg, l] = FLAGS[i % 9]; const sx = w / 60, sy = h / 40, fit = d => d.replace(/([MLHVaZ])([^MLHVaZ]*)/g, (m, c, r) => { const n = r.trim().split(/[ ,]+/).filter(Boolean).map(Number); return c === 'H' ? `H${n[0] * sx}` : c === 'V' ? `V${n[0] * sy}` : c === 'a' ? `a${n[0] * sy} ${n[1] * sy} 0 1 0 .1 0` : c === 'Z' ? 'Z' : c + n.map((v, k) => v * (k % 2 ? sy : sx)).join(' ') }); return <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={bg} />{l.map(([c, d], k) => <Path key={k} d={fit(d)} fill={c} />)}<Rect x={0.75} y={0.75} w={w - 1.5} h={h - 1.5} stroke={K} strokeW={1.5} /></Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 20 * (cols - 1)) / cols), high = Math.round(each * 0.62)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[20, 22]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={10} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Flag i={i} w={each} h={high} /><Row w="fill" gap={8}><Icon name={p.icon ?? 'file'} size={16} color="muted" /><Text weight={600} lines={1} grow>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
// A line of flags hangs across the top.
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, fw = phone ? 54 : 92, fh = fw * 0.68, n = Math.floor(W / (fw + 14)), gap = W / n, y = i => { const t = (i + 0.5) / n; return 10 + 4 * (phone ? 14 : 34) * t * (1 - t) }
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={fh + (phone ? 40 : 66)}><Draw w={W} h={fh + (phone ? 40 : 66)}><Path d={`M0 8Q${W / 2} ${(phone ? 28 : 68) + 12} ${W} 8`} stroke={K} strokeW={2} /></Draw>{Array.from({ length: n }, (_, i) => <Col key={i} x={gap * i + (gap - fw) / 2} y={y(i)} w={fw} h={fh}><Flag i={i * 4 + 1} w={fw} h={fh} /></Col>)}</Stack><Col w="fill" align="center" pad={[phone ? 18 : 26, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 50}><Col w="fill" gap={22}><Text size={phone ? 32 : 'hero'} font="title" leading={1.06} track={phone ? -1 : -2}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
