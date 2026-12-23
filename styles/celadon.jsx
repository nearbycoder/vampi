// Green glaze with fine cracks in it, on shapes that came round off the wheel.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Celadon', about: 'Grey green glaze with fine cracks, mended in gold', dark: false, tags: ['light', 'calm', 'craft', 'elegant'],
  colors: { bg: '#bcd3c3', surface: '#dbe8dc', raised: '#a9c5b3', line: '#8fb09c', text: '#1c3029', muted: '#35453d', accent: '#24594a', onAccent: '#f0f7f0', good: '#1d5336', warn: '#634007', bad: '#702219' },
  fonts: { body: 'geo', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 38, hero: 60 }, weights: { title: 300, label: 500 },
  radius: { control: 18, card: 28, pill: 99 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 22, shadow: null },
  chart: ['accent', '#8fae9b', '#b98a5a', '#5f8f9a', '#c9b98a', '#1c3029'], motion: 'smooth',
}
const rnd = n => { const v = Math.sin(n * 91.7 + 3.1) * 24634.6345; return v - Math.floor(v) }
// Cracks: points on a loose grid, each joined to two of its neighbours.
const cracks = (w, h, s, k = 0) => { const c = Math.ceil(w / s) + 1, r = Math.ceil(h / s) + 1, P = (i, j) => `${((i + 0.86 * rnd(i * 13 + j * 57 + k) - 0.4) * s).toFixed(1)} ${((j + 0.86 * rnd(i * 31 + j * 17 + k + 5) - 0.4) * s).toFixed(1)}`; return Array.from({ length: c * r }, (_, n) => { const i = n % c, j = Math.floor(n / c); return `M${P(i + 1, j)}L${P(i, j)}` + (rnd(n + k) > 0.35 ? `L${P(i, j + 1)}` : '') + (rnd(n + k + 9) > 0.78 ? `M${P(i, j)}L${P(i + 1, j + 1)}` : '') }).join('') }
// One long crack that was filled with gold: it wanders from side to side and has a few branches.
const vein = (w, h, k) => { let y = h * (0.15 + 0.5 * rnd(k)), d = `M0 ${y.toFixed(1)}`; const n = Math.ceil(w / 58); for (let i = 1; i <= n; i++) { const x = i * w / n; y = Math.max(4, Math.min(h - 4, y + (rnd(i * 3 + k) - 0.52) * h * 0.24)); d += `L${x.toFixed(1)} ${y.toFixed(1)}`; if (rnd(i * 5 + k) > 0.7) d += `l${(20 + 40 * rnd(i + k)).toFixed(1)} ${(-30 - 50 * rnd(i * 2 + k)).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}` } return d }
// Vessels seen from the side, each on a square of 100.
const POTS = ['M18 40H82C82 66 68 84 60 86H40C32 84 18 66 18 40Z', 'M40 14H60C58 26 60 32 70 42C84 58 74 82 60 88H40C26 82 16 58 30 42C40 32 42 26 40 14Z', 'M10 52H90C86 68 70 76 60 78V84H40V78C30 76 14 68 10 52Z', 'M34 20H66C64 28 68 32 72 40C78 54 72 78 64 88H36C28 78 22 54 28 40C32 32 36 28 34 20Z', 'M30 24H70V70C70 82 62 88 50 88S30 82 30 70Z', 'M46 8H54V40C74 46 80 60 76 72C72 84 62 88 50 88S28 84 24 72C20 60 26 46 46 40Z'], GLAZE = ['#a9c6b4', '#8fb3a2', '#c3d3bd', '#9dbdb6', '#b6c9a8', '#7fa595']
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), s = Math.min(130, each - 40)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={6} pad={[10, 18]} radius={28} bg="surface" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={s} h={s} view={[100, 100]}><Path d="M22 87a28 4 0 1 0 56 0a28 4 0 1 0 -56 0Z" fill="#1c3029" opacity={0.12} /><Path d={POTS[i % 6]} fill={GLAZE[i % 6]} /><Group clip={POTS[i % 6]}><Path d={cracks(100, 100, 13, i * 7)} stroke="#24594a" strokeW={0.45} opacity={0.5} /><Path d={vein(100, 100, i + 2)} stroke="#b98a2e" strokeW={1.7} /></Group></Draw><Text weight={500} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 64, w = Math.min(980, screen.width - 2 * pad), high = phone ? 420 : 520
  return <Stack w="fill"><Draw w={screen.width} h={high}><Path d={cracks(screen.width, high, phone ? 46 : 64)} stroke={{ from: '#6f9681', to: '#6f968100', angle: 180 }} strokeW={0.8} /><Path d={vein(screen.width, phone ? 60 : 130, 4)} stroke="#b98a2e" strokeW={phone ? 2 : 3} /></Draw><Col w="fill" align="center" pad={[phone ? 72 : 138, pad, 72, pad]}><Col w={w} gap={phone ? 40 : 76}><Col w="fill" gap={26}><Text size={phone ? 35 : 'hero'} font="title" weight={300} leading={1.1}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
