export const page = { title: 'Table phrases', icon: 'message', about: 'Phrases to learn, one card at a time', style: {
  dark: false, colors: { bg: '#f6d8c9', surface: '#fbeae1', raised: '#efc3ae', line: '#d99a80', text: '#3b0f14', muted: '#7e4238', accent: '#8f1d2c', onAccent: '#fff1ea', good: '#2d6a45', bad: '#a3201f' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 24, card: 4 } } }
const P = (lang, say, sound, means, when, box = 0) => ({ lang, say, sound, means, when, box, due: today() })
export const samples = { './phrases': [
  P('Italian', 'Un tavolo per due, per favore', 'oon TAH-vo-lo pehr DOO-eh', 'A table for two, please', 'Eating', 1), P('Italian', 'Il conto, per favore', 'eel KON-to', 'The bill, please', 'Eating', 2), P('Italian', 'Cosa ci consiglia?', 'KO-za chee con-SEEL-ya', 'What do you recommend?', 'Eating'),
  P('Italian', 'Dov’è la fermata?', 'doh-VEH la fair-MAH-ta', 'Where is the stop?', 'Going about'), P('Italian', 'Scenda alla prossima', 'SHEN-da AH-la PROS-see-ma', 'Get off at the next one', 'Going about'), P('Italian', 'Posso pagare con la carta?', 'POS-so pa-GAH-reh con la KAR-ta', 'Can I pay by card?', 'Going about', 1), P('Italian', 'Ho bisogno di un medico', 'oh bee-ZON-yo dee oon MEH-dee-co', 'I need a doctor', 'Trouble'),
  P('Portuguese', 'Queria um café, se faz favor', 'keh-REE-ah oong ka-FEH, suh fash fa-VOR', 'I would like a coffee, please', 'Eating'), P('Portuguese', 'Está incluído?', 'shtah een-kloo-EE-doo', 'Is it included?', 'Eating'), P('Portuguese', 'A que horas parte?', 'ah kee OR-ash PAR-tuh', 'What time does it leave?', 'Going about'), P('Portuguese', 'Perdi a minha mala', 'per-DEE ah MEEN-ya MAH-la', 'I have lost my bag', 'Trouble'),
  P('German', 'Ist hier noch frei?', 'ist heer nokh fry', 'Is this seat free?', 'Going about'), P('German', 'Zusammen oder getrennt?', 'tsoo-ZAM-men OH-der geh-TRENT', 'Together or separate bills?', 'Eating'),
] }
const WAIT = [0, 1, 3, 7, 16, 35], WHEN = ['Eating', 'Going about', 'Trouble']

export default function Phrases() {
  const all = useRecords('./phrases'), small = screen.narrow, langs = [...new Set(all.map(p => p.lang))]
  const [lang, setLang] = useSaved('lang', 'Italian')
  const [open, setOpen] = useState(false)
  const [skip, setSkip] = useState(0)
  const [draft, setDraft] = useState(null)
  const mine = all.where({ lang }), due = mine.filter(p => p.due <= today()), card = due.length ? due[skip % due.length] : null
  const answer = ok => { if (!card || !open) return; const box = ok ? Math.min(5, card.box + 1) : 0; all.put(card.id, { box, due: ok ? today(WAIT[box]) : today() }); if (!ok) setSkip(skip + 1); setOpen(false) }
  useKey('space', () => setOpen(!open)); useKey('right', () => answer(true)); useKey('left', () => answer(false))
  const save = () => { if (!draft.say.trim() || !draft.means.trim()) { app.notify('A card needs the phrase and what it means'); return } const { id, ...f } = draft; all.put(id ?? `p${now()}`, f); setLang(f.lang); setDraft(null) }
  const known = mine.filter(p => p.box > 2).length, size = card ? (small ? 54 : card.say.length > 26 ? 84 : 112) : 0
  const set = k => v => setDraft({ ...draft, [k]: v })
  return (
    <Col w="fill" minH={screen.height} pad={small ? 20 : [56, 36]} gap={20}>
      <Row w="fill" gap={small ? 14 : 24}>
        <Scroll dir="x" grow gap={small ? 16 : 26}>{langs.map(l => <Text key={l} size={17} weight={l === lang ? 600 : 400} color={l === lang ? 'text' : 'muted'} underline={l === lang} onPress={() => { setLang(l); setOpen(false); setSkip(0) }}>{l}</Text>)}</Scroll>
        {!small && <Text color="muted" size={16}>{known} of {mine.length} settled</Text>}
        {card && <Button kind="quiet" icon="edit" label="Edit this card" onPress={() => setDraft(card)} />}<Button kind="quiet" icon="plus" label="Add a card" onPress={() => setDraft({ lang, say: '', sound: '', means: '', when: 'Eating', box: 0, due: today() })} />
      </Row>
      {card ? (
        <Col key={card.id} w="fill" grow justify="center" gap={small ? 22 : 28} onPress={() => setOpen(!open)} label="Turn the card" enter="fade">
          <Text color="accent" size={17} weight={500}>{card.when}</Text>
          <Text font="title" size={size} leading={1.04} weight={500} track={small ? -0.5 : -2} maxW={1000}>{card.say}</Text>
          <Col minH={small ? 104 : 96} gap={6}>
            {open ? <Col gap={6} enter="rise"><Text size={small ? 24 : 32} leading={1.2} font="title" italic>{card.means}</Text><Text size={18} color="muted">{card.sound}</Text></Col>
              : <Text size={18} color="muted">Say it aloud, then turn the card</Text>}
          </Col>
        </Col>
      ) : (
        <Col grow justify="center" gap={14}><Text font="title" size={small ? 40 : 72} leading={1.08}>{mine.length ? 'All done for today' : 'No cards yet'}</Text>
          <Text size={18} color="muted">{mine.length ? `The next card is due on ${mine.map(p => p.due).sort()[0]}.` : 'Add the first phrase you will need.'}</Text>
          {mine.length > 0 && <Button size="lg" kind="outline" icon="repeat" onPress={() => mine.forEach(p => all.put(p.id, { due: today() }))}>Go through them again</Button>}</Col>
      )}
      <Row w="fill" gap={12} wrap={small}>
        {card && <><Button size="lg" kind="outline" off={!open} icon="undo" onPress={() => answer(false)}>Again today</Button>
          <Button size="lg" kind="primary" off={!open} icon="check" onPress={() => answer(true)}>{`I knew it, ask in ${WAIT[Math.min(5, card.box + 1)]} d`}</Button></>}
        {!small && <Space />}
        <Row gap={5} h={30} align="end">{[0, 1, 2, 3, 4, 5].map(b => { const n = mine.filter(p => p.box === b).length; return <Col key={b} w={small ? 18 : 24} h={4 + Math.min(26, n * 7)} radius={2} bg={n ? 'accent' : 'line'} opacity={0.35 + b * 0.13} motion="smooth" label={`${n} card${n === 1 ? '' : 's'} in box ${b + 1}`} /> })}</Row>
        <Text color="muted">{due.length} left</Text>
      </Row>
      {draft && <Sheet title={draft.id ? 'Edit card' : 'New card'} onClose={() => setDraft(null)}>
        <Field label="Language" value={draft.lang} onChange={set('lang')} />
          <Field label="Phrase" value={draft.say} onChange={set('say')} focus />
          <Field label="How it sounds" value={draft.sound} onChange={set('sound')} />
            <Field label="What it means" value={draft.means} onChange={set('means')} />
        <Choice wide options={WHEN} value={draft.when} onChange={set('when')} />
          <Row w="fill" gap={8}><Button grow size="lg" kind="primary" onPress={save}>Save card</Button>{draft.id && <Button size="lg" kind="danger" icon="trash" label="Delete card" onPress={() => { all.remove(draft.id); setDraft(null); setOpen(false) }} />}</Row></Sheet>}
    </Col>
  )
}
