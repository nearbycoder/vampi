// Grey stone that broke into six-sided columns, with lime green moss in the cracks.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Basalt', about: 'Six-sided grey stone with lime green moss between', dark: true, tags: ['dark', 'nature', 'geometric', 'calm'],
  colors: { bg: '#2c2e2f', surface: '#383b3c', raised: '#484c4d', line: '#5f6465', text: '#f4f5f1', muted: '#c8cbc9', accent: '#c4e35a', onAccent: '#1c2208', good: '#a8e08c', warn: '#f0c568', bad: '#ffcec6' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 12, md: 14, lg: 18, xl: 25, title: 36, hero: 60 }, weights: { title: 400, label: 500 },
  radius: { control: 4, card: 4, pill: 4 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#8fa3a6', '#e8a35c', '#f4f5f1', '#6f9b6a', '#c98f8f'],
}
const hex = (x, y, r) => 'M' + Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 30) * Math.PI / 180; return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
const STONE = ['#454a4c', '#5a6062', '#383c3d', '#6f7678', '#32393a']
// Columns of different height: each top has its own grey and a lit upper edge. Fewer of them stand near the left.
const Columns = ({ w, h, r }) => { const dx = r * 1.732, dy = r * 1.5, cells = Array.from({ length: Math.ceil(h / dy) + 1 }, (_, j) => Array.from({ length: Math.ceil(w / dx) + 1 }, (_, i) => [i, j])).flat().filter(([i, j]) => (i * 41 + j * 23) % 17 / 17 < 2.4 * (i * dx / w) - 0.7 * (j * dy / h) - (screen.narrow ? 0.3 : 0.72)), at = ([i, j]) => [(i + (j % 2) / 2) * dx, j * dy]; return <Draw w={w} h={h}><Path d={cells.map(q => { const [x, y] = at(q), R = r - 1.5, a = R * 0.866; return `M${x - a} ${y}V${y + R / 2 + 16}L${x} ${y + R + 16}L${x + a} ${y + R / 2 + 16}V${y}Z` }).join('')} fill="#17191a" />{STONE.map((c, k) => <Path key={c} d={cells.filter(([i, j]) => (i * 7 + j * 11) % 5 === k).map(q => hex(...at(q), r - 1.5)).join('')} fill={c} />)}<Path d={cells.map(q => { const [x, y] = at(q), R = r - 2.5; return `M${x - R * 0.866} ${y - R / 2}L${x} ${y - R}L${x + R * 0.866} ${y - R / 2}` }).join('')} stroke="#ffffff" strokeW={1.4} opacity={0.34} /><Path d={cells.filter(([i, j]) => (i * 5 + j * 3) % 7 === 0).map(q => { const [x, y] = at(q); return `M${x - r * 0.866} ${y + r / 2}L${x} ${y + r}L${x + r * 0.866} ${y + r / 2}` }).join('')} stroke="#c4e35a" strokeW={4} /></Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor(w / cols), r = Math.min(98, w / (cols + 0.5) / 1.732), rows = Math.ceil(Math.min(6, pages.length) / cols), wide = r * 1.732, left = (w - cols * wide - wide / 2) / 2
  return <HomeSection title="Pages"><Stack w="fill" h={r * 2 + (rows - 1) * r * 1.5}>{pages.slice(0, 6).map((p, i) => { const j = Math.floor(i / cols), x = Math.max(0, left) + (i % cols + (j % 2) / 2) * wide * (left < 0 ? w / (cols * wide + wide / 2) : 1), y = j * r * 1.5; return <Stack key={p.id} x={x} y={y} w={wide} h={r * 2} hover={{ opacity: 0.84 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={wide} h={r * 2}><Path d={hex(wide / 2, r, r - 3)} fill={i ? STONE[[4, 1, 2, 0, 4, 1][i]] : '#c4e35a'} /><Path d={`M${wide / 2 - (r - 4) * 0.866} ${r * 0.5 + 2}L${wide / 2} 4L${wide / 2 + (r - 4) * 0.866} ${r * 0.5 + 2}`} stroke={i % 4 === 3 ? '#c4e35a' : '#9aa2a3'} strokeW={2} /></Draw><Col w={wide} h={r * 2} align="center" justify="center" gap={10} pad={[12, 0]}><Icon name={p.icon ?? 'file'} size={30} stroke={1.6} color={i ? '#c4e35a' : '#1c2208'} /><Text size="sm" weight={600} color={i ? '#ffffff' : '#1c2208'} align="center" lines={2} leading={1.2}>{p.title}</Text></Col></Stack> })}</Stack></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1040, screen.width - 2 * pad)
  return <Stack w="fill"><Columns w={screen.width} h={phone ? 108 : 330} r={phone ? 22 : 44} /><Col w="fill" align="center" pad={[phone ? 124 : 104, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 56}><Col w="fill" gap={phone ? 22 : 34}><Text size={phone ? 35 : 'hero'} font="title" weight={400} leading={1.04} track={-1.5} maxW={phone ? undefined : 420}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
