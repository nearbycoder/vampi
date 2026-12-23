// A vault set with small stones: rings of gold, white and turquoise on lapis blue.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Mosaic', about: 'Rings of small gold and turquoise stones on lapis blue', dark: true, tags: ['dark', 'craft', 'elegant', 'colourful'],
  colors: { bg: '#141f52', surface: '#1b2963', raised: '#27387c', line: '#42569f', text: '#fdf6e0', muted: '#b9c2e4', accent: '#edbd4b', onAccent: '#1b1605', good: '#8fe0b8', warn: '#f5c95f', bad: '#ffb2a4' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 40, hero: 60 }, weights: { title: 700, label: 600 },
  radius: { control: 3, card: 3, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'accent/60', pad: 18, shadow: null },
  chart: ['accent', '#4fc3c0', '#e2654a', '#fdf6e0', '#8f9fe8', '#8fe0b8'],
}
const SIDE = { dark: false, colors: { bg: '#e6b546', surface: '#dcae46', raised: '#d1a647', line: '#a88949', text: '#17214f', muted: '#413e48', accent: '#17214f', onAccent: '#fff3d0', good: '#15462d', warn: '#5a3808', bad: '#7a1c14' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const G = '#edbd4b', D = '#b98422', T = '#3fb0b0', W = '#fdf6e0', B = '#3350b8'
// A ring of stones is an arc drawn in dashes, a little uneven from ring to ring.
const Rings = ({ list, cx, cy, r, s = 11, from = 0, to = 360 }) => list.map((c, i) => c && <Arc key={i} cx={cx} cy={cy} r={r + i * s} from={from} to={to} stroke={c} strokeW={s - 2.6} dash={[s - 2 + (i * 5 % 3), 2.6]} />)
const SETS = [[G, D, G, W, B], [T, B, T, G, D], [W, G, D, G, G], [B, T, W, D, G], [D, G, B, B, G], [G, W, T, T, B]]
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 14 * (cols - 1)) / cols), high = Math.min(200, each), mid = Math.round(high * 0.42), s = high > 160 ? 9 : 7
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={14}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} radius={3} bg="surface" border="accent/60" clip hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each - 2} h={high - 2}><Rings list={SETS[i % 6].slice(0, 5)} cx={each / 2 - 1} cy={mid} r={high * 0.17} s={s} /></Draw><Col x={0} y={mid - 14} w={each - 2} align="center"><Icon name={p.icon ?? 'file'} size={28} stroke={2} color={W} /></Col><Col x={0} y={high - 38} w={each - 2} align="center" pad={[10, 0]}><Text weight={600} lines={1}>{p.title}</Text></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1000, screen.width - 2 * pad), W2 = screen.width, high = phone ? 176 : 250, s = phone ? 10 : 14
  return <Col w="fill" align="center" gap={0}><Draw w={W2} h={high}><Rings list={[G, D, G, W, T, D, G, G, D, G, W, B, B, T, B, B]} cx={W2 / 2} cy={high} r={phone ? 26 : 44} s={s} from={180} to={360} />{[-1, 1].map(k => <Rings key={k} list={[G, D, W, G, G, B, D, B]} cx={W2 / 2 + k * (phone ? 300 : 440)} cy={high} r={phone ? 20 : 30} s={s} from={180} to={360} />)}<Path d={`M0 ${high - 5}H${W2}`} stroke={G} strokeW={10} dash={[10, 2]} /></Draw><Col w="fill" align="center" pad={[phone ? 28 : 40, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 50}><Col w="fill" gap={22} align={phone ? 'start' : 'center'}><Text size={phone ? 34 : 'hero'} font="title" weight={700} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
