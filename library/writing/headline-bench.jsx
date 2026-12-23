export const page = { title: 'Headline bench', icon: 'newspaper', about: 'Try a headline at every size it has to live at', style: {
  dark: false, colors: { bg: '#f8d3b4', surface: '#fdeadb', raised: '#efbf98', line: '#1c1410', text: '#1c1410', muted: '#6b4a37', accent: '#1c1410', onAccent: '#fdeadb' },
  fonts: { body: 'serif', title: 'condensed' }, radius: { control: 0, card: 0 } } }
export const samples = { './tries': ['Library stays open all night, and nobody sleeps', 'Town keeps its library, loses its sleep', 'Council votes 9 to 4 to keep library open until dawn', 'The library that would not close'].map((text, i) => ({ text, likes: [2, 5, 1, 3][i], place: i })) }
const FACE = { condensed: 0.4, didone: 0.5, serif: 0.47, sans: 0.53 }
// How the words break in a column of this width.
const wrap = (text, w, size, font) => { const per = w / (size * FACE[font]), out = ['']; for (const x of text.split(/\s+/)) { const l = out.at(-1); if (l && l.length + x.length + 1 > per) out.push(x); else out[out.length - 1] = l ? l + ' ' + x : x } return out }
const fit = (text, w, rows, font, max) => { let s = max; while (s > 14 && (wrap(text, w, s, font).length > rows || Math.max(...text.split(/\s+/).map(x => x.length)) * s * FACE[font] > w)) s -= 2; return s }
const SOFT = /\b(very|really|just|amazing|shocking|incredible|unbelievable|you won|things|stuff)\b/i

const Lines = ({ n, short }) => <Draw w="fill" h={n * 9}>{({ w }) => <>{Array.from({ length: n }, (_, i) => <Line key={i} x1={0} x2={i === n - 1 ? w * 0.6 : w - (i * 13 % 9)} y1={i * 9 + 4} y2={i * 9 + 4} stroke="text" strokeW={short ? 2 : 2.4} opacity={0.32} />)}</>}</Draw>
function Slot({ name, about, bad, children, w, grow }) {
  return <Col w={w} grow={grow} gap={8} border="line" borders="t" borderW={3} pad={[0, 8, 0, 0]}><Row w="fill" gap={8}><Text size={14} weight={600} grow>{name}</Text><Text size={14} color={bad ? '#a3200c' : 'muted'} weight={bad ? 700 : 400}>{about}</Text></Row>{children}</Col>
}
export default function HeadlineBench() {
  const tries = useRecords('./tries').by('-likes')
  const [on, setOn] = useState(null)
  const it = tries.get(on) ?? tries[0], text = it?.text.trim() || 'Write a headline', W = Math.min(1120, screen.width - (screen.narrow ? 32 : 80)), words = text.split(/\s+/)
  const colW = screen.narrow ? W : 250, midW = screen.narrow ? W : 440, big = fit(text, W, screen.narrow ? 4 : 2, 'condensed', screen.narrow ? 84 : 150), mid = fit(text, midW, 3, 'didone', 44), one = wrap(text, screen.narrow ? W * 0.62 : colW, 22, 'serif'), push = text.length
  const notes = [words.length > 10 ? `${words.length} words. Ten is a lot.` : words.length < 4 ? 'So short that it needs a picture to explain it.' : null, SOFT.test(text) ? `“${text.match(SOFT)[0]}” does no work.` : null, /\d/.test(text) ? 'A number holds the eye. Check that it is right.' : null, /\?$/.test(text) ? 'A question can usually be answered with no.' : null, /\b(is|are|was|were|be|been)\b/i.test(text) ? 'A stronger verb than “to be” may be hiding.' : null].filter(Boolean)
  const add = () => { const blank = tries.find(t => !t.text); setOn(blank ? blank.id : tries.add({ text: '', likes: 0, place: tries.length })) }
  const Side = screen.narrow ? Col : Row
  return (
    <Col w="fill" align="center" pad={screen.narrow ? [16, 18, 40, 16] : [40, 34]}>
      <Col w={W} gap={screen.narrow ? 24 : 30}>
        <Slot name="Splash" about={`${big} point, ${wrap(text, W, big, 'condensed').length} deep`} w="fill"><Text w="fill" font="condensed" weight={700} size={big} leading={0.94} track={-0.5}>{text}</Text></Slot>
        <Side w="fill" gap={screen.narrow ? 24 : 32} align="start">
          <Slot name="Inside page" about={`${mid} point`} w={screen.narrow ? 'fill' : midW}><Text font="didone" weight={700} size={mid} leading={1.08}>{text}</Text><Grid cols={2} gap={18}><Lines n={7} /><Lines n={7} /></Grid></Slot>
          <Slot name="One column" about={one.length > 5 ? `${one.length} line${one.length === 1 ? '' : 's'}, too deep` : `${one.length} line${one.length === 1 ? '' : 's'}`} bad={one.length > 5} w={screen.narrow ? W * 0.62 : colW}><Text size={22} weight={700} leading={1.15}>{text}</Text><Lines n={7} short /></Slot>
          <Slot name="On a phone" about={push > 60 ? `cut after 60, by ${push - 60}` : `${push} of 60`} bad={push > 60} grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined}>
            <Row w="fill" bg="surface" radius={16} pad={14} gap={12} align="start" shadow={{ y: 6, blur: 16, color: '#1c141033' }}><Col w={34} h={34} bg="text" radius={8} align="center" justify="center"><Icon name="newspaper" size={18} color="surface" /></Col><Col grow gap={1}><Text font="sans" size={14} weight={600}>The Gazette</Text><Text font="sans" size={15} leading={1.35}>{push > 60 ? text.slice(0, 60).trimEnd() + '…' : text}</Text></Col></Row>
            {notes.map(n => <Text key={n} size={16} italic leading={1.4}>{n}</Text>)}
          </Slot>
        </Side>
        <Col w="fill" gap={0} bg="text" pad={screen.narrow ? [14, 10] : [26, 16]}>
          {tries.map(t => (
            <Row key={t.id} w="fill" minH={50} gap={14} border="#4a392e" borders="b" onPress={() => setOn(t.id)} label={t.text || 'Blank headline'}>
              <Row w={54} h={36} gap={6} onPress={() => tries.put(t.id, { likes: t.likes + 1 })} label="A vote for this one"><Icon name="arrow-up" size={16} color="bg" /><Text size={19} weight={700} color="bg">{t.likes}</Text></Row>
              {t.id === it?.id ? <Entry grow size={screen.narrow ? 17 : 20} color="#ffffff" weight={600} lines={screen.narrow ? Math.max(1, Math.ceil(t.text.length / 26)) : undefined} value={t.text} onChange={v => tries.put(t.id, { text: v.replaceAll('\n', ' ') })} label="Headline" placeholder="Write a headline" /> : <Text grow size={screen.narrow ? 17 : 20} color="#e9cdb8" leading={1.3}>{t.text || 'Blank'}</Text>}
              {!screen.narrow && <Text size={15} color="#c9a88f">{t.text.length}</Text>}{t.id === it?.id && <Icon name="trash" size={16} color="#c9a88f" label="Remove headline" onPress={() => { tries.remove(t.id); setOn(null) }} />}
            </Row>))}
          <Row h={50} gap={10} onPress={add} label="Another try"><Icon name="plus" size={18} color="bg" /><Text size={17} color="bg">Another try</Text></Row>
        </Col>
      </Col>
    </Col>
  )
}
