// Voice-to-Vampi dictation engine:
// Primary: browser Web Speech API (SpeechRecognition / webkitSpeechRecognition) with live interim results.
// Fallback: MediaRecorder capture uploaded to POST /api/audio/transcribe (local whisper.cpp bridge).
// Includes WebAudio AnalyserNode live RMS level monitoring, optional silence auto-stop,
// and guaranteed MediaStream track + AudioContext cleanup on stop, error, or visibility loss.

const G = () => (typeof self !== 'undefined' ? self : globalThis)
const SpeechRec = () => G().SpeechRecognition || G().webkitSpeechRecognition || null

/**
 * Computes a normalized RMS audio level in [0, 1] from WebAudio time-domain samples.
 * Supports both Float32Array ([-1, 1]) and Uint8Array ([0, 255] centered at 128).
 */
export function computeRmsLevel(samples) {
  if (!samples || samples.length === 0) return 0
  let sumSq = 0
  if (samples instanceof Uint8Array) {
    for (let i = 0; i < samples.length; i++) {
      const v = (samples[i] - 128) / 128
      sumSq += v * v
    }
  } else {
    for (let i = 0; i < samples.length; i++) {
      const v = Number(samples[i])
      if (Number.isFinite(v)) sumSq += v * v
    }
  }
  const rms = Math.sqrt(sumSq / samples.length)
  return rms <= 0 ? 0 : rms >= 1 ? 1 : rms
}

/**
 * Silence auto-stop state machine: triggers only after speech has crossed `threshold`
 * and subsequently remained below `threshold` for at least `silenceMs`.
 */
export class SilenceDetector {
  constructor({ silenceMs = 0, threshold = 0.02 } = {}) {
    this.silenceMs = silenceMs === true ? 2500 : Math.max(0, Number(silenceMs) || 0)
    this.threshold = Math.max(0, Number(threshold) || 0)
    this.reset()
  }

  get enabled() {
    return this.silenceMs > 0
  }

  reset() {
    this.speechStarted = false
    this.silenceStartedAt = null
    this.triggered = false
  }

  update(level, now = Date.now()) {
    if (!this.enabled || this.triggered) {
      return { speechStarted: this.speechStarted, silentFor: 0, shouldStop: false }
    }
    if (level >= this.threshold) {
      this.speechStarted = true
      this.silenceStartedAt = null
      return { speechStarted: true, silentFor: 0, shouldStop: false }
    }
    if (!this.speechStarted) {
      return { speechStarted: false, silentFor: 0, shouldStop: false }
    }
    if (this.silenceStartedAt === null) {
      this.silenceStartedAt = now
    }
    const silentFor = Math.max(0, now - this.silenceStartedAt)
    if (silentFor >= this.silenceMs) {
      this.triggered = true
      return { speechStarted: true, silentFor, shouldStop: true }
    }
    return { speechStarted: true, silentFor, shouldStop: false }
  }
}

export class VoiceInput {
  constructor(opts = {}) {
    this.getAuth = opts.getAuth ?? (() => ({ origin: G().location?.origin ?? '', token: '' }))
    this.onInterim = opts.onInterim ?? (() => {})
    this.onTranscript = opts.onTranscript ?? (() => {})
    this.onState = opts.onState ?? (() => {})
    this.onLevel = opts.onLevel ?? (() => {})
    this.silenceMs = opts.silenceMs ?? 0
    this.silenceThreshold = opts.silenceThreshold ?? 0.02
    this.levelIntervalMs = opts.levelIntervalMs ?? 50
    this.now = opts.now ?? (() => Date.now())
    this.listening = false
    this.mode = 'none'
    this.recognition = null
    this.recorder = null
    this.stream = null
    this.audioCtx = null
    this.sourceNode = null
    this.analyser = null
    this.levelTimer = null
    this.levelBuffer = null
    this.silenceDetector = null
    this.chunks = []
    this.finalText = ''
    this.language = 'en'
    this._session = 0
    this._stopReason = null
    this._lifecycleBound = false

    this._onVisibilityChange = () => {
      const doc = G().document
      if (doc && doc.visibilityState === 'hidden') this.handleVisibilityLoss('visibility')
    }
    this._onPageHide = () => {
      this.handleVisibilityLoss('pagehide')
    }
  }

  isListening() { return this.listening }

  endpoint(path) {
    const { origin } = this.getAuth() ?? {}
    return (origin || G().location?.origin || '').replace(/\/$/, '') + path
  }

  headers(extra = {}) {
    const { token } = this.getAuth() ?? {}
    return { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra }
  }

  bindLifecycle() {
    if (this._lifecycleBound) return
    this._lifecycleBound = true
    G().document?.addEventListener?.('visibilitychange', this._onVisibilityChange)
    G().addEventListener?.('pagehide', this._onPageHide)
  }

  unbindLifecycle() {
    if (!this._lifecycleBound) return
    this._lifecycleBound = false
    G().document?.removeEventListener?.('visibilitychange', this._onVisibilityChange)
    G().removeEventListener?.('pagehide', this._onPageHide)
  }

  handleVisibilityLoss(reason = 'visibility') {
    this._session++
    if (!this.listening && !this.stream && !this.audioCtx && !this.recognition) {
      this.unbindLifecycle()
      return
    }
    const prevMode = this.mode
    if (prevMode === 'webspeech') {
      const rec = this.recognition
      this.cleanupWebSpeech()
      if (rec) {
        try { if (typeof rec.abort === 'function') rec.abort(); else rec.stop?.() } catch {}
      }
      this.onState({ listening: false, engine: 'web_speech_api', reason })
    } else {
      this.cleanupRecorder()
      this.onState({ listening: false, engine: 'media_recorder', reason })
    }
  }

  async start(opts = {}) {
    if (this.listening) return true
    this.language = opts.language ?? G().navigator?.language?.split('-')[0] ?? 'en'
    this.finalText = ''
    this._stopReason = null
    const Rec = !opts.preferLocal ? SpeechRec() : null
    if (Rec) {
      return this.startWebSpeech(Rec, opts)
    }
    return this.startMediaRecorder(opts)
  }

  startWebSpeech(Rec, opts = {}) {
    try {
      const rec = new Rec()
      rec.lang = opts.language ?? G().navigator?.language ?? 'en-US'
      rec.interimResults = true
      rec.continuous = true
      rec.maxAlternatives = 1

      rec.onstart = () => {
        this.listening = true
        this.mode = 'webspeech'
        this.onState({ listening: true, engine: 'web_speech_api' })
      }
      rec.onresult = e => {
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0]?.transcript ?? ''
          if (e.results[i].isFinal) {
            this.finalText = (this.finalText + ' ' + piece).trim()
          } else {
            interim += piece
          }
        }
        const combined = (this.finalText + (interim ? ' ' + interim : '')).trim()
        if (combined) this.onInterim(combined)
      }
      rec.onerror = e => {
        // Fall back to MediaRecorder + /api/audio/transcribe if browser speech service is unavailable.
        if (e.error === 'service-not-allowed' || e.error === 'network' || e.error === 'language-not-supported') {
          this.cleanupWebSpeech()
          this.startMediaRecorder(opts)
          return
        }
        this.cleanupWebSpeech()
        this.onState({ listening: false, engine: 'web_speech_api', error: e.error })
      }
      rec.onend = () => {
        const said = this.finalText.trim()
        this.cleanupWebSpeech()
        if (said) this.onTranscript(said)
        this.onState({ listening: false, engine: 'web_speech_api' })
      }

      this.recognition = rec
      this.bindLifecycle()
      rec.start()
      return true
    } catch {
      this.cleanupWebSpeech()
      return this.startMediaRecorder(opts)
    }
  }

  startLevelMonitor(stream, opts = {}) {
    this.stopLevelMonitor(false)
    const AudioCtx = G().AudioContext || G().webkitAudioContext
    if (!AudioCtx) return false
    try {
      const ctx = new AudioCtx()
      this.audioCtx = ctx
      if (typeof ctx.resume === 'function' && ctx.state === 'suspended') {
        Promise.resolve(ctx.resume()).catch(() => {})
      }
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      source.connect(analyser)
      this.sourceNode = source
      this.analyser = analyser
      const size = analyser.fftSize || 1024
      this.levelBuffer = typeof analyser.getFloatTimeDomainData === 'function'
        ? new Float32Array(size)
        : new Uint8Array(size)
      const silenceMs = opts.silenceMs !== undefined ? opts.silenceMs : this.silenceMs
      const threshold = opts.silenceThreshold !== undefined ? opts.silenceThreshold : this.silenceThreshold
      this.silenceDetector = new SilenceDetector({ silenceMs, threshold })
      const interval = Math.max(10, Number(opts.levelIntervalMs ?? this.levelIntervalMs) || 50)
      this.levelTimer = setInterval(() => this.sampleLevel(), interval)
      return true
    } catch {
      this.stopLevelMonitor(false)
      return false
    }
  }

  sampleLevel() {
    if (!this.listening || !this.analyser || !this.levelBuffer) {
      this.stopLevelMonitor(false)
      return 0
    }
    if (this.levelBuffer instanceof Float32Array && typeof this.analyser.getFloatTimeDomainData === 'function') {
      this.analyser.getFloatTimeDomainData(this.levelBuffer)
    } else if (typeof this.analyser.getByteTimeDomainData === 'function') {
      this.analyser.getByteTimeDomainData(this.levelBuffer)
    }
    const level = computeRmsLevel(this.levelBuffer)
    this.onLevel(level)
    if (this.silenceDetector?.enabled) {
      const status = this.silenceDetector.update(level, this.now())
      if (status.shouldStop) {
        this._stopReason = 'silence'
        this.stop()
      }
    }
    return level
  }

  stopLevelMonitor(emitZero = true) {
    const hadMonitor = Boolean(this.levelTimer !== null || this.audioCtx || this.analyser || this.sourceNode)
    if (this.levelTimer !== null) {
      clearInterval(this.levelTimer)
      this.levelTimer = null
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect?.() } catch {}
      this.sourceNode = null
    }
    if (this.analyser) {
      try { this.analyser.disconnect?.() } catch {}
      this.analyser = null
    }
    if (this.audioCtx) {
      const ctx = this.audioCtx
      this.audioCtx = null
      try {
        if (ctx.state !== 'closed' && typeof ctx.close === 'function') {
          Promise.resolve(ctx.close()).catch(() => {})
        }
      } catch {}
    }
    this.levelBuffer = null
    this.silenceDetector = null
    if (emitZero && hadMonitor) this.onLevel(0)
  }

  async startMediaRecorder(opts = {}) {
    const g = G()
    if (!g.navigator?.mediaDevices?.getUserMedia || !g.MediaRecorder) {
      this.onState({ listening: false, engine: 'none', error: 'Microphone capture is not supported in this browser.' })
      return false
    }
    const session = ++this._session
    this._stopReason = null
    this.bindLifecycle()
    let stream = null
    try {
      stream = await g.navigator.mediaDevices.getUserMedia({ audio: true })
      if (session !== this._session) {
        for (const t of stream.getTracks?.() ?? []) { try { t.stop() } catch {} }
        return false
      }
      this.stream = stream
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4']
        .find(t => g.MediaRecorder.isTypeSupported?.(t)) ?? ''
      const rec = mime ? new g.MediaRecorder(stream, { mimeType: mime }) : new g.MediaRecorder(stream)
      this.recorder = rec
      this.chunks = []
      this.listening = true
      this.mode = 'recorder'
      this.startLevelMonitor(stream, opts)
      this.onState({ listening: true, engine: 'media_recorder' })

      rec.ondataavailable = e => { if (e?.data && e.data.size > 0) this.chunks.push(e.data) }
      rec.onerror = e => {
        this.cleanupRecorder()
        this.onState({ listening: false, engine: 'media_recorder', error: e?.error?.message ?? e?.message ?? 'Recording error' })
      }
      rec.onstop = async () => {
        const chunks = this.chunks
        const mimeType = rec.mimeType || 'audio/webm'
        const reason = this._stopReason
        this._stopReason = null
        this.cleanupRecorder()
        const blob = new Blob(chunks, { type: mimeType })
        if (blob.size > 0) await this.uploadForTranscription(blob)
        this.onState({ listening: false, engine: 'media_recorder', ...(reason ? { reason } : {}) })
      }
      rec.start(250)
      return true
    } catch (e) {
      if (stream && stream !== this.stream) {
        for (const t of stream.getTracks?.() ?? []) { try { t.stop() } catch {} }
      }
      this.cleanupRecorder()
      this.onState({ listening: false, engine: 'media_recorder', error: e?.message ?? 'Microphone permission denied' })
      return false
    }
  }

  async uploadForTranscription(blob) {
    this.onState({ listening: false, transcribing: true, engine: 'whisper' })
    try {
      const lang = encodeURIComponent(this.language || 'en')
      const r = await fetch(this.endpoint(`/api/audio/transcribe?language=${lang}`), {
        method: 'POST',
        headers: this.headers({ 'Content-Type': blob.type || 'audio/webm' }),
        body: blob,
      })
      const data = await r.json().catch(() => ({}))
      if (data?.ok && data.text) {
        this.onTranscript(data.text.trim())
      } else {
        this.onState({ listening: false, transcribing: false, engine: 'whisper', error: data?.message ?? 'Local STT unavailable' })
      }
    } catch (e) {
      this.onState({ listening: false, transcribing: false, engine: 'whisper', error: e?.message ?? 'Transcription request failed' })
    }
  }

  stop() {
    if (!this.listening) {
      this._session++
      if (this.stream || this.audioCtx || this.recorder) this.cleanupRecorder()
      return
    }
    if (this.mode === 'webspeech' && this.recognition) {
      try { this.recognition.stop() } catch { this.cleanupWebSpeech() }
    } else if (this.mode === 'recorder') {
      this.stopLevelMonitor(true)
      if (this.recorder && this.recorder.state !== 'inactive') {
        try { this.recorder.stop() } catch { this.cleanupRecorder() }
      } else {
        this.cleanupRecorder()
      }
    }
  }

  toggle(opts = {}) {
    if (this.listening) { this.stop(); return false }
    this.start(opts)
    return true
  }

  cleanupWebSpeech() {
    const rec = this.recognition
    this.recognition = null
    if (rec) {
      rec.onstart = null
      rec.onresult = null
      rec.onerror = null
      rec.onend = null
    }
    this.listening = false
    this.mode = 'none'
    this.unbindLifecycle()
  }

  cleanupRecorder() {
    this.stopLevelMonitor(true)
    const rec = this.recorder
    this.recorder = null
    if (rec) {
      rec.ondataavailable = null
      rec.onstop = null
      rec.onerror = null
      try { if (rec.state !== 'inactive' && typeof rec.stop === 'function') rec.stop() } catch {}
    }
    const stream = this.stream
    this.stream = null
    if (stream) {
      for (const t of stream.getTracks?.() ?? []) {
        try { t.stop() } catch {}
      }
    }
    this.listening = false
    this.mode = 'none'
    this.chunks = []
    this.unbindLifecycle()
  }

  destroy() {
    this._session++
    if (this.mode === 'webspeech' && this.recognition) {
      const rec = this.recognition
      this.cleanupWebSpeech()
      try { if (typeof rec.abort === 'function') rec.abort(); else rec.stop?.() } catch {}
    } else {
      this.cleanupWebSpeech()
    }
    this.cleanupRecorder()
  }
}
