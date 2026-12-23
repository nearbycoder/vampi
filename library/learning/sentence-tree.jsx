export const page = { title: 'Sentence trees', icon: 'git-merge', about: 'Join words into phrases until one tree is left', style: {
  dark: false, colors: { bg: '#f3d9d6', surface: '#fbeeec', raised: '#e9c4c0', line: '#d9a9a4', text: '#3a0f1c', muted: '#8a5560', accent: '#7c1534', onAccent: '#fff3f1', bad: '#c02020' },
  fonts: { body: 'geo', title: 'serif' }, radius: { control: 20, card: 12 }, sizes: { md: 15 } } }

const INK = { N: '#1c5d99', NP: '#1c5d99', Pron: '#1c5d99', V: '#b3341f', VP: '#b3341f', P: '#7a5195', PP: '#7a5195', Det: '#8a6a00', Adj: '#2f7a4d', AP: '#2f7a4d', Adv: '#a0428a', S: '#3a0f1c' }
const FULL = { N: 'noun', Pron: 'pronoun', V: 'verb', P: 'preposition', Det: 'determiner', Adj: 'adjective', Adv: 'adverb', NP: 'noun phrase', VP: 'verb phrase', PP: 'preposition phrase', AP: 'adjective phrase', S: 'sentence' }
const RULE = { S: /^NP VP$/, NP: /^(Det )?((Adj|AP) )*(N|NP|Pron)( PP)*$/, VP: /^(Adv )?(V|VP)( NP)*( (AP|Adj))?( (PP|Adv))*$/, PP: /^P NP$/, AP: /^(Adv )?(Adj|AP)$/ }
const N = (label, ...kids) => ({ label, kids })
const leaf = s => ({ word: s })
export const samples = { './sentences': [
  { text: 'The old man saw a boy with a telescope', tree: [N('NP', N('Det', leaf('The')), N('Adj', leaf('old')), N('N', leaf('man'))), N('VP', N('V', leaf('saw')), N('NP', N('NP', N('Det', leaf('a')), N('N', leaf('boy'))), N('PP', N('P', leaf('with')), N('NP', N('Det', leaf('a')), N('N', leaf('telescope'))))))] },
  { text: 'The dog chased her', tree: [N('S', N('NP', N('Det', leaf('The')), N('N', leaf('dog'))), N('VP', N('V', leaf('chased')), N('NP', N('Pron', leaf('her')))))] },
  { text: 'Very small birds sing in the morning', tree: 'Very small birds sing in the morning'.split(' ').map(leaf) }] }

const high = n => n.word !== undefined ? 0 : 1 + Math.max(...n.kids.map(high))
const leaves = n => n.word !== undefined ? 1 : n.kids.reduce((s, k) => s + leaves(k), 0)
const fits = n => !RULE[n.label] || RULE[n.label].test(n.kids.map(k => k.label ?? '?').join(' '))

export default function SentenceTree() {
  const all = useRecords('./sentences')
  const [at, setAt] = useSaved('at', null)
  const [picked, setPicked] = useState([])
  const [text, setText] = useState('')
  const s = all.get(at) ?? all[0], tree = s?.tree ?? []
  const total = tree.reduce((n, k) => n + leaves(k), 0), W = Math.max(screen.width - (screen.narrow ? 32 : 112), total * (screen.narrow ? 72 : 90)), each = W / Math.max(1, total)
  const deep = Math.max(1, ...tree.map(high)), H = screen.narrow ? 420 : Math.max(420, screen.height - 330), up = Math.min(screen.narrow ? 70 : 100, (H - 74) / deep)
  const lo = Math.min(...picked), hi = Math.max(...picked), group = picked.length ? tree.slice(lo, hi + 1) : []
  const pick = i => setPicked(picked.includes(i) ? [] : [...picked, i])
  const join = label => { if (!group.length) return; all.put(s.id, { tree: [...tree.slice(0, lo), { label, kids: group }, ...tree.slice(hi + 1)] }); setPicked([lo]) }
  const split = () => { all.put(s.id, { tree: [...tree.slice(0, lo), ...group.flatMap(n => n.kids ?? [n]), ...tree.slice(hi + 1)] }); setPicked([]) }
  const add = () => { const w = text.trim().replace(/[.,;!?]/g, '').split(/\s+/); if (w.length > 1 && w.length < 16) { setAt(all.add({ text: text.trim(), tree: w.map(leaf) })); setText(''); setPicked([]) } }
  const single = group.length === 1 && group[0].word !== undefined
  const shapes = []
  const place = (n, from, key, top, i) => {
    const y = H - 40 - high(n) * up
    if (n.word !== undefined) {
      const x = (from + 0.5) * each
      shapes.push(<Label key={key} x={x} y={H - 16} anchor="center" size={screen.narrow ? 15 : 21} font="serif" weight={600}>{n.word}</Label>)
      if (top) shapes.push(<Rect key={key + 'b'} x={x - each * 0.44} y={H - 42} w={each * 0.88} h={38} r={19} stroke={picked.length && i >= lo && i <= hi ? 'accent' : 'line'} strokeW={picked.length && i >= lo && i <= hi ? 3 : 1.5} fill="accent/0" onPress={() => pick(i)} />)
      return x
    }
    let f = from
    const xs = n.kids.map((k, j) => { const x = place(k, f, `${key}.${j}`, false, i); f += leaves(k); return [x, k.word !== undefined ? H - 42 : H - 40 - high(k) * up - 17] })
    const x = (xs[0][0] + xs.at(-1)[0]) / 2, on = top && picked.length && i >= lo && i <= hi, ink = INK[n.label]
    xs.forEach(([a, b], j) => shapes.push(<Line key={key + 'l' + j} x1={x} y1={y + 16} x2={a} y2={b} stroke={ink} strokeW={2} />))
    shapes.push(<Circle key={key + 'c'} cx={x} cy={y} r={18} fill={on ? 'accent' : 'surface'} stroke={fits(n) ? ink : 'bad'} strokeW={fits(n) ? 2 : 3} dash={fits(n) ? undefined : [3, 4]} onPress={top ? () => pick(i) : undefined} />,
      <Label key={key + 't'} x={x} y={y} anchor="center" base="middle" size={13} weight={700} color={on ? '#ffffff' : ink}>{n.label}</Label>)
    return x
  }
  let from = 0
  tree.forEach((n, i) => { place(n, from, 'n' + i, true, i); from += leaves(n) })
  const done = tree.length === 1 && tree[0].label === 'S', labels = single ? ['Det', 'Adj', 'N', 'Pron', 'V', 'Adv', 'P'] : ['NP', 'VP', 'PP', 'AP', 'S']
  return (
    <Col w="fill" minH={screen.height} pad={screen.narrow ? 16 : [56, 32]} gap={18}>
      <Row w="fill" gap={8} wrap>
        {all.map(x => <Row key={x.id} w="hug" h={36} pad={[14, 0]} gap={8} radius={18} bg={x.id === s?.id ? 'text' : 'raised'} onPress={() => { setAt(x.id); setPicked([]) }}><Text size="sm" lines={1} maxW={250} color={x.id === s?.id ? 'bg' : 'text'}>{x.text}</Text></Row>)}
        {s && <Button kind="quiet" icon="trash" label="Remove this sentence" onPress={() => { all.remove(s.id); setPicked([]) }} />}
      </Row>
      {s ? <Scroll dir="x" w="fill" h={H}><Draw w={W} h={H} label={s.text}>{shapes}</Draw></Scroll> : <Empty icon="git-merge" title="Write a sentence to take apart" />}
      <Row w="fill" minH={48} gap={8} wrap>
        {picked.length ? <>
          <Text weight={600}>{single ? 'This word is a' : group.length > 1 ? 'Together they are a' : 'Or wrap it in a'}</Text>
          {labels.map(l => <Row key={l} w="hug" h={36} pad={[14, 0]} radius={18} bg={INK[l]} onPress={() => join(l)} label={FULL[l]}><Text size="sm" weight={600} color="#ffffff">{screen.narrow ? l : FULL[l]}</Text></Row>)}
          {!single && <Button icon="undo" onPress={split}>Take apart</Button>}
        </> : <Text color={done ? 'text' : 'muted'} size="lg">{done ? 'One sentence, one tree.' : tree.some(n => n.word !== undefined) ? 'Tap a word and say what it is.' : 'Tap two neighbours, then name what they make together. A dashed ring breaks the usual rules.'}</Text>}
      </Row>
      <Row w="fill" gap={8}><Input grow value={text} onChange={setText} onEnter={add} placeholder="Another sentence, up to fifteen words" /><Button kind="primary" onPress={add}>Add</Button></Row>
    </Col>
  )
}
