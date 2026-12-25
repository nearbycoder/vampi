// Voice-to-Vampi dictation engine:
// Primary: browser Web Speech API (SpeechRecognition / webkitSpeechRecognition) with live interim results.
// Fallback: MediaRecorder capture uploaded to POST /api/audio/transcribe (local whisper.cpp bridge).

const SpeechRec = () => self.SpeechRecognition || self.webkitSpeechRecognition || null

export class VoiceInput {
  constructor(opts = {}) {
    this.getAuth = opts.getAuth ?? (() => ({ origin: location.origin, token: '' }))
    this.onInterim = opts.onInterim ?? (() => {})
    this.onTranscript = opts.onTranscript ?? (() => {})
    this.onState = opts.onState ?? (() => {})
    this.listening = false
    this.mode = 'none'
    this.recognition = null
    this.recorder = null
    this.stream = null
    this.chunks = []
    this.finalText = ''
    this.language = 'en'
  }

  isListening() { return this.listening }

  endpoint(path) {
    const { origin } = this.getAuth() ?? {}
    return (origin || location.origin).replace(/\/$/, '') + path
  }

  headers(extra = {}) {
    const { token } = this.getAuth() ?? {}
    return { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra }
  }

  async start(opts = {}) {
    if (this.listening) return true
    this.language = opts.language ?? navigator.language?.split('-')[0] ?? 'en'
    this.finalText = ''
    const Rec = !opts.preferLocal ? SpeechRec() : null
    if (Rec) {
      return this.startWebSpeech(Rec, opts)
    }
    return this.startMediaRecorder(opts)
  }

  startWebSpeech(Rec, opts) {
    try {
      const rec = new Rec()
      rec.lang = opts.language ?? navigator.language ?? 'en-US'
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
      rec.start()
      return true
    } catch {
      return this.startMediaRecorder(opts)
    }
  }

  async startMediaRecorder(opts) {
    if (!navigator.mediaDevices?.getUserMedia || !self.MediaRecorder) {
      this.onState({ listening: false, engine: 'none', error: 'Microphone capture is not supported in this browser.' })
      return false
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => MediaRecorder.isTypeSupported?.(t)) ?? ''
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      this.stream = stream
      this.recorder = rec
      this.chunks = []
      this.listening = true
      this.mode = 'recorder'
      this.onState({ listening: true, engine: 'media_recorder' })

      rec.ondataavailable = e => { if (e.data && e.data.size > 0) this.chunks.push(e.data) }
      rec.onstop = async () => {
        const blob = new Blob(this.chunks, { type: rec.mimeType || 'audio/webm' })
        this.cleanupRecorder()
        if (blob.size > 0) await this.uploadForTranscription(blob)
        this.onState({ listening: false, engine: 'media_recorder' })
      }
      rec.start(250)
      return true
    } catch (e) {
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
    if (!this.listening) return
    if (this.mode === 'webspeech' && this.recognition) {
      try { this.recognition.stop() } catch { this.cleanupWebSpeech() }
    } else if (this.mode === 'recorder' && this.recorder) {
      try { if (this.recorder.state !== 'inactive') this.recorder.stop() } catch { this.cleanupRecorder() }
    }
  }

  toggle(opts = {}) {
    if (this.listening) { this.stop(); return false }
    this.start(opts)
    return true
  }

  cleanupWebSpeech() {
    this.listening = false
    this.mode = 'none'
    this.recognition = null
  }

  cleanupRecorder() {
    this.listening = false
    this.mode = 'none'
    this.recorder = null
    this.chunks = []
    if (this.stream) { for (const t of this.stream.getTracks()) t.stop(); this.stream = null }
  }

  destroy() {
    this.stop()
    this.cleanupWebSpeech()
    this.cleanupRecorder()
  }
}
