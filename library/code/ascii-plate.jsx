export const page = { title: 'ASCII plate', icon: 'table', about: 'All 128 codes on one plate, and any word in bytes', style: {
  dark: true, colors: { bg: '#a3171f', surface: '#a3171f', raised: '#b92b32', line: '#d06a6c', text: '#fff1dc', muted: '#f3c3b0', accent: '#fff1dc', onAccent: '#a3171f' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 26, title: 36, hero: 120 }, radius: { control: 0, card: 0 } } }
const CTRL = 'NUL Nothing|SOH Start of heading|STX Start of text|ETX End of text|EOT End of transmission|ENQ Who are you?|ACK Understood|BEL Ring the bell|BS One step back|HT Tab|LF Line feed|VT Vertical tab|FF Next page|CR Back to the line start|SO Other character set|SI Usual character set|DLE Escape for the line|DC1 Go on sending|DC2 Device control 2|DC3 Stop sending|DC4 Device control 4|NAK Not understood|SYN Keep in step|ETB End of block|CAN Forget that|EM End of the medium|SUB Something went wrong here|ESC Escape|FS File separator|GS Group separator|RS Record separator|US Unit separator'.split('|')
const ESC = { 0: '\\0', 7: '\\a', 8: '\\b', 9: '\\t', 10: '\\n', 11: '\\v', 12: '\\f', 13: '\\r', 27: '\\e', 34: '&quot;', 38: '&amp;', 39: '&#39;', 60: '&lt;', 62: '&gt;' }
const PUNCT = { 32: 'Space', 33: 'Exclamation mark', 34: 'Quotation mark', 35: 'Number sign', 36: 'Dollar', 37: 'Percent', 38: 'Ampersand', 39: 'Apostrophe', 40: 'Opening bracket', 41: 'Closing bracket', 42: 'Asterisk', 43: 'Plus', 44: 'Comma', 45: 'Hyphen', 46: 'Full stop', 47: 'Slash', 58: 'Colon', 59: 'Semicolon', 60: 'Less than', 61: 'Equals', 62: 'Greater than', 63: 'Question mark', 64: 'At', 91: 'Opening square bracket', 92: 'Backslash', 93: 'Closing square bracket', 94: 'Caret', 95: 'Underscore', 96: 'Grave accent', 123: 'Opening brace', 124: 'Vertical bar', 125: 'Closing brace', 126: 'Tilde', 127: 'Delete' }
const sign = c => c < 32 ? CTRL[c].split(' ')[0] : c === 32 ? 'SP' : c === 127 ? 'DEL' : String.fromCharCode(c), h2 = c => c.toString(16).toUpperCase().padStart(2, '0')
const about = c => c < 32 ? CTRL[c].slice(CTRL[c].indexOf(' ') + 1) : PUNCT[c] ?? (c < 58 ? `Digit ${sign(c)}` : `${c < 91 ? 'Capital' : 'Small'} ${sign(c)}`)

export default function AsciiPlate() {
  const n = screen.narrow
  const [at, setAt] = useSaved('at', 65)
  const [word, setWord] = useSaved('word', 'Hello, 1963')
  const [rot, setRot] = useState(0)
  const go = d => setAt((at + d + 128) % 128), across = n ? 8 : 16, down = 128 / across
  useKey('left', () => go(-1)); useKey('right', () => go(1)); useKey('up', () => go(-across)); useKey('down', () => go(across))
  const turned = [...word].map(ch => { const c = ch.charCodeAt(0), a = c > 64 && c < 91 ? 65 : c > 96 && c < 123 ? 97 : 0; return a ? String.fromCharCode(a + (c - a + rot) % 26) : ch }).join(''), codes = [...turned].map(c => c.codePointAt(0)), used = new Set(codes)
  const facts = [['Decimal', at], ['Hex', `0x${h2(at)}`], ['Octal', at.toString(8).padStart(3, '0')], ['In code', ESC[at] ?? `\\x${h2(at)}`], ['With Ctrl', at < 32 ? `Ctrl ${String.fromCharCode(at + 64)}` : at > 63 && at < 96 ? `gives ${sign(at - 64)}` : 'nothing'], [at > 64 && at < 91 || at > 96 && at < 123 ? 'Other case' : 'Plate row', at > 64 && at < 91 || at > 96 && at < 123 ? `${sign(at ^ 32)}, 32 ${at > 96 ? 'before' : 'after'}` : String(at >> 4)]]
  const cellH = n ? 38 : 47
  return (
    <Col w="fill" minH={screen.height} pad={n ? 14 : [44, 30]} gap={n ? 18 : 26} justify="between">
      <Row w="fill" gap={n ? 16 : 44} align="end" wrap={n}>
        <Text w={n ? 150 : 270} size={sign(at).length > 1 ? (n ? 66 : 120) : n ? 110 : 190} weight={700} leading={0.86} lines={1}>{sign(at)}</Text>
        <Col grow gap={n ? 10 : 14}><Text size={n ? 'lg' : 'xl'} weight={600}>{about(at)}</Text>
          <Row w="fill" gap={n ? 3 : 6}>{[128, 64, 32, 16, 8, 4, 2, 1].map(b => { const on = at & b; return <Col key={b} w={n ? 20 : 44} h={n ? 34 : 44} align="center" justify="center" bg={on ? 'accent' : undefined} border="text" borderW={1.5} label={`Bit ${b}`} onPress={b < 128 ? () => setAt(at ^ b) : undefined}><Text size={n ? 'sm' : 'lg'} weight={700} color={on ? 'onAccent' : 'text'}>{on ? 1 : 0}</Text></Col> })}</Row></Col>
        <Grid w={n ? '100%' : 380} cols={3} gap={[20, 8]}>{facts.map(([k, v]) => <Col key={k} gap={0} border="line" borders="t" pad={[0, 5]} label={`Copy ${k}`} onPress={() => app.copy(String(v))}><Text size="xs" color="muted">{k}</Text><Text size="lg" weight={600} lines={1}>{v}</Text></Col>)}</Grid>
      </Row>
      <Draw w="fill" h={down * cellH + 2} label="Plate: press a code" cursor="pointer" onPress={e => setAt(Math.max(0, Math.min(127, Math.floor(e.y / cellH) * across + Math.floor(e.x / e.w * across))))}>{({ w }) => { const u = (w - 2) / across; return (<>
        {[...used].filter(c => c < 128).map(c => <Rect key={c} x={1 + c % across * u} y={1 + Math.floor(c / across) * cellH} w={u} h={cellH} fill="raised" />)}
        <Rect x={1 + at % across * u} y={1 + Math.floor(at / across) * cellH} w={u} h={cellH} fill="accent" />
        <Path d={Array.from({ length: down + 1 }, (_, i) => `M1 ${1 + i * cellH}H${w - 1}`).join('') + Array.from({ length: across + 1 }, (_, i) => `M${1 + i * u} 1V${1 + down * cellH}`).join('')} stroke="line" strokeW={1} cap="butt" />
        {Array.from({ length: 128 }, (_, c) => { const x = 1 + c % across * u, y = 1 + Math.floor(c / across) * cellH, me = c === at, s = sign(c); return <Fragment key={c}><Label x={x + u / 2} y={y + cellH * (n ? 0.5 : 0.56)} anchor="center" base="middle" size={s.length > 1 ? (n ? 12 : 15) : n ? 20 : 26} weight={600} color={me ? 'onAccent' : s.length > 1 ? 'muted' : 'text'}>{s}</Label>{!n && <Label x={x + 5} y={y + 12} size={11} color={me ? 'onAccent' : 'muted'}>{h2(c)}</Label>}</Fragment> })}
      </>) }}</Draw>
      <Row w="fill" gap={n ? 12 : 28} align="end" wrap={n}>
        <Col w={n ? '100%' : 330} gap={4}><Text size="sm" color="muted">Your words are lit on the plate</Text><Entry w="fill" label="Words" placeholder="Type here" size="xl" weight={600} value={word} onChange={setWord} pad={[0, 4]} /><Col w="fill" h={2} bg="text" /></Col>
        <Col w={n ? '100%' : undefined} grow={!n} gap={4}><Text font="mono" size={n ? 13 : 16} label="Copy bytes" onPress={() => app.copy(codes.map(c => c < 128 ? h2(c) : '??').join(' '))}>{codes.slice(0, 40).map(c => c < 128 ? h2(c) : '··').join(' ') || 'No bytes yet'}</Text><Text size="sm" color="muted">{codes.some(c => c > 127) ? 'Two dots stand for a sign that is not in ASCII.' : rot ? `Letters moved on by ${rot}: ${turned}` : `${codes.length} bytes, sum ${codes.reduce((a, c) => a + c, 0)}`}</Text></Col>
        <Row gap={10}><Text size="sm" color="muted">Turn letters by</Text><Stepper value={rot} max={25} onChange={setRot} /></Row>
      </Row>
    </Col>
  )
}
