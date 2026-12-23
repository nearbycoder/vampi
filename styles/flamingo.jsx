// Pink with red on it, as loud as it is friendly: everything is a long round bar.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Pink and red', about: 'Red letters on hot pink, everything long and round', dark: false, tags: ['light', 'loud', 'playful', 'bold'],
  colors: { bg: '#ffa6c9', surface: '#ffc2da', raised: '#ff94bd', line: '#f0709f', text: '#5c0016', muted: '#751134', accent: '#b8001f', onAccent: '#fff0f5', good: '#0c4c33', warn: '#6b3300', bad: '#6f0013' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 20, xl: 28, title: 46, hero: 92 }, weights: { title: 900, label: 800 },
  radius: { control: 99, card: 30, pill: 99 }, control: { h: 42, touch: 50, pad: 22 }, card: { bg: 'surface', border: 'surface', pad: 24, shadow: null },
  chart: ['accent', '#ff5a1f', '#ffffff', '#7a1236', '#ffcf3f', '#e0397a'], motion: 'spring',
}
const SIDE = { dark: true, colors: { bg: '#b00020', surface: '#b40c2b', raised: '#b81835', line: '#c84860', text: '#fff0f5', muted: '#f4d0d8', accent: '#ffc2da', onAccent: '#5c0016', good: '#a8e8c1', warn: '#ffd58a', bad: '#ffcec7' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" pad={[6, 0]}><Text size="lg" weight={900} color="accent" grow>{title}</Text>{action}</Row>{children}</Col> }
// Bars of different length, each with a disc at its end.
const LONG = [1, 0.84, 0.93, 0.76, 0.88, 0.7], INK = [['#b8001f', '#fff0f5'], ['#ff6a2b', '#470010'], ['#fff0f5', '#b8001f'], ['#e0245e', '#ffffff'], ['#ffcf3f', '#5c0016'], ['#5c0016', '#ffc2da']]
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, high = phone ? 64 : 80
  return <HomeSection title="Pages"><Col w="fill" gap={10}>{pages.slice(0, 6).map((p, i) => { const [bg, ink] = INK[i]; return <Row key={p.id} w={Math.round(w * (phone ? 0.5 + LONG[i] / 2 : LONG[i]))} h={high} gap={12} pad={[0, 10, 0, 26]} radius={high} bg={bg} motion="spring" hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Text size={phone ? 21 : 29} weight={900} lines={1} grow color={ink}>{p.title}</Text><Stack w={high - 20} h={high - 20} radius={high} bg={ink} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={phone ? 21 : 27} stroke={2.4} color={bg} /></Stack></Row> })}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1060, screen.width - 2 * pad), W = screen.width
  return <Stack w="fill"><Draw w={W} h={phone ? 240 : 420}><Circle cx={W - (phone ? 40 : 150)} cy={phone ? 30 : 90} r={phone ? 90 : 230} fill="#ff7fae" /></Draw><Col w="fill" align="center" pad={[phone ? 28 : 56, pad, 72, pad]}><Col w={w} gap={phone ? 34 : 56}><Col w="fill" gap={26}><Text size={phone ? 45 : 'hero'} font="title" weight={900} leading={0.98} track={phone ? -1.5 : -3} color="accent" maxW={phone ? undefined : 760}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
