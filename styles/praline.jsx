// A box of chocolates: dark brown, rose paper cups, a line of handwriting on the lid.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection as Plain, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Chocolate box', about: 'Dark brown and rose, a paper cup for every page', dark: true, tags: ['dark', 'warm', 'elegant', 'craft'],
  colors: { bg: '#371d1a', surface: '#452723', raised: '#57342e', line: '#754c44', text: '#ffefe6', muted: '#dcb9ac', accent: '#f6b3ac', onAccent: '#38140f', good: '#b9e0b0', warn: '#f7cd84', bad: '#ffbaa7' },
  fonts: { body: 'serif', title: 'script' }, sizes: { xs: 12, sm: 14, md: 15, lg: 20, xl: 30, title: 48, hero: 76 }, weights: { title: 400, label: 600 },
  radius: { control: 99, card: 16, pill: 99 }, control: { h: 39, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'line', pad: 20, shadow: null },
  chart: ['accent', '#d9a066', '#fbe6cf', '#a8655a', '#b9e0b0', '#e87f7a'],
}
const SIDE = { dark: false, colors: { bg: '#f2c4ba', surface: '#e9bbb1', raised: '#dfb2a9', line: '#ba8f87', text: '#38140f', muted: '#613b35', accent: '#7a2f25', onAccent: '#fff1ea', good: '#185436', warn: '#664008', bad: '#8a2016' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
export function HomeSection({ title, ...p }) { return <Plain title={<Text font="script" size={26} weight={400} color="accent" leading={1}>{title}</Text>} {...p} /> }
const CUPS = ['#f6b3ac', '#f4dcc0', '#d9a066', '#e8c9d6', '#c9d8b8', '#f0a78f'], COCOA = ['#5a2a1c', '#f3e2cc', '#7a3f22', '#3b1a12', '#6b2f22', '#48231a']
// A pleated cup from above, and the chocolate in it: round, square or a heart of eight, with a swirl of icing.
const pleats = (c, r, k) => 'M' + Array.from({ length: k * 2 }, (_, i) => { const a = i / k * Math.PI, q = i % 2 ? r : r * 0.9; return `${(c + q * Math.cos(a)).toFixed(1)} ${(c + q * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
const Cup = ({ i, s, icon }) => { const c = s / 2, r = s * 0.31, dark = COCOA[i % 6], light = i % 6 === 1; return <Stack w={s} h={s} align="center" justify="center"><Draw w={s} h={s}><Path d={pleats(c, c - 1, 30)} fill={CUPS[i % 6]} /><Path d={Array.from({ length: 30 }, (_, k) => { const a = k / 15 * Math.PI; return `M${c + r * 1.12 * Math.cos(a)} ${c + r * 1.12 * Math.sin(a)}L${c + c * 0.9 * Math.cos(a)} ${c + c * 0.9 * Math.sin(a)}` }).join('')} stroke="#371d1a" strokeW={1} opacity={0.35} /><Circle cx={c} cy={c + 2} r={r * 1.16} fill="#371d1a" opacity={0.4} />{i % 3 === 1 ? <Rect x={c - r * 0.92} y={c - r * 0.92} w={r * 1.84} h={r * 1.84} r={r * 0.3} fill={dark} /> : <Circle cx={c} cy={c} r={r * 1.06} fill={dark} />}<Arc cx={c} cy={c} r={r * 0.82} from={200} to={290} stroke="#ffffff" strokeW={3} cap="round" opacity={0.35} /></Draw><Icon name={icon} size={r * 0.95} color={light ? '#5a2a1c' : '#ffe6d6'} stroke={1.8} /></Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 2 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={2} radius={16} clip border="line">{pages.slice(0, 6).map((p, i) => <Col key={p.id} w="fill" align="center" gap={10} pad={[10, 20]} bg="surface" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Cup i={i} s={Math.min(142, each - 24)} icon={p.icon ?? 'file'} /><Text weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(980, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 30 : 56, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 52}><Col w="fill" gap={phone ? 18 : 26} align="center"><Text size={phone ? 46 : 'hero'} font="title" weight={400} leading={1.05} align="center" color="accent" pad={[8, 0]} maxW={phone ? undefined : 620}>What do you want to make?</Text><Draw w={phone ? 200 : 320} h={12}>{s => <Path d={`M0 6H${s.w / 2 - 14}M${s.w / 2 + 14} 6H${s.w}M${s.w / 2 - 7} 6L${s.w / 2} 0L${s.w / 2 + 7} 6L${s.w / 2} 12Z`} stroke="#d9a066" strokeW={1.3} />}</Draw>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
