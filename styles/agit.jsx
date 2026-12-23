// A wall poster of 1924: one red, black and cream, and everything on a slant.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Red wedge', about: 'Cream and black on full red, everything on a slant', dark: true, tags: ['dark', 'loud', 'print', 'geometric'],
  colors: { bg: '#b21812', surface: '#96120e', raised: '#800d09', line: '#e2766a', text: '#fff4e0', muted: '#fff1e8', accent: '#fff4e0', onAccent: '#8a0f0b', good: '#e6f7c4', warn: '#ffe28a', bad: '#ffe7e0' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { xs: 12, sm: 13, md: 14, lg: 19, xl: 28, title: 46, hero: 110 }, weights: { title: 800, label: 700 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#1a1210', '#ffb03b', '#f08a7c', '#5a0a07', '#ffe28a'], motion: 'none',
}
const SIDE = { dark: true, colors: { bg: '#1a1210', surface: '#261a17', raised: '#3a2723', line: '#54403a', text: '#fff4e0', muted: '#cdb9ab', accent: '#ff5a48', onAccent: '#1a1210', warn: '#ffe28a', bad: '#ff9d90' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={10}><Draw w={24} h={16}><Path d="M8 0H24L16 16H0Z" fill="text" /></Draw><Text font="condensed" upper size={21} weight={800} leading={1} grow>{title}</Text>{action}</Row>{children}</Col> }
// Each page is a slanted bar, cream and black by turns, its number cut off by the edge.
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, high = phone ? 66 : 84, cut = high * 0.42
  return <HomeSection title="Pages"><Col w="fill" gap={8}>{pages.slice(0, 6).map((p, i) => { const inv = i % 2, bg = inv ? '#1a1210' : '#fff4e0', ink = inv ? '#fff4e0' : '#1a1210', x = (i % 3) * (phone ? 6 : 22), wide = w - 2 * (phone ? 6 : 22); return <Stack key={p.id} w="fill" h={high} hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={w} h={high}><Path d={`M${x + cut} 0H${x + wide}L${x + wide - cut} ${high}H${x}Z`} fill={bg} /><Path d={`M${x + wide - high * 1.1} 0H${x + wide}L${x + wide - cut} ${high}H${x + wide - high * 1.1 - cut}Z`} fill={inv ? '#e2766a' : '#8a0f0b'} /></Draw><Row x={x + cut + 8} y={0} w={wide - cut - high * 1.5 - 8} h={high}><Text font="condensed" upper weight={800} size={phone ? 28 : 40} leading={1} lines={1} color={ink}>{p.title}</Text></Row><Stack x={x + wide - high * 1.1 - cut / 2 + 4} y={0} w={high} h={high} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={phone ? 24 : 32} stroke={2.2} color={inv ? '#1a1210' : '#fff4e0'} /></Stack></Stack> })}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, H = phone ? 190 : 420
  return <Stack w="fill"><Draw w={W} h={H}><Path d={`M${W * 0.52} 0H${W}V${H * 0.86}Z`} fill="#1a1210" /><Circle cx={W * 0.86} cy={H * 0.3} r={H * 0.2} fill="#fff4e0" /><Path d={`M${W * 0.5} ${H * 0.02}L${W} ${H * 0.94}v${H * 0.05}L${W * 0.47} ${H * 0.02}Z`} fill="#fff4e0" /></Draw><Col w="fill" align="center" pad={[phone ? 128 : 56, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={26}><Text size={phone ? 54 : 'hero'} font="title" weight={800} upper leading={0.9} track={-1} maxW={phone ? undefined : 480}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
