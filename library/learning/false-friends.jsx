export const page = { title: 'False friends', icon: 'copy', about: 'Words that look like English and are not', style: {
  dark: false, colors: { bg: '#f2c14e', surface: '#f7d684', raised: '#fbe6ae', line: '#17233a',
  text: '#17233a', muted: '#5b4a1e', accent: '#17233a', onAccent: '#f2c14e', good: '#17233a', bad: '#a3271a' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 2, card: 2 }, sizes: { md: 16 } } }

// word, what it means, what it looks like, how that is really said
const SET = {
  Spanish: [['embarazada', 'pregnant', 'embarrassed', 'avergonzada'], ['éxito', 'success', 'exit', 'salida'], ['ropa', 'clothes', 'rope', 'cuerda'], ['carpeta', 'folder', 'carpet', 'alfombra'], ['sensible', 'sensitive', 'sensible', 'sensato'], ['librería', 'bookshop', 'library', 'biblioteca'], ['asistir', 'to attend', 'to assist', 'ayudar'], ['constipado', 'having a cold', 'constipated', 'estreñido'], ['actualmente', 'at present', 'actually', 'en realidad']],
  German: [['Gift', 'poison', 'gift', 'Geschenk'], ['bekommen', 'to get', 'to become', 'werden'], ['also', 'so, therefore', 'also', 'auch'], ['Chef', 'boss', 'chef', 'Koch'], ['Rat', 'advice', 'rat', 'Ratte'], ['brav', 'well-behaved', 'brave', 'mutig'], ['eventuell', 'possibly', 'eventually', 'schließlich'], ['Handy', 'mobile phone', 'handy', 'praktisch'], ['Rock', 'skirt', 'rock', 'Fels']],
  French: [['monnaie', 'change, coins', 'money', 'argent'], ['pain', 'bread', 'pain', 'douleur'], ['coin', 'corner', 'coin', 'pièce'], ['raisin', 'grape', 'raisin', 'raisin sec'], ['journée', 'day', 'journey', 'voyage'], ['blesser', 'to hurt', 'to bless', 'bénir'], ['chair', 'flesh', 'chair', 'chaise'], ['attendre', 'to wait', 'to attend', 'assister à'], ['librairie', 'bookshop', 'library', 'bibliothèque']],
}
export const samples = { './own': [{ id: 'o1', lang: 'Spanish', word: 'largo', means: 'long', looks: 'large', really: 'grande' }] }

export default function FalseFriends() {
  const own = useRecords('./own')
  const [lang, setLang] = useSaved('lang', 'Spanish')
  const [at, setAt] = useState(0)
  const [chose, setChose] = useState(null)
  const [know, setKnow] = useSaved('known', { 'Spanish ropa': true, 'Spanish éxito': true, 'German Gift': true })
  const [form, setForm] = useState(null)
  const deck = [...SET[lang].map(([word, means, looks, really]) => ({ word, means, looks, really })), ...own.where({ lang })],
    c = deck[at % deck.length], n = deck.length, i = at % n, narrow = screen.narrow
  // The look-alike is always one of the three answers; the third is another word's meaning.
  const other = deck[(i + 4) % n].means === c.means ? deck[(i + 1) % n].means : deck[(i + 4) % n].means,
    turn = (i * 7 + c.word.length) % 3, three = [c.means, c.looks, other], opts = [0, 1, 2].map(k => three[(k + turn) % 3])
  const right = chose === c.means, done = deck.filter(x => know[lang + ' ' + x.word]).length
  const go = d => { setAt((i + d + n) % n); setChose(null) }
  const pick = o => { if (chose) return; setChose(o); setKnow({ ...know, [lang + ' ' + c.word]: o === c.means }) }
  useKey('right', () => go(1)); useKey('left', () => go(-1)); useKey('enter', () => chose && go(1)); for (const k of '123') useKey(k, () => pick(opts[k - 1]))
  const W = screen.width, half = narrow ? W : W / 2, H = narrow ? undefined : screen.height,
    fit = (s, max) => Math.min(max, (half - (narrow ? 40 : 110)) / s.length * 1.75)
  const Box = narrow ? Col : Row
  const ready = form && ['word', 'means', 'looks'].every(k => form[k].trim())
  return (
    <Box w="fill" minH={screen.height} gap={0} align="stretch">
      <Col w={half} minH={narrow ? 290 : H} justify="between" gap={20} pad={narrow ? [20, 20] : [54, 44]} bg="bg">
        <Row w="fill" gap={narrow ? 18 : 26}>{Object.keys(SET).map(l => <Col key={l} pad={[0, 6]} borders="b" border={l === lang ? 'text' : 'bg'} borderW={2} onPress={() => { setLang(l); setAt(0); setChose(null) }} label={l}><Text weight={l === lang ? 700 : 500}>{l}</Text></Col>)}</Row>
        <Col w="fill" gap={8}><Text color="muted">{lang}, {i + 1} of {n}</Text>
          <Text font="didone" size={fit(c.word, narrow ? 72 : 128)} weight={700} leading={1.15} track={-1}>{c.word}</Text>
          <Text size={18} color="muted">{chose ? `means ${c.means}` : 'What does it mean?'}</Text></Col>
        <Row w="fill" gap={10} wrap><Button icon="arrow-left" label="The word before" onPress={() => go(-1)} />
          <Button icon="arrow-right" label="The next word" onPress={() => go(1)} />
            <Text grow color="muted">{done} of {n} known</Text>
          {c.id && <Button icon="trash" label="Remove my word" onPress={() => { own.remove(c.id); go(-1) }} />}<Button icon="plus" off={own.length > 40} onPress={() => setForm({ word: '', means: '', looks: '', really: '' })}>Word</Button></Row>
      </Col>
      <Styled with={{ colors: { bg: '#17233a', surface: '#22314e', raised: '#2c3d5f', line: '#52658c', text: '#f6e9c8', muted: '#b3bcd0', accent: '#f2c14e', onAccent: '#17233a' } }}>
        <Col w={half} minH={narrow ? screen.height - 290 : H} justify={chose ? 'between' : 'center'} gap={24} pad={narrow ? [20, 26] : [54, 44]} bg="bg">
          {!chose && <Col w="fill" gap={0}>{opts.map((o, k) => <Row key={o} w="fill" minH={narrow ? 70 : 110} gap={20} borders="t" border={k ? 'line' : 'bg'} hover={{ bg: 'surface' }} onPress={() => pick(o)} label={o}><Text w={20} color="muted">{k + 1}</Text>
            <Text grow font="didone" size={narrow ? 28 : 42} color="text">{o}</Text></Row>)}</Col>}
          {chose && <Text size={18} color={right ? 'accent' : 'muted'}>{right ? 'Right, it only looks like English.' : chose === c.looks ? 'That is the trap.' : `Not ${chose}. That is another word here.`}</Text>}
          {chose && <Col w="fill" gap={10}><Text color="muted">It looks like</Text>
            <Text font="didone" size={fit(c.looks, narrow ? 60 : 104)} weight={700} strike color="text" leading={1.15}>{c.looks}</Text>{c.really ? <Text size={narrow ? 19 : 24} color="text" leading={1.4}>In {lang} that is <Text weight={700} color="accent">{c.really}</Text>.</Text> : null}</Col>}
          {chose && <Button kind="primary" iconEnd="arrow-right" onPress={() => go(1)}>Next word</Button>}
        </Col>
      </Styled>
      {form && <Dialog title={`A false friend in ${lang}`} onClose={() => setForm(null)} actions={<Button kind="primary" off={!ready} onPress={() => { own.add({ lang, ...form }); setForm(null); setAt(n); setChose(null) }}>Add it</Button>}>
        {[['word', `The ${lang} word`], ['means', 'What it means'], ['looks', 'The English word it looks like'], ['really', `How ${lang} says that`]].map(([k, l]) => <Field key={k} label={l} value={form[k]} onChange={v => setForm({ ...form, [k]: v })} />)}
      </Dialog>}
    </Box>
  )
}
