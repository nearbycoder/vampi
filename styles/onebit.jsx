// Black and white and nothing between: every grey is a pattern of dots.
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'One bit', about: 'Only black and white, every grey a pattern of dots', dark: false, tags: ['light', 'computer', 'vintage'],
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ececec', line: '#000000', text: '#000000', muted: '#3b3b3b', accent: '#000000', onAccent: '#ffffff', good: '#1b1b1b', warn: '#1b1b1b', bad: '#000000' },
  fonts: { body: 'mono', title: 'pixel' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16, xl: 18, title: 21, hero: 40 }, weights: { title: 400, label: 600 },
  radius: { control: 7, card: 0, pill: 7 }, control: { h: 34, touch: 45, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: { x: 3, y: 3, blur: 0, color: '#000000' } }, line: 1.5,
  chart: ['accent', '#8a8a8a', '#4a4a4a', '#c4c4c4', '#262626', '#a8a8a8'], motion: 'none',
}
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(kind === 'plain' && !p.off ? { bg: 'surface', color: 'text', border: 'text', hover: { bg: 'text', color: 'bg' } } : {})} {...p} /> }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], kept = new Map()
// The dots of a picture whose darkness is `f(x, y)`, from 0 to 1. Dots side by side are drawn as one.
const dots = (key, c, r, f) => { if (kept.size > 60) kept.clear(); if (!kept.has(key)) { let d = ''; for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) { let n = 0; while (x + n < c && f((x + n) / c, y / r) * 16 > BAYER[y % 4 * 4 + (x + n) % 4] + 0.5) n++; if (n) { d += `M${x} ${y}h${n}v1h-${n}Z`; x += n } } kept.set(key, d) } return kept.get(key) }
const Dither = ({ name, w, h, px = 4, f }) => { const c = Math.ceil(w / px), r = Math.ceil(h / px); return <Draw w={w} h={h}><Path d={dots(`${name} ${c} ${r}`, c, r, f).replace(/[\d.]+/g, n => n * px)} fill="text" /></Draw> }
const ball = (cx, cy, R, k) => (x, y) => { const X = (x - cx) * k, Y = y - cy, q = X * X + Y * Y; return q > R * R ? 0 : Math.max(0, 0.95 - 1.15 * Math.max(0, (-X * 0.5 - Y * 0.6) / R + Math.sqrt(1 - q / R / R) * 0.62)) }
const PICS = [(x, y) => y * 0.9, ball(0.5, 0.5, 0.42, 1.6), (x, y) => 0.5 + 0.5 * Math.sin(x * 14 + y * 5), (x, y) => Math.abs(x - 0.5) + Math.abs(y - 0.5), (x, y) => (Math.floor(x * 6) + Math.floor(y * 4)) % 2 ? x : 1 - x, (x, y) => 0.5 + 0.5 * Math.cos(Math.hypot(x - 0.5, (y - 0.5) * 0.6) * 40)]
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Stack w="fill" h={20} justify="center"><Draw w="fill" h={20}>{s => <Path d={[4, 7, 10, 13, 16].map(y => `M0 ${y}H${s.w}`).join('')} stroke="text" strokeW={1} />}</Draw><Row w="fill" pad={[12, 0]}><Row w="hug" h={20} pad={[8, 0]} bg="bg"><Text size="sm" weight={700}>{title}</Text></Row><Space />{action && <Row w="hug" h={20} pad={[8, 0]} bg="bg">{action}</Row>}</Row></Stack>{children}</Col> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.56)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} bg="bg" border="text" borderW={1.5} shadow={{ x: 3, y: 3, blur: 0, color: '#000000' }} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each - 3} h={high} align="center" justify="center"><Dither name={i} w={each - 3} h={high} px={4} f={PICS[i]} /><Stack w={46} h={46} bg="bg" border="text" borderW={1.5} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={24} /></Stack></Stack><Row w="fill" h={36} pad={[10, 0]} border="text" borderW={1.5} borders="t"><Text size="sm" weight={600} lines={1}>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 110 : 180
  return <Col w="fill" align="center" gap={0}><Dither name="sky" w={screen.width} h={high} px={phone ? 4 : 5} f={(x, y) => Math.max(0, 1 - y * 1.05) * (0.7 + 0.3 * Math.sin(x * 9))} /><Col w="fill" align="center" pad={[phone ? 14 : 22, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 46}><Col w="fill" gap={20}><Text size={phone ? 24 : 'hero'} font="title" leading={1.2}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
