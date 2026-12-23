// Toothed wheels and a pen: long curves of light in lime and violet, one for every page.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Spirograph', about: 'Long turning curves in lime and violet on aubergine', dark: true, tags: ['dark', 'geometric', 'colourful', 'science'],
  colors: { bg: '#1b0f2b', surface: '#26173b', raised: '#35234f', line: '#4d3870', text: '#f6f0ff', muted: '#b9a8d6', accent: '#c6f24e', onAccent: '#1b0f2b', good: '#7fe3a4', warn: '#ffc765', bad: '#ff93a8' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 28, title: 46, hero: 84 }, weights: { title: 300, label: 500 },
  radius: { control: 99, card: 28, pill: 99 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 22, shadow: null },
  chart: ['accent', '#b57bff', '#ff7ac0', '#5fd6ff', '#ffc765', '#f6f0ff'],
}
const INKS = ['#c6f24e', '#ff7ac0', '#5fd6ff', '#ffc765', '#b57bff', '#7fe3a4'], gcd = (a, b) => (b ? gcd(b, a % b) : a)
// A wheel of `b` teeth rolls inside one of `a`; the pen stands `p` from its middle. It fills a square of 100.
const spiro = (a, b, p) => { const n = b / gcd(a, b), k = 48 / (a - b + p), steps = Math.min(620, n * 64); return Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps * 2 * Math.PI * n, q = t * (a - b) / b; return `${i ? 'L' : 'M'}${(50 + k * ((a - b) * Math.cos(t) + p * Math.cos(q))).toFixed(1)} ${(50 + k * ((a - b) * Math.sin(t) - p * Math.sin(q))).toFixed(1)}` }).join('') }
const CURVES = [spiro(96, 36, 26), spiro(105, 45, 38), spiro(96, 60, 44), spiro(105, 30, 22), spiro(96, 28, 24), spiro(105, 63, 40)]
const Curve = ({ i, size, ...rest }) => <Draw w={size} h={size} view={[100, 100]} {...rest}><Path d={CURVES[i % 6]} stroke={INKS[i % 6]} strokeW={size > 200 ? 0.35 : 0.9} /></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={12} pad={[14, 20, 16, 20]} radius={28} bg="surface" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each - 28} h={Math.min(138, each - 36)} align="center" justify="center"><Curve i={i} size={Math.min(138, each - 36)} /></Stack><Text weight={500} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 48, w = Math.min(1060, screen.width - 2 * pad), big = phone ? 250 : 560
  return <Stack w="fill" clip><Curve i={0} size={big} x={screen.width - big * (phone ? 0.6 : 0.82)} y={phone ? -90 : -90} opacity={0.8} />{!phone && <Curve i={4} size={big * 0.62} x={screen.width - big * 0.63} y={16} opacity={0.9} />}<Col w="fill" align="center" pad={[phone ? 128 : 84, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 60}><Col w="fill" gap={phone ? 20 : 30}><Text size={phone ? 42 : 'hero'} font="title" weight={200} leading={1} maxW={600}>What do you want to make?</Text><Col w={phone ? 'fill' : Math.min(w, 680)}>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col></Col><Rest h={h} w={w} /></Col></Col></Stack>
}
