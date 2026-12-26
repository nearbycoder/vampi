import { ago, count, idOf } from 'kit/words'

// What Vampi has to say about something just done, and a page that cannot be drawn.
export const page = { title: 'Notices', icon: 'bell', about: 'What Vampi says about something just done' }
const T = 1798018860000
export const samples = {
  notices: [
    { id: 'n1', text: 'Launch board changed: cards show who owns them.', tone: 'good', undo: '412', at_ms: T - 20000 },
    { id: 'n2', text: 'That change was refused: Water has no field "size".', tone: 'bad', at_ms: T - 9000 },
    { id: 'n3', text: 'Copied', at_ms: T - 2000 },
  ],
  pages: [{ id: 'notices', title: 'Launch board', broken: 'line 42: card.owner is undefined' }],
}

const TONES = { bad: ['alert', 'bad'], good: ['check', 'good'] }

export function Notice({ notice, onClose }) {
  const s = useStyle(), [icon, ink] = TONES[notice.tone] ?? ['info', 'muted']
  return (
    <Row w="fill" minH={44} gap={10} pad={[6, 6, 6, 14]} bg="raised" border="line" borderW={s.line} radius="card" shadow="pop" frost={28} enter="rise" motion="smooth">
      <Icon name={icon} size={16} color={ink} />
      <Col grow gap={1}>
        <Text size="sm">{notice.text}</Text>
        {notice.at_ms ? <Text size="xs" color="muted">{ago(notice.at_ms)}</Text> : null}
      </Col>
      {notice.undo && <Button size="sm" kind="quiet" color="text" onPress={() => { app.do('undo', { change: notice.undo }); onClose() }}>Undo</Button>}
      <Button size="sm" kind="quiet" icon="close" label="Dismiss" onPress={onClose} />
    </Row>
  )
}

// The last few, over the foot of the screen, and on a phone under its head, where they do not stand on what is written and sent. Trouble stays until it is dismissed.
export function NoticeStack({ frame }) {
  const notices = useRecords('notices', { sort: '-at_ms' })
  const passing = notices.filter(n => n.tone !== 'bad')
  useInterval(() => { for (const n of passing) if (now() - n.at_ms > (n.undo ? 12000 : 5000)) notices.remove(n.id) }, passing.length ? 1000 : null)
  if (!notices.length) return null
  // Over the middle of the page, and above where a prompt is written.
  const [left, right] = frame?.edges ?? [0, 0], low = frame?.bar ? 84 : frame?.at === 'chat' ? 124 : 24
  return (
    <Col w="fill" h="fill" align="center" justify={frame?.phone ? 'start' : 'end'} pad={frame?.phone ? [58, 12, 0, 12] : [0, right + 16, low, left + 16]}>
      <Col w="fill" maxW={440} gap={8}>{notices.slice(0, 3).reverse().map(n => <Notice key={n.id} notice={n} onClose={() => notices.remove(n.id)} />)}</Col>
    </Col>
  )
}

export function PageTrouble({ page: id }) {
  const page = useRecord('pages', idOf(id))
  if (!page?.broken) return null
  return (
    <Row w="fill" minH={44} gap={12} pad={[14, 6]} enter="fade" wrap={screen.narrow}>
      <Icon name="alert" size={16} color="bad" />
      <Text size="sm" grow minW={200}>This page has a fault. <Text color="muted">{page.broken}</Text></Text>
      <Row gap={6}>
        <Button size="sm" onPress={() => app.ask(`Repair this page: ${page.broken}`, { page: page.id, quiet: true })}>Repair</Button>
        <Button size="sm" kind="quiet" onPress={() => app.do('undo')}>Undo the change</Button>
      </Row>
    </Row>
  )
}

export default function Notices() {
  const notices = useRecords('notices', { sort: '-at_ms' })
  const clearAll = () => { for (const n of [...notices]) notices.remove(n.id) }
  return (
    <Page title="Notices" about={notices.length ? count(notices.length, 'notice') : undefined}
      actions={notices.length >= 2 ? <Button size="sm" kind="quiet" icon="trash" onPress={clearAll}>Clear all</Button> : undefined} maxW={640}>
      <PageTrouble page="notices" />
      <Col w="fill" gap={8}>
        {notices.map(n => <Notice key={n.id} notice={n} onClose={() => notices.remove(n.id)} />)}
        {!notices.length && <Empty icon="bell" title="No notices">News of your changes shows here for a while.</Empty>}
      </Col>
    </Page>
  )
}
