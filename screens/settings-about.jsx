// About: the version, background service & audio status, what it is made of, and where to look for help.
import { useMachine, SettingsColumn, SettingGroup, SettingRow, SettingFact, SettingLine } from 'screens/settings-parts'

export const page = { title: 'About', icon: 'info', about: 'Version, daemon, audio, source' }

const SITE = 'https://github.com/nearbycoder/vampi'
const NEUTTS_MODEL_DIR = '~/.local/share/vampi/models/neutts-mini-1'
const NEUTTS_MODEL_FILE = 'neutts-mini-1-q8_0.gguf'
const NEUTTS_SETUP_CMD = `mkdir -p ${NEUTTS_MODEL_DIR} && curl -fL -H "Authorization: Bearer $HF_TOKEN" "https://huggingface.co/neuphonic/neutts-mini-1/resolve/main/${NEUTTS_MODEL_FILE}" -o ${NEUTTS_MODEL_DIR}/${NEUTTS_MODEL_FILE}`
const PARTS = [['Blood', 'The language of the server and every client'], ['psychoscript', 'Runs pages on your device, away from everything else'], ['bsqlite', 'Keeps your records'], ['Lucide', 'Icons, ISC licence']]

export default function SettingsAbout() {
  const machine = useMachine(), own = useRecord('session', 'this')?.app
  return (
    <SettingsColumn title="About">
      <AboutVampi machine={machine} own={own} />
      {own && <AboutUpdates own={own} />}
      <AboutRuntime />
      <AboutLinks machine={machine} own={own} />
      <AboutParts />
    </SettingsColumn>
  )
}

export function VampiMark({ size = 48, color = 'accent' }) {
  return <Draw w={size} h={size} view={[96, 96]} label="Vampi"><Path fill={color} d="M3 7L35 17.4A190 190 0 0 0 46.3 90A165 165 0 0 1 3 7ZM93 7L61 17.4A190 190 0 0 1 49.7 90A165 165 0 0 0 93 7Z" /></Draw>
}

// The version of this app. Where only a browser or a phone looks, it is that of the machine it is connected to.
export function AboutVampi({ machine: m, own }) {
  const s = useStyle(), other = own && m.version && m.version !== own.version
  return (
    <SettingGroup>
      <Row w="fill" gap={20} pad={[24, 28]} align="center">
        <VampiMark size={52} />
        <Col grow gap={4}>
          <Text size="xl" font="title" weight={s.weights.title}>{`Vampi ${own?.version ?? m.version ?? ''}`}</Text>
          <Text color="muted">Software you change by asking.</Text>
        </Col>
      </Row>
      {(other || !own) && m.version && <SettingRow icon="database" title={`On ${m.name}`} about={m.system} end={`Version ${m.version}`} />}
    </SettingGroup>
  )
}

const howItStands = (u, busy) => {
  const newer = u.latest && u.latest !== u.version
  if (u.ready) return { icon: 'download', title: `Version ${u.latest} is ready`, about: busy ? `${busy === 1 ? 'An agent is working and stops' : `${busy} agents are working and stop`} when Vampi restarts.` : 'What you made stays, and is copied first.' }
  if (u.step === 'Looking') return { icon: 'refresh', title: 'Looking for a new version', busy: true }
  if (u.step) return { icon: 'download', title: `Getting version ${u.latest}`, about: u.step, busy: true }
  if (newer) return { icon: 'download', title: `Version ${u.latest} is out`, about: u.why || 'What you made stays, and is copied first.', tone: u.why ? 'warn' : undefined, get: true }
  if (u.why) return { icon: 'alert', title: u.can ? 'No new version found' : 'This Vampi cannot update itself', about: u.why, tone: 'warn', look: true }
  return u.latest ? { icon: 'check', title: 'This is the newest version', look: true } : { icon: 'refresh', title: 'New versions', about: 'Vampi looks for one every few hours.', look: true }
}

export function AboutUpdates({ own: u }) {
  const busy = useRecords('chats', { where: { status: 'running' } }).length, now = howItStands(u, busy)
  const act = u.can ? <Trusted key="act" do={{ update: 'app' }} kind="primary" /> : <Button key="act" kind="primary" iconEnd="external" onPress={() => app.link(u.notes)}>Get it</Button>
  const news = u.can && u.notes && <Button key="news" kind="quiet" iconEnd="external" onPress={() => app.link(u.notes)}>What is new</Button>
  const end = now.busy ? <Spinner size={16} /> : now.look ? <Button size="sm" onPress={() => app.do('updates', { look: true })}>Look now</Button> : (
    <Row gap={8} wrap>
      {screen.narrow ? [act, news] : [news, act]}
    </Row>
  )
  return (
    <SettingGroup title="Updates">
      <SettingRow icon={now.icon} title={now.title} about={now.about} tone={now.tone} end={end} under={!now.busy && !now.look} />
      {u.can && <SettingRow icon="refresh" title="Update by itself" about="Vampi gets a new version while you work, and changes to it the next time you open the app." end={<Switch label="Update by itself" checked={u.auto} off={!!u.step} onChange={auto => app.do('updates', { auto })} />} />}
    </SettingGroup>
  )
}

export function AboutRuntime() {
  return (
    <SettingGroup title="Background service & Audio" about="Keep Vampi running unattended, update the server binary, or enable local neural speech.">
      <Col w="fill" gap={12} pad={16}>
        <Row w="fill" gap={10} align="center">
          <Icon name="server" size={16} color="muted" />
          <Col grow gap={1}>
            <Text size="sm" weight={500}>Background daemon</Text>
            <Text size="xs" color="muted">Install as a user service (systemd / launchd / scheduled task) or check its live status.</Text>
          </Col>
        </Row>
        <SettingLine>vampi --daemon enable</SettingLine>
        <SettingLine>vampi --daemon status</SettingLine>
      </Col>
      <Col w="fill" gap={10} pad={16}>
        <Row w="fill" gap={10} align="center">
          <Icon name="download" size={16} color="muted" />
          <Col grow gap={1}>
            <Text size="sm" weight={500}>Server self-update</Text>
            <Text size="xs" color="muted">Download, verify, and swap in the latest signed vampi-server release.</Text>
          </Col>
        </Row>
        <SettingLine>vampi --update</SettingLine>
      </Col>
      <Col w="fill" gap={12} pad={16}>
        <Row w="fill" gap={10} align="center">
          <Icon name="volume" size={16} color="muted" />
          <Col grow gap={1}>
            <Row gap={6} wrap>
              <Text size="sm" weight={500}>Local TTS (neuphonic/neutts-mini-1)</Text>
              <Badge>~80 MB Q8_0 GGUF</Badge>
            </Row>
            <Text size="xs" color="muted">On-device speech synthesis across 9 languages. Accept the NeuTTS Open License 1.1 on Hugging Face, then download into the model directory.</Text>
          </Col>
        </Row>
        <SettingFact label="Model path"><Text size="xs" mono select>{`${NEUTTS_MODEL_DIR}/${NEUTTS_MODEL_FILE}`}</Text></SettingFact>
        <SettingLine>{NEUTTS_SETUP_CMD}</SettingLine>
      </Col>
    </SettingGroup>
  )
}

export function AboutLinks({ machine: m, own }) {
  const words = [`Vampi ${own?.version ?? m.version}`, m.system, `${screen.width} × ${screen.height}`].filter(Boolean).join(', ')
  return (
    <SettingGroup>
      <SettingRow icon="code" title="Source code" about="Free and open source, MIT licence" onPress={() => app.link(SITE)} />
      <SettingRow icon="bug" title="Report a fault" about="Opens a page where others can read what you write" onPress={() => app.link(`${SITE}/issues/new`)} />
      <SettingRow icon="copy" title="Copy the details" about={words} onPress={() => { app.copy(words); app.notify('Copied') }} more={false} />
    </SettingGroup>
  )
}

export function AboutParts() {
  return (
    <SettingGroup title="Made with">
      <Col w="fill" gap={10} pad={16}>{PARTS.map(([name, about]) => <SettingFact key={name} label={name}>{about}</SettingFact>)}</Col>
    </SettingGroup>
  )
}

const APP = { version: '0.6.2', latest: '0.7.0', notes: `${SITE}/releases/tag/v0.7.0`, step: '', why: '', ready: true, auto: true, can: true }
export const samples = { machine: [{ id: 'here', name: 'Studio', version: '0.6.2', system: 'Linux on x86-64' }], session: [{ id: 'this', env_name: 'Studio', link: 'online', app: APP }], chats: [] }
const stands = u => ({ records: { session: [{ ...samples.session[0], app: { ...APP, ready: false, ...u } }] } })
export const states = {
  'agents are working': { records: { chats: [{ id: 'c1', title: 'Launch board', status: 'running' }, { id: 'c2', title: 'Notes', status: 'running' }] } },
  'the newest': stands({ latest: '0.6.2', notes: '' }), 'not looked yet': stands({ latest: '', notes: '' }), looking: stands({ step: 'Looking', latest: '' }),
  'on its way': stands({ step: 'Downloading, 45%' }), 'by hand': stands({ auto: false }),
  'did not start': stands({ why: 'Version 0.7.0 did not start on this computer, so the one before it is back.' }),
  'not in Applications': stands({ can: false, why: 'Drag Vampi into Applications and open it there. From then on it can update itself.' }),
  'no answer': stands({ latest: '', notes: '', why: 'Vampi could not look for a new version: GitHub did not answer.' }),
  'in a browser': { records: { session: [{ id: 'this', env_name: 'Studio', link: 'online' }] } },
}
