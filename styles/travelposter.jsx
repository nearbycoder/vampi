// A poster in a railway hall: flat hills one behind the other, a low sun, tall letters in the sky.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Travel poster', about: 'Flat hills, a low sun and tall letters in the sky', dark: false, tags: ['light', 'travel', 'vintage', 'print'],
  colors: { bg: '#f6e8cb', surface: '#fdf5e2', raised: '#ecd7ae', line: '#d0b27c', text: '#14353d', muted: '#445656', accent: '#b3391a', onAccent: '#fff6e2', good: '#296647', warn: '#7e4f0a', bad: '#8f2819' },
  fonts: { body: 'geo', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 28, title: 48, hero: 104 }, weights: { title: 700, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#e9973a', '#2f7377', '#14353d', '#8fae7d', '#d0b27c'],
}
const SIDE = { dark: true, colors: { bg: '#14353d', surface: '#1b434c', raised: '#24545e', line: '#3c6c75', text: '#fdf1d8', muted: '#c0cfc6', accent: '#f0a044', onAccent: '#14353d', warn: '#ffd08a', bad: '#ffb5a0' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const HILLS = [['#e58f3c', 0.5, 34, 1.3], ['#c4623a', 0.6, 40, 0.8], ['#5d8f86', 0.7, 34, 1.7], ['#2f7377', 0.8, 30, 1.1], ['#14353d', 0.9, 22, 2.1]]
const hill = (w, h, at, high, k) => { const y = h * at, p = x => (y - high * Math.sin(x / w * 6.3 * k + k * 5) - high * 0.4 * Math.sin(x / w * 17 * k)).toFixed(1); return `M0 ${h}` + Array.from({ length: 41 }, (_, i) => `L${(w * i / 40).toFixed(1)} ${p(w * i / 40)}`).join('') + `L${w} ${h}Z` }
const Scene = ({ w, h }) => <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={{ from: '#f9dc9d', to: '#f3b563', angle: 180 }} /><Circle cx={w * 0.76} cy={h * 0.46} r={h * 0.2} fill="#fff1c9" />{HILLS.map(([c, a, b, k]) => <Path key={c} d={hill(w, h, a, b, k)} fill={c} />)}</Draw>
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
// Every page is a small poster: its picture, and its name in tall letters in a band below.
const INKS = ['#14353d', '#bf3f1d', '#2f6a6e', '#7a4a12', '#8c2f1c', '#3f5f45']
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.66)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={8} pad={8} bg="#fffaf0" hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Shot p={p} w={each - 16} h={high - 16} /><Row w="fill" h={each > 220 ? 54 : 44} justify="center" bg={INKS[i]}><Text font="condensed" size={each > 220 ? 28 : 20} weight={700} upper track={0.6} lines={1} color="#fff6e2">{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1060, screen.width - 2 * pad), high = phone ? 330 : 470
  return <Stack w="fill"><Scene w={screen.width} h={high} /><Col w="fill" align="center" pad={[phone ? 26 : 40, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 52}><Col w="fill" gap={phone ? 90 : 210}><Text size={phone ? 52 : 'hero'} font="title" weight={700} upper leading={0.94} color="#14353d" maxW={phone ? undefined : 660}>What do you want to make?</Text><Col w="fill" bg="surface">{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col></Col><Rest h={h} w={w} /></Col></Col></Stack>
}
