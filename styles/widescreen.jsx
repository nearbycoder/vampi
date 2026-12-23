// A film: teal shadows and orange light, pages as wide frames on a strip with its holes.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Film strip', about: 'Teal shadows, orange light and wide frames on a strip', dark: true, tags: ['dark', 'cold', 'elegant', 'bold'],
  colors: { bg: '#0d1719', surface: '#142225', raised: '#1f3236', line: '#33494d', text: '#f4ebdd', muted: '#a3b3b1', accent: '#f2914a', onAccent: '#1b0f06', good: '#8fd0b0', warn: '#f5c063', bad: '#ff9a86' },
  fonts: { body: 'sans', title: 'display' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 26, title: 42, hero: 74 }, weights: { title: 400, label: 500 },
  radius: { control: 2, card: 0, pill: 99 }, control: { h: 37, touch: 47, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#4fa3a5', '#f4ebdd', '#c65a3a', '#8fd0b0', '#f5c063'], motion: 'smooth',
}
const holes = (h, x) => Array.from({ length: Math.floor(h / 26) }, (_, i) => `M${x} ${i * 26 + 10}q0 -3 3 -3h8q3 0 3 3v8q0 3 -3 3h-8q-3 0 -3 -3Z`).join('')
// The edge of the film runs down beside every page.
export function PageSheet({ w }) { return <Row w={w} h="fill" gap={0} align="stretch"><Draw w={28} h="fill">{s => <><Rect x={0} y={0} w={28} h={s.h} fill="#050809" /><Path d={holes(s.h, 7)} fill="accent" opacity={0.75} /></>}</Draw><Outlet w={w - 28} h="fill" /></Row> }
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const inner = w - 72, high = Math.round(inner / 2.39), list = pages.slice(0, 4), cap = 44, H = list.length * (high + cap) + 14
  return <HomeSection title="Pages"><Stack w={w} h={H} bg="#050809" clip><Draw w={w} h={H}><Path d={holes(H, 9) + holes(H, w - 23)} fill="bg" /></Draw>{list.map((p, i) => <Stack key={p.id} x={36} y={14 + i * (high + cap)} w={inner} h={high + cap - 6} clip hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Shot p={p} w={inner} h={high} /><Row x={0} y={high} w={inner} h={cap - 6} justify="center" pad={[16, 0]}><Text size={screen.narrow ? 16 : 18} italic weight={500} color="#ffd9a8" lines={1}>{p.title}</Text></Row></Stack>)}</Stack></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
// The light of a projector falls in from the right.
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 56, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 300 : 400, W = screen.width
  return <Stack w="fill"><Stack w="fill" h={high} bg={{ stops: ['#f2914a', ['#a3552c', 0.2], ['#27474b', 0.55], '#0d1719'], round: 0.95, at: [0.98, 0.1] }}><Draw w={W} h={high}><Rect x={0} y={high - 150} w={W} h={150} fill={{ from: '#0d171900', to: '#0d1719', angle: 180 }} /></Draw></Stack><Col w="fill" align="center" pad={[phone ? 44 : 96, pad, 64, pad]}><Col w={w} gap={phone ? 36 : 60}><Col w="fill" gap={26}><Text size={phone ? 38 : 'hero'} font="title" weight={400} leading={1.04} maxW={phone ? 300 : 600}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
