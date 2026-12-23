// A camp among pines: the last green of the sky, dark trees, and sewn badges for the pages.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Pine camp', about: 'Dark pines, a fire between them and sewn badges', dark: true, tags: ['dark', 'nature', 'warm', 'travel'],
  colors: { bg: '#10231f', surface: '#17302a', raised: '#22423a', line: '#355b50', text: '#f4eeda', muted: '#a9c0b2', accent: '#ff9a4d', onAccent: '#241003', good: '#9ddc9f', warn: '#ffc766', bad: '#ffaf9f' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 24, title: 34, hero: 54 }, weights: { title: 800, label: 600 },
  radius: { control: 9, card: 14, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#7fbf8a', '#f3d27a', '#6fb3b8', '#d97a5a', '#f4eeda'],
}
const SIDE = { dark: false, colors: { bg: '#e8dbbd', surface: '#f3ead3', raised: '#d8c8a2', line: '#bba878', text: '#1d322b', muted: '#56604a', accent: '#a5430f', onAccent: '#fff6e6', good: '#2c5f3a', warn: '#744606', bad: '#9c2d1c' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
// A pine is four skirts, each wider than the one above.
const pine = (x, y, t) => `M${x} ${y - t}` + [0.3, 0.52, 0.76, 1].map((k, i) => `L${x + t * 0.1 * (i + 1.4)} ${y - t + t * k}L${x + t * 0.055 * (i + 0.7)} ${y - t + t * (k - 0.03)}`).join('') + `V${y}H${x}Z` + `M${x} ${y - t}` + [0.3, 0.52, 0.76, 1].map((k, i) => `L${x - t * 0.1 * (i + 1.4)} ${y - t + t * k}L${x - t * 0.055 * (i + 0.7)} ${y - t + t * (k - 0.03)}`).join('') + `V${y}H${x}Z`
const row = (w, y, t, step, k) => Array.from({ length: Math.ceil(w / step) + 1 }, (_, i) => pine(i * step + (i * 37 % 13) * step / 26, y, t * (0.62 + (i * k % 17) / 34))).join('')
const Wood = ({ w, h }) => <Stack w={w} h={h} bg={{ stops: ['#0f2a2c', ['#2a5a50', 0.55], '#e8a860'], angle: 180 }}><Draw w={w} h={h}><Path d={Array.from({ length: 26 }, (_, i) => `M${(i * 331) % w} ${(i * 47) % Math.round(h * 0.4)}h1.8`).join('')} stroke="#f4eeda" strokeW={1.8} opacity={0.7} /><Path d={row(w, h, h * 0.62, 34, 5)} fill="#2b5148" /><Path d={row(w, h, h * 0.72, 58, 11)} fill="#193831" /></Draw><Draw w={w} h={h}><Path d={row(w, h + 8, h * 0.8, 96, 7)} fill="bg" /><Rect x={0} y={h - 7} w={w} h={7} fill="bg" /></Draw></Stack>
const PATCH = [['#c2502f', '#f3d27a'], ['#2f6f73', '#f4eeda'], ['#d99a2b', '#3a2008'], ['#4b7a43', '#f3e6b8'], ['#6d4a86', '#f3d27a'], ['#8f3440', '#f4eeda']]
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), size = Math.min(136, each - 24), c = size / 2
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => { const [bg, ink] = PATCH[i]; return <Col key={p.id} w={each} align="center" gap={12} pad={[8, 18]} radius={14} bg="surface" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={size} h={size} align="center" justify="center"><Draw w={size} h={size}><Circle cx={c} cy={c} r={c - 1} fill={ink} /><Circle cx={c} cy={c} r={c - 6} fill={bg} /><Circle cx={c} cy={c} r={c - 12} stroke={ink} strokeW={1.6} dash={[6, 4]} /><Path d={pine(c, size - 24, size * 0.3) + pine(c - size * 0.24, size - 24, size * 0.22) + pine(c + size * 0.24, size - 24, size * 0.22)} fill={ink} opacity={0.35} /></Draw><Icon name={p.icon ?? 'file'} size={size * 0.34} color={ink} stroke={2} /></Stack><Text font="slab" weight={700} lines={1}>{p.title}</Text></Col> })}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1000, screen.width - 2 * pad), high = phone ? 190 : 260
  return <Col w="fill" align="center" gap={0}><Wood w={screen.width} h={high} /><Col w="fill" align="center" pad={[phone ? 18 : 26, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 48}><Col w="fill" gap={20}><Text size={phone ? 32 : 'hero'} font="title" weight={800} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
