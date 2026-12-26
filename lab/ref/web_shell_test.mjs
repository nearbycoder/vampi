#!/usr/bin/env node
// Unit tests for apps/web/shell/{voice.js,camera.js,keeper.js}:
//   - Syntax checks (`node --check`)
//   - voice.js: RMS level math, SilenceDetector state machine, live AnalyserNode monitoring,
//               silence auto-stop, and guaranteed MediaStream track + AudioContext teardown
//   - camera.js: EAN-13/UPC-A scanline decoder, Sobel document edge detection,
//                facingMode/torch state, keyboard shortcuts (Escape/Space/Enter),
//                and guaranteed track cleanup on cancel / visibilitychange / pagehide
//   - keeper.js: font allow-list, bounded 64-font cache pruning, !got.ok no-cache guard,
//                offline navigation fallback, and activate cache cleanup

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

import { VoiceInput, SilenceDetector, computeRmsLevel } from '../../apps/web/shell/voice.js'
import {
  CameraSession,
  decodeEan13Scanline,
  detectDocumentBounds,
  nextFacingMode,
  getTrackTorchSupport,
  openScanner,
} from '../../apps/web/shell/camera.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '../..')

let passed = 0
const tests = []
const test = (name, fn) => tests.push({ name, fn })

// ---------------------------------------------------------------------------
// Helpers & Mocks
// ---------------------------------------------------------------------------

function makeEventTarget() {
  const listeners = new Map()
  return {
    listeners,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn)
    },
    dispatchEvent(type, event = {}) {
      for (const fn of [...(listeners.get(type) ?? [])]) fn(event)
    },
    listenerCount(type) {
      return listeners.get(type)?.size ?? 0
    },
  }
}

function makeMockStream({ kind = 'audio', torch = false, failTorch = false } = {}) {
  const applied = []
  let stopped = 0
  const track = {
    kind,
    readyState: 'live',
    get stopped() { return stopped },
    get applied() { return applied },
    stop() {
      stopped++
      this.readyState = 'ended'
    },
    getCapabilities() {
      return torch ? { torch: true } : {}
    },
    async applyConstraints(c) {
      if (failTorch) throw new Error('Torch constraint rejected')
      applied.push(c)
    },
  }
  const stream = {
    track,
    getTracks() { return [track] },
    getVideoTracks() { return kind === 'video' ? [track] : [] },
    getAudioTracks() { return kind === 'audio' ? [track] : [] },
  }
  return stream
}

function withPatchedGlobals(patches, fn) {
  const saved = new Map()
  for (const [key, value] of Object.entries(patches)) {
    const desc = Object.getOwnPropertyDescriptor(globalThis, key)
    saved.set(key, desc)
    if (value === undefined) {
      delete globalThis[key]
    } else {
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
    }
  }
  const restore = () => {
    for (const [key, desc] of saved.entries()) {
      if (desc) Object.defineProperty(globalThis, key, desc)
      else delete globalThis[key]
    }
  }
  try {
    const res = fn()
    if (res && typeof res.then === 'function') {
      return res.finally(restore)
    }
    restore()
    return res
  } catch (err) {
    restore()
    throw err
  }
}

// Synthesize a clean EAN-13 scanline (13 digits, first digit '0' encodes UPC-A).
function synthesizeEan13Scanline(code13, pxPerModule = 4, quietPx = 24) {
  const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
  const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111']
  const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100']
  const EAN_FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
  const first = Number(code13[0])
  const parity = EAN_FIRST[first]
  let bits = '101'
  for (let i = 0; i < 6; i++) {
    const d = Number(code13[1 + i])
    bits += parity[i] === 'L' ? EAN_L[d] : EAN_G[d]
  }
  bits += '01010'
  for (let i = 0; i < 6; i++) {
    bits += EAN_R[Number(code13[7 + i])]
  }
  bits += '101'
  assert.equal(bits.length, 95)
  const width = quietPx * 2 + 95 * pxPerModule
  const gray = new Uint8Array(width)
  gray.fill(240)
  for (let b = 0; b < 95; b++) {
    const val = bits[b] === '1' ? 15 : 240
    const start = quietPx + b * pxPerModule
    for (let p = 0; p < pxPerModule; p++) gray[start + p] = val
  }
  return { gray, width }
}

function makeMockElement(tagName) {
  const attrs = new Map()
  const children = []
  const el = {
    tagName: tagName.toUpperCase(),
    style: { cssText: '' },
    dataset: {},
    hidden: false,
    textContent: '',
    value: '',
    readyState: 0,
    videoWidth: 1280,
    videoHeight: 720,
    width: 0,
    height: 0,
    children,
    parent: null,
    clicked: 0,
    removed: false,
    srcObject: null,
    setAttribute(k, v) { attrs.set(k, String(v)) },
    getAttribute(k) { return attrs.get(k) ?? null },
    append(...nodes) {
      for (const n of nodes) {
        if (!n) continue
        n.parent = el
        children.push(n)
      }
    },
    appendChild(n) {
      n.parent = el
      children.push(n)
      return n
    },
    remove() {
      el.removed = true
      if (el.parent) {
        const idx = el.parent.children.indexOf(el)
        if (idx >= 0) el.parent.children.splice(idx, 1)
      }
    },
    click() {
      el.clicked++
      if (typeof el.onclick === 'function') return el.onclick()
    },
    async play() {
      el.readyState = 4
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 640, height: 360 }
    },
    getContext() {
      return {
        drawImage() {},
        clearRect() {},
        strokeRect() {},
        getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
        putImageData() {},
      }
    },
    toDataURL() {
      return 'data:image/jpeg;base64,AAAA'
    },
  }
  return el
}

function findElements(root, pred, out = []) {
  if (pred(root)) out.push(root)
  for (const child of root.children ?? []) findElements(child, pred, out)
  return out
}

// ---------------------------------------------------------------------------
// 1. Syntax Verification
// ---------------------------------------------------------------------------

test('syntax: node --check passes for voice.js, camera.js, and keeper.js', () => {
  for (const rel of ['apps/web/shell/voice.js', 'apps/web/shell/camera.js', 'apps/web/shell/keeper.js']) {
    execFileSync(process.execPath, ['--check', resolve(ROOT, rel)], { stdio: 'pipe' })
  }
})

// ---------------------------------------------------------------------------
// 2. voice.js Tests
// ---------------------------------------------------------------------------

test('voice.js: computeRmsLevel handles Float32Array, Uint8Array, silence, clipping, and invalid inputs', () => {
  assert.equal(computeRmsLevel(null), 0)
  assert.equal(computeRmsLevel(new Float32Array(0)), 0)
  assert.equal(computeRmsLevel(new Float32Array(128)), 0)

  const half = new Float32Array(64).fill(0.5)
  assert.ok(Math.abs(computeRmsLevel(half) - 0.5) < 1e-6)

  const sine = new Float32Array(1024)
  for (let i = 0; i < sine.length; i++) sine[i] = Math.sin((2 * Math.PI * i) / 64)
  assert.ok(Math.abs(computeRmsLevel(sine) - Math.SQRT1_2) < 1e-3)

  const hot = new Float32Array([2.5, -3.0, Number.NaN, 2.0])
  assert.equal(computeRmsLevel(hot), 1)

  const byteSilent = new Uint8Array(64).fill(128)
  assert.equal(computeRmsLevel(byteSilent), 0)

  const byteHalf = new Uint8Array(64).fill(192) // (192-128)/128 = 0.5
  assert.ok(Math.abs(computeRmsLevel(byteHalf) - 0.5) < 1e-6)

  const byteFull = new Uint8Array(64)
  for (let i = 0; i < 64; i++) byteFull[i] = i % 2 === 0 ? 0 : 255
  assert.ok(computeRmsLevel(byteFull) > 0.99 && computeRmsLevel(byteFull) <= 1)
})

test('voice.js: SilenceDetector waits for speech, resets on resumed speech, and stops after silenceMs', () => {
  const off = new SilenceDetector({ silenceMs: 0 })
  assert.equal(off.enabled, false)
  assert.equal(off.update(0.5, 0).shouldStop, false)
  assert.equal(off.update(0.0, 5000).shouldStop, false)

  const def = new SilenceDetector({ silenceMs: true })
  assert.equal(def.enabled, true)
  assert.equal(def.silenceMs, 2500)

  const sd = new SilenceDetector({ silenceMs: 2500, threshold: 0.05 })
  // Leading silence before speech must NOT trigger auto-stop.
  assert.deepEqual(sd.update(0.0, 0), { speechStarted: false, silentFor: 0, shouldStop: false })
  assert.deepEqual(sd.update(0.01, 10000), { speechStarted: false, silentFor: 0, shouldStop: false })

  // Speech starts.
  assert.deepEqual(sd.update(0.2, 10100), { speechStarted: true, silentFor: 0, shouldStop: false })

  // Short pause (< 2500ms) does not stop.
  assert.deepEqual(sd.update(0.01, 10200), { speechStarted: true, silentFor: 0, shouldStop: false })
  assert.deepEqual(sd.update(0.01, 12000), { speechStarted: true, silentFor: 1800, shouldStop: false })

  // Resumed speech resets silence timer.
  assert.deepEqual(sd.update(0.15, 12100), { speechStarted: true, silentFor: 0, shouldStop: false })
  assert.deepEqual(sd.update(0.01, 12200), { speechStarted: true, silentFor: 0, shouldStop: false })
  assert.deepEqual(sd.update(0.01, 14699), { speechStarted: true, silentFor: 2499, shouldStop: false })

  // Reaching 2500ms triggers stop exactly once.
  assert.deepEqual(sd.update(0.01, 14700), { speechStarted: true, silentFor: 2500, shouldStop: true })
  assert.equal(sd.update(0.0, 16000).shouldStop, false)
})

test('voice.js: live RMS monitoring via AnalyserNode, silence auto-stop, and track + AudioContext cleanup', async () => {
  const docTarget = makeEventTarget()
  const winTarget = makeEventTarget()
  const mockDoc = {
    visibilityState: 'visible',
    addEventListener: docTarget.addEventListener,
    removeEventListener: docTarget.removeEventListener,
  }

  let currentSampleVal = 0
  let clock = 1000
  let audioCtxClosed = 0
  let sourceDisconnected = 0
  let analyserDisconnected = 0
  const stream = makeMockStream({ kind: 'audio' })

  class MockAudioContext {
    constructor() { this.state = 'running' }
    createMediaStreamSource() {
      return {
        connect() {},
        disconnect() { sourceDisconnected++ },
      }
    }
    createAnalyser() {
      return {
        fftSize: 1024,
        disconnect() { analyserDisconnected++ },
        getFloatTimeDomainData(buf) { buf.fill(currentSampleVal) },
      }
    }
    async close() {
      audioCtxClosed++
      this.state = 'closed'
    }
  }

  class MockMediaRecorder {
    static isTypeSupported() { return true }
    constructor(_stream, opts) {
      this.mimeType = opts?.mimeType ?? 'audio/webm'
      this.state = 'inactive'
    }
    start() {
      this.state = 'recording'
      this.ondataavailable?.({ data: new Blob(['hello'], { type: this.mimeType }) })
    }
    stop() {
      if (this.state === 'inactive') return
      this.state = 'inactive'
      this.onstop?.()
    }
  }

  const levels = []
  const states = []
  const transcripts = []

  await withPatchedGlobals({
    self: undefined,
    location: { origin: 'https://vampi.test' },
    document: mockDoc,
    navigator: { language: 'en-US', mediaDevices: { async getUserMedia() { return stream } } },
    addEventListener: winTarget.addEventListener,
    removeEventListener: winTarget.removeEventListener,
    AudioContext: MockAudioContext,
    MediaRecorder: MockMediaRecorder,
    SpeechRecognition: undefined,
    webkitSpeechRecognition: undefined,
    fetch: async () => ({ async json() { return { ok: true, text: 'auto stopped transcript' } } }),
  }, async () => {
    const voice = new VoiceInput({
      onLevel: lvl => levels.push(lvl),
      onState: st => states.push(st),
      onTranscript: txt => transcripts.push(txt),
      silenceMs: 2500,
      silenceThreshold: 0.05,
      levelIntervalMs: 10000, // drive sampleLevel deterministically
      now: () => clock,
    })

    const started = await voice.start({ preferLocal: true })
    assert.equal(started, true)
    assert.equal(voice.isListening(), true)
    assert.equal(docTarget.listenerCount('visibilitychange'), 1)
    assert.equal(winTarget.listenerCount('pagehide'), 1)

    // Sample speech -> RMS ~ 0.4
    currentSampleVal = 0.4
    const lvl1 = voice.sampleLevel()
    assert.ok(Math.abs(lvl1 - 0.4) < 1e-6)
    assert.equal(voice.isListening(), true)

    // Sample silence for 1s -> still listening
    currentSampleVal = 0
    clock += 100
    voice.sampleLevel()
    clock += 1000
    voice.sampleLevel()
    assert.equal(voice.isListening(), true)

    // Cross 2500ms of silence -> auto-stop fires!
    clock += 1500
    voice.sampleLevel()

    // Wait microtasks for async rec.onstop -> uploadForTranscription
    await new Promise(r => setTimeout(r, 10))

    assert.equal(voice.isListening(), false)
    assert.equal(stream.track.stopped, 1, 'audio track must be stopped')
    assert.equal(audioCtxClosed, 1, 'AudioContext must be closed')
    assert.equal(sourceDisconnected, 1)
    assert.equal(analyserDisconnected, 1)
    assert.equal(levels.at(-1), 0, 'level must reset to 0 on stop')
    assert.deepEqual(transcripts, ['auto stopped transcript'])
    assert.equal(docTarget.listenerCount('visibilitychange'), 0, 'visibilitychange listener must be removed')
    assert.equal(winTarget.listenerCount('pagehide'), 0, 'pagehide listener must be removed')
    assert.equal(states.at(-1)?.reason, 'silence')
  })
})

test('voice.js: guaranteed track & AudioContext teardown on visibility loss, pagehide, error, and pending race', async () => {
  const docTarget = makeEventTarget()
  const winTarget = makeEventTarget()
  const mockDoc = {
    visibilityState: 'visible',
    addEventListener: docTarget.addEventListener,
    removeEventListener: docTarget.removeEventListener,
  }

  let audioCtxCloses = 0
  class MockAudioContext {
    constructor() { this.state = 'running' }
    createMediaStreamSource() { return { connect() {}, disconnect() {} } }
    createAnalyser() { return { fftSize: 512, disconnect() {}, getFloatTimeDomainData() {} } }
    async close() { audioCtxCloses++; this.state = 'closed' }
  }

  let activeRecorder = null
  class MockMediaRecorder {
    static isTypeSupported() { return true }
    constructor() { this.state = 'inactive'; activeRecorder = this }
    start() { this.state = 'recording' }
    stop() { this.state = 'inactive' } // intentionally does NOT invoke onstop to test immediate teardown
  }

  let nextStream = null
  await withPatchedGlobals({
    self: undefined,
    location: { origin: 'https://vampi.test' },
    document: mockDoc,
    navigator: { language: 'en-US', mediaDevices: { async getUserMedia() { return nextStream } } },
    addEventListener: winTarget.addEventListener,
    removeEventListener: winTarget.removeEventListener,
    AudioContext: MockAudioContext,
    MediaRecorder: MockMediaRecorder,
    SpeechRecognition: undefined,
    webkitSpeechRecognition: undefined,
  }, async () => {
    // 1. visibilitychange -> hidden
    const states1 = []
    const levels1 = []
    const s1 = makeMockStream({ kind: 'audio' })
    nextStream = s1
    const v1 = new VoiceInput({ onState: s => states1.push(s), onLevel: l => levels1.push(l), levelIntervalMs: 10000 })
    assert.equal(await v1.start({ preferLocal: true }), true)
    mockDoc.visibilityState = 'hidden'
    docTarget.dispatchEvent('visibilitychange')
    assert.equal(v1.isListening(), false)
    assert.equal(s1.track.stopped, 1)
    assert.equal(audioCtxCloses, 1)
    assert.equal(levels1.at(-1), 0)
    assert.equal(states1.at(-1)?.reason, 'visibility')
    assert.equal(docTarget.listenerCount('visibilitychange'), 0)

    // 2. pagehide
    mockDoc.visibilityState = 'visible'
    const s2 = makeMockStream({ kind: 'audio' })
    nextStream = s2
    const v2 = new VoiceInput({ levelIntervalMs: 10000 })
    assert.equal(await v2.start({ preferLocal: true }), true)
    winTarget.dispatchEvent('pagehide')
    assert.equal(v2.isListening(), false)
    assert.equal(s2.track.stopped, 1)
    assert.equal(audioCtxCloses, 2)

    // 3. recorder onerror
    const s3 = makeMockStream({ kind: 'audio' })
    nextStream = s3
    const states3 = []
    const v3 = new VoiceInput({ onState: s => states3.push(s), levelIntervalMs: 10000 })
    assert.equal(await v3.start({ preferLocal: true }), true)
    activeRecorder.onerror({ error: { message: 'hardware fault' } })
    assert.equal(v3.isListening(), false)
    assert.equal(s3.track.stopped, 1)
    assert.equal(audioCtxCloses, 3)
    assert.equal(states3.at(-1)?.error, 'hardware fault')

    // 4. race condition: destroy() while getUserMedia is still resolving
    let resolveGUM
    const pendingStream = makeMockStream({ kind: 'audio' })
    globalThis.navigator.mediaDevices.getUserMedia = () => new Promise(r => { resolveGUM = r })
    const v4 = new VoiceInput({ levelIntervalMs: 10000 })
    const startPromise = v4.start({ preferLocal: true })
    v4.destroy()
    resolveGUM(pendingStream)
    const ok = await startPromise
    assert.equal(ok, false)
    assert.equal(pendingStream.track.stopped, 1, 'late-arriving mic stream must be stopped immediately')
  })
})

// ---------------------------------------------------------------------------
// 3. camera.js Tests
// ---------------------------------------------------------------------------

test('camera.js: decodeEan13Scanline decodes EAN-13 & UPC-A and rejects invalid checksums / flat frames', () => {
  const ean = synthesizeEan13Scanline('4006381333931', 4)
  assert.deepEqual(decodeEan13Scanline(ean.gray, ean.width), { value: '4006381333931', format: 'ean_13' })

  const upc = synthesizeEan13Scanline('0036000291452', 5)
  assert.deepEqual(decodeEan13Scanline(upc.gray, upc.width), { value: '036000291452', format: 'upc_a' })

  // Bad checksum (last digit flipped from 1 -> 2)
  const bad = synthesizeEan13Scanline('4006381333932', 4)
  assert.equal(decodeEan13Scanline(bad.gray, bad.width), null)

  // Low contrast / flat image
  const flat = new Uint8Array(400).fill(120)
  assert.equal(decodeEan13Scanline(flat, flat.length), null)
})

test('camera.js: detectDocumentBounds finds cropped document rectangle via Sobel edges and rejects blank frames', () => {
  const width = 280, height = 200
  const data = new Uint8ClampedArray(width * height * 4)
  // Dark tabletop background
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 25; data[i + 1] = 25; data[i + 2] = 25; data[i + 3] = 255
  }
  // Bright white document sheet at x: [56..224] (0.20..0.80), y: [30..170] (0.15..0.85)
  for (let y = 30; y < 170; y++) {
    for (let x = 56; x < 224; x++) {
      const p = (y * width + x) * 4
      data[p] = 240; data[p + 1] = 240; data[p + 2] = 240
    }
  }
  const bounds = detectDocumentBounds({ data, width, height })
  assert.ok(bounds, 'expected document bounds to be detected')
  assert.ok(Math.abs(bounds.x - 0.20) < 0.03, `expected x≈0.20, got ${bounds.x}`)
  assert.ok(Math.abs(bounds.y - 0.15) < 0.03, `expected y≈0.15, got ${bounds.y}`)
  assert.ok(Math.abs(bounds.w - 0.60) < 0.04, `expected w≈0.60, got ${bounds.w}`)
  assert.ok(Math.abs(bounds.h - 0.70) < 0.04, `expected h≈0.70, got ${bounds.h}`)

  // Uniform blank frame -> null
  const blank = new Uint8ClampedArray(width * height * 4).fill(128)
  assert.equal(detectDocumentBounds({ data: blank, width, height }), null)
})

test('camera.js: CameraSession facingMode toggle, torch capability & constraints, and guaranteed track cleanup', async () => {
  assert.equal(nextFacingMode('environment'), 'user')
  assert.equal(nextFacingMode('user'), 'environment')

  const requestedConstraints = []
  const createdStreams = []

  const session = new CameraSession({
    getUserMedia: async constraints => {
      requestedConstraints.push(constraints)
      const facing = constraints?.video?.facingMode?.ideal ?? 'environment'
      // Rear camera supports torch; front camera does not.
      const stream = makeMockStream({ kind: 'video', torch: facing === 'environment' })
      createdStreams.push(stream)
      return stream
    },
  })

  // Start rear camera -> torch supported
  const s1 = await session.start()
  assert.equal(session.facingMode, 'environment')
  assert.equal(requestedConstraints[0].video.facingMode.ideal, 'environment')
  assert.equal(getTrackTorchSupport(s1), true)
  assert.equal(session.torchSupported, true)
  assert.equal(session.torchOn, false)

  // Toggle torch on & off
  assert.equal(await session.toggleTorch(), true)
  assert.equal(session.torchOn, true)
  assert.deepEqual(s1.track.applied.at(-1), { advanced: [{ torch: true }] })

  // Flip to front camera -> turns off torch, stops rear track, torch unsupported on front
  const s2 = await session.flip()
  assert.equal(session.facingMode, 'user')
  assert.equal(requestedConstraints[1].video.facingMode.ideal, 'user')
  assert.equal(s1.track.stopped, 1, 'rear track must be stopped on flip')
  assert.deepEqual(s1.track.applied.at(-1), { advanced: [{ torch: false }] })
  assert.equal(session.torchSupported, false)
  assert.equal(session.torchOn, false)
  assert.equal(await session.toggleTorch(), false, 'toggleTorch must no-op when unsupported')
  assert.equal(s2.track.applied.length, 0)

  // Stop session -> stops front track
  session.stop()
  assert.equal(s2.track.stopped, 1)
  assert.equal(session.stream, null)

  // Race test: stop() called while getUserMedia is pending stops late-arriving stream
  let resolveLate
  const lateStream = makeMockStream({ kind: 'video', torch: true })
  const raceSession = new CameraSession({
    getUserMedia: () => new Promise(r => { resolveLate = r }),
  })
  const p = raceSession.start('environment')
  raceSession.stop()
  resolveLate(lateStream)
  const out = await p
  assert.equal(out, null)
  assert.equal(lateStream.track.stopped, 1, 'late-arriving camera stream must be stopped immediately')

  // OverconstrainedError fallback to { video: true, audio: false }
  let fallbackCalls = 0
  const fallbackStream = makeMockStream({ kind: 'video' })
  const fbSession = new CameraSession({
    getUserMedia: async c => {
      fallbackCalls++
      if (fallbackCalls === 1) {
        const err = new Error('overconstrained')
        err.name = 'OverconstrainedError'
        throw err
      }
      assert.deepEqual(c, { video: true, audio: false })
      return fallbackStream
    },
  })
  assert.equal(await fbSession.start('environment'), fallbackStream)
  fbSession.stop()
  assert.equal(fallbackStream.track.stopped, 1)
})

test('camera.js: openScanner handles Escape, Space/Enter capture, Flip/Torch UI, and visibilitychange/pagehide cleanup', async () => {
  async function runScannerScenario(mode, scenarioFn, { torch = true } = {}) {
    const docTarget = makeEventTarget()
    const winTarget = makeEventTarget()
    const body = makeMockElement('body')
    const mockDoc = {
      body,
      visibilityState: 'visible',
      createElement: tag => makeMockElement(tag),
      addEventListener: docTarget.addEventListener,
      removeEventListener: docTarget.removeEventListener,
    }
    const streams = []
    const getUserMedia = async constraints => {
      const facing = constraints?.video?.facingMode?.ideal ?? 'environment'
      const s = makeMockStream({ kind: 'video', torch: torch && facing === 'environment' })
      streams.push(s)
      return s
    }

    return withPatchedGlobals({
      self: undefined,
      document: mockDoc,
      navigator: { mediaDevices: { getUserMedia } },
      addEventListener: winTarget.addEventListener,
      removeEventListener: winTarget.removeEventListener,
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {},
      BarcodeDetector: undefined,
    }, async () => {
      const promise = openScanner(mode)
      // Wait for createBarcodeDetector + startCamera microtasks
      await new Promise(r => setTimeout(r, 15))
      const overlay = body.children[0]
      assert.ok(overlay, 'scanner overlay must be mounted')
      const result = await scenarioFn({ promise, overlay, streams, docTarget, winTarget, mockDoc })
      assert.equal(overlay.removed, true, 'overlay must be removed on finish')
      assert.equal(winTarget.listenerCount('keydown'), 0, 'keydown listener must be cleaned up')
      assert.equal(docTarget.listenerCount('visibilitychange'), 0, 'visibilitychange listener must be cleaned up')
      assert.equal(winTarget.listenerCount('pagehide'), 0, 'pagehide listener must be cleaned up')
      for (const s of streams) {
        assert.ok(s.track.stopped >= 1, 'every acquired camera track must be stopped')
      }
      return result
    })
  }

  // 1. Escape cancels & stops tracks
  const escRes = await runScannerScenario('photo', async ({ promise, winTarget }) => {
    let prevented = false
    winTarget.dispatchEvent('keydown', { key: 'Escape', preventDefault() { prevented = true } })
    const res = await promise
    assert.equal(prevented, true)
    return res
  })
  assert.deepEqual(escRes, { mode: 'photo', cancelled: true })

  // 2. Space captures frame & stops tracks
  const spaceRes = await runScannerScenario('photo', async ({ promise, winTarget }) => {
    let prevented = false
    winTarget.dispatchEvent('keydown', { key: ' ', code: 'Space', preventDefault() { prevented = true } })
    const res = await promise
    assert.equal(prevented, true)
    return res
  })
  assert.equal(spaceRes.mode, 'photo')
  assert.equal(spaceRes.mime, 'image/jpeg')
  assert.ok(spaceRes.dataUrl.startsWith('data:image/jpeg;base64,'))

  // 3. Enter captures frame & stops tracks, while Torch & Flip controls work
  const enterRes = await runScannerScenario('photo', async ({ promise, overlay, streams, winTarget }) => {
    const buttons = findElements(overlay, el => el.tagName === 'BUTTON')
    const torchBtn = buttons.find(b => b.textContent.startsWith('Torch'))
    const flipBtn = buttons.find(b => b.textContent.startsWith('Flip'))
    assert.ok(torchBtn && !torchBtn.hidden, 'torch button should be visible when rear camera supports torch')
    assert.equal(flipBtn.dataset.facingMode, 'environment')

    // Toggle torch on
    await torchBtn.click()
    assert.equal(torchBtn.getAttribute('aria-pressed'), 'true')
    assert.deepEqual(streams[0].track.applied.at(-1), { advanced: [{ torch: true }] })

    // Flip to front camera -> rear stopped, torch hidden
    flipBtn.click()
    await new Promise(r => setTimeout(r, 15))
    assert.equal(flipBtn.dataset.facingMode, 'user')
    assert.equal(streams[0].track.stopped, 1)
    assert.equal(torchBtn.hidden, true)

    // Press Enter to capture
    winTarget.dispatchEvent('keydown', { key: 'Enter', preventDefault() {} })
    return promise
  })
  assert.equal(enterRes.mode, 'photo')

  // 4. Space inside barcode manualInput must NOT trigger capture
  const manualRes = await runScannerScenario('barcode', async ({ promise, overlay, winTarget }) => {
    const input = findElements(overlay, el => el.tagName === 'INPUT' && el.type === 'text')[0]
    assert.ok(input, 'manual barcode input should exist')
    let prevented = false
    winTarget.dispatchEvent('keydown', { key: ' ', code: 'Space', target: input, preventDefault() { prevented = true } })
    assert.equal(prevented, false, 'Space inside text input must not be intercepted')
    // Now Escape to close cleanly
    winTarget.dispatchEvent('keydown', { key: 'Escape', preventDefault() {} })
    return promise
  })
  assert.equal(manualRes.cancelled, true)

  // 5. visibilitychange -> hidden stops tracks & cancels
  const visRes = await runScannerScenario('photo', async ({ promise, docTarget, mockDoc }) => {
    mockDoc.visibilityState = 'hidden'
    docTarget.dispatchEvent('visibilitychange')
    return promise
  })
  assert.equal(visRes.cancelled, true)
  assert.equal(visRes.reason, 'visibility')

  // 6. pagehide stops tracks & cancels
  const hideRes = await runScannerScenario('photo', async ({ promise, winTarget }) => {
    winTarget.dispatchEvent('pagehide')
    return promise
  })
  assert.equal(hideRes.cancelled, true)
  assert.equal(hideRes.reason, 'pagehide')
})

// ---------------------------------------------------------------------------
// 4. keeper.js Tests (vm ServiceWorker Sandbox)
// ---------------------------------------------------------------------------

function createKeeperSandbox({ origin = 'https://vampi.test/', fetchHandler } = {}) {
  const source = readFileSync(resolve(ROOT, 'apps/web/shell/keeper.js'), 'utf8')
  const store = new Map() // cacheName -> Map<fullUrl, Response>
  const listeners = new Map()
  let skippedWaiting = false
  let claimed = false

  const resolveUrl = input => {
    const raw = typeof input === 'string' ? input : input?.url
    return new URL(raw, origin).href
  }

  const openCache = name => {
    if (!store.has(name)) store.set(name, new Map())
    const entries = store.get(name)
    return {
      async match(req) {
        const hit = entries.get(resolveUrl(req))
        return hit ? hit.clone() : undefined
      },
      async put(req, res) {
        const key = resolveUrl(req)
        // Preserve insertion order on update only if new key; delete+set matches Cache Storage replace.
        entries.delete(key)
        entries.set(key, res)
      },
      async delete(req) {
        return entries.delete(resolveUrl(req))
      },
      async keys() {
        return [...entries.keys()].map(url => ({ url }))
      },
      async addAll(reqs) {
        for (const r of reqs) {
          const res = await sandbox.fetch(r)
          if (!res.ok) throw new Error(`addAll failed for ${resolveUrl(r)}: ${res.status}`)
          entries.set(resolveUrl(r), res)
        }
      },
    }
  }

  const caches = {
    async open(name) { return openCache(name) },
    async keys() { return [...store.keys()] },
    async delete(name) { return store.delete(name) },
  }

  class SandboxRequest extends Request {
    constructor(input, init) {
      super(typeof input === 'string' ? new URL(input, origin).href : input, init)
    }
  }

  const sandbox = {
    URL,
    Request: SandboxRequest,
    Response,
    Headers,
    Promise,
    Set,
    Map,
    Array,
    String,
    RegExp,
    location: new URL('keeper.js', origin),
    caches,
    clients: {
      async claim() { claimed = true },
      async matchAll() { return [] },
    },
    skipWaiting() { skippedWaiting = true },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, [])
      listeners.get(type).push(fn)
    },
    async fetch(input) {
      const url = resolveUrl(input)
      if (fetchHandler) return fetchHandler(url, input)
      return new Response(`body:${url}`, { status: 200 })
    },
  }
  sandbox.self = sandbox

  vm.runInNewContext(source, sandbox, { filename: 'apps/web/shell/keeper.js' })

  const dispatchExtendable = async (type, extra = {}) => {
    const waits = []
    const event = {
      ...extra,
      waitUntil(p) { waits.push(Promise.resolve(p)) },
    }
    for (const fn of listeners.get(type) ?? []) fn(event)
    await Promise.all(waits)
    return event
  }

  const dispatchFetch = async (url, { method = 'GET', mode = 'cors' } = {}) => {
    let responsePromise = null
    const waits = []
    const event = {
      request: { url, method, mode },
      respondWith(p) { responsePromise = Promise.resolve(p) },
      waitUntil(p) { waits.push(Promise.resolve(p)) },
    }
    for (const fn of listeners.get('fetch') ?? []) fn(event)
    const response = responsePromise ? await responsePromise : null
    await Promise.all(waits)
    return { handled: responsePromise !== null, response }
  }

  return {
    origin,
    store,
    caches,
    dispatchExtendable,
    dispatchFetch,
    get skippedWaiting() { return skippedWaiting },
    get claimed() { return claimed },
  }
}

test('keeper.js: font allow-list rejects traversal/non-woff2 and bounds cached fonts to max 64', async () => {
  const fetchedUrls = []
  const sw = createKeeperSandbox({
    fetchHandler: async url => {
      fetchedUrls.push(url)
      if (url.endsWith('missing-404.woff2')) return new Response('not found', { status: 404 })
      return new Response('woff2-bytes', { status: 200 })
    },
  })

  // Install populates core shell FILES
  await sw.dispatchExtendable('install')
  assert.equal(sw.skippedWaiting, true)
  const buildCache = sw.store.get('BUILD')
  assert.ok(buildCache.has('https://vampi.test/'), 'shell root ./ must be precached')
  const initialShellCount = buildCache.size

  // Send invalid + valid font names via message event
  await sw.dispatchExtendable('message', {
    data: {
      fonts: [
        '../client.js',
        'sub/nested.woff2',
        'evil.js',
        'inter-400.woff2',
        'missing-404.woff2',
        'mono_700-ext.woff2?v=2',
        123,
      ],
    },
  })

  assert.equal(buildCache.has('https://vampi.test/fonts/inter-400.woff2'), true)
  assert.equal(buildCache.has('https://vampi.test/fonts/mono_700-ext.woff2'), true)
  assert.equal(buildCache.has('https://vampi.test/fonts/missing-404.woff2'), false, '!got.ok font must not be cached')
  assert.equal(fetchedUrls.some(u => u.includes('evil.js') || u.includes('nested.woff2')), false)

  // Now cache 75 distinct fonts via message + 5 more via fetch -> total cached fonts must stay <= 64!
  const batch = Array.from({ length: 75 }, (_, i) => `font-${String(i).padStart(3, '0')}.woff2`)
  await sw.dispatchExtendable('message', { data: { fonts: batch } })

  for (let i = 75; i < 80; i++) {
    const res = await sw.dispatchFetch(`https://vampi.test/fonts/font-${String(i).padStart(3, '0')}.woff2`)
    assert.equal(res.handled, true)
    assert.equal(res.response.status, 200)
  }

  const cachedFontKeys = [...buildCache.keys()].filter(u => /\/fonts\/[\w-]+\.woff2$/.test(u))
  assert.equal(cachedFontKeys.length, 64, `expected exactly 64 cached fonts, got ${cachedFontKeys.length}`)
  // Oldest fonts were evicted, newest fonts remain cached
  assert.equal(buildCache.has('https://vampi.test/fonts/inter-400.woff2'), false)
  assert.equal(buildCache.has('https://vampi.test/fonts/font-000.woff2'), false)
  assert.equal(buildCache.has('https://vampi.test/fonts/font-079.woff2'), true)
  assert.equal(buildCache.has('https://vampi.test/fonts/font-016.woff2'), true)
  // Core shell files were NOT evicted by font pruning
  const nonFontKeys = [...buildCache.keys()].filter(u => !/\/fonts\/[\w-]+\.woff2$/.test(u))
  assert.equal(nonFontKeys.length, initialShellCount, 'shell FILES must never be pruned by font cap')
})

test('keeper.js: never caches !got.ok responses and handles offline navigation fallbacks cleanly', async () => {
  let networkMode = 'ok'
  const sw = createKeeperSandbox({
    fetchHandler: async url => {
      if (networkMode === 'offline') throw new TypeError('Failed to fetch')
      if (url.includes('fail-font')) return new Response('err', { status: 500 })
      if (url.includes('server-503')) return new Response('down', { status: 503 })
      return new Response(`live:${url}`, { status: 200 })
    },
  })

  // 1. Fetch font returning 500 must NOT be cached
  const badFont = await sw.dispatchFetch('https://vampi.test/fonts/fail-font.woff2')
  assert.equal(badFont.handled, true)
  assert.equal(badFont.response.status, 500)
  assert.equal(sw.store.get('BUILD')?.has('https://vampi.test/fonts/fail-font.woff2') ?? false, false)

  // 2. Navigation to root when cache is empty and server returns 503 must NOT cache 503
  networkMode = 'ok'
  const errRoot = await sw.dispatchFetch('https://vampi.test/index.html', { mode: 'navigate' })
  assert.equal(errRoot.handled, true)
  assert.equal(errRoot.response.status, 200)
  // Reset cache to test !got.ok on root navigation
  sw.store.get('BUILD').clear()
  const sw500 = createKeeperSandbox({
    fetchHandler: async () => new Response('boom', { status: 500 }),
  })
  const nav500 = await sw500.dispatchFetch('https://vampi.test/', { mode: 'navigate' })
  assert.equal(nav500.response.status, 500)
  assert.equal(sw500.store.get('BUILD')?.has('https://vampi.test/') ?? false, false, '500 root nav must not be cached')

  // 3. Offline navigation without cached shell returns clean 503 Offline response (no rejection)
  const swEmptyOffline = createKeeperSandbox({
    fetchHandler: async () => { throw new TypeError('offline') },
  })
  const emptyNav = await swEmptyOffline.dispatchFetch('https://vampi.test/rooms/42', { mode: 'navigate' })
  assert.equal(emptyNav.handled, true)
  assert.equal(emptyNav.response.status, 503)

  // 4. Install shell, then go offline -> root, index.html, and deep SPA route all fall back to cached shell!
  networkMode = 'ok'
  await sw.dispatchExtendable('install')
  networkMode = 'offline'

  const offlineRoot = await sw.dispatchFetch('https://vampi.test/', { mode: 'navigate' })
  assert.equal(offlineRoot.response.status, 200)
  assert.equal(await offlineRoot.response.text(), 'live:https://vampi.test/')

  const offlineIndex = await sw.dispatchFetch('https://vampi.test/index.html', { mode: 'navigate' })
  assert.equal(offlineIndex.response.status, 200)
  assert.equal(await offlineIndex.response.text(), 'live:https://vampi.test/')

  const offlineRoute = await sw.dispatchFetch('https://vampi.test/rooms/42', { mode: 'navigate' })
  assert.equal(offlineRoute.handled, true)
  assert.equal(offlineRoute.response.status, 200)
  assert.equal(await offlineRoute.response.text(), 'live:https://vampi.test/')

  // 5. API GET and POST requests pass through untouched
  const apiGet = await sw.dispatchFetch('https://vampi.test/api/messages', { method: 'GET', mode: 'cors' })
  assert.equal(apiGet.handled, false)
  const apiPost = await sw.dispatchFetch('https://vampi.test/', { method: 'POST', mode: 'cors' })
  assert.equal(apiPost.handled, false)

  // 6. activate deletes old caches and claims clients
  sw.store.set('vampi-stale-123', new Map([['https://vampi.test/', new Response('old')]]))
  await sw.dispatchExtendable('activate')
  assert.equal(sw.store.has('vampi-stale-123'), false)
  assert.equal(sw.store.has('BUILD'), true)
  assert.equal(sw.claimed, true)
})

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

for (const { name, fn } of tests) {
  try {
    await fn()
    passed++
    console.log(`ok - ${name}`)
  } catch (err) {
    console.error(`FAIL - ${name}`)
    console.error(err)
    process.exitCode = 1
  }
}

console.log(`\n${passed}/${tests.length} web shell tests passed`)
if (passed !== tests.length) process.exit(1)
