// A woven sett in bottle green and navy, with a stitched label for the words and brass for what is chosen.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Tartan', about: 'Woven checks in bottle green and navy, with a stitched label', dark: true, tags: ['dark', 'craft', 'warm'],
  colors: { bg: '#0f1f1c', surface: '#172b27', raised: '#213a35', line: '#365049', text: '#f3ecd9', muted: '#b0b9a8', accent: '#d9a441', onAccent: '#1a1608', good: '#8fd09a', warn: '#edb45a', bad: '#ffa193' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 13, sm: 14, md: 16, lg: 20, xl: 26, title: 38, hero: 54 }, weights: { title: 600, label: 600 },
  radius: { control: 5, card: 5, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#5f8fc4', '#c8453e', '#6fae7d', '#f3ecd9', '#8c7ab8'],
}
const SIDE = { dark: true, colors: { bg: '#5a1620', surface: '#62212a', raised: '#6b2c33', line: '#8c5859', text: '#fff2de', muted: '#dbc2b4', accent: '#ffce6b', onAccent: '#2a0a0f', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
// The same threads across and down. Each setting is [colour, from, width] in a repeat of 120.
const SETTS = [[['#1b3b6b', 0, 44], ['#0b1512', 44, 8], ['#1f5a43', 60, 40], ['#c43a32', 78, 4], ['#e0b04a', 28, 2]], [['#6b1f2a', 0, 40], ['#12203f', 48, 30], ['#e8dcc0', 84, 3], ['#1f5a43', 92, 18]], [['#2c3f86', 0, 30], ['#5f7f3a', 36, 26], ['#e0b04a', 70, 3], ['#0b1512', 80, 30]], [['#8a4a1c', 0, 34], ['#1b3b6b', 42, 24], ['#e8dcc0', 74, 3], ['#3a1c14', 86, 22]], [['#1f5a43', 0, 46], ['#5a2a66', 54, 26], ['#c43a32', 90, 4]], [['#25656b', 0, 34], ['#3a1c2a', 42, 28], ['#e0b04a', 78, 3], ['#1b3b6b', 88, 22]]]
const Cloth = ({ w, h, sett = 0, k = 1 }) => { const n = 120 * k, rows = (size, line) => Array.from({ length: Math.ceil(size / n) }, (_, i) => line(i * n)).join(''); return <Draw w={w} h={h} bg="#17302a">{SETTS[sett].map(([c, at, wide]) => <Fragment key={c + at}><Path d={rows(w, x => `M${x + at * k} 0h${wide * k}v${h}h${-wide * k}z`)} fill={c} opacity={0.72} /><Path d={rows(h, y => `M0 ${y + at * k}h${w}v${wide * k}h${-w}z`)} fill={c} opacity={0.62} /></Fragment>)}</Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = screen.narrow ? 116 : 138
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} radius={5} clip hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Cloth w={each} h={high} sett={i} k={0.6} /><Row x={10} y={high - 46} w={each - 20} h={36} gap={8} pad={[10, 0]} radius={2} bg="#f3ecd9" color="#1b2a26"><Icon name={p.icon ?? 'file'} size={15} color="#1b2a26" /><Text size="sm" weight={600} lines={1} grow>{p.title}</Text></Row></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, high = phone ? 180 : 250, wide = phone ? 290 : 700
  return <Col w="fill" align="center"><Stack w={W} h={high} align="center" justify="center"><Cloth w={W} h={high} k={phone ? 0.7 : 1} /><Stack w={wide} h={phone ? 110 : 128} bg="#f3ecd9" radius={3} align="center" justify="center" shadow={{ y: 3, blur: 10, color: '#00000066' }}><Draw w={wide} h={phone ? 110 : 128}><Rect x={7} y={7} w={wide - 14} h={(phone ? 110 : 128) - 14} stroke="#8a2f2a" strokeW={1.6} dash={[7, 5]} /></Draw><Text font="slab" size={phone ? 30 : 'hero'} weight={600} color="#1b2a26" align="center" leading={1.05} w={wide - 40}>What do you want to make?</Text></Stack></Stack><Col w={w} gap={phone ? 30 : 42} pad={[phone ? 18 : 28, 0, 64, 0]}>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}<Rest h={h} w={w} /></Col></Col>
}
