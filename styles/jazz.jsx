// A record sleeve of 1959: one blue over black and white, tall letters, blocks that keep time.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Record sleeve', about: 'One strong blue on black, tall letters and blocks in rhythm', dark: true, tags: ['dark', 'music', 'print', 'bold'],
  colors: { bg: '#0b0c10', surface: '#15171e', raised: '#222631', line: '#343a4a', text: '#f5f2ea', muted: '#a7adbd', accent: '#5b93ff', onAccent: '#05070d', good: '#86d8ae', warn: '#f0c465', bad: '#ff9a8c' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { xs: 11, sm: 13, md: 14, lg: 19, xl: 30, title: 50, hero: 118 }, weights: { title: 700, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#f5f2ea', '#2c4fa8', '#f0c465', '#86d8ae', '#7d8597'], motion: 'none',
}
const SIDE = { dark: true, colors: { bg: '#1f49b4', surface: '#2a52b8', raised: '#355bbc', line: '#6280cb', text: '#ffffff', muted: '#d9dff3', accent: '#ffffff', onAccent: '#1f49b4', good: '#b7ebcb', warn: '#ffda98', bad: '#ffd4cd' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const BEAT = [0.9, 0.5, 0.72, 0.3, 1, 0.62, 0.42, 0.84, 0.36, 0.66, 0.95, 0.48, 0.78, 0.26, 0.58, 0.88]
const Bars = ({ w, h, n = 16, from = 0, ink = '#0b0c10' }) => { const s = w / n; return <Draw w={w} h={h}><Path d={Array.from({ length: n }, (_, i) => `M${i * s} 0h${s * 0.62}v${h * BEAT[(i + from) % 16]}h${-s * 0.62}Z`).join('')} fill={ink} /></Draw> }
// Sleeves are square: a ground, one sign made large, and a line of type at the foot.
const SLEEVES = [['#2f66e0', '#0b0c10', '#ffffff'], ['#f5f2ea', '#2f66e0', '#0b0c10'], ['#1b2233', '#5b93ff', '#f5f2ea'], ['#0b0c10', '#f5f2ea', '#8fb4ff'], ['#7fa8ff', '#0b0c10', '#0b0c10'], ['#f5f2ea', '#0b0c10', '#0b0c10']]
const Sleeve = ({ i, s, p }) => { const [bg, a, b] = SLEEVES[i % 6], u = s / 100, D = ['', `M${50 * u} ${8 * u}a${27 * u} ${27 * u} 0 1 0 .1 0ZM${50 * u} ${22 * u}a${13 * u} ${13 * u} 0 1 1 -.1 0Z`, Array.from({ length: 7 }, (_, k) => `M${8 * u} ${(9 + k * 8) * u}h${84 * u * BEAT[k + 2]}v${4.5 * u}H${8 * u}Z`).join(''), `M${8 * u} ${62 * u}L${50 * u} ${8 * u}L${92 * u} ${62 * u}Z`, Array.from({ length: 16 }, (_, k) => `M${(12 + k % 4 * 21) * u} ${(12 + Math.floor(k / 4) * 14) * u}h${(k * 5 % 3 + 1) * 5 * u}v${8 * u}h${-(k * 5 % 3 + 1) * 5 * u}Z`).join(''), `M${8 * u} ${8 * u}h${30 * u}v${54 * u}h${-30 * u}ZM${46 * u} ${35 * u}a${23 * u} ${23 * u} 0 1 0 ${46 * u} 0a${23 * u} ${23 * u} 0 1 0 ${-46 * u} 0Z`][i % 6]
  return <Stack w={s} h={s} bg={bg} border={bg === '#0b0c10' ? '#343a4a' : bg}>{i % 6 ? <Draw w={s} h={s}><Path d={D} fill={a} evenodd /></Draw> : <Bars w={s} h={s * 0.66} n={9} ink={a} />}<Text x={8 * u} y={s - (s > 170 ? 46 : 36)} w={84 * u} font="condensed" weight={700} upper size={s > 170 ? 27 : 20} lines={1} leading={1.1} color={b}>{p.title}</Text></Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 14 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={14}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Sleeve i={i} s={each} p={p} /></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1060, screen.width - 2 * pad), W = screen.width, high = phone ? 236 : 372
  return <Stack w="fill"><Stack w="fill" h={high} bg="#2456cc"><Bars w={W} h={phone ? 96 : 124} n={phone ? 14 : 26} /></Stack><Col w="fill" align="center" pad={[phone ? 104 : 134, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={phone ? 24 : 34}><Text size={phone ? 50 : 'hero'} font="title" weight={700} upper leading={0.92} track={phone ? -0.5 : -2} color="#ffffff" maxW={phone ? undefined : 660}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
