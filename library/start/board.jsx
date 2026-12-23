export const page = { title: 'Board', icon: 'board', about: 'Launch work by stage' }
export const samples = {
  './cards': [
    { title: 'Agree on launch pricing', stage: 'To do', who: 'Priya' }, { title: 'Draft the announcement', stage: 'To do', who: 'Tom' },
    { title: 'Prepare answers for support', stage: 'To do' }, { title: 'Shorten sign-up to three steps', stage: 'In progress', who: 'Elena' },
    { title: 'Test billing with real cards', stage: 'In progress', who: 'Marcus' }, { title: 'Close the private beta', stage: 'Done', who: 'Priya' },
  ],
}
const STAGES = ['To do', 'In progress', 'Done']

function Task({ card, onMove, onRemove }) {
  const at = STAGES.indexOf(card.stage)
  return (
    <Card gap={8} pad={14} enter="fade">
      <Row w="fill" gap={8} align="start">
        <Text weight={500} grow>{card.title}</Text>
        <Menu items={[
          at > 0 && { label: `Move to ${STAGES[at - 1]}`, icon: 'arrow-left', onPress: () => onMove(STAGES[at - 1]) },
          at < STAGES.length - 1 && { label: `Move to ${STAGES[at + 1]}`, icon: 'arrow-right', onPress: () => onMove(STAGES[at + 1]) },
          { label: 'Delete', icon: 'trash', danger: true, onPress: onRemove },
        ]} />
      </Row>
      <Text size="sm" color="muted">{card.who ?? 'Unassigned'}</Text>
    </Card>
  )
}

export default function Board() {
  const cards = useRecords('./cards')
  const s = useStyle()
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(null)
  const [title, setTitle] = useState('')
  const shown = cards.filter(c => c.title.toLowerCase().includes(q.toLowerCase()))
  const add = () => {
    if (title.trim()) cards.add({ title: title.trim(), stage: adding })
    setTitle('')
    setAdding(null)
  }
  return (
    <Page title="Board" about={`${cards.length} card${cards.length === 1 ? '' : 's'}`} actions={<Input icon="search" placeholder="Filter" w={200} value={q} onChange={setQ} />}>
      <Grid cols={screen.narrow ? 1 : screen.width < s.sizes.md * 48 ? 2 : 3} gap={20}>
        {STAGES.map(stage => {
          const list = shown.filter(c => c.stage === stage)
          return (
            <Col key={stage} gap={10}>
              <Row gap={8} h={24}><Text weight={600} size="sm">{stage}</Text><Text size="sm" color="muted">{list.length}</Text></Row>
              {list.map(c => <Task key={c.id} card={c} onMove={to => cards.put(c.id, { stage: to })} onRemove={() => cards.remove(c.id)} />)}
              {adding === stage
                ? <Input focus placeholder="Card title" value={title} onChange={setTitle} onEnter={add} />
                : <Button kind="quiet" icon="plus" onPress={() => setAdding(stage)}>Add card</Button>}
            </Col>
          )
        })}
      </Grid>
    </Page>
  )
}
