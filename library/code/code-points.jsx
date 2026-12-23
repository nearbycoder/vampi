export const page = { title: 'Code points', icon: 'search', about: 'What a piece of text is really made of', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eaf1ff', line: '#b8cdfb', text: '#0a0a0c', muted: '#5b6474', accent: '#0b50e6', onAccent: '#ffffff', warn: '#b04a00' },
  fonts: { body: 'sans', title: 'serif' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 220 }, radius: { control: 0, card: 0 } } }
export const samples = { './texts': [{ text: 'Zürich, 5 °C' }, { text: 'cafe\u0301' }, { text: 'price\u00a0€\u202f9' }, { text: 'pаypal' }, { text: 'zero\u200bwidth' }] }
const NAMES = { 9: 'Tab', 10: 'Line end', 13: 'Carriage return', 32: 'Space', 0xa0: 'Space that does not break', 0xad: 'Soft hyphen', 0x200b: 'Space of no width', 0x200c: 'Non-joiner', 0x200d: 'Joiner', 0x200e: 'Left to right mark', 0x200f: 'Right to left mark', 0x202e: 'Turns the text around', 0x202f: 'Narrow space that does not break', 0x2009: 'Thin space', 0xfeff: 'Byte order mark', 0x2013: 'En dash', 0x2014: 'Em dash', 0x2019: 'Closing single quote', 0x201c: 'Opening quote', 0x201d: 'Closing quote', 0x2026: 'Three dots', 0x20ac: 'Euro', 0xb0: 'Degree', 0xfffd: 'Could not be read' }
const BLOCKS = [[0x20, 'Control'], [0x7f, 'Basic Latin'], [0xa0, 'Control'], [0x100, 'Latin 1'], [0x250, 'Latin Extended'], [0x2b0, 'Phonetic'], [0x300, 'Modifiers'], [0x370, 'Marks that combine'], [0x400, 'Greek'], [0x530, 'Cyrillic'], [0x590, 'Armenian'], [0x600, 'Hebrew'], [0x780, 'Arabic'], [0x900, 'Other scripts'], [0x980, 'Devanagari'], [0x2000, 'Other scripts'], [0x2070, 'Punctuation'], [0x20a0, 'Raised and lowered'], [0x20d0, 'Money'], [0x2190, 'Letter-like'], [0x2200, 'Arrows'], [0x2300, 'Mathematics'], [0x2500, 'Technical'], [0x25a0, 'Boxes'], [0x2600, 'Shapes'], [0x2e80, 'Symbols'], [0x3040, 'CJK'], [0x3100, 'Kana'], [0xa000, 'CJK'], [0xac00, 'Other scripts'], [0xd7b0, 'Hangul'], [0xe000, 'Half of a pair'], [0xf900, 'Private use'], [0x10000, 'Compatibility'], [0x1f000, 'Rare scripts'], [0x20000, 'Pictures'], [0x110000, 'More CJK']]
const LOOK = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', і: 'i', ѕ: 's', ο: 'o', ν: 'v', Α: 'A', Β: 'B', Ε: 'E', О: 'O', Р: 'P', С: 'C', Т: 'T', Н: 'H', К: 'K', М: 'M' }
const block = c => BLOCKS.find(b => c < b[0])?.[1] ?? 'Not assigned', hex = (c, w = 4) => c.toString(16).toUpperCase().padStart(w, '0')
const utf8 = c => c < 128 ? [c] : c < 2048 ? [192 | c >> 6, 128 | c & 63] : c < 65536 ? [224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63] : [240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63]
const hidden = c => c < 33 || c === 0x7f || c === 0xa0 || c === 0xad || (c >= 0x2000 && c <= 0x200f) || (c >= 0x2028 && c <= 0x202f) || c === 0x2060 || c === 0xfeff, joins = c => c >= 0x300 && c < 0x370
const name = (c, ch) => NAMES[c] ?? (joins(c) ? 'A mark on the letter before' : LOOK[ch] ? `Looks like ${LOOK[ch]}, and is not` : /\d/.test(ch) ? 'Digit' : ch.toLowerCase() !== ch.toUpperCase() ? (ch === ch.toLowerCase() ? 'Small letter' : 'Capital letter') : 'Sign')

export default function CodePoints() {
  const n = screen.narrow, texts = useRecords('./texts')
  const [text, setText] = useSaved('text', 'pаypal cafe\u0301\u202f5\u00a0€')
  const [pick, setPick] = useState(1)
  const l = [...text].map(ch => ({ ch, c: ch.codePointAt(0) })), at = Math.min(pick, l.length - 1), me = l[at], bytes = l.reduce((a, x) => a + utf8(x.c).length, 0), seen = l.filter(x => !joins(x.c)).length, odd = l.filter((x, i) => (hidden(x.c) && x.c !== 32 && x.c !== 10) || LOOK[x.ch] && l.some(y => /[a-z]/i.test(y.ch)))
  const flat = text.normalize('NFC'), H = n ? 230 : 330, size = n ? 170 : 260, u8 = me ? utf8(me.c) : []
  useKey('left', () => setPick(Math.max(0, at - 1))); useKey('right', () => setPick(Math.min(l.length - 1, at + 1)))
  const plain = () => setText([...text.normalize('NFC')].filter(ch => { const c = ch.codePointAt(0); return !(hidden(c) && c > 32 && ![0xa0, 0x2009, 0x202f].includes(c)) }).map(ch => LOOK[ch] ?? ([0xa0, 0x2009, 0x202f].includes(ch.codePointAt(0)) ? ' ' : ch)).join(''))
  const facts = me ? [['Point', `U+${hex(me.c)}`], ['Block', block(me.c)], ['UTF-8', u8.map(b => hex(b, 2)).join(' ')], ['UTF-16', me.c > 65535 ? `${hex(0xd800 + (me.c - 65536 >> 10))} ${hex(0xdc00 + (me.c - 65536 & 1023))}` : hex(me.c)], ['In JavaScript', me.c > 65535 ? `\\u{${hex(me.c)}}` : `\\u${hex(me.c)}`], ['In HTML', `&#x${hex(me.c)};`]] : []
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" gap={16} pad={n ? [16, 14] : [44, 22]} wrap={n}><Entry w={n ? '100%' : undefined} grow={!n} label="Text" placeholder="Type or paste any text" font="serif" size={n ? 26 : 36} value={text} onChange={v => { setText(v); setPick(Math.max(0, [...v].length - 1)) }} pad={0} />
        <Text color="muted">{seen} seen, {l.length} {l.length === 1 ? 'point' : 'points'}, {bytes} {bytes === 1 ? 'byte' : 'bytes'}</Text></Row>
      <Row w="fill" gap={0} border="line" borders="tb" align="stretch" wrap={n}>
        <Draw w={n ? '100%' : undefined} grow={!n} h={H} label="The sign, enlarged">{({ w }) => { const base = H * 0.72, x = n ? w / 2 : w * 0.5; return (<>
          {[[base, 'base line'], [base - size * 0.475, 'height of x'], [base - size * 0.67, 'capitals'], [base + size * 0.22, 'descent']].map(([y, k]) => <Fragment key={k}><Line x1={0} x2={w} y1={y} y2={y} stroke="line" strokeW={1} /><Label x={n ? 16 : 44} y={y - 5} size={12} color="muted">{k}</Label></Fragment>)}
          {me && (hidden(me.c) ? <><Rect x={x - 60} y={base - size * 0.475} w={120} h={size * 0.475} stroke="accent" strokeW={2} dash={[6, 6]} /><Label x={x} y={base - size * 0.24} anchor="center" base="middle" size={15} color="accent">nothing to see</Label></> : <Label x={x} y={base} anchor="center" size={size} font="serif" color={LOOK[me.ch] ? 'warn' : 'text'}>{joins(me.c) ? `◌${me.ch}` : me.ch}</Label>)}</>) }}</Draw>
        <Col w={n ? '100%' : 430} pad={n ? 16 : [22, 44, 24, 24]} gap={12}><Text font="serif" size="xl" weight={600} color={me && LOOK[me.ch] ? 'warn' : 'text'}>{me ? name(me.c, me.ch) : 'No text yet'}</Text>
          {facts.map(([k, v]) => <Row key={k} w="fill" gap={12} border="line" borders="b" pad={[0, 6]} label={`Copy ${k}`} onPress={() => app.copy(v)}><Text w={110} color="muted">{k}</Text><Text grow weight={600}>{v}</Text></Row>)}
          <Text mono size="sm" color="accent">{u8.map(b => b.toString(2).padStart(8, '0')).join(' ')}</Text></Col>
      </Row>
      <Row w="fill" gap={0} wrap pad={n ? [10, 14] : [38, 18]}>{l.slice(0, 120).map(({ ch, c }, i) => <Col key={i} w={n ? 46 : 58} h={n ? 62 : 72} align="center" justify="center" gap={3} bg={i === at ? 'accent' : odd.some(o => o.c === c) ? '#fff0df' : undefined} label={`${i + 1}: ${name(c, ch)}`} onPress={() => setPick(i)}><Text font="serif" size={n ? 22 : 28} leading={1.1} color={i === at ? 'onAccent' : hidden(c) ? 'muted' : 'text'}>{hidden(c) ? '␣' : joins(c) ? `◌${ch}` : ch}</Text><Text size="xs" color={i === at ? 'onAccent' : 'muted'}>{hex(c, 2)}</Text></Col>)}</Row>
      <Space />
      <Row w="fill" gap={n ? 14 : 28} pad={n ? 16 : [44, 24]} border="line" borders="t" align="start" wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} gap={8}><Text weight={600} color={odd.length ? 'warn' : 'text'}>{odd.length ? `${odd.length} ${odd.length === 1 ? 'sign is' : 'signs are'} not what they seem: ${[...new Set(odd.map(o => name(o.c, o.ch).toLowerCase()))].slice(0, 3).join('; ')}.` : flat !== text ? 'A letter is stored apart from its mark.' : 'Nothing hidden, nothing in disguise.'}</Text>
          <Row gap={8} wrap><Button kind="primary" size="sm" off={!odd.length && flat === text} onPress={plain}>Make it plain</Button><Button size="sm" kind="outline" off={!text || texts.some(t => t.text === text)} onPress={() => texts.add({ text })}>Keep</Button></Row></Col>
        <Row w={n ? '100%' : 560} gap={8} wrap>{texts.map(t => <Row key={t.id} h={n ? 42 : 32} pad={[12, 0]} gap={8} bg="raised"><Text font="serif" size="md" lines={1} maxW={180} label={t.text} onPress={() => { setText(t.text); setPick(0) }}>{t.text}</Text><Icon name="close" size={13} color="muted" label={`Remove ${t.text}`} onPress={() => texts.remove(t.id)} /></Row>)}</Row>
      </Row>
    </Col>
  )
}
