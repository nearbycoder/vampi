// The sea front at noon: a striped awning, painted huts, pale water.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Sea front', about: 'A striped awning, painted beach huts and pale water', dark: false, tags: ['light', 'cold', 'playful', 'travel'],
  colors: { bg: '#eef8f9', surface: '#ffffff', raised: '#d6ecef', line: '#b2d6db', text: '#0e3a46', muted: '#45626a', accent: '#0a6a80', onAccent: '#ffffff', good: '#1b6b4c', warn: '#82540a', bad: '#a02c1c' },
  fonts: { body: 'rounded', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 38, hero: 60 }, weights: { title: 700, label: 700 },
  radius: { control: 10, card: 12, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#ffc42e', '#ff7a5c', '#5fb8a5', '#7f9fe0', '#0e3a46'],
}
const SIDE = { dark: true, colors: { bg: '#0a6076', surface: '#16687d', raised: '#237084', line: '#54909f', text: '#ffffff', muted: '#e0ebed', accent: '#ffd04d', onAccent: '#0e3a46', good: '#cdf1db', warn: '#ffe6b8', bad: '#ffe3de' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
// Stripes that hang in rounds, and the shade they throw.
const Awning = ({ w, h, s = 40, a = '#ffc42e', b = '#fffdf5' }) => { const n = Math.ceil(w / s), lap = (i, up = 0) => `M${i * s} 0h${s}v${h - s / 2 + up}a${s / 2} ${s / 2} 0 0 1 ${-s} 0Z`, all = f => Array.from({ length: n }, (_, i) => f(i) ? lap(i) : '').join(''); return <Draw w={w} h={h + 8}><Path d={Array.from({ length: n }, (_, i) => lap(i, 7)).join('')} fill="#0e3a46" opacity={0.14} /><Path d={all(i => i % 2)} fill={b} /><Path d={all(i => !(i % 2))} fill={a} /><Rect x={0} y={h - s * 0.62} w={w} h={1.5} fill="#0e3a46" opacity={0.18} /></Draw> }
const HUTS = [['#ff7a5c', '#fff4ea'], ['#5fb8a5', '#f2fffb'], ['#ffc42e', '#fffbe9'], ['#7f9fe0', '#f3f6ff'], ['#f29bb7', '#fff4f8'], ['#3f8ea3', '#edfaff']]
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.92), roof = high * 0.3
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 20]}>{pages.slice(0, 6).map((p, i) => { const [c, l] = HUTS[i], d = each * 0.42; return <Stack key={p.id} w={each} h={high} hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high}><Rect x={8} y={roof - 2} w={each - 16} h={high - roof + 2} fill={l} /><Path d={Array.from({ length: Math.ceil((each - 16) / 28) }, (_, k) => `M${8 + k * 28} ${roof}h${Math.min(14, each - 16 - k * 28)}V${high}h${-Math.min(14, each - 16 - k * 28)}Z`).join('')} fill={c} opacity={0.85} /><Path d={`M0 ${roof}L${each / 2} 2L${each} ${roof}v9H0Z`} fill="#0e3a46" /><Path d={`M${each / 2 - d / 2} ${high}V${roof + 18}h${d}V${high}Z`} fill="#ffffff" /><Path d={`M${each / 2 - d / 2} ${high}V${roof + 18}h${d}V${high}`} stroke="#0e3a46" strokeW={2} /></Draw><Col x={(each - d) / 2} y={roof + 24} w={d} align="center"><Icon name={p.icon ?? 'file'} size={Math.min(38, d * 0.5)} stroke={2} color="#0e3a46" /></Col><Row x={0} y={high - 38} w={each} h={30} justify="center"><Row w="hug" h={30} pad={[12, 0]} radius={4} bg="#0e3a46" maxW={each - 8}><Text size="sm" weight={700} color="#ffffff" lines={1}>{p.title}</Text></Row></Row></Stack> })}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" gap={0}><Awning w={screen.width} h={phone ? 76 : 116} s={phone ? 39 : 56} /><Col w="fill" align="center" pad={[phone ? 22 : 34, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 48}><Col w="fill" gap={22}><Text size={phone ? 34 : 'hero'} font="title" weight={700} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
