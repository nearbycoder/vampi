// WebAudio real-time synthesizer, WAV player, and NeuTTS Mini 1 streaming TTS player
// with synchronized word-level timing callbacks.

const NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function parseNote(note) {
  if (typeof note !== 'string') return null
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(note.trim())
  if (!m) return null
  let semi = NOTE_OFFSETS[m[1].toUpperCase()]
  if (m[2] === '#') semi += 1
  else if (m[2] === 'b') semi -= 1
  const oct = parseInt(m[3], 10)
  const midi = (oct + 1) * 12 + semi
  if (midi < 0 || midi > 127) return null
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export const PRESETS = {
  tick: [
    { at_ms: 0, freq: 1480, freq_end: 820, duration_ms: 28, wave: 'triangle', gain: 0.45, adsr: { attack_ms: 1, decay_ms: 12, sustain: 0.15, release_ms: 15 } },
  ],
  click: [
    { at_ms: 0, freq: 2400, freq_end: 600, duration_ms: 18, wave: 'square', gain: 0.3, adsr: { attack_ms: 0.5, decay_ms: 8, sustain: 0.1, release_ms: 9 } },
    { at_ms: 0, freq: 4200, duration_ms: 12, wave: 'noise', gain: 0.2, adsr: { attack_ms: 0.5, decay_ms: 5, sustain: 0.05, release_ms: 6 } },
  ],
  chime: [
    { at_ms: 0, freq: 523.25, duration_ms: 340, wave: 'sine', gain: 0.4, adsr: { attack_ms: 6, decay_ms: 90, sustain: 0.35, release_ms: 180 } },
    { at_ms: 0, freq: 1046.5, duration_ms: 280, wave: 'triangle', gain: 0.15, adsr: { attack_ms: 4, decay_ms: 70, sustain: 0.2, release_ms: 150 } },
    { at_ms: 70, freq: 659.25, duration_ms: 380, wave: 'sine', gain: 0.38, adsr: { attack_ms: 6, decay_ms: 100, sustain: 0.3, release_ms: 200 } },
  ],
  bell: [
    { at_ms: 0, freq: 880, duration_ms: 620, wave: 'sine', gain: 0.4, adsr: { attack_ms: 2, decay_ms: 180, sustain: 0.25, release_ms: 360 } },
    { at_ms: 0, freq: 2112, duration_ms: 420, wave: 'sine', gain: 0.18, adsr: { attack_ms: 1.5, decay_ms: 120, sustain: 0.12, release_ms: 240 } },
    { at_ms: 0, freq: 3520, duration_ms: 260, wave: 'sine', gain: 0.1, adsr: { attack_ms: 1, decay_ms: 80, sustain: 0.08, release_ms: 140 } },
  ],
  success: [
    { at_ms: 0, freq: 523.25, duration_ms: 160, wave: 'sine', gain: 0.4, adsr: { attack_ms: 5, decay_ms: 40, sustain: 0.5, release_ms: 70 } },
    { at_ms: 110, freq: 659.25, duration_ms: 180, wave: 'sine', gain: 0.4, adsr: { attack_ms: 5, decay_ms: 45, sustain: 0.5, release_ms: 80 } },
    { at_ms: 220, freq: 783.99, duration_ms: 320, wave: 'sine', gain: 0.45, adsr: { attack_ms: 6, decay_ms: 80, sustain: 0.4, release_ms: 180 } },
  ],
  warn: [
    { at_ms: 0, freq: 440, duration_ms: 150, wave: 'sawtooth', gain: 0.3, adsr: { attack_ms: 4, decay_ms: 35, sustain: 0.55, release_ms: 55 } },
    { at_ms: 170, freq: 329.63, duration_ms: 220, wave: 'sawtooth', gain: 0.34, adsr: { attack_ms: 4, decay_ms: 45, sustain: 0.5, release_ms: 90 } },
  ],
  kick: [
    { at_ms: 0, freq: 155, freq_end: 42, duration_ms: 190, wave: 'sine', gain: 0.8, adsr: { attack_ms: 2, decay_ms: 75, sustain: 0.25, release_ms: 90 } },
    { at_ms: 0, freq: 320, freq_end: 70, duration_ms: 24, wave: 'triangle', gain: 0.3, adsr: { attack_ms: 1, decay_ms: 10, sustain: 0.1, release_ms: 12 } },
  ],
  snare: [
    { at_ms: 0, freq: 210, freq_end: 120, duration_ms: 110, wave: 'triangle', gain: 0.45, adsr: { attack_ms: 1, decay_ms: 40, sustain: 0.15, release_ms: 60 } },
    { at_ms: 0, freq: 1800, duration_ms: 150, wave: 'noise', gain: 0.5, adsr: { attack_ms: 1, decay_ms: 65, sustain: 0.1, release_ms: 75 } },
  ],
  hihat: [
    { at_ms: 0, freq: 6500, duration_ms: 55, wave: 'noise', gain: 0.45, adsr: { attack_ms: 0.5, decay_ms: 25, sustain: 0.08, release_ms: 25 } },
  ],
}

function base64ToBytes(b64) {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function concatBytes(chunks) {
  const total = chunks.reduce((n, c) => n + c.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const c of chunks) { out.set(c, off); off += c.length }
  return out
}

export class AudioEngine {
  constructor(opts = {}) {
    this.getAuth = opts.getAuth ?? (() => ({ origin: location.origin, token: '' }))
    this.onWord = opts.onWord ?? (() => {})
    this.onStatus = opts.onStatus ?? (() => {})
    this.ctx = null
    this.noiseBuffer = null
    this.activeSources = new Set()
    this.wordTimers = []
    this.speakAbort = null
    this.activeAudioEl = null
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = self.AudioContext || self.webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    return this.ctx
  }

  getNoiseBuffer(ctx) {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) return this.noiseBuffer
    const len = ctx.sampleRate
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const ch = buf.getChannelData(0)
    let x = 0x9e3779b9
    for (let i = 0; i < len; i++) {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5
      ch[i] = ((x >>> 0) / 0xffffffff) * 2 - 1
    }
    return this.noiseBuffer = buf
  }

  headers(extra = {}) {
    const { token } = this.getAuth() ?? {}
    return { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra }
  }

  endpoint(path) {
    const { origin } = this.getAuth() ?? {}
    const base = (origin || location.origin).replace(/\/$/, '')
    return base + path
  }

  async status() {
    const r = await fetch(this.endpoint('/api/audio/status'), { headers: this.headers(), cache: 'no-store' })
    return r.json()
  }

  async registerVoice({ id, name, transcript, language = 'en', wavBytes, wavBase64 }) {
    let b64 = wavBase64
    if (!b64 && wavBytes) {
      const bytes = wavBytes instanceof Uint8Array ? wavBytes : new Uint8Array(wavBytes)
      let bin = ''
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
      b64 = btoa(bin)
    }
    const r = await fetch(this.endpoint('/api/audio/voices'), {
      method: 'POST',
      headers: this.headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ id, name, transcript, language, wav_base64: b64 }),
    })
    return r.json()
  }

  // Real-time WebAudio synthesis matching packages/audio/synth.blood presets and specs.
  playSound(presetOrSpec) {
    const spec = typeof presetOrSpec === 'string' ? { preset: presetOrSpec } : (presetOrSpec ?? {})
    if (spec.url) return this.playUrl(spec.url)
    if (spec.server) return this.playServerSynth(spec)

    const ctx = this.ensureContext()
    if (!ctx) return this.playServerSynth(spec)

    const now = ctx.currentTime + 0.005
    if (Array.isArray(spec.sequence)) {
      let cursor = 0
      for (const step of spec.sequence) {
        const at = step.at_ms !== undefined ? step.at_ms : (step.delay_ms !== undefined ? cursor + step.delay_ms : cursor)
        if (step.preset && PRESETS[step.preset]) {
          for (const sub of PRESETS[step.preset]) {
            this.scheduleTone(ctx, { ...sub, gain: step.gain !== undefined ? sub.gain * (step.gain / 0.5) : sub.gain }, now + (at + sub.at_ms) / 1000)
          }
          if (step.at_ms === undefined && step.delay_ms === undefined) cursor = at + 160
        } else {
          this.scheduleTone(ctx, step, now + at / 1000)
          if (step.at_ms === undefined && step.delay_ms === undefined) cursor = at + (step.duration_ms ?? 200)
        }
      }
      return
    }
    if (spec.preset) {
      const steps = PRESETS[String(spec.preset).toLowerCase()]
      if (steps) {
        for (const s of steps) this.scheduleTone(ctx, s, now + (s.at_ms ?? 0) / 1000)
        return
      }
      return this.playServerSynth(spec)
    }
    this.scheduleTone(ctx, spec, now)
  }

  scheduleTone(ctx, raw, startTime) {
    const freq = raw.note ? (parseNote(raw.note) ?? 440) : Math.max(20, Math.min(20000, Number(raw.freq) || 440))
    const freqEnd = Number(raw.freq_end) || 0
    const durS = Math.max(0.005, Math.min(15, (Number(raw.duration_ms) || 200) / 1000))
    const wave = String(raw.wave ?? 'sine').toLowerCase()
    const gainPeak = Math.max(0.0001, Math.min(1.0, Number(raw.gain ?? 0.5)))
    const adsr = raw.adsr ?? raw
    const a = Math.max(0.001, (Number(adsr.attack_ms ?? 5)) / 1000)
    const d = Math.max(0.001, (Number(adsr.decay_ms ?? 40)) / 1000)
    const s = Math.max(0.0001, Math.min(1, Number(adsr.sustain ?? 0.7)))
    const r = Math.min(durS * 0.6, Math.max(0.002, (Number(adsr.release_ms ?? 60)) / 1000))

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, startTime)
    env.gain.linearRampToValueAtTime(gainPeak, startTime + Math.min(a, durS * 0.4))
    env.gain.linearRampToValueAtTime(Math.max(0.0001, gainPeak * s), startTime + Math.min(a + d, durS - r))
    env.gain.setValueAtTime(Math.max(0.0001, gainPeak * s), Math.max(startTime + a, startTime + durS - r))
    env.gain.linearRampToValueAtTime(0.0001, startTime + durS)
    env.connect(ctx.destination)

    let src
    if (wave === 'noise' || wave === 'white') {
      src = ctx.createBufferSource()
      src.buffer = this.getNoiseBuffer(ctx)
      src.loop = true
      if (freq >= 3000) {
        const hp = ctx.createBiquadFilter()
        hp.type = 'highpass'
        hp.frequency.setValueAtTime(freq, startTime)
        src.connect(hp); hp.connect(env)
      } else {
        src.connect(env)
      }
    } else {
      src = ctx.createOscillator()
      src.type = wave === 'saw' ? 'sawtooth' : wave === 'tri' ? 'triangle' : (['sine', 'square', 'triangle', 'sawtooth'].includes(wave) ? wave : 'sine')
      src.frequency.setValueAtTime(freq, startTime)
      if (freqEnd > 0) src.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + durS)
      src.connect(env)
    }
    this.activeSources.add(src)
    src.onended = () => { this.activeSources.delete(src); try { env.disconnect() } catch {} }
    src.start(startTime)
    src.stop(startTime + durS + 0.02)
  }

  async playServerSynth(spec) {
    try {
      const r = await fetch(this.endpoint('/api/audio/synth'), {
        method: 'POST',
        headers: this.headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(spec),
      })
      if (!r.ok) return
      await this.playWav(await r.arrayBuffer())
    } catch {}
  }

  async playUrl(url) {
    try {
      const r = await fetch(url, { headers: this.headers() })
      if (!r.ok) return
      await this.playWav(await r.arrayBuffer())
    } catch {}
  }

  async playWav(buffer, words = [], onWord = null) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
    const ctx = this.ensureContext()
    if (ctx) {
      try {
        const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
        const decoded = await ctx.decodeAudioData(copy)
        const src = ctx.createBufferSource()
        src.buffer = decoded
        src.connect(ctx.destination)
        this.activeSources.add(src)
        this.scheduleWordCallbacks(words, onWord)
        await new Promise(done => {
          src.onended = () => { this.activeSources.delete(src); done() }
          src.start(0)
        })
        return
      } catch {}
    }
    // Fallback to HTMLAudioElement
    const blob = new Blob([bytes], { type: 'audio/wav' })
    const url = URL.createObjectURL(blob)
    const el = new Audio(url)
    this.activeAudioEl = el
    this.scheduleWordCallbacks(words, onWord)
    await new Promise(done => {
      el.onended = el.onerror = () => { URL.revokeObjectURL(url); if (this.activeAudioEl === el) this.activeAudioEl = null; done() }
      el.play().catch(done)
    })
  }

  scheduleWordCallbacks(words, onWord) {
    this.clearWordTimers()
    const cb = onWord ?? this.onWord
    if (!Array.isArray(words) || !words.length) return
    words.forEach((w, i) => {
      const id = setTimeout(() => cb(w, i, words), Math.max(0, Number(w.start_ms) || 0))
      this.wordTimers.push(id)
    })
  }

  clearWordTimers() {
    for (const id of this.wordTimers) clearTimeout(id)
    this.wordTimers = []
  }

  // Synthesize speech via NeuTTS Mini 1 (/api/audio/speak SSE or WAV), with browser SpeechSynthesis fallback.
  async speak(text, opts = {}) {
    const clean = String(text ?? '').trim()
    if (!clean) return
    this.stop()
    const abort = new AbortController()
    this.speakAbort = abort
    const onWord = opts.onWord ?? this.onWord
    const wantStream = opts.stream !== false
    try {
      const r = await fetch(this.endpoint('/api/audio/speak'), {
        method: 'POST',
        headers: this.headers({
          'Content-Type': 'application/json',
          Accept: wantStream ? 'text/event-stream' : 'audio/wav',
        }),
        body: JSON.stringify({
          text: clean,
          voice: opts.voice ?? 'default',
          language: opts.language ?? 'en',
          speed: opts.speed ?? 1.0,
          stream: wantStream,
        }),
        signal: abort.signal,
      })
      if (!r.ok) {
        let info = null
        try { info = await r.json() } catch {}
        this.onStatus({ engine: 'neutts-mini-1', state: info?.status ?? 'unavailable', info })
        if (!opts.noFallback) this.speakFallback(clean, opts, onWord)
        return
      }
      const ct = r.headers.get('content-type') ?? ''
      if (ct.includes('text/event-stream') && r.body) {
        const reader = r.body.getReader(), dec = new TextDecoder()
        let buf = '', words = [], chunks = []
        while (true) {
          const { value, done } = await reader.read()
          if (done || abort.signal.aborted) break
          buf += dec.decode(value, { stream: true })
          let sep
          while ((sep = buf.indexOf('\n\n')) >= 0) {
            const rawEvent = buf.slice(0, sep)
            buf = buf.slice(sep + 2)
            let ev = 'message', data = ''
            for (const line of rawEvent.split('\n')) {
              if (line.startsWith('event:')) ev = line.slice(6).trim()
              else if (line.startsWith('data:')) data += line.slice(5).trim()
            }
            if (!data) continue
            const parsed = JSON.parse(data)
            if (ev === 'words' && Array.isArray(parsed.words)) words = parsed.words
            else if (ev === 'chunk' && parsed.data_base64) chunks.push(base64ToBytes(parsed.data_base64))
            else if (ev === 'meta') this.onStatus({ engine: 'neutts-mini-1', state: 'streaming', meta: parsed })
          }
        }
        if (!abort.signal.aborted && chunks.length) {
          await this.playWav(concatBytes(chunks), words, onWord)
          this.onStatus({ engine: 'neutts-mini-1', state: 'idle' })
        }
        return
      }
      let words = []
      const hdr = r.headers.get('x-audio-timings')
      if (hdr) try { words = JSON.parse(hdr) } catch {}
      const bytes = new Uint8Array(await r.arrayBuffer())
      if (!abort.signal.aborted) await this.playWav(bytes, words, onWord)
    } catch (e) {
      if (abort.signal.aborted) return
      if (!opts.noFallback) this.speakFallback(clean, opts, onWord)
    } finally {
      if (this.speakAbort === abort) this.speakAbort = null
    }
  }

  speakFallback(text, opts, onWord) {
    if (!self.speechSynthesis) return
    try {
      self.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = opts.language ?? 'en'
      if (opts.speed) u.rate = Math.max(0.5, Math.min(2.0, Number(opts.speed)))
      u.onboundary = e => {
        if (e.name === 'word') {
          const rest = text.slice(e.charIndex)
          const word = rest.split(/\s+/)[0] ?? ''
          onWord?.({ word, start_ms: Math.round(e.elapsedTime ?? 0), end_ms: Math.round((e.elapsedTime ?? 0) + 150) })
        }
      }
      self.speechSynthesis.speak(u)
    } catch {}
  }

  stop() {
    this.clearWordTimers()
    if (this.speakAbort) { this.speakAbort.abort(); this.speakAbort = null }
    for (const s of this.activeSources) { try { s.stop() } catch {} }
    this.activeSources.clear()
    if (this.activeAudioEl) { try { this.activeAudioEl.pause() } catch {}; this.activeAudioEl = null }
    try { self.speechSynthesis?.cancel() } catch {}
  }
}
