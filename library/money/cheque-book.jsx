export const page = { title: 'Cheque Book', icon: 'feather', about: 'Write, sign and keep account of cheques', style: {
  dark: true, colors: { bg: '#17323f', surface: '#1f3f4e', raised: '#29505f', line: '#3a6476', text: '#eef4f2', muted: '#9fbcc4', accent: '#f4b8a8', onAccent: '#17323f', paper: '#fdeee6', rose: '#e39b8b', ink: '#1b2f6e', print: '#7c3b33' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 4 } } }
const SIGN = 'M6 40C14 8 26 6 24 26C22 46 10 44 18 32C28 20 40 24 38 36C46 22 54 24 52 38C62 18 70 8 68 34C78 24 86 26 84 38C98 28 112 34 150 24'
export const samples = { './cheques': [
  { id: 'q1', no: 1041, to: 'Whitby Roofing Co.', sum: 640, memo: 'Porch gutter', day: '2026-12-04' }, { id: 'q2', no: 1042, to: 'St Hilda Scout Group', sum: 25, memo: 'Christmas post', day: '2026-12-15' }, { id: 'q3', no: 1043, to: 'Dr. E. Calloway', sum: 118.5, memo: 'Invoice 7730', day: '2026-12-19', sign: SIGN },
] }
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
const say = n => n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : n < 1000 ? ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + say(n % 100) : '') : n < 1e6 ? say(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + say(n % 1000) : '') : 'more than fits here'
const words = v => { const n = Math.max(0, Math.round(v * 100)) || 0, w = say(Math.floor(n / 100)); return n ? `${w[0].toUpperCase()}${w.slice(1)} pound${n >= 100 && n < 200 ? '' : 's'} ${n % 100 ? `and ${String(n % 100).padStart(2, '0')} pence` : 'only'}` : '' }
const fmt = n => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// The woven line work of a bank's paper.
function Weave() {
  return (
    <Draw w="fill" h="fill">
      {({ w, h }) => <>
        <Rect x={0} y={0} w={w} h={h} fill="paper" />
        {Array.from({ length: 9 }, (_, k) => <Path key={k} d={Array.from({ length: Math.ceil(w / 12) + 1 }, (_, i) => `${i ? 'L' : 'M'}${i * 12} ${(h * 0.5 + Math.sin(i * 0.28 + k * 0.7) * h * 0.2 * Math.cos(i * 0.06 + k * 0.35) + (k - 4) * 5).toFixed(1)}`).join('')} stroke="rose" strokeW={0.8} opacity={0.42} />)}
        {Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 16, R = Math.min(62, h * 0.24); return <Path key={'r' + k} d={Array.from({ length: 41 }, (_, i) => { const t = i / 40 * 2 * Math.PI, x = Math.cos(t) * R, y = Math.sin(t) * R * 0.36; return `${i ? 'L' : 'M'}${(w - R - 30 + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(h * 0.52 + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}` }).join('')} stroke="rose" strokeW={0.7} opacity={0.55} /> })}
        <Rect x={7} y={7} w={w - 14} h={h - 14} stroke="rose" strokeW={1.2} /><Rect x={11} y={11} w={w - 22} h={h - 22} stroke="rose" strokeW={0.6} />
      </>}
    </Draw>
  )
}

export default function ChequeBook() {
  const cheques = useRecords('./cheques', { sort: '-no' })
  const [start, setStart] = useSaved('start', 2850)
  const [draft, setDraft] = useState({ to: '', sum: '', memo: '' })
  const [sign, setSign] = useSaved('sign', SIGN)
  const [at, setAt] = useState('q3')
  const narrow = screen.narrow, old = cheques.get(at), n = parseFloat(draft.sum) || 0, no = Math.max(1000, ...cheques.map(c => c.no)) + 1
  const c = old ?? { ...draft, sum: n, no, day: today() }, left = start - cheques.reduce((a, x) => a + (x.void ? 0 : x.sum), 0)
  const ready = !old && draft.to.trim() && n > 0 && n < 1e6 && sign
  const tear = () => { if (ready) { cheques.add({ no, to: draft.to.trim(), sum: Math.round(n * 100) / 100, memo: draft.memo.trim(), day: today(), sign }); setDraft({ to: '', sum: '', memo: '' }) } }
  const pen = e => setSign(e.phase === 'start' ? s => (s.length > 4000 ? '' : s) + `M${e.x.toFixed(0)} ${e.y.toFixed(0)}` : s => (s || 'M') + `L${e.x.toFixed(0)} ${e.y.toFixed(0)}`)
  const Hand = ({ label, k, size = 28, w, grow, ...rest }) => old
    ? <Text font="hand" size={size} color="ink" grow={grow} w={w} lines={1} leading={1.2}>{k === 'sum' ? fmt(old.sum) : old[k] || ' '}</Text>
    : <Entry font="hand" size={size} color="ink" label={label} grow={grow} w={w} value={draft[k]} onChange={v => setDraft({ ...draft, [k]: v })} {...rest} />
  const small = narrow ? 24 : 30, cap = t => <Text size={12} color="print" lines={1}>{t}</Text>
  const cheque = (
    <Stack w="fill" h={narrow ? 326 : 356} shadow={{ y: 14, blur: 34, color: '#00000066' }}>
      <Weave />
      <Col w="fill" h="fill" pad={narrow ? [22, 20] : [30, 38]} gap={narrow ? 8 : 12}>
        <Row w="fill" align="start"><Col grow gap={0}><Text size={narrow ? 15 : 20} weight={700} color="print">Harbour Savings Bank</Text>{!narrow && cap('14 Quayside, Whitby')}</Col><Text size={13} color="print" mono>{c.day}  No. {c.no}</Text></Row>
        <Space h={narrow ? 2 : 8} />
        <Row w="fill" gap={10} align="end" border="print" borders="b">{cap('Pay')}<Hand label="Pay to" k="to" size={small} grow /></Row>
        <Row w="fill" gap={12} align="end">
          <Row grow minH={narrow ? 56 : 44} align="end" border="print" borders="b"><Text font="hand" size={narrow ? 21 : 27} color="ink" leading={1.1} lines={2}>{words(c.sum) || ' '}</Text></Row>
          {!narrow && <Row w={176} h={48} pad={[10, 0]} gap={6} border="print" bg="paper"><Text size={20} color="print">£</Text><Hand label="Amount" k="sum" grow placeholder="0.00" /></Row>}
        </Row>
        {narrow && <Row w={170} h={42} pad={[10, 0]} gap={6} border="print" bg="paper"><Text size={18} color="print">£</Text><Hand label="Amount" k="sum" grow placeholder="0.00" /></Row>}
        <Space />
        <Row w="fill" gap={20} align="end">
          <Col grow gap={2}><Row w="fill" border="print" borders="b" align="end"><Hand label="For" k="memo" size={narrow ? 20 : 24} grow /></Row>{cap('For')}</Col>
          <Col w={narrow ? 150 : 270} gap={2}>
            <Draw w="fill" h={narrow ? 48 : 62} label="Sign here" onDrag={old ? undefined : pen} cursor="crosshair">{({ w, h }) => <>{(old?.sign ?? sign) ? <Path d={old?.sign ?? sign} stroke="ink" strokeW={2} /> : null}{!(old?.sign ?? sign) && <Label x={w / 2} y={h / 2} anchor="center" base="middle" size={13} color="print">{old ? 'Signed' : 'Sign here'}</Label>}<Line x1={0} x2={w} y1={h - 0.5} y2={h - 0.5} stroke="print" strokeW={1} /></>}</Draw>
            <Row w="fill">{cap('Signature')}<Space />{sign && !old && <Text size={12} color="print" underline onPress={() => setSign('')}>Sign again</Text>}</Row>
          </Col>
        </Row>
      </Col>
      {old?.void && <Col w="fill" h="fill" align="center" justify="center"><Text size={narrow ? 60 : 110} weight={700} color="#b3261e" opacity={0.6} track={12}>VOID</Text></Col>}
    </Stack>
  )
  return (
    <Row w="fill" minH={screen.height} align="start" justify="center" pad={narrow ? [14, 18] : [40, 40]}>
      <Col grow maxW={960} gap={narrow ? 16 : 26}>
        {cheque}
        <Row w="fill" gap={10}>
          {old ? <><Button kind="primary" size="lg" icon="plus" onPress={() => setAt(null)}>Write a new one</Button><Button size="lg" onPress={() => cheques.put(at, { void: !old.void })}>{old.void ? 'Make valid' : 'Void'}</Button><Button size="lg" kind="quiet" icon="trash" label="Delete cheque" onPress={() => { cheques.remove(at); setAt(null) }} /></>
            : <Button kind="primary" size="lg" off={!ready} onPress={tear}>{ready ? 'Tear it out' : !draft.to.trim() ? 'Who is it for?' : !(n > 0) ? 'How much?' : 'Sign it first'}</Button>}
        </Row>
        <Col gap={0} w="fill">
          <Row w="fill" gap={12} pad={[0, 8]} border="muted" borders="b"><Text size={narrow ? 17 : 20} weight={600} grow>Register</Text><Text color="muted">Opened with £</Text><Entry w={80} type="number" align="right" label="Opening balance" value={String(start)} onChange={v => setStart(parseFloat(v) || 0)} /></Row>
          {cheques.map(x => <Row key={x.id} w="fill" minH={42} gap={14} border="line" borders="b" bg={x.id === at ? 'surface' : undefined} hover={{ bg: 'surface' }} onPress={() => setAt(x.id)} label={`Cheque ${x.no}`}><Text mono size={13} color="muted" w={44}>{x.no}</Text><Text grow lines={1} strike={!!x.void}>{x.to}</Text>{!narrow && <Text grow color="muted" lines={1}>{x.memo}</Text>}<Text w={86} align="right" color={x.void ? 'muted' : 'text'}>{x.void ? 'void' : fmt(x.sum)}</Text></Row>)}
          <Row w="fill" pad={[0, 12]}><Text grow color="muted">Left in the account</Text><Text size={22} weight={700} color={left < 0 ? 'bad' : 'text'}>£{fmt(left)}</Text></Row>
        </Col>
      </Col>
    </Row>
  )
}
