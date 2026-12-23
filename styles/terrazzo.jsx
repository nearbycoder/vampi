// A polished floor: chips of stone in pale cement, and smooth slabs laid on it.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Terrazzo', about: 'Chips of coloured stone in pale cement, smooth slabs on top', dark: false, tags: ['light', 'craft', 'calm', 'warm'],
  colors: { bg: '#f3efe8', surface: '#fffdf9', raised: '#e7e0d5', line: '#d5cbbc', text: '#2a2f2c', muted: '#535752', accent: '#256556', onAccent: '#ffffff', good: '#256556', warn: '#80530f', bad: '#913221' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 25, title: 36, hero: 56 }, weights: { title: 800, label: 700 },
  radius: { control: 14, card: 20, pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: { y: 2, blur: 10, color: '#4a3f3018' } },
  chart: ['accent', '#d9735a', '#e3ae4a', '#e8a9a0', '#5c7f9c', '#2a2f2c'],
}
const SIDE = { dark: true, colors: { bg: '#235f51', surface: '#2e675a', raised: '#396f62', line: '#658f85', text: '#ffffff', muted: '#dee8e5', accent: '#f6c865', onAccent: '#13261f', good: '#c7efd7', warn: '#ffe2ae', bad: '#ffdfda' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const STONES = ['#d9735a', '#256556', '#e3ae4a', '#e8b3a8', '#33393a', '#8fb0a4']
const rnd = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
// Chips of three to six corners on a loose grid, all of one colour in one path.
const chips = (w, h, k, seed, step = 34) => { const c = Math.ceil(w / step), out = []; for (let i = 0; i < c * Math.ceil(h / step); i++) { const s = i * 7 + seed; if (Math.floor(rnd(s) * 6) !== k) continue; const x = (i % c + rnd(s + 1)) * step, y = (Math.floor(i / c) + rnd(s + 2)) * step, r = 4 + rnd(s + 3) ** 2 * step * 0.5, n = 4 + Math.floor(rnd(s + 4) * 3), t = rnd(s + 5) * 6; out.push('M' + Array.from({ length: n }, (_, j) => { const a = t + j / n * 6.283, q = r * (0.65 + rnd(s + j + 6) * 0.5); return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a) * 0.8).toFixed(1)}` }).join('L') + 'Z') } return out.join('') }
const Floor = ({ w, h, seed = 3, step }) => <Draw w={w} h={h}>{STONES.map((c, k) => <Path key={k} d={chips(w, h, k, seed, step)} fill={c} />)}</Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = Math.round(each * 0.62)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} radius={20} bg="surface" clip shadow={{ y: 2, blur: 10, color: '#4a3f3018' }} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each} h={high} bg={['#efe3d6', '#dfe9e3', '#f6e4dd', '#e3e8ec', '#f3ead2', '#e9e4ee'][i]} align="center" justify="center" clip><Floor w={each} h={high} seed={40 + i * 9} step={30} /><Stack w={64} h={64} radius={32} bg="surface" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={28} stroke={2} color="accent" /></Stack></Stack><Text size="sm" weight={700} lines={1} pad={[16, 12]}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 14 : 40, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 330 : 380
  return <Stack w="fill"><Floor w={screen.width} h={high} step={phone ? 34 : 44} /><Col w="fill" align="center" pad={[phone ? 24 : 56, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 44}><Col w="fill" gap={20} pad={phone ? [18, 22] : [40, 38]} radius={30} bg="bg" shadow={{ y: 8, blur: 30, color: '#4a3f302e' }}><Text size={phone ? 31 : 'hero'} font="title" weight={800} leading={1.06} track={-0.5}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
