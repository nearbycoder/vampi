// A darkroom: one red lamp, prints hung on a wire to dry.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Darkroom', about: 'Everything in red lamplight, prints hung on a wire to dry', dark: true, tags: ['dark', 'warm', 'craft', 'bold'],
  colors: { bg: '#1a0303', surface: '#270606', raised: '#3b0b09', line: '#6a1d17', text: '#ffd8cf', muted: '#e08c7e', accent: '#ff4326', onAccent: '#1f0302', good: '#ffc89c', warn: '#ffb03f', bad: '#ff9d8e' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 26, title: 38, hero: 70 }, weights: { title: 500, label: 500 },
  radius: { control: 3, card: 3, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#ffb03f', '#ffd8cf', '#b8321f', '#e08c7e', '#7d2018'],
}
const LAMP = { stops: ['#8c1408', ['#4d0a05', 0.34], '#1a0303'], round: 0.9, at: [0.86, 0] }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
// Each print hangs a little lower or higher, and the lamp takes all other colours out of it.
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 22 * (cols - 1)) / cols), high = Math.round(each * 0.72), rows = Math.ceil(Math.min(6, pages.length) / cols), H = high + 82, drop = [4, 14, 8, 12, 3, 9]
  return <HomeSection title="Pages"><Stack w="fill" h={rows * H}><Draw w={w} h={rows * H}><Path d={Array.from({ length: rows }, (_, j) => `M0 ${j * H + 8}Q${w / 2} ${j * H + 26} ${w} ${j * H + 8}`).join('')} stroke="muted" strokeW={1.4} /></Draw>{pages.slice(0, 6).map((p, i) => { const x = (i % cols) * (each + 22), y = Math.floor(i / cols) * H + drop[i]; return <Stack key={p.id} x={x} y={y} w={each} h={high + 60} hover={{ opacity: 0.85 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Col x={0} y={14} w={each} gap={8} pad={[10, 10, 9, 10]} bg="#ff9a86"><Stack w={each - 20} h={high - 20} clip><Shot p={p} w={each - 20} h={high - 20} /><Col x={0} y={0} w={each - 20} h={high - 20} bg="#c4150099" /></Stack><Text size="sm" weight={600} color="#2a0503" lines={1}>{p.title}</Text></Col><Col x={each / 2 - 5} y={2} w={10} h={26} radius={2} bg="#3b0b09" border="#e08c7e" /></Stack> })}</Stack></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 56, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" bg={LAMP} pad={[phone ? 36 : 84, pad, 64, pad]}><Col w={w} gap={phone ? 36 : 60}><Col w="fill" gap={24}><Text size={phone ? 38 : 'hero'} weight={300} leading={1.02} track={-1.5} font="title">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
