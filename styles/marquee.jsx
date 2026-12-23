// The front of a cinema: a lit white board with black letters on rails, a row of bulbs, red velvet dark behind.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Cinema front', about: 'Black letters on a lit board, with bulbs around it', dark: true, tags: ['dark', 'signs', 'vintage', 'bold'],
  colors: { bg: '#1d1216', surface: '#2a1a20', raised: '#3b252d', line: '#5b3a44', text: '#fff3dc', muted: '#cdb0a8', accent: '#ffc94d', onAccent: '#2a1503', good: '#a5dfae', warn: '#ffd277', bad: '#ff9f92' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { xs: 11, sm: 13, md: 14, lg: 19, xl: 28, title: 44, hero: 78 }, weights: { title: 700, label: 600 },
  radius: { control: 6, card: 8, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#e2513f', '#fff3dc', '#7fb7c9', '#a5dfae', '#d98f5a'],
}
const SIDE = { dark: true, colors: { bg: '#5c121b', surface: '#641d25', raised: '#6c292e', line: '#8d5555', text: '#fff3dc', muted: '#dbc2b2', accent: '#ffc94d', onAccent: '#2a1503', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
// Bulbs all the way round, every third one brighter, each with a little light about it.
const Bulbs = ({ w, h, s = 22 }) => { const nx = Math.round((w - s) / s), ny = Math.round((h - s) / s), at = [...Array.from({ length: nx + 1 }, (_, i) => [s / 2 + i * (w - s) / nx, s / 2]), ...Array.from({ length: nx + 1 }, (_, i) => [s / 2 + i * (w - s) / nx, h - s / 2]), ...Array.from({ length: ny - 1 }, (_, i) => [s / 2, s / 2 + (i + 1) * (h - s) / ny]), ...Array.from({ length: ny - 1 }, (_, i) => [w - s / 2, s / 2 + (i + 1) * (h - s) / ny])], dot = (l, r) => l.map(([x, y]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join(''); return <Draw w={w} h={h}><Path d={dot(at, s * 0.42)} fill="#ffb52e" opacity={0.25} /><Path d={dot(at, s * 0.22)} fill="#ffc94d" /><Path d={dot(at.filter((_, i) => i % 3 === 0), s * 0.22)} fill="#fff6d6" /></Draw> }
const LIT = { stops: ['#fffdf4', ['#fff4d6', 0.7], '#f6dfae'], round: 0.9, at: [0.5, 0.4] }
const Rails = ({ w, h, n }) => <Draw w={w} h={h}><Path d={Array.from({ length: n - 1 }, (_, i) => `M0 ${(i + 1) * h / n}H${w}`).join('')} stroke="#b79a6c" strokeW={2} opacity={0.55} /></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, inner = w - 48, high = phone ? 54 : 66, list = pages.slice(0, 6), H = list.length * high
  return <HomeSection title="Pages"><Stack w={w} h={H + 48} radius={8} bg="#3d0f14"><Bulbs w={w} h={H + 48} /><Stack x={24} y={24} w={inner} h={H} bg={LIT}><Rails w={inner} h={H} n={list.length} />{list.map((p, i) => <Row key={p.id} x={0} y={i * high} w={inner} h={high} gap={14} pad={[phone ? 14 : 22, 0]} hover={{ bg: '#e2513f33' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text font="condensed" upper weight={700} size={phone ? 26 : 36} leading={1} track={1} lines={1} grow color="#1c1210">{p.title}</Text><Icon name={p.icon ?? 'file'} size={phone ? 20 : 26} stroke={2.2} color="#a3241a" /></Row>)}</Stack></Stack></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 12 : 44, w = Math.min(1040, screen.width - 2 * pad), big = Math.min(useStyle().sizes.hero, Math.round(w / 12)), H = phone ? 196 : 214
  return <Col w="fill" align="center" bg={{ stops: ['#6b1520', ['#3a1219', 0.4], '#1d1216'], angle: 180 }} pad={[phone ? 18 : 34, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 46}><Col w="fill" gap={20}><Stack w={w} h={H} radius={10} bg="#3d0f14"><Bulbs w={w} h={H} s={phone ? 20 : 26} /><Stack x={phone ? 22 : 30} y={phone ? 22 : 30} w={w - (phone ? 44 : 60)} h={H - (phone ? 44 : 60)} bg={LIT} align="center" justify="center"><Text size={phone ? 44 : big} font="title" weight={700} upper leading={1.05} track={phone ? 0 : 1} align="center" color="#1c1210" pad={[12, 0]}>What do you want to make?</Text></Stack></Stack>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
