// Connects this device to a machine that runs Vampi. The button is drawn by the client: only a person pairs.
import { titleSize } from 'kit/layout'

export const page = { title: 'Connect', icon: 'link', about: 'Connect this device to a machine that runs Vampi' }
export const samples = { session: [{ id: 'this', first: true, link: 'offline' }] }

// `ABCD-EFGH` however it was typed.
export const codeOf = text => { const s = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); return s.length > 4 ? s.slice(0, 4) + '-' + s.slice(4) : s }

// `at` is where this client came from, when a browser opened it there: then only the code is missing.
export function PairingForm({ first, busy, why, at }) {
  const [url, setUrl] = useState(at ?? '')
  const [code, setCode] = useState('')
  return (
    <Col w="fill" gap={18}>
      <Field label="Address" help="Vampi prints it when it starts, and shows it in Settings.">
        <Input label="Address" placeholder="my-computer.local:1897" value={url} onChange={setUrl} focus={!at} />
      </Field>
      <Field label="Pairing code" help="Works once, for ten minutes." error={why}>
        <Input label="Pairing code" placeholder="ABCD-EFGH" font="mono" value={code} onChange={v => setCode(codeOf(v))} focus={!!at} />
      </Field>
      <Row w="fill" gap={8} h={40}>
        {busy ? <Row gap={8}><Spinner size={14} /><Text size="sm" color="muted">Connecting</Text></Row>
          : <Trusted do={{ pair: url.trim(), code }} kind="primary" label="Connect" off={!url.trim() || !code} />}
        {!first && <Button kind="quiet" onPress={() => app.do('cancel_pairing')}>Cancel</Button>}
      </Row>
    </Col>
  )
}

export function PairingHelp() {
  const s = useStyle()
  const steps = [['On the machine that runs Vampi', 'open Settings, then Devices, and press Pair a device.'], ['No screen there?', 'Start Vampi with --pair. It prints an address and a new code.']]
  return (
    <Col w="fill" gap={14} pad={[20, 0, 0, 0]} border="line" borders="t">
      {steps.map(([title, about]) => <Text key={title} size="sm" color="muted" leading={1.5}><Text weight={s.weights.label} color="text">{title}</Text> {about}</Text>)}
    </Col>
  )
}

// Where Vampi itself came with the app: then it can run right here, and another machine is the second choice.
function ThisComputer({ here, onOther }) {
  return (
    <Col w="fill" gap={18}>
      <Row w="fill" gap={8} h={40}>
        {here.pairing ? <Row gap={8}><Spinner size={14} /><Text size="sm" color="muted">Starting</Text></Row> : <Trusted do={{ host: true }} kind="primary" />}
        {!here.first && !here.pairing && <Button kind="quiet" onPress={() => app.do('cancel_pairing')}>Cancel</Button>}
      </Row>
      {here.host_why && <Text size="sm" color="bad">{here.host_why}</Text>}
      <Col w="fill" pad={[20, 0, 0, 0]} gap={14} border="line" borders="t" align="start">
        <Text size="sm" color="muted" leading={1.5}>Everything stays in a folder of yours. Vampi works with Claude Code, Codex, OpenCode and Antigravity where they are installed, and runs as long as this app is open.</Text>
        <Button kind="quiet" size="sm" pad={0} iconEnd="arrow-right" hover={{ color: 'text' }} onPress={onOther}>Connect to another machine</Button>
      </Col>
    </Col>
  )
}

export default function Pairing() {
  const here = useRecord('session', 'this') ?? {}, s = useStyle(), [other, setOther] = useState(false), own = here.hosts && !other
  return (
    <Col w="fill" minH={screen.height} align="center" justify={screen.narrow ? 'start' : 'center'} pad={screen.narrow ? [20, 56] : 24}>
      <Col w="fill" maxW={360} gap={28}>
        <Logo size={34} />
        <Col w="fill" gap={6}>
          <Text size={titleSize(s, 'environment')} font="title" weight={s.weights.title} leading={1.15}>{own ? 'Run Vampi on this computer' : here.first ? 'Connect to Vampi' : 'Add an environment'}</Text>
          <Text color="muted">{own ? 'Pages, data and agents live here, and you change all of it by asking.' : `Enter the address of the machine that runs Vampi, and a pairing code from it.`}</Text>
        </Col>
        {own ? <ThisComputer here={here} onOther={() => setOther(true)} /> : <PairingForm first={here.first} busy={here.pairing} why={here.pair_why} at={here.first ? here.url : undefined} />}
        {!own && here.hosts && <Button kind="quiet" size="sm" pad={0} icon="arrow-left" onPress={() => setOther(false)}>Use this computer</Button>}
        {!own && <PairingHelp />}
      </Col>
    </Col>
  )
}

// Further pictures for the lab.
export const states = {
  own: { records: { session: [{ id: 'this', first: true, hosts: true }] } }, taken: { records: { session: [{ id: 'this', first: true, hosts: true, host_why: 'Another program uses port 1897 on this computer.' }] } },
  another: { records: { session: [{ id: 'this', pair_why: 'That code has been used. Make a new one on the machine.' }] } }, busy: { records: { session: [{ id: 'this', first: true, pairing: true }] } },
}
