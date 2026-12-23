// A shelf of records: black discs with fine grooves, a coloured label in the middle of each.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Records', about: 'Black discs with fine grooves and coloured labels', dark: true, tags: ['dark', 'music', 'warm', 'vintage'],
  colors: { bg: '#2b2724', surface: '#38332f', raised: '#48423d', line: '#5f5750', text: '#fbf3e6', muted: '#cabfae', accent: '#ffb03b', onAccent: '#2a1a03', good: '#a6dcae', warn: '#ffcb6b', bad: '#ffc2b3' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 12, md: 13, lg: 17, xl: 25, title: 38, hero: 62 }, weights: { title: 700, label: 600 },
  radius: { control: 8, card: 10, pill: 99 }, control: { h: 37, touch: 47, pad: 17 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  chart: ['accent', '#ef6f4e', '#5fc3b6', '#d98bd0', '#9fc25a', '#fbf3e6'], motion: 'spring',
}
const SIDE = { dark: true, colors: { bg: '#5a3820', surface: '#62412a', raised: '#6b4b33', line: '#8c7059', text: '#fff1de', muted: '#dbc8b4', accent: '#ffb03b', onAccent: '#2a1a03', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const LABELS = [['#ef6f4e', '#2b1009'], ['#5fc3b6', '#06302b'], ['#ffb03b', '#2f1c00'], ['#d98bd0', '#33082e'], ['#f4e7cf', '#2b2724'], ['#9fc25a', '#1c2a05']]
const Disc = ({ i, s, icon, x, y }) => { const c = s / 2, [bg, ink] = LABELS[i % 6]; return <Stack x={x} y={y} w={s} h={s} align="center" justify="center"><Draw w={s} h={s}><Circle cx={c} cy={c} r={c - 1} fill="#100e0d" /><Path d={Array.from({ length: Math.floor(s / 13) }, (_, k) => { const r = c * 0.42 + (k + 1) * c * 0.54 / (Math.floor(s / 13) + 1); return `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` }).join('')} stroke="#3a3532" strokeW={0.8} /><Path d={`M${c} ${c}L${c + c * 0.96 * Math.cos(-1.1)} ${c + c * 0.96 * Math.sin(-1.1)}A${c * 0.96} ${c * 0.96} 0 0 1 ${c + c * 0.96 * Math.cos(-0.5)} ${c + c * 0.96 * Math.sin(-0.5)}ZM${c} ${c}L${c + c * 0.96 * Math.cos(2.04)} ${c + c * 0.96 * Math.sin(2.04)}A${c * 0.96} ${c * 0.96} 0 0 1 ${c + c * 0.96 * Math.cos(2.64)} ${c + c * 0.96 * Math.sin(2.64)}Z`} fill="#ffffff" opacity={0.09} /><Circle cx={c} cy={c} r={c * 0.38} fill={bg} /></Draw>{icon ? <Icon name={icon} size={c * 0.36} color={ink} stroke={2} /> : <Col w={c * 0.07} h={c * 0.07} radius={99} bg="bg" />}</Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 20 * (cols - 1)) / cols)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[20, 26]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={12} align="center" hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Disc i={i} s={Math.min(180, each)} icon={p.icon ?? 'file'} /><Text weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
// One large record turns up behind the words, its arm across it.
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, s = phone ? 250 : 540
  return <Stack w="fill" clip><Disc i={0} s={s} x={W - s * (phone ? 0.62 : 0.8)} y={phone ? -120 : -190} /><Col w="fill" align="center" pad={[phone ? 112 : 84, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 60}><Col w="fill" gap={phone ? 24 : 66}><Text size={phone ? 37 : 'hero'} font="title" weight={700} leading={1.04} track={-1.5} maxW={phone ? undefined : 440}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
