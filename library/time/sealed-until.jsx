export const page = { title: 'Sealed until', icon: 'mail', about: 'Letters to later that will not open before their day', style: {
  dark: false, colors: { bg: '#5e6b5c', surface: '#d9b98c', raised: '#cda978', line: '#a98452', text: '#33220f', muted: '#5f4526', accent: '#8e1f1f', onAccent: '#fff2dc' },
  fonts: { body: 'type', title: 'type' }, sizes: { xs: 12, sm: 13, md: 15, lg: 19, xl: 26 }, radius: { control: 2, card: 2 } } }
const Y = +today().slice(0, 4)
export const samples = { './letters': [
  { to: 'Me, a year on', opens: today(), wrote: today(-355), words: 'You said you would finish the shelves, call Dad on Sundays, and stop saying yes on the telephone. How many of the three? Two would do.\n\nI hope the knee is better.', opened: false },
  { to: 'Nils, at eighteen', opens: `${+today(-201).slice(0, 4) + 9}${today(-201).slice(4, 8)}05`, wrote: `${today(-201).slice(0, 8)}05`, words: 'You were nine today and asked for a shed.', opened: false },
  { to: 'Us, in the new house', opens: `${Y + 1}-05-01`, wrote: today(-20), words: 'Did we ever paint the hall?', opened: false },
  { to: 'Ada, first day at work', opens: `${Y + 1}-09-01`, wrote: today(-72), words: 'Eat breakfast. Ask the second question too.', opened: false },
  { to: 'Me, at fifty', opens: `${Y + 14}-02-11`, wrote: today(-315), words: 'Do you still have the green bicycle?', opened: false },
  { to: 'Me, after the exam', opens: today(-186), wrote: today(-287), words: 'It is over. Whatever they say in August, you sat down every evening for four months. Go swimming.', opened: true }] }
const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const read = t => { const m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?$/), k = m && MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; const day = y => { const d = new Date(Date.UTC(y, k, +m[1])); return d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null }; if (m[3]) return day(+m[3]); const d = day(Y); return d && d > today() ? d : day(Y + 1) }
const wait = (d, t) => { const k = Math.round((Date.parse(d) - Date.parse(t)) / 864e5); return k <= 0 ? 'today' : k === 1 ? 'tomorrow' : k < 60 ? `in ${k} days` : k < 700 ? `in ${Math.round(k / 30.44)} months` : `in ${Math.round(k / 365.25)} years` }

export default function SealedUntil() {
  const n = screen.narrow, letters = useRecords('./letters'), t = today()
  const [open, setOpen] = useState(null)
  const [draft, setDraft] = useState(null)
  const [sure, setSure] = useState(false)
  const due = letters.filter(l => l.opens <= t && !l.opened), shut = letters.filter(l => l.opens > t).sort((a, b) => a.opens < b.opens ? -1 : 1), old = letters.filter(l => l.opened), one = letters.get(open)
  const cw = n ? screen.width - 32 : Math.min(352, (screen.width - 96 - 48) / 3), ch = Math.round(cw * 0.62)
  const W = n ? screen.width - 32 : 640, seal = (x, y, r, c, w) => <Fragment><Path d={Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * Math.PI, q = r * (1 + 0.06 * Math.sin(i * 2.3) + 0.04 * Math.sin(i * 0.9 + 1)); return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}` }).join('') + 'Z'} fill={{ from: '#b8312c', to: '#6f1414', angle: 130 }} /><Circle cx={x} cy={y} r={r * 0.72} stroke="#5c0f0f" strokeW={2} /><Circle cx={x - 1} cy={y - 1} r={r * 0.72} stroke="#d4605a" strokeW={1} />{w && <Label x={x} y={y} anchor="center" base="middle" size={c} weight={700} color="#f0b9a8">{w}</Label>}</Fragment>
  const press = l => { if (l.opens > t) app.notify(`Sealed. It opens ${wait(l.opens, t)}`); else { if (!l.opened) letters.put(l.id, { opened: true }); setOpen(l.id); setSure(false) } }
  const envelope = l => { const ready = l.opens <= t; return (
    <Stack key={l.id} w={cw} h={ch} bg={{ from: '#dfc196', to: '#cfa972', angle: 160 }} shadow={{ y: 8, blur: 18, color: '#1a201988' }} onPress={() => press(l)} label={ready ? `Open the letter to ${l.to}` : `${l.to}, sealed until ${nice(l.opens)}`} hover={{ opacity: 0.94 }}>
      <Draw x={0} y={0} w={cw} h={ch}><Path d={`M0 ${ch}L${cw * 0.42} ${ch * 0.5}M${cw} ${ch}L${cw * 0.58} ${ch * 0.5}`} stroke="#a98452" strokeW={1.2} /><Path d={`M0 0L${cw / 2} ${ch * 0.6}L${cw} 0Z`} fill={{ from: '#d3ae7a', to: '#e2c69c', angle: 180 }} stroke="#a98452" strokeW={1.2} />{seal(cw / 2, ch * 0.57, 27, 18, l.opens.slice(2, 4))}</Draw>
      <Col x={14} y={ch - 50} w={cw - 28} gap={0}><Text weight={700} lines={1}>{l.to}</Text><Text size="sm" color={ready ? 'accent' : 'muted'} lines={1}>{ready ? 'May be opened now' : `${nice(l.opens)}, ${wait(l.opens, t)}`}</Text></Col>
    </Stack>) }
  const day = draft && read(draft.on), ok = draft && draft.to.trim() && draft.words.trim() && day && day > t, close = () => { if (!ok) return; letters.add({ to: draft.to.trim(), words: draft.words.trim(), opens: day, wrote: t, opened: false }); setDraft(null) }
  const sheet = kids => <Col w={W} bg="#fdf6e6" pad={n ? [20, 22] : [52, 44]} gap={18} shadow={{ y: 12, blur: 30, color: '#1a201999' }} enter="rise">{kids}</Col>
  if (one) return <Col w="fill" minH={screen.height} pad={n ? 16 : 48} align="center" gap={16}>{sheet(<><Row w="fill" gap={8}><Text grow color="muted">{nice(one.wrote)}</Text><Button kind="quiet" icon="close" label="Fold it up" onPress={() => setOpen(null)} /></Row><Text size={n ? 20 : 25} weight={700}>{one.to}</Text>{one.words.split('\n').filter(Boolean).map((p, i) => <Text key={i} size={n ? 16 : 18} leading={1.7} w="fill">{p}</Text>)}<Row w="fill" gap={10} pad={[14, 0, 0, 0]}><Text grow size="sm" color="muted">Sealed for {Math.round((Date.parse(one.opens) - Date.parse(one.wrote)) / 864e5)} days</Text><Text size="sm" underline color={sure ? 'accent' : 'muted'} onPress={() => { if (sure) { letters.remove(one.id); setOpen(null) } else setSure(true) }}>{sure ? 'Press again to burn it' : 'Burn it'}</Text></Row></>)}</Col>
  if (draft) return <Col w="fill" minH={screen.height} pad={n ? 16 : 48} align="center">{sheet(<><Row w="fill" gap={8}><Entry grow size={n ? 20 : 25} weight={700} label="Who it is for" placeholder="To whom" value={draft.to} onChange={to => setDraft({ ...draft, to })} /><Button kind="quiet" icon="close" label="Throw it away" onPress={() => setDraft(null)} /></Row><Entry w="fill" lines={n ? 11 : 12} size={n ? 16 : 18} label="The letter" placeholder="You cannot read this again until it opens." value={draft.words} onChange={words => setDraft({ ...draft, words })} /><Row w="fill" gap={12} wrap={n}><Input w={n ? '100%' : 210} h={46} label="Opens on" placeholder="24 Dec 2031" value={draft.on} onChange={on => setDraft({ ...draft, on })} /><Text grow size="sm" color="muted">{day ? day > t ? `Opens ${wait(day, t)}` : 'That day has gone' : 'The day it may be opened'}</Text><Button kind="primary" size="lg" off={!ok} onPress={close}>Seal it</Button></Row></>)}</Col>
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 22] : [48, 42]} gap={n ? 18 : 30}>
      <Row w="fill" gap={14} align="center" wrap={n}><Col grow minW={n ? 340 : undefined} gap={4}><Text size={n ? 25 : 38} weight={700} color="#fdf6e6" leading={1.15}>{due.length ? `${due.length === 1 ? 'A letter' : `${due.length} letters`} may be opened` : shut.length ? `The next opens ${wait(shut[0].opens, t)}` : 'Nothing is sealed'}</Text><Text color="#d5dccb">{shut.length} still sealed</Text></Col><Button kind="primary" size="lg" icon="edit" onPress={() => setDraft({ to: '', words: '', on: '' })}>Write to later</Button></Row>
      <Row w="fill" wrap gap={[24, 24]}>{[...due, ...shut].map(envelope)}</Row>
      {old.length > 0 && <Col w="fill" gap={0}><Text color="#fdf6e6" weight={700}>Opened</Text>{old.map(l => <Row key={l.id} w="fill" minH={44} gap={14} border="#7f8c7b" borders="b" onPress={() => press(l)} label={`Read ${l.to}`}><Text grow color="#fdf6e6">{l.to}</Text><Text size="sm" color="#d5dccb">{nice(l.opens)}</Text></Row>)}</Col>}
    </Col>
  )
}
