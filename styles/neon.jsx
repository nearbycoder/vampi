// Glass tubes on a brick wall: pink, blue and a little green, each with its light on the wall behind.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox as Box, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Neon', about: 'Bent glass tubes in pink and blue on a dark brick wall', dark: true, tags: ['dark', 'signs', 'loud', 'colourful'],
  colors: { bg: '#17121c', surface: '#211a29', raised: '#31263c', line: '#4a3a59', text: '#fbf0ff', muted: '#bfaccb', accent: '#ff5fb4', onAccent: '#2b0319', good: '#7dffbf', warn: '#ffd66b', bad: '#ff9d9d' },
  fonts: { body: 'rounded', title: 'script' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 28, title: 44, hero: 74 }, weights: { title: 400, label: 600 },
  radius: { control: 99, card: 20, pill: 99 }, control: { h: 39, touch: 48, pad: 19 }, card: { bg: 'surface', border: 'line', pad: 20, shadow: null }, line: 1.5,
  chart: ['accent', '#59d3ff', '#7dffbf', '#ffd66b', '#b48cff', '#ff8a5f'],
}
export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={20} border="#ff5fb4" borderW={2.5} shadow={{ x: 0, y: 0, blur: 14, color: '#ff5fb480' }} /> }
const glow = (c, blur = 22) => ({ x: 0, y: 0, blur, color: c + '8c' })
const Bricks = ({ w, h }) => { const H = 24, W = 66, rows = Math.ceil(h / H); return <Draw w={w} h={h}><Path d={Array.from({ length: rows }, (_, j) => `M0 ${j * H}H${w}` + Array.from({ length: Math.ceil(w / W) + 1 }, (_, i) => `M${i * W + (j % 2) * W / 2} ${j * H}v${H}`).join('')).join('')} stroke="#0b080e" strokeW={2.4} /><Path d={Array.from({ length: 40 }, (_, i) => { const j = i * 7 % rows; return `M${(i * 13 % Math.ceil(w / W)) * W + (j % 2) * W / 2 + 2} ${j * H + 2}h${W - 4}v${H - 4}h${4 - W}Z` }).join('')} fill="#ffffff" opacity={0.022} /></Draw> }
// A tube is drawn three times: wide and faint, narrow and strong, and white in the middle.
const Tube = ({ d, c }) => <><Path d={d} stroke={c} strokeW={16} cap="round" opacity={0.14} /><Path d={d} stroke={c} strokeW={5} cap="round" /><Path d={d} stroke="#ffffff" strokeW={1.6} cap="round" opacity={0.85} /></>
export function AskBox(p) { return <Col w="fill" radius={26} border="#59d3ff" borderW={2} shadow={glow('#59d3ff', 26)} bg="surface"><Styled with={{ radius: { card: 24 }, colors: { line: '#211a29' } }}><Box {...p} /></Styled></Col> }
const C = ['#ff5fb4', '#59d3ff', '#7dffbf', '#ffd66b', '#b48cff', '#ff8a5f']
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 24 * (cols - 1)) / cols)
  return <HomeSection title="Pages" gap={18}><Grid w="fill" cols={cols} gap={24}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} h={140} align="center" justify="center" gap={14} pad={[12, 0]} radius={[22, 70, 26, 16, 60, 22][i]} bg="surface" border={C[i]} borderW={3} shadow={glow(C[i])} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={38} color={C[i]} stroke={2} /><Text weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 52, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, H = phone ? 300 : 420, k = phone ? 0.5 : 1, x = W - (phone ? 150 : 330), y = phone ? 12 : 26
  const p = (a, b) => `${x + a * k} ${y + b * k}`
  return <Stack w="fill"><Bricks w={W} h={H} /><Draw w={W} h={H}><Tube d={`M${p(20, 60)}L${p(150, 60)}L${p(150, 20)}L${p(250, 90)}L${p(150, 160)}L${p(150, 120)}L${p(20, 120)}`} c="#59d3ff" /><Tube d={`M${p(0, 40)}V${y + 140 * k}M${p(-22, 52)}V${y + 128 * k}`} c="#7dffbf" /><Path d={`M0 ${H - 120}H${W}V${H}H0Z`} fill={{ from: '#17121c00', to: '#17121c', angle: 180 }} /></Draw><Col w="fill" align="center" pad={[phone ? 104 : 76, pad, 64, pad]}><Col w={w} gap={phone ? 36 : 60}><Col w="fill" gap={phone ? 22 : 40}><Text size={phone ? 41 : 'hero'} font="title" weight={400} leading={1.25} color="#ff9dd1" maxW={phone ? undefined : 520}>What do you want to make?</Text>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
