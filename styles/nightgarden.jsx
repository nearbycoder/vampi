// Flowers painted on black, as in an old still life: large petals that catch the light from one side.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Still life', about: 'Large painted flowers in low light on near black', dark: true, tags: ['dark', 'nature', 'elegant', 'warm'],
  colors: { bg: '#14110f', surface: '#1f1a17', raised: '#2e2722', line: '#4a3e35', text: '#f9ecdf', muted: '#bfa999', accent: '#f0a08c', onAccent: '#2a0d07', good: '#a9cf95', warn: '#eec072', bad: '#ff9e90' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 20, xl: 28, title: 44, hero: 74 }, weights: { title: 400, label: 600 },
  radius: { control: 99, card: 4, pill: 99 }, control: { h: 38, touch: 48, pad: 19 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#d9b26a', '#8fae7c', '#c06a80', '#f9ecdf', '#8a7bb0'], motion: 'smooth',
}
const SIDE = { dark: true, colors: { bg: '#26331f', surface: '#303c28', raised: '#3b4632', line: '#646b57', text: '#f4ecd8', muted: '#c7c3af', accent: '#f0a08c', onAccent: '#2a0d07', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const KINDS = [['#7a2f2c', '#b9534a', '#e58c78', '#f8c9b4', '#5a3a12'], ['#8a5a1f', '#c98e3a', '#ecc06a', '#fbe6b4', '#5a2a12'], ['#5a2744', '#8f4468', '#c9789a', '#f0b9cc', '#e0b04a'], ['#8d8272', '#c4b8a4', '#e9dfcd', '#fffaf0', '#d09a3a'], ['#3d3560', '#64589a', '#9488cc', '#cfc6f0', '#e8c25a'], ['#8f3a1c', '#cf6430', '#f0925a', '#fcc99a', '#3a1a10']]
// One petal from the middle outwards, its tip a little uneven; the rings of petals are smaller and lighter towards the middle.
const petal = (c, r, a, wide) => { const p = (q, l) => `${(c + l * Math.cos(a + q)).toFixed(1)} ${(c + l * Math.sin(a + q)).toFixed(1)}`; return `M${c} ${c}C${p(-wide * 1.25, r * 0.5)} ${p(-wide, r * 1.02)} ${p(-wide * 0.16, r * 0.98)}Q${p(0, r * 0.93)} ${p(wide * 0.2, r)}C${p(wide * 1.05, r * 0.98)} ${p(wide * 1.2, r * 0.5)} ${c} ${c}Z` }
const Bloom = ({ s, k, x, y, turn = 0 }) => { const c = s / 2, K = KINDS[k % 6]; return <Draw x={x} y={y} w={s} h={s}>{[[1, 9, 0], [0.8, 8, 1], [0.58, 7, 2], [0.37, 6, 3]].map(([q, n, i]) => Array.from({ length: n }, (_, j) => { const a = turn + i * 0.5 + j / n * 6.283, light = Math.cos(a + 2.3); return <Path key={`${i} ${j}`} d={petal(c, c * q * (0.94 + (j * 5 % 3) * 0.03), a, 3.5 / n)} fill={light > 0.35 ? K[Math.min(3, i + 1)] : light < -0.55 ? K[Math.max(0, i - 1)] : K[i]} stroke={K[0]} strokeW={0.7} /> }))}<Circle cx={c} cy={c} r={c * 0.12} fill={K[4]} /></Draw> }
const Leaf = ({ x, y, l, turn }) => <Draw x={x} y={y} w={l} h={l}><Group turn={turn}><Path d={`M${l * 0.5} ${l}C${l * 0.16} ${l * 0.7} ${l * 0.24} ${l * 0.24} ${l * 0.5} 0C${l * 0.76} ${l * 0.24} ${l * 0.84} ${l * 0.7} ${l * 0.5} ${l}Z`} fill="#33452f" /><Path d={`M${l * 0.5} ${l}V${l * 0.06}`} stroke="#6f8a5a" strokeW={1.2} /></Group></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 14 * (cols - 1)) / cols), high = Math.round(each * 0.94)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={14}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} radius={4} bg={{ stops: ['#33281f', '#1a1613'], round: 0.9, at: [0.2, 0.1] }} clip hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Bloom s={each * 0.92} k={i} x={each * 0.3} y={-each * 0.2} turn={i} /><Col x={0} y={high - 76} w={each} h={76} bg={{ from: '#14110f00', to: '#14110f', angle: 180 }} /><Row x={16} y={high - 40} w={each - 32} h={26} gap={8}><Icon name={p.icon ?? 'file'} size={16} color="#f0a08c" /><Text font="didone" size="lg" lines={1} grow>{p.title}</Text></Row></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 56, w = Math.min(1020, screen.width - 2 * pad), W = screen.width, k = phone ? 0.5 : 1, X = W - 470 * k
  return <Stack w="fill" clip><Leaf x={X - 40 * k} y={130 * k} l={200 * k} turn={-70} /><Leaf x={X + 170 * k} y={210 * k} l={190 * k} turn={160} /><Bloom s={250 * k} k={4} x={X + 10 * k} y={-60 * k} turn={1} /><Bloom s={340 * k} k={0} x={X + 170 * k} y={-40 * k} /><Bloom s={190 * k} k={1} x={X + 90 * k} y={140 * k} turn={2} /><Bloom s={130 * k} k={3} x={X + 340 * k} y={225 * k} turn={0.6} /><Col w="fill" align="center" pad={[phone ? 168 : 92, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 60}><Col w="fill" gap={phone ? 22 : 76}><Text size={phone ? 37 : 'hero'} font="title" weight={400} leading={1.06} maxW={phone ? undefined : 500}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
