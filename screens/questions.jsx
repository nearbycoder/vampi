import { ago, count } from 'kit/words'

// Questions of agents and automations, as a part of a page. The client draws the same questions over everything; the
// buttons that allow something are its own here too.
export const page = { title: 'Waiting for you', icon: 'inbox', about: 'Questions of agents and automations' }
const T = 1798018860000
export const samples = { asks: [
  { id: 'a1', chat: 'c2', kind: 'allow', status: 'pending', service: 'Slack', from: ['Launch board'], to: 'Slack', title: 'Send a message to #launch in Slack', detail: 'Launch review is on Friday at 10:00. Please update your cards on the board before then.', options: [{ id: 'once', name: 'Allow once' }, { id: 'always', name: 'Always allow', always: true }, { id: 'no', name: 'Do not allow' }], at_ms: T - 6 * 60000 },
  { id: 'a2', chat: 'c5', kind: 'choose', status: 'pending', title: 'Which day does a week start on?', options: [{ id: 'mon', name: 'Monday' }, { id: 'sun', name: 'Sunday' }], at_ms: T - 50 * 60000 },
] }

export const usePending = () => useRecords('asks', { where: { status: 'pending' }, sort: '-at_ms' })

// One question with its answers. `plain` leaves out where it comes from.
export function Question({ ask, plain }) {
  const asks = useRecords('asks'), chat = useRecord('chats', ask.chat), s = useStyle()
  const answer = o => asks.put(ask.id, { status: 'answered', answer: { picks: [o.id], words: '' } })
  const fromList = Array.isArray(ask.from) ? ask.from.filter(Boolean) : ask.from ? [ask.from] : []
  const toSvc = ask.to || ask.service || ''
  const crossFlow = ask.kind === 'allow' && fromList.length > 0 && toSvc
  return (
    <Col w="fill" gap={12}>
      <Col w="fill" gap={4}>
        <Row w="fill" gap={8} align="start" wrap>
          <Text weight={s.weights.title} grow>{ask.title}</Text>
          {ask.kind === 'allow' && !crossFlow && <Badge tone="warn" icon="shield">{ask.service || 'Permission'}</Badge>}
          {ask.at_ms ? <Text size="xs" color="muted">{ago(ask.at_ms)}</Text> : null}
        </Row>
        {!plain && chat?.title && <Text size="sm" color="muted" lines={1}>{chat.title}</Text>}
        {ask.about && <Text size="sm" color="muted">{ask.about}</Text>}
      </Col>
      {crossFlow && (
        <Row w="fill" gap={8} pad={[8, 10]} radius="control" bg="warn/10" border="warn/35" borderW={s.line} wrap>
          <Badge tone="warn" icon="shield">{`${fromList.join(', ')} -> ${toSvc}`}</Badge>
          <Text size="xs" color="muted">Cross-service data flow</Text>
        </Row>
      )}
      {ask.detail && <Text size="sm" lines={6} w="fill">{ask.detail}</Text>}
      <Row gap={screen.narrow ? 6 : 8} wrap>
        {[...ask.options.filter(o => !o.always), ...ask.options.filter(o => o.always)].map((o, i) => ask.kind === 'choose' ? <Button key={o.id} onPress={() => answer(o)}>{o.name}</Button>
          : <Trusted key={o.id} do={{ ask: ask.id, answer: o.id }} label={o.name} kind={i === 0 ? 'primary' : 'plain'} />)}
      </Row>
    </Col>
  )
}

export function QuestionCard({ ask }) {
  return (
    <Card gap={14}>
      <Question ask={ask} />
      {ask.chat && <Row><Button kind="quiet" size="sm" iconEnd="arrow-right" pad={0} hover={{ color: 'text' }} onPress={() => app.open('chat', { chat: ask.chat })}>Open the chat</Button></Row>}
    </Card>
  )
}

export default function Questions() {
  const asks = usePending()
  const allowCount = asks.filter(a => a.kind === 'allow').length
  const headerBadge = asks.length > 1 ? <Badge tone={allowCount > 0 ? 'warn' : 'accent'} icon={allowCount > 0 ? 'shield' : undefined}>{`${count(asks.length, 'request')} waiting`}</Badge> : undefined
  return (
    <Page title="Waiting for you" about={asks.length ? 'An agent goes on as soon as you answer.' : undefined} actions={headerBadge} maxW={680}>
      <Col w="fill" gap={12}>{asks.map(a => <QuestionCard key={a.id} ask={a} />)}</Col>
      {!asks.length && <Empty icon="check" title="Nothing waits for you">When an agent needs your word, it asks here.</Empty>}
    </Page>
  )
}

// Further pictures for the lab.
export const states = { none: { records: { asks: [] } } }
