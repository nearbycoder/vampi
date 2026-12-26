import { fmtDuration, plural } from 'kit/words'

export const page = {
  title: 'Audio Studio',
  icon: 'music',
  about: '8-step beat & melody sequencer, tap metronome, and NeuTTS Mini 1 voice tester',
}

export const samples = {
  './patterns': [
    {
      id: 'pat1',
      name: 'Midnight Groove',
      bpm: 116,
      wave: 'triangle',
      kick: [1, 0, 0, 0, 1, 0, 1, 0],
      snare: [0, 0, 1, 0, 0, 0, 1, 0],
      hihat: [1, 1, 0, 1, 1, 1, 0, 1],
      melody: [1, 0, 1, 0, 1, 1, 0, 1],
      notes: ['C4', 'D4', 'E4', 'G4', 'A4', 'G4', 'E4', 'C5'],
    },
    {
      id: 'pat2',
      name: 'Lo-Fi Pulse',
      bpm: 88,
      wave: 'sine',
      kick: [1, 0, 0, 1, 0, 0, 1, 0],
      snare: [0, 0, 1, 0, 0, 1, 0, 0],
      hihat: [1, 0, 1, 0, 1, 0, 1, 1],
      melody: [1, 0, 0, 1, 1, 0, 1, 0],
      notes: ['A4', 'G4', 'E4', 'D4', 'C4', 'E4', 'G4', 'A4'],
    },
    {
      id: 'pat3',
      name: 'Synth Arp',
      bpm: 128,
      wave: 'sawtooth',
      kick: [1, 0, 1, 0, 1, 0, 1, 0],
      snare: [0, 0, 0, 1, 0, 0, 0, 1],
      hihat: [0, 1, 0, 1, 0, 1, 0, 1],
      melody: [1, 1, 1, 1, 1, 1, 1, 1],
      notes: ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'D4', 'G4'],
    },
  ],
}

const STEPS = [0, 1, 2, 3, 4, 5, 6, 7]
const SCALE = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5']
const TRACKS = [
  { key: 'kick', label: 'Kick', short: 'KD', preset: 'kick', color: 'accent' },
  { key: 'snare', label: 'Snare', short: 'SN', preset: 'snare', color: 'warn' },
  { key: 'hihat', label: 'Hi-Hat', short: 'HH', preset: 'hihat', color: 'good' },
  { key: 'melody', label: 'Melody', short: 'SY', preset: null, color: '#6f9df5' },
]

const WAVES = [
  { value: 'sine', label: 'Sine' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'square', label: 'Square' },
  { value: 'sawtooth', label: 'Saw' },
]

const VOICES = [
  { value: 'default', label: 'Vampi Default', about: 'Balanced studio voice' },
  { value: 'warm', label: 'Warm Narrator', about: 'Rich conversational tone' },
  { value: 'crisp', label: 'Crisp Assistant', about: 'Clear & articulated' },
  { value: 'calm', label: 'Calm Studio', about: 'Relaxed low-tempo cadence' },
]

const LANGUAGES = [
  { value: 'en', label: 'EN' },
  { value: 'es', label: 'ES' },
  { value: 'fr', label: 'FR' },
  { value: 'de', label: 'DE' },
]

const VOICE_SAMPLES = [
  'Welcome to Vampi Audio Studio. Every groove stays local on your machine.',
  'Tempo locked and beat grid ready for recording.',
  'NeuTTS Mini 1 synthesis active with crisp studio clarity.',
]

const TEMPO_NAMES = [
  [40, 'Largo'],
  [66, 'Adagio'],
  [76, 'Andante'],
  [108, 'Moderato'],
  [120, 'Allegro'],
  [168, 'Presto'],
]

const tempoName = bpm => TEMPO_NAMES.filter(([min]) => bpm >= min).at(-1)?.[1] ?? 'Grave'
const emptyRow = () => [0, 0, 0, 0, 0, 0, 0, 0]
const defaultNotes = () => ['C4', 'D4', 'E4', 'G4', 'A4', 'G4', 'E4', 'C5']

function normalizeRow(arr) {
  return STEPS.map(i => (Array.isArray(arr) && arr[i] ? 1 : 0))
}

function normalizeNotes(arr) {
  const base = defaultNotes()
  return STEPS.map(i => (Array.isArray(arr) && typeof arr[i] === 'string' && arr[i] ? arr[i] : base[i]))
}

export default function AudioStudio() {
  const patterns = useRecords('./patterns')
  const audio = useAudio()
  const [selectedId, setSelectedId] = useSaved('pattern', 'pat1')
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(0)
  const [muted, setMuted] = useState({})
  const [metronomeOn, setMetronomeOn] = useState(true)
  const [beat, setBeat] = useState(0)
  const [taps, setTaps] = useState([])
  const [newName, setNewName] = useState('')
  const [voice, setVoice] = useSaved('voice', 'default')
  const [language, setLanguage] = useSaved('language', 'en')
  const [phrase, setPhrase] = useSaved('phrase', VOICE_SAMPLES[0])
  const [lastSpoken, setLastSpoken] = useState('')

  const active = patterns.find(p => p.id === selectedId) ?? patterns[0] ?? null
  const bpm = active?.bpm ?? 116
  const wave = active?.wave ?? 'triangle'
  const notes = normalizeNotes(active?.notes)

  const grid = {
    kick: normalizeRow(active?.kick),
    snare: normalizeRow(active?.snare),
    hihat: normalizeRow(active?.hihat),
    melody: normalizeRow(active?.melody),
  }

  const activeHits = TRACKS.reduce((sum, t) => sum + grid[t.key].reduce((a, b) => a + b, 0), 0)
  const stepMs = Math.max(60, Math.round(60000 / bpm / 2))

  const triggerStep = idx => {
    const events = []
    for (const t of TRACKS) {
      if (muted[t.key] || !grid[t.key][idx]) continue
      if (t.preset) {
        events.push({ preset: t.preset, at_ms: 0, gain: t.key === 'hihat' ? 0.35 : 0.6 })
      } else {
        events.push({ note: notes[idx], wave, at_ms: 0, duration_ms: Math.min(220, stepMs), gain: 0.45 })
      }
    }
    if (metronomeOn && idx % 2 === 0) {
      events.push({ preset: idx === 0 ? 'bell' : 'tick', at_ms: 0, gain: idx === 0 ? 0.3 : 0.2 })
    }
    if (events.length === 1) {
      const ev = events[0]
      if (ev.preset) audio.playSound(ev.preset)
      else audio.playSound(ev)
    } else if (events.length > 1) {
      audio.playSound({ sequence: events })
    }
  }

  useInterval(() => {
    const next = (step + 1) % 8
    setStep(next)
    if (next % 2 === 0) setBeat(next / 2)
    triggerStep(next)
  }, playing ? stepMs : null)

  useKey('space', () => {
    const next = !playing
    setPlaying(next)
    if (next) {
      setStep(0)
      setBeat(0)
      triggerStep(0)
    } else {
      audio.stop()
    }
  })

  const updateActive = fields => {
    if (!active) return
    patterns.put(active.id, fields)
  }

  const toggleCell = (trackKey, idx) => {
    if (!active) return
    const nextRow = grid[trackKey].slice()
    nextRow[idx] = nextRow[idx] ? 0 : 1
    updateActive({ [trackKey]: nextRow })
    if (nextRow[idx]) {
      const tr = TRACKS.find(t => t.key === trackKey)
      if (tr?.preset) app.playSound(tr.preset)
      else app.playSound({ note: notes[idx], wave, duration_ms: 150, gain: 0.45 })
    }
  }

  const cycleNote = idx => {
    if (!active) return
    const cur = SCALE.indexOf(notes[idx])
    const nextNote = SCALE[(cur + 1) % SCALE.length]
    const nextNotes = notes.slice()
    nextNotes[idx] = nextNote
    updateActive({ notes: nextNotes })
    app.playSound({ note: nextNote, wave, duration_ms: 160, gain: 0.45 })
  }

  const previewTrack = tr => {
    if (tr.preset) app.playSound(tr.preset)
    else app.playSound({ note: notes[step % 8], wave, duration_ms: 180, gain: 0.5 })
  }

  const playFullBar = () => {
    const sequence = []
    for (const idx of STEPS) {
      const at = idx * stepMs
      for (const t of TRACKS) {
        if (muted[t.key] || !grid[t.key][idx]) continue
        if (t.preset) sequence.push({ preset: t.preset, at_ms: at, gain: t.key === 'hihat' ? 0.35 : 0.6 })
        else sequence.push({ note: notes[idx], wave, at_ms: at, duration_ms: Math.min(200, stepMs), gain: 0.45 })
      }
    }
    if (sequence.length > 0) app.playSound({ sequence })
    else app.playSound('tick')
  }

  const clearPattern = () => {
    if (!active) return
    updateActive({ kick: emptyRow(), snare: emptyRow(), hihat: emptyRow(), melody: emptyRow() })
  }

  const generateGroove = () => {
    if (!active) return
    const seed = (now() % 7) + 1
    updateActive({
      kick: STEPS.map(i => (i === 0 || i === 4 || (i === 6 && seed % 2 === 0) ? 1 : 0)),
      snare: STEPS.map(i => (i === 2 || i === 6 ? 1 : 0)),
      hihat: STEPS.map(i => ((i + seed) % 2 === 0 || i === 7 ? 1 : 0)),
      melody: STEPS.map(i => ((i * seed) % 3 === 0 ? 1 : 0)),
    })
    audio.playSound('chime')
  }

  const saveNewPattern = () => {
    const title = newName.trim() || `Pattern ${patterns.length + 1}`
    const createdId = patterns.add({
      name: title,
      bpm,
      wave,
      kick: grid.kick,
      snare: grid.snare,
      hihat: grid.hihat,
      melody: grid.melody,
      notes,
    })
    setSelectedId(createdId)
    setNewName('')
    audio.playSound('success')
  }

  const deletePattern = () => {
    if (!active || patterns.length <= 1) return
    const fallback = patterns.find(p => p.id !== active.id)
    patterns.remove(active.id)
    if (fallback) setSelectedId(fallback.id)
  }

  const handleTapTempo = () => {
    const t = now()
    audio.playSound('tick')
    const recent = [...taps, t].filter(x => t - x < 3000)
    setTaps(recent)
    setBeat(b => (b + 1) % 4)
    if (recent.length >= 2) {
      const avg = (recent[recent.length - 1] - recent[0]) / (recent.length - 1)
      if (avg > 0) {
        const nextBpm = Math.max(40, Math.min(220, Math.round(60000 / avg)))
        updateActive({ bpm: nextBpm })
      }
    }
  }

  const speakPhrase = () => {
    const text = String(phrase ?? '').trim()
    if (!text) return
    app.speak(text, { voice, language })
    setLastSpoken(`${VOICES.find(v => v.value === voice)?.label ?? voice} · ${language.toUpperCase()}`)
  }

  const narrow = screen.narrow

  return (
    <Page
      title="Audio Studio"
      about={active ? `${active.name} · ${bpm} BPM · ${plural(activeHits, 'active step')}` : '8-step beat sequencer & voice studio'}
      maxW={1160}
      actions={
        <Row gap={8} wrap>
          <Button
            size="sm"
            kind="primary"
            icon={playing ? 'pause' : 'play'}
            onPress={() => {
              const next = !playing
              setPlaying(next)
              if (next) { setStep(0); setBeat(0); triggerStep(0) }
              else audio.stop()
            }}
          >
            {playing ? 'Stop' : 'Play'}
          </Button>
          <Button size="sm" kind="plain" icon="music" onPress={playFullBar}>Play bar</Button>
          <Button size="sm" kind="quiet" icon="stop" label="Silence audio" onPress={() => { setPlaying(false); audio.stop() }} />
        </Row>
      }
    >
      <Section
        title="8-Step Sequencer"
        action={
          <Row gap={6} wrap>
            <Badge tone={playing ? 'good' : 'accent'}>{playing ? `Step ${step + 1}/8` : 'Ready'}</Badge>
            <Button size="sm" kind="quiet" icon="sparkles" onPress={generateGroove}>Groove</Button>
            <Button size="sm" kind="quiet" icon="refresh" onPress={clearPattern}>Clear</Button>
          </Row>
        }
      >
        <Card gap={14}>
          <Row w="fill" gap={8} wrap>
            {patterns.length > 0 && (
              <Select
                label="Pattern"
                value={active?.id}
                w={narrow ? 'fill' : 210}
                options={patterns.map(p => ({ value: p.id, label: p.name, about: `${p.bpm ?? 116} BPM`, icon: 'music' }))}
                onChange={setSelectedId}
              />
            )}
            <Choice
              size="sm"
              value={wave}
              options={WAVES}
              onChange={v => updateActive({ wave: v })}
            />
            {!narrow && <Space />}
            <Row gap={6} w={narrow ? 'fill' : 'hug'}>
              <Input
                grow={narrow}
                w={narrow ? undefined : 170}
                clearable
                placeholder="Save pattern as…"
                label="New pattern name"
                value={newName}
                onChange={setNewName}
                onEnter={saveNewPattern}
              />
              <Button size="sm" kind="plain" icon="save" onPress={saveNewPattern}>Save</Button>
              {patterns.length > 1 && (
                <Button size="sm" kind="quiet" icon="trash" label="Delete pattern" onPress={deletePattern} />
              )}
            </Row>
          </Row>

          <Row w="fill" gap={narrow ? 4 : 6} align="center">
            <Row w={narrow ? 58 : 112} gap={4}>
              <Text size="xs" color="muted" upper track={1}>Track</Text>
            </Row>
            <Row grow gap={narrow ? 4 : 6}>
              {STEPS.map(idx => (
                <Col key={idx} grow align="center" gap={2}>
                  <Text size="xs" mono weight={playing && step === idx ? 600 : undefined} color={playing && step === idx ? 'accent' : 'muted'}>
                    {idx + 1}
                  </Text>
                  <Col w={playing && step === idx ? 14 : 6} h={3} radius={2} bg={playing && step === idx ? 'accent' : idx % 2 === 0 ? 'line' : 'text/15'} motion="smooth" />
                </Col>
              ))}
            </Row>
          </Row>

          {TRACKS.map(tr => {
            const isMuted = !!muted[tr.key]
            return (
              <Row key={tr.key} w="fill" gap={narrow ? 4 : 6} align="center" opacity={isMuted ? 0.45 : 1}>
                <Row w={narrow ? 58 : 112} gap={4} align="center">
                  <Button
                    size="sm"
                    kind="quiet"
                    icon={isMuted ? 'mute' : 'volume'}
                    label={isMuted ? `Unmute ${tr.label}` : `Mute ${tr.label}`}
                    onPress={() => setMuted(m => ({ ...m, [tr.key]: !m[tr.key] }))}
                  />
                  <Row grow cursor="pointer" onPress={() => previewTrack(tr)} label={`Preview ${tr.label}`}>
                    <Text size="sm" weight={500} lines={1}>{narrow ? tr.short : tr.label}</Text>
                  </Row>
                </Row>
                <Row grow gap={narrow ? 4 : 6}>
                  {STEPS.map(idx => {
                    const on = !!grid[tr.key][idx]
                    const head = playing && step === idx
                    return (
                      <Col
                        key={idx}
                        grow
                        h={narrow ? 36 : 42}
                        radius="control"
                        align="center"
                        justify="center"
                        bg={on ? tr.color : head ? 'raised' : 'bg'}
                        border={head ? 'text' : on ? tr.color : 'line'}
                        borderW={head ? 2 : 1}
                        cursor="pointer"
                        motion="smooth"
                        label={`${tr.label} step ${idx + 1} ${on ? 'on' : 'off'}`}
                        onPress={() => toggleCell(tr.key, idx)}
                      >
                        {tr.key === 'melody' && on && (
                          <Text size="xs" mono weight={600} color="onAccent" lines={1}>{notes[idx]}</Text>
                        )}
                      </Col>
                    )
                  })}
                </Row>
              </Row>
            )
          })}

          <Row w="fill" gap={narrow ? 4 : 6} align="center">
            <Row w={narrow ? 58 : 112}>
              <Text size="xs" color="muted">{narrow ? 'Pitch' : 'Melody pitch'}</Text>
            </Row>
            <Row grow gap={narrow ? 4 : 6}>
              {STEPS.map(idx => (
                <Row
                  key={idx}
                  grow
                  h={26}
                  radius="control"
                  justify="center"
                  bg="raised"
                  border="line"
                  cursor="pointer"
                  hover={{ border: 'muted' }}
                  label={`Change pitch step ${idx + 1} (${notes[idx]})`}
                  onPress={() => cycleNote(idx)}
                >
                  <Text size="xs" mono color="muted">{notes[idx]}</Text>
                </Row>
              ))}
            </Row>
          </Row>
        </Card>
      </Section>

      <Grid cols={narrow ? 1 : 2} gap={18}>
        <Section
          title="Tap-Tempo Metronome"
          action={<Badge tone="accent">{tempoName(bpm)}</Badge>}
        >
          <Card gap={14}>
            <Row w="fill" gap={12} align="center" wrap>
              <Col gap={2} grow>
                <Row gap={8} align="center">
                  <Text size={36} font="title" weight={600} leading={1}>{bpm}</Text>
                  <Col gap={0}>
                    <Text size="xs" color="muted" upper track={1}>BPM</Text>
                    <Text size="xs" mono color="muted">{`${fmtDuration(Math.round(60000 / bpm))} / beat`}</Text>
                  </Col>
                </Row>
              </Col>
              <Row gap={6}>
                {[0, 1, 2, 3].map(b => (
                  <Col
                    key={b}
                    w={beat === b ? 24 : 12}
                    h={12}
                    radius={6}
                    bg={beat === b ? 'accent' : b === 0 ? 'text/50' : 'line'}
                    motion="spring"
                  />
                ))}
              </Row>
            </Row>

            <Slider
              value={bpm}
              min={40}
              max={220}
              step={1}
              label="Tempo BPM"
              onChange={v => updateActive({ bpm: v })}
            />

            <Row w="fill" gap={8} wrap align="center">
              <Button kind="primary" icon="timer" onPress={handleTapTempo}>Tap tempo</Button>
              <Stepper value={bpm} min={40} max={220} step={2} onChange={v => updateActive({ bpm: v })} />
              <Space />
              <Switch checked={metronomeOn} onChange={setMetronomeOn}>Click track</Switch>
            </Row>
          </Card>
        </Section>

        <Section
          title="NeuTTS Mini 1 Voice"
          action={<Badge tone={lastSpoken ? 'good' : undefined}>{lastSpoken || 'Local TTS'}</Badge>}
        >
          <Card gap={12}>
            <Row w="fill" gap={8} wrap>
              <Select
                label="Voice preset"
                value={voice}
                options={VOICES}
                w={narrow ? 'fill' : 200}
                onChange={setVoice}
              />
              <Choice
                size="sm"
                value={language}
                options={LANGUAGES}
                onChange={setLanguage}
              />
            </Row>

            <Input
              lines={2}
              clearable
              label="Voice prompt"
              placeholder="Type a phrase for NeuTTS Mini 1 to speak…"
              value={phrase}
              onChange={setPhrase}
            />

            <Row w="fill" gap={6} wrap>
              {VOICE_SAMPLES.map((sample, i) => (
                <Button
                  key={i}
                  size="sm"
                  kind="quiet"
                  onPress={() => setPhrase(sample)}
                >
                  {`Sample ${i + 1}`}
                </Button>
              ))}
            </Row>

            <Row w="fill" gap={8} justify="end">
              <Button kind="plain" icon="stop" onPress={() => audio.stop()}>Stop</Button>
              <Button kind="primary" icon="volume" off={!String(phrase ?? '').trim()} onPress={speakPhrase}>
                Speak voice
              </Button>
            </Row>
          </Card>
        </Section>
      </Grid>
    </Page>
  )
}
