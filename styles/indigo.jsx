// Blue cloth from the dye vat, mended with white thread: a different stitched pattern for every page.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox as Box, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Indigo cloth', about: 'Dyed blue cloth with patterns in white running stitch', dark: true, tags: ['dark', 'craft', 'calm', 'cold'],
  colors: { bg: '#1f2b57', surface: '#2a3869', raised: '#38487f', line: '#5b70a8', text: '#f8f6ef', muted: '#c8d0e2', accent: '#f8f6ef', onAccent: '#24325a', good: '#b4e6c4', warn: '#f6d28a', bad: '#ffd0c7' },
  fonts: { body: 'sans', title: 'rounded' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 25, title: 36, hero: 58 }, weights: { title: 300, label: 600 },
  radius: { control: 3, card: 3, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#e2604a', '#9fb4e6', '#f6d28a', '#b4e6c4', '#6579a6'],
}
// Six patterns of the needle. Each fills w by h with lines; the thread is a dashed line.
const grid = (w, h, sx, sy, f) => Array.from({ length: Math.ceil(h / sy) + 1 }, (_, j) => Array.from({ length: Math.ceil(w / sx) + 1 }, (_, i) => f(i * sx, j * sy, i, j)).join('')).join('')
const STITCH = [
  (w, h) => grid(w, h, 36, 18, (x, y, i, j) => { const q = x + (j % 2) * 18; return [18, 12, 6].map(r => `M${q - r} ${y + 18}A${r} ${r} 0 0 1 ${q + r} ${y + 18}`).join('') }),
  (w, h) => grid(w, h, 40, 40, (x, y) => `M${x - 20} ${y}A28.3 28.3 0 0 1 ${x + 20} ${y}A28.3 28.3 0 0 1 ${x - 20} ${y}M${x} ${y - 20}A28.3 28.3 0 0 1 ${x} ${y + 20}A28.3 28.3 0 0 1 ${x} ${y - 20}`),
  (w, h) => grid(w, h, 34, 58.9, (x, y) => `M${x} ${y}L${x + 17} ${y + 9.8}L${x + 17} ${y + 29.4}L${x} ${y + 39.2}L${x - 17} ${y + 29.4}V${y + 9.8}ZM${x} ${y}V${y + 39.2}M${x - 17} ${y + 9.8}L${x + 17} ${y + 29.4}M${x + 17} ${y + 9.8}L${x - 17} ${y + 29.4}M${x} ${y + 39.2}V${y + 58.9}`),
  (w, h) => grid(w, h, 32, 32, (x, y, i, j) => (i + j) % 2 ? `M${x} ${y + 8}h32M${x} ${y + 16}h32M${x} ${y + 24}h32` : `M${x + 8} ${y}v32M${x + 16} ${y}v32M${x + 24} ${y}v32`),
  (w, h) => Array.from({ length: Math.ceil(h / 12) + 1 }, (_, j) => `M0 ${j * 12}` + Array.from({ length: Math.ceil(w / 24) }, () => 'l12 -12l12 12').join('')).join(''),
  (w, h) => grid(w, h, 30, 30, (x, y) => `M${x} ${y - 11}V${y + 11}M${x - 11} ${y}H${x + 11}M${x + 15} ${y + 9}v12M${x + 9} ${y + 15}h12`)]
const Cloth = ({ i, w, h, o = 0.85, ...rest }) => <Draw w={w} h={h} {...rest}><Path d={STITCH[i % 6](w, h)} stroke="#f8f6ef" strokeW={1.5} dash={[5, 3]} opacity={o} /></Draw>
export function AskBox(p) { return <Styled with={{ colors: { line: '#f8f6ef' }, line: 1.5 }}><Box {...p} /></Styled> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 14 * (cols - 1)) / cols), high = Math.round(each * 0.8), D = ['#24325a', '#3a4f86', '#1f2c4f', '#4a62a0', '#2b3b69', '#33477a']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={14}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} bg={D[i]} clip hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Cloth i={i} w={each} h={high} /><Row x={12} y={high - 48} w={each - 24} h={36} gap={9} pad={[11, 0]} bg="#f8f6ef"><Icon name={p.icon ?? 'file'} size={16} color="#c0402c" stroke={2} /><Text size="sm" weight={600} lines={1} grow color="#24325a">{p.title}</Text></Row></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, high = phone ? 104 : 190
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={high} bg="#16204a" clip><Cloth i={0} w={W} h={high} o={0.9} /><Stack x={W - (phone ? 92 : 190)} y={0} w={phone ? 58 : 96} h={high} bg="#c0402c" clip><Cloth i={5} w={phone ? 58 : 96} h={high} o={0.9} /></Stack></Stack><Col w="fill" align="center" pad={[phone ? 26 : 44, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 52}><Col w="fill" gap={22}><Text size={phone ? 34 : 'hero'} font="title" weight={300} leading={1.08} track={-0.5}>What do you want to make?</Text>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
