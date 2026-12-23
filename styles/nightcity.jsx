// A city after dark: roofs against the last blue, and behind every lit window a page.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Lit windows', about: 'Blue night, dark roofs and warm light in the windows', dark: true, tags: ['dark', 'calm', 'cold', 'travel'],
  colors: { bg: '#121a33', surface: '#1a2443', raised: '#26325a', line: '#37456f', text: '#f3f1ea', muted: '#a9b2d0', accent: '#ffd27a', onAccent: '#241a05', good: '#92dcae', warn: '#ffd27a', bad: '#ffa39a' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 26, title: 38, hero: 60 }, weights: { title: 700, label: 600 },
  radius: { control: 10, card: 12, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#7f9bff', '#ff9d7a', '#92dcae', '#c79bf2', '#f3f1ea'],
}
const HOUSES = [[0, 70], [54, 120], [100, 92], [152, 168], [206, 110], [262, 62], [306, 140], [356, 186], [402, 104], [456, 80], [500, 150], [552, 118], [606, 64], [650, 176], [700, 96], [752, 132], [806, 74], [850, 158], [904, 112], [956, 88]]
const lit = (x, y) => ((x * 7 + y * 13) * 31 % 97) / 97
// Two rows of houses. A third of the windows are lit, some of them dimly.
const City = ({ w, h }) => { const k = Math.max(1, w / 1000), wide = x => (HOUSES[x + 1]?.[0] ?? 1006) - HOUSES[x][0], some = (a, b) => HOUSES.flatMap(([x, t], i) => Array.from({ length: Math.floor((wide(i) - 12) / 11) * Math.floor((t - 12) / 14) }, (_, n) => { const c = Math.floor((wide(i) - 12) / 11), X = x + 7 + n % c * 11, Y = h - t + 9 + Math.floor(n / c) * 14, v = lit(X, Y); return v > a && v <= b ? `M${X * k} ${Y}h5v7h-5Z` : '' })).join('')
  return <Draw w={w} h={h}><Path d={HOUSES.map(([x, t], i) => `M${((x + 520) % 1000) * k} ${h}v${-t - 46}h${wide(i) * k * 0.8}V${h}Z`).join('')} fill="#1d2a52" /><Path d={HOUSES.map(([x, t], i) => `M${x * k} ${h}v${-t}h${wide(i) * k}V${h}Z`).join('')} fill="#0b1124" /><Path d={some(0.72, 1)} fill="#ffd27a" /><Path d={some(0.6, 0.72)} fill="#a86f3a" /></Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.7), L = ['#ffd27a', '#ffbf6b', '#ffe3a6', '#ffb27a', '#ffd89a', '#ffc973']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 22]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each} h={high} bg={{ stops: ['#fff3cf', [L[i], 0.45], '#c57a3c'], round: 1.1, at: [0.5, 0.25] }} border="#0b1124" borderW={7} align="center" justify="center"><Col w="fill" align="center" pad={[0, high * 0.22, 0, 0]}><Icon name={p.icon ?? 'file'} size={Math.min(64, high * 0.4)} color="#33200f" stroke={1.7} /></Col><Draw w={each - 14} h={high - 14}><Path d={`M${each / 2 - 7} 0V${high * 0.24}M0 ${high * 0.24}H${each - 14}`} stroke="#0b1124" strokeW={5} /></Draw></Stack><Row w="fill" h={10} bg="#0b1124" radius={2}><Space /></Row><Text size="sm" weight={600} lines={1} pad={[4, 9]}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1000, screen.width - 2 * pad), high = phone ? 190 : 230
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={high + (phone ? 60 : 90)} bg={{ stops: ['#121a33', ['#22356e', 0.5], '#c77f6a'], angle: 180 }} justify="end"><City w={screen.width} h={high} /></Stack><Col w="fill" align="center" bg={{ from: '#0b1124', to: '#121a33', angle: 180 }} pad={[phone ? 26 : 40, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 52}><Col w="fill" gap={22}><Text size={phone ? 34 : 'hero'} font="title" weight={700} leading={1.06}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
