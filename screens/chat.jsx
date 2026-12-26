// The chat: alone as a page, with every chat beside it where there is room, or docked beside the page it is about.
import { ChatList, samples as lists } from 'screens/chat-list'
import { Conversation, samples as talks } from 'screens/chat-messages'
import { Composer, samples as composers } from 'screens/chat-composer'
import { CHAT_WIDE } from 'screens/chat-messages'
export const page = { title: 'Chat', icon: 'chat', about: 'Ask for a change and watch it happen' }

// How high the line over a chat is. The search beside it is as high, so that one line runs under both.
export const chatHead = () => (screen.narrow ? 53 : 45)

export function ChatHead({ chat, listing, side, onList, onNew, onClose, docked }) {
  const s = useStyle(), size = { kind: 'quiet', size: 'sm', h: screen.narrow ? 44 : 30, minW: screen.narrow ? 44 : 30 }
  return (
    <Row w="fill" h={chatHead()} pad={screen.narrow ? [0, 2, 0, 10] : [10, 0]} gap={2} border="line" borderW={s.line} borders="b">
      {side && <Button {...size} icon="sidebar" label={listing ? 'Hide the chats' : 'Show all chats'} tip={listing ? 'Hide the chats' : 'Show all chats'} onPress={onList} />}
      {!side && listing && <Button {...size} icon="arrow-left" label="Back to the chat" tip="Back to the chat" onPress={onList} />}
      <Row grow pad={[6, 0]}><Text weight={s.weights.label} lines={1}>{!side && listing ? 'Chats' : chat?.title || 'New chat'}</Text></Row>
      {!side && !listing && <Button {...size} icon="history" label="All chats" tip="All chats" onPress={onList} />}
      <Button {...size} icon="plus" label="New chat" tip="New chat" onPress={onNew} />
      {onClose && <Button {...size} icon="close" label="Hide the chat" tip="Hide the chat" onPress={onClose} />}
    </Row>
  )
}

export const IDEAS = {
  page: [
    { icon: 'search', title: 'Add a search box', ask: 'Add a search box to this page that filters what it shows as I type.' },
    { icon: 'filter', title: 'Put what needs attention first', ask: 'Show what needs attention first on this page, and set it apart from the rest.' },
    { icon: 'columns', title: 'Compare A/B layout variations', ask: 'Create two distinct A/B layout variations for this page so I can compare them side by side and pick the better one.' },
    { icon: 'phone', title: 'Check this page on a phone', ask: 'Look at how this page draws on a phone and fix whatever is cramped or hard to press.' },
  ],
  any: [
    { icon: 'git-pull-request', title: 'Track my open pull requests', ask: 'Build a live dashboard of my open pull requests: title, repository, review state and checks, with the ones waiting on me first.' },
    { icon: 'chart', title: 'Chart a number every week', ask: 'Create a weekly metrics page. I enter sign-ups, active users and revenue once a week, and it charts each of them over time.' },
    { icon: 'calendar', title: 'Plan a launch with dates and owners', ask: 'Create a launch calendar: dated milestones grouped by week, each with an owner and a status, and a form to add one.' },
    { icon: 'columns', title: 'Try A/B layouts & check on a phone', ask: 'Build two A/B layout variations for a page, inspect how both look on a phone screen, and polish anything cramped.' },
  ],
}

export function Idea({ idea, first, onPress }) {
  const s = useStyle()
  return (
    <Row w="fill" minH={screen.narrow ? 50 : 44} pad={[16, 0]} gap={12} border={first ? undefined : 'line'} borderW={s.line} borders="t" label={idea.title} hover={{ bg: 'raised' }} onPress={onPress}>
      <Icon name={idea.icon} size={16} color="muted" /><Text grow lines={1}>{idea.title}</Text><Icon name="arrow-right" size={14} color="muted" />
    </Row>
  )
}

function Notice({ title, about, children }) {
  const s = useStyle()
  return <Col w="fill" gap={16}><Col w="fill" gap={6}><Text size="xl" weight={s.weights.title}>{title}</Text><Text color="muted">{about}</Text></Col>{children && <Row w="fill" gap={8} wrap>{children}</Row>}</Col>
}

// An empty chat: what to ask, or what is missing before anything can be asked.
export function ChatStart({ agents, use, about, onIdea, onModel }) {
  const s = useStyle(), ready = agents.filter(a => a.status === 'ready'), agent = agents.get(use.agent), name = agent?.name ?? 'The agent'
  const setup = id => app.open('settings', { section: 'agents', agent: id })
  if (!ready.length && agents.some(a => a.status === 'looking')) return <Row gap={12}><Spinner size={16} /><Text color="muted">Looking for agents on this machine</Text></Row>
  if (!ready.length) return <Notice title="No agent found" about="An agent makes the changes you ask for. Install Claude Code, Codex, Antigravity, OpenCode, Gemini CLI, Ollama or LM Studio to begin."><Button kind="primary" onPress={() => setup()}>Set up an agent</Button></Notice>
  if (agent?.status === 'missing') return <Notice title={name + ' is not installed'} about="Install it, or let another agent answer."><Button kind="primary" onPress={() => setup(agent.id)}>{'Install ' + name}</Button><Button onPress={onModel}>Use another agent</Button></Notice>
  if (agent?.account === 'out') return <Notice title={name + ' is not signed in'} about="Sign in once and every chat can use it."><Button kind="primary" onPress={() => setup(agent.id)}>Sign in</Button>{ready.length > 1 && <Button onPress={onModel}>Use another agent</Button>}</Notice>
  return (
    <Col w="fill" gap={24}>
      <Notice title={about ? 'Change ' + about.title : 'Ask for a change'} about={'Say what you want in your own words. It changes on screen while ' + name + ' works, and you can undo it.'} />
      <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="card" clip>{IDEAS[about ? 'page' : 'any'].map((i, n) => <Idea key={i.title} idea={i} first={!n} onPress={() => onIdea(i.ask)} />)}</Col>
    </Col>
  )
}

const FIXED = ['home', 'chat', 'settings', 'screens/chat', 'screens/home', 'screens/settings']

export default function Chat({ docked, chat: given, about: beside, onClose }) {
  const s = useStyle(), chats = useRecords('chats', { sort: '-at_ms' }), agents = useRecords('agents'), start = useRecord('settings', 'chat')
  const wide = !docked && screen.width >= 1000
  const [here, setHere] = useState(given ?? app.params.chat ?? '')
  const [side, setSide] = useState(true)
  const [over, setOver] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [fresh, setFresh] = useState(null)
  // A link or a notification opens a chat from outside; what a person opens here stays until then.
  const asked = given ?? app.params.chat
  useEffect(() => { if (asked) setHere(asked) }, [asked])
  const chat = here === 'new' ? undefined : chats.get(here) ?? (here ? undefined : chats.find(c => !c.archived))
  const from = beside ?? (docked ? app.page : app.params.about ? { id: app.params.about, title: app.pages.find(p => p.id === app.params.about)?.title ?? app.params.about } : null)
  const about = from && !FIXED.includes(from.id) ? from : null
  const usable = agents.find(a => a.status === 'ready' && a.account !== 'out') ?? agents.find(a => a.status === 'ready')
  const by = chat ?? fresh ?? start ?? { agent: usable?.id }, use = { agent: by.agent ?? '', model: by.model ?? '', effort: by.effort ?? '' }
  const open = id => { setHere(id); setOver(false); setChoosing(false); if (!docked && app.params.chat !== id) app.open('chat', { chat: id, about: app.params.about }) }
  const send = (text, on) => {
    const id = chat?.id ?? chats.add({ ...use, title: text.split('\n')[0].slice(0, 60), status: 'idle', at_ms: now(), page: on?.id, page_title: on?.title })
    app.ask(text, { chat: id, page: on?.id })
    if (!chat) { setFresh(null); open(id) }
  }
  useKey('mod+shift+o', () => open('new'))
  const listing = wide ? side : over, empty = !chat || (!(chat.count > 0) && chat.status === 'idle')
  const list = <ChatList current={chat?.id} onOpen={open} head={wide ? chatHead() : 0} focus={!wide && !screen.narrow} />
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      {wide && side && <Col w={272} border="line" borderW={s.line} borders="r">{list}</Col>}
      <Col grow h="fill" gap={0}>
        <ChatHead chat={chat} docked={docked} side={wide} listing={listing} onList={() => wide ? setSide(!side) : setOver(!over)} onNew={() => open('new')} onClose={onClose} />
        {!wide && over ? list : (
          <>
            {empty ? (
              <Scroll w="fill" grow gap={0} pad={[16, 24]}>
                <Space />
                <Row w="fill" justify="center"><Col grow maxW={CHAT_WIDE}><ChatStart agents={agents} use={use} about={about} onIdea={t => send(t, about)} onModel={() => setChoosing(true)} /></Col></Row>
              </Scroll>
            ) : <Conversation key={chat.id} chat={chat} docked={docked} onModel={() => setChoosing(true)} />}
            <Composer key={chat?.id ?? 'new'} chat={chat} use={use} onUse={u => chat ? chats.put(chat.id, u) : setFresh(u)} onSend={send} docked={docked} about={about} choosing={choosing} onChoose={setChoosing} off={!agents.some(a => a.status === 'ready')} focus />
          </>
        )}
      </Col>
    </Row>
  )
}

export const samples = {
  chats: lists.chats, runs: talks.runs, changes: talks.changes, agents: composers.agents, models: composers.models, settings: composers.settings, asks: composers.asks,
  get messages() { return talks.messages },
}
