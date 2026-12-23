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

export default function Pairing() {
  const here = useRecord('session', 'this') ?? {}, s = useStyle()
  return (
    <Col w="fill" minH={screen.height} align="center" justify={screen.narrow ? 'start' : 'center'} pad={screen.narrow ? [20, 56] : 24}>
      <Col w="fill" maxW={360} gap={28}>
        <Logo size={34} />
        <Col w="fill" gap={6}>
          <Text size={titleSize(s, 'environment')} font="title" weight={s.weights.title} leading={1.15}>{here.first ? 'Connect to Vampi' : 'Add an environment'}</Text>
          <Text color="muted">Enter the address of the machine that runs Vampi, and a pairing code from it.</Text>
        </Col>
        <PairingForm first={here.first} busy={here.pairing} why={here.pair_why} at={here.first ? here.url : undefined} />
        <PairingHelp />
      </Col>
    </Col>
  )
}

// Further pictures for the lab.
export const states = {
  another: { records: { session: [{ id: 'this', pair_why: 'That code has been used. Make a new one on the machine.' }] } }, busy: { records: { session: [{ id: 'this', first: true, pairing: true }] } },
}
