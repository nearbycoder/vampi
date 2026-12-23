export const page = { title: 'Out in the world', icon: 'send', about: 'Which story is with which magazine, and for how long' }
export const samples = {
  './stories': [{ id: 'a', title: 'The Lock-keeper', words: 4200 }, { id: 'b', title: 'Soup for Nine', words: 2900 }, { id: 'c', title: 'Winter Rates', words: 6100 }, { id: 'd', title: 'A Map of the Kitchen', words: 1100 }],
  './sent': [['a', 'Harbour Review', -170, -92, 'no'], ['a', 'North Quarter', -84, -31, 'no'], ['a', 'The Lantern', -26, null, 'out'], ['b', 'Fieldnotes', -148, -60, 'yes'], ['b', 'The Lantern', -178, -152, 'no'], ['c', 'Long Table', -120, null, 'out'], ['c', 'Harbour Review', -58, null, 'out']].map(([story, to, from, back, how]) => ({ story, to, sent: today(from), back: back === null ? '' : today(back), how })) }
const span = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const INK = { out: 'accent', no: 'muted', yes: 'good' }, HOW = { out: 'Waiting', no: 'Returned', yes: 'Accepted' }

export default function SlushPile() {
  const stories = useRecords('./stories'), sent = useRecords('./sent').by('sent')
  const [on, setOn] = useState(null)
  const [form, setForm] = useState(null)
  const weeks = screen.narrow ? 13 : 27, range = weeks * 7, X = (d, w) => Math.max(0, Math.min(w, (range + span(today(), d)) / range * w)), now = on && sent.get(on), out = sent.where({ how: 'out' }), free = stories.filter(s => !sent.some(x => x.story === s.id && x.how !== 'no'))
  const closed = sent.filter(s => s.back), usual = closed.length ? Math.round(closed.reduce((n, s) => n + span(s.sent, s.back), 0) / closed.length) : 90
  const settle = (s, how) => sent.put(s.id, how === 'out' ? { how, back: '' } : { how, back: s.back || today() })
  const save = () => { if (form.kind === 'story') { if (!form.title.trim()) return; stories.add({ title: form.title.trim(), words: Math.max(1, Math.round(+form.words) || 1000) }) } else { if (!form.to.trim()) return; sent.add({ story: form.story, to: form.to.trim(), sent: today(), back: '', how: 'out' }) } setForm(null) }
  const ticks = Array.from({ length: range }, (_, i) => today(i - range + 1)).filter(d => d.slice(8) === '01')
  return (
    <Page maxW={1100} pad={screen.narrow ? [16, 22] : [36, 48]} gap={screen.narrow ? 24 : 36}>
      <Row w="fill" gap={16} align="end" wrap>
        <Text grow minW={240} size={screen.narrow ? 28 : 42} weight={600} leading={1.12} track={-0.8}>{out.length ? `${out.length} ${out.length === 1 ? 'envelope is' : 'envelopes are'} out.` : 'Nothing is out.'} <Text color="muted">{free.length ? `${free.length} ${free.length === 1 ? 'story is' : 'stories are'} at home.` : 'Every story is working.'}</Text></Text>
        <Button kind="primary" icon="plus" onPress={() => setForm({ kind: 'story', title: '', words: '' })}>Story</Button>
      </Row>
      <Col w="fill" gap={0}>
        {stories.length > 120 && <Text color="muted">The first 120 of {stories.length}</Text>}{stories.slice(0, 120).map(s => {
          const mine = sent.where({ story: s.id }), high = Math.max(1, mine.length) * 30 + 6, sold = mine.some(x => x.how === 'yes')
          return (
            <Col key={s.id} w="fill" gap={8} border="line" borders="t" pad={[0, 14]}>
              <Row w="fill" gap={10} wrap={screen.narrow}><Text grow={screen.narrow} minW={screen.narrow ? 170 : undefined} size="lg" weight={600}>{s.title}</Text><Text grow={!screen.narrow} lines={1} size="sm" color={sold ? 'good' : 'muted'}>{sold ? 'Placed' : `${s.words} words`}</Text>{!sold && <Button size="sm" kind="quiet" icon="send" onPress={() => setForm({ kind: 'send', story: s.id, to: '' })}>Send</Button>}<Menu items={[{ label: 'Remove story', icon: 'trash', danger: true, onPress: () => { mine.forEach(x => sent.remove(x.id)); stories.remove(s.id) } }]} /></Row>
              <Draw w="fill" h={high} label={`Where ${s.title} has been`}>{({ w }) => <>
                {ticks.map(d => <Line key={d} x1={X(d, w)} x2={X(d, w)} y1={0} y2={high} stroke="line" strokeW={1} />)}
                {!mine.length && <Label x={0} y={22} size={13} color="muted">Not sent anywhere yet</Label>}
                {mine.map((x, i) => { const a = X(x.sent, w), b = Math.max(a + 6, X(x.back || today(), w)), y = i * 30 + 4, late = x.how === 'out' && span(x.sent, today()) > usual, end = b > w * 0.6, inside = end && a < 110; return <Fragment key={x.id}>
                  <Rect x={a} y={y} w={b - a} h={24} r={4} fill={late ? 'warn' : INK[x.how]} opacity={x.how === 'no' ? 0.3 : 1} onPress={() => setOn(x.id)} motion="smooth" />
                  {on === x.id && <Rect x={a - 2} y={y - 2} w={b - a + 4} h={28} r={6} stroke="text" strokeW={1.5} />}
                  <Label x={inside ? a + 10 : end ? a - 8 : b + 8} y={y + 12} anchor={end && !inside ? 'end' : 'start'} base="middle" size={13} color={inside && (late || x.how === 'yes') ? 'bg' : 'text'}>{x.to}</Label></Fragment> })}
              </>}</Draw>
            </Col>)
        })}
        <Draw w="fill" h={22}>{({ w }) => ticks.map(d => <Label key={d} x={X(d, w) + 4} y={14} size={12} color="muted">{MONTHS[+d.slice(5, 7) - 1]}</Label>)}</Draw>
        {!stories.length && <Empty icon="file" title="No stories yet">Add one you have finished, then send it to somebody.</Empty>}
      </Col>
      <Text color="muted">Editors take {usual} days on average to answer you. What has waited longer turns yellow.</Text>
      {now && (
        <Dialog title={now.to} onClose={() => setOn(null)} actions={<Button kind="quiet" icon="trash" onPress={() => { sent.remove(now.id); setOn(null) }}>Remove</Button>}>
          <Text>{stories.get(now.story)?.title ?? 'A story'}, sent {now.sent}. {now.back ? `Answered after ${span(now.sent, now.back)} days.` : `${span(now.sent, today())} days and counting.`}</Text>
          <Choice wide value={now.how} options={Object.entries(HOW).map(([value, label]) => ({ value, label }))} onChange={how => settle(now, how)} />
          {now.how === 'yes' && out.some(x => x.story === now.story) && <Text color="warn">It is still with {out.where({ story: now.story }).map(x => x.to).join(' and ')}. Write and withdraw it.</Text>}
        </Dialog>)}
      {form && (
        <Dialog title={form.kind === 'story' ? 'A finished story' : `Send ${stories.get(form.story)?.title ?? 'it'}`} onClose={() => setForm(null)} actions={<Button kind="primary" onPress={save} off={!(form.kind === 'story' ? form.title : form.to).trim()}>{form.kind === 'story' ? 'Add' : 'Sent today'}</Button>}>
          {form.kind === 'story' ? <Row w="fill" gap={8}><Input grow focus placeholder="Title" value={form.title} onChange={title => setForm({ ...form, title })} /><Input w={100} type="number" placeholder="Words" value={form.words} onChange={words => setForm({ ...form, words })} /></Row>
            : <><Input focus placeholder="Magazine" value={form.to} onChange={to => setForm({ ...form, to })} onEnter={save} />{sent.some(x => x.story === form.story && x.to.toLowerCase() === form.to.trim().toLowerCase()) && <Text color="warn">They have already seen this one.</Text>}</>}
        </Dialog>)}
    </Page>
  )
}
