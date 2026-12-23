// A tiled wall: cobalt painted on white glaze, a band of tiles over the page and a painted tile for every page.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Painted tiles', about: 'Cobalt blue brushed on white glaze, tile beside tile', dark: false, tags: ['light', 'cold', 'craft', 'elegant'],
  colors: { bg: '#f5f8fc', surface: '#ffffff', raised: '#e0e9f5', line: '#a9bfdd', text: '#122a63', muted: '#465a87', accent: '#1f45a8', onAccent: '#ffffff', good: '#1d6b4b', warn: '#80560a', bad: '#9d2727' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 40, hero: 58 }, weights: { title: 500, label: 600 },
  radius: { control: 4, card: 4, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'accent', pad: 18, shadow: null },
  chart: ['accent', '#e0a526', '#6f94d8', '#122a63', '#3f8f86', '#b9cbe8'],
}
const SIDE = { dark: true, colors: { bg: '#1b3b91', surface: '#24479f', raised: '#2f54b0', line: '#5b7ccb', text: '#ffffff', muted: '#d2ddf5', accent: '#ffffff', onAccent: '#1b3b91', warn: '#ffd98a', bad: '#ffc4c0' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
// One tile of 40: quarter rounds in its corners, a flower of four leaves, a ring. Next to its like it makes the pattern.
const leaf = (x, y, a, b) => `M${x} ${y}q${a * 3} ${b * 11} ${a * 14} ${b * 14}q${a * -3} ${b * -11} ${a * -14} ${b * -14}Z`
const TILE = (x, y) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => leaf(x + 20, y + 20, a, b)).join('') + `M${x} ${y + 9}A9 9 0 0 0 ${x + 9} ${y}H${x}ZM${x + 31} ${y}A9 9 0 0 0 ${x + 40} ${y + 9}V${y}ZM${x + 40} ${y + 31}A9 9 0 0 0 ${x + 31} ${y + 40}H${x + 40}ZM${x + 9} ${y + 40}A9 9 0 0 0 ${x} ${y + 31}V${y + 40}Z`
const Band = ({ w, rows, size = 40 }) => { const n = Math.ceil(w / size), at = Array.from({ length: n * rows }, (_, i) => [i % n * 40, Math.floor(i / n) * 40]); return <Draw w={w} h={rows * size} view={[w * 40 / size, rows * 40]}><Path d={at.map(([x, y]) => TILE(x, y)).join('')} fill="#1f45a8" /><Path d={at.map(([x, y]) => `M${x + 20} ${y + 4}v7M${x + 20} ${y + 29}v7M${x + 4} ${y + 20}h7M${x + 29} ${y + 20}h7`).join('')} stroke="#6f94d8" strokeW={2.4} cap="round" /><Path d={Array.from({ length: n + 1 }, (_, i) => `M${i * 40} 0V${rows * 40}`).join('') + Array.from({ length: rows + 1 }, (_, i) => `M0 ${i * 40}H${n * 40}`).join('')} stroke="#c9d6ea" strokeW={1} /></Draw> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 6 * (cols - 1)) / cols), high = Math.round(each * 0.86), c = 46
  const corner = `M0 0H${c}Q${c * 0.4} ${c * 0.4} 0 ${c}ZM${each} 0H${each - c}Q${each - c * 0.4} ${c * 0.4} ${each} ${c}ZM0 ${high}H${c}Q${c * 0.4} ${high - c * 0.4} 0 ${high - c}ZM${each} ${high}H${each - c}Q${each - c * 0.4} ${high - c * 0.4} ${each} ${high - c}Z`
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={6}>{pages.slice(0, 6).map(p => <Stack key={p.id} w={each} h={high} bg="surface" clip radius={3} hover={{ bg: '#e0e9f5' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high}><Path d={corner} fill="#1f45a8" /><Rect x={9} y={9} w={each - 18} h={high - 18} stroke="#6f94d8" strokeW={1.5} /><Rect x={0.75} y={0.75} w={each - 1.5} h={high - 1.5} stroke="#a9bfdd" strokeW={1.5} /></Draw><Col w={each} h={high} align="center" justify="center" gap={12} pad={[20, 10]}><Icon name={p.icon ?? 'file'} size={Math.min(58, each * 0.27)} stroke={1.3} color="#1f45a8" /><Text font="didone" size={each > 220 ? 21 : 16} align="center" lines={2} leading={1.12}>{p.title}</Text></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" gap={0}><Band w={screen.width} rows={phone ? 1 : 2} size={phone ? 48 : 56} /><Col w="fill" align="center" pad={[phone ? 28 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 48}><Col w="fill" gap={22}><Text size={phone ? 34 : 'hero'} font="title" italic weight={500} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
