export const page = { title: 'Strip board', icon: 'film', about: 'A film cut into strips and laid out in days', style: {
  dark: true, colors: { bg: '#1d1c22', surface: '#2a2931', raised: '#3a3843', line: '#4b4956', text: '#f4f2ee', muted: '#aeabb8', accent: '#ff5b3a', onAccent: '#1d0800' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 3, card: 3 }, sizes: { sm: 14, md: 17, lg: 20 } } }
// The colours of the trade: white and yellow by day, blue and green by night.
const paper = s => (s.day ? (s.ext ? '#f7dc4e' : '#f6f3ea') : s.ext ? '#67c08a' : '#86b4ee')
const S = (no, what, place, ext, day, eighths, cast) => ({ id: `s${no}`, no, what, place, ext: !!ext, day: !!day, eighths, cast })
const D = i => ({ id: `d${i}`, cut: true })
const FILM = [S('1', 'The ferry comes in', 'Harbour', 1, 1, 7, 'Mara, Ott'), S('14', 'Ott sells the boat', 'Harbour', 1, 1, 18, 'Ott, Buyer'), S('22', 'Mara waits for the last ferry', 'Harbour', 1, 0, 6, 'Mara'), D(1),
  S('3', 'Breakfast, nobody speaks', 'Kitchen', 0, 1, 12, 'Mara, Ott, Lene'), S('9', 'The letter', 'Kitchen', 0, 1, 9, 'Lene, Ott'), S('17', 'Lene burns the letter', 'Kitchen', 0, 0, 5, 'Lene'), S('18', 'The quarrel', 'Kitchen', 0, 0, 15, 'Mara, Lene'), D(2),
  S('6', 'The bank says no', 'Bank', 0, 1, 14, 'Ott, Clerk'), S('7', 'On the steps', 'Bank', 1, 1, 4, 'Ott, Lene'), S('20', 'The road to town', 'Van', 1, 0, 11, 'Mara, Ott'), D(3)]
const pages = e => (e >= 8 || !e ? `${Math.floor(e / 8)}` : '') + (e % 8 ? `${e >= 8 ? ' ' : ''}${e % 8}/8` : ''), names = s => s.cast.split(',').map(x => x.trim()).filter(Boolean)
const BLANK = { no: '', what: '', place: '', ext: false, day: true, eighths: 8, cast: '' }

export default function StripBoard() {
  const n = screen.narrow, [board, setBoard] = useSaved('board', FILM), [on, setOn] = useState(null), [draft, setDraft] = useState(null), [most, setMost] = useSaved('most', 40)
  const days = [[]]; board.forEach(s => (s.cut ? days.push([]) : days.at(-1).push(s))); if (!days.at(-1).length && days.length > 1) days.pop()
  const load = d => d.reduce((s, x) => s + x.eighths, 0), cast = [...new Set(board.filter(s => !s.cut).flatMap(names))], works = (who, d) => d.some(s => names(s).includes(who))
  const at = board.findIndex(s => s.id === on), it = board[at], scenes = board.filter(s => !s.cut), all = load(scenes)
  const move = to => { if (at < 0 || to < 0 || to >= board.length) return; const b = [...board]; b.splice(to, 0, ...b.splice(at, 1)); setBoard(b) }
  useKey('up', () => move(at - 1)); useKey('down', () => move(at + 1)); useKey('escape', () => setOn(null))
  const press = s => { if (!on) setOn(s.id); else if (on === s.id) setOn(null); else { move(board.indexOf(s)); setOn(null) } }
  // Keep each place together, day before night, and cut a day before it grows past what a crew can shoot.
  const tidy = () => {
    const order = [...new Set(scenes.map(s => s.place))], out = []; let sum = 0
    ;[...scenes].sort((a, b) => order.indexOf(a.place) - order.indexOf(b.place) || b.day - a.day || a.ext - b.ext).forEach((s, i, l) => { if (i && (sum + s.eighths > most || (!l[i - 1].day && s.day))) { out.push(D(`${now()}${i}`)); sum = 0 } out.push(s); sum += s.eighths })
    setBoard([...out, D(`${now()}z`)]); setOn(null)
  }
  const save = () => { const s = { ...draft, no: draft.no.trim() || '–', what: draft.what.trim(), place: draft.place.trim() || 'Somewhere' }; setBoard(s.id ? board.map(x => (x.id === s.id ? s : x)) : [...board, { ...s, id: `s${now()}` }]); setDraft(null); setOn(null) }
  let day = 0

  const Strip = s => {
    if (s.cut) { const d = days[day++] ?? [], e = load(d); return <Row key={s.id} w="fill" h={34} gap={12} pad={[12, 0]} bg={on === s.id ? 'accent' : '#000000'} onPress={() => press(s)} label={`End of day ${day}`}><Text weight={700} color={on === s.id ? 'onAccent' : 'text'}>End of day {day}</Text><Space /><Text color={on === s.id ? 'onAccent' : e > most ? 'accent' : 'muted'}>{e > most ? 'too much: ' : ''}{pages(e)} pages</Text></Row> }
    return <Row key={s.id} w="fill" minH={n ? 52 : 42} gap={n ? 10 : 14} pad={[12, 6]} bg={paper(s)} border={on === s.id ? 'accent' : undefined} borderW={4} onPress={() => press(s)} label={`Scene ${s.no}, ${s.what}`} motion="smooth">
      <Text w={30} size={24} weight={700} color="#1d1c22">{s.no}</Text><Text w={62} size={14} weight={600} color="#1d1c22">{s.ext ? 'EXT' : 'INT'} {s.day ? 'DAY' : 'NIGHT'}</Text>
      <Col grow minW={0} gap={0}><Text size={18} weight={600} color="#1d1c22" lines={1}>{s.place}{n ? '' : `: ${s.what}`}</Text>{n && <Text size={14} color="#1d1c22" lines={1}>{s.what}</Text>}</Col>
      {!n && <Text size={15} color="#1d1c22" lines={1}>{names(s).join(', ')}</Text>}<Text w={44} align="end" size={18} weight={700} color="#1d1c22">{pages(s.eighths)}</Text></Row>
  }
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch" gap={0}>
      <Col grow minW={n ? screen.width : 0} gap={2} pad={n ? [8, 14] : [24, 28]}>
        <Row w="fill" minH={48} wrap gap={8} pad={[0, 0, 10, 0]}>
          {it ? <><Button icon="arrow-up" label="Earlier" off={!at} onPress={() => move(at - 1)} /><Button icon="arrow-down" label="Later" off={at === board.length - 1} onPress={() => move(at + 1)} />{!it.cut && <Button onPress={() => setDraft(it)}>Change</Button>}<Button icon="trash" label="Take it off" onPress={() => { setBoard(board.filter(s => s !== it)); setOn(null) }} /><Text color="muted">{n ? 'Or tap its new place' : 'Now tap the strip whose place it should take'}</Text></>
            : <><Button kind="primary" icon="plus" onPress={() => setDraft(BLANK)}>Scene</Button><Button icon="plus" onPress={() => setBoard([...board, D(now())])}>Day’s end</Button><Button onPress={tidy} off={!scenes.length}>Sort by place</Button></>}
        </Row>
        {board.map(Strip)}
        {!board.length && <Col h={220} align="center" justify="center" border="line"><Text color="muted">No strips yet. Add the first scene.</Text></Col>}
      </Col>
      <Col w={n ? screen.width : 380} gap={26} bg="surface" pad={n ? [16, 24] : [30, 32]}>
        <Col gap={4}><Text size={n ? 58 : 72} weight={700} leading={.95}>{days.filter(d => d.length).length} days</Text><Text color="muted" size={18}>{scenes.length} scenes, {pages(all)} pages</Text></Col>
        <Col gap={8}><Row w="fill"><Text grow>Most pages in a day</Text><Stepper value={most / 8} min={1} max={12} step={.5} onChange={v => setMost(v * 8)} /></Row></Col>
        <Col gap={0}>
          <Row w="fill" gap={3} pad={[0, 0, 6, 0]}><Text grow weight={700} size={20}>Who is needed</Text>{days.slice(0, 7).map((_, i) => <Text key={i} w={30} align="center" color="muted">{i + 1}</Text>)}</Row>
          {cast.map(who => { const on_ = days.map(d => works(who, d)), a = on_.indexOf(true), b = on_.lastIndexOf(true); return <Row key={who} w="fill" h={36} gap={3} border="line" borders="t"><Text grow lines={1}>{who}</Text>{on_.slice(0, 7).map((w, i) => <Col key={i} w={30} h={26} align="center" justify="center" bg={w ? 'text' : undefined} border={!w && i > a && i < b ? 'muted' : undefined}><Text size={14} weight={700} color={w ? 'bg' : 'muted'}>{w ? 'W' : i > a && i < b ? 'H' : ''}</Text></Col>)}</Row> })}
          <Text size={14} color="muted" leading={1.45}>W works, H is held between two working days, and is often paid for it.</Text>
        </Col>
      </Col>
      {draft && <Dialog title={draft.id ? `Scene ${draft.no}` : 'A new scene'} onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.what.trim()} onPress={save}>Keep</Button>}>
        <Row w="fill" gap={10}><Col w={80}><Field label="Number" focus value={draft.no} onChange={no => setDraft({ ...draft, no })} /></Col><Col grow><Field label="Place" value={draft.place} onChange={place => setDraft({ ...draft, place })} /></Col></Row>
        <Field label="What happens" value={draft.what} onChange={what => setDraft({ ...draft, what })} /><Field label="Who is in it" help="With commas between them" value={draft.cast} onChange={c => setDraft({ ...draft, cast: c })} />
        <Row w="fill" wrap gap={10}><Choice value={draft.ext} options={[{ value: false, label: 'Inside' }, { value: true, label: 'Outside' }]} onChange={ext => setDraft({ ...draft, ext })} /><Choice value={draft.day} options={[{ value: true, label: 'Day' }, { value: false, label: 'Night' }]} onChange={d => setDraft({ ...draft, day: d })} /></Row>
        <Row w="fill"><Text grow>Eighths of a page: {pages(draft.eighths)}</Text><Stepper value={draft.eighths} min={1} max={64} onChange={eighths => setDraft({ ...draft, eighths })} /></Row></Dialog>}
    </Row>
  )
}
