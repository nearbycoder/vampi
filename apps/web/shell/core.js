// The client in WebAssembly, for a browser: packages/client/README.md in JavaScript. What it shows is up to view.js.
import { Core as Sheet } from './sheet.js'

const utf8 = new TextEncoder(), plain = new TextDecoder()
const MEASURE = -2

export class Core extends Sheet {
  static async open(answer, about) {
    const { instance: { exports: e } } = await WebAssembly.instantiateStreaming(answer, {}).catch(async () => WebAssembly.instantiate(await (await answer).arrayBuffer(), {}))
    e.__wasm_call_ctors?.()
    return new Core(e, await about)
  }
  begin() { const n = this.put(JSON.stringify(this.about)); return this.e.open_core(this.ptr, n, performance.now(), Date.now()) }
  bytes(data) { this.take(data.length + 1); new Uint8Array(this.e.memory.buffer, this.ptr, this.room).set(data); return data.length }

  place(steps, locale) { const a = Float64Array.from(steps.flat()), b = utf8.encode(locale); this.take(a.byteLength + b.length + 8); new Float64Array(this.e.memory.buffer, this.ptr, a.length).set(a); new Uint8Array(this.e.memory.buffer, this.ptr + a.byteLength, b.length).set(b); this.e.place_core(this.h, this.ptr, a.length, this.ptr + a.byteLength, b.length) }
  start(address) { const n = this.put(address); this.e.start_core(this.h, this.ptr, n) }
  came(kept) {
    const all = kept.map(([k, v]) => [utf8.encode(k), utf8.encode(v)]), out = new Uint8Array(all.reduce((n, [k, v]) => n + 8 + k.length + v.length, 0)), view = new DataView(out.buffer)
    let i = 0
    for (const [k, v] of all) { view.setUint32(i, k.length, true); view.setUint32(i + 4, v.length, true); out.set(k, i + 8); out.set(v, i + 8 + k.length); i += 8 + k.length + v.length }
    const n = this.bytes(out)
    this.e.came_core(this.h, this.ptr, n)
  }
  opened(line) { this.e.line_core(this.h, 0, line, 200, this.ptr, 0, performance.now()) }
  heard(line, data) { const n = this.bytes(data); this.e.line_core(this.h, 1, line, 200, this.ptr, n, performance.now()) }
  dropped(line, status) { this.e.line_core(this.h, 2, line, status, this.ptr, 0, performance.now()) }
  answered(n, status, body) { const long = this.put(body); this.e.answered_core(this.h, n, status, this.ptr, long, performance.now()) }
  happens(what, word = '') { const n = this.put(word); return !!this.e.tell_core(this.h, what, this.ptr, n, performance.now()) }
  asleep(yes) { this.happens(yes ? 0 : 1) }
  online() { this.happens(2) }
  clock() { this.happens(3, String(Date.now())) }
  visit(address) { this.happens(4, address) }
  back() { return this.happens(5) }
  help() { this.happens(6) }
  pasted(text) { return this.happens(7, text) }
  unread() { this.happens(8) }
  scanned(result) { this.happens(9, typeof result === 'string' ? result : JSON.stringify(result)) }
  attached(meta) { this.happens(10, typeof meta === 'string' ? meta : JSON.stringify(meta)) }
  notificationAction(id, action = 'open') { return this.happens(11, JSON.stringify({ id, action })) }

  key(name, shift, mod, real) { const n = this.put(name); return !!this.e.key_sheet(this.h, shift ? 1 : 0, mod ? 1 : 0, real ? 1 : 0, this.ptr, n, performance.now()) }
  released(name) { const n = this.put(name); return !!this.e.released_sheet(this.h, this.ptr, n, performance.now()) }
  type(i, enter, value) { const n = this.put(value); this.e.type_sheet(this.h, i, enter ? 1 : 0, this.ptr, n, performance.now()) }

  // Everything that is due, and when to come back. `fetch` then brings the picture into `U` and `F`, `n` steps, with the words in `said`.
  frame(now, measure) {
    let wake = 0
    for (let i = 0; i < 8; i++) { wake = this.e.frame_core(this.h, now); if (wake !== MEASURE) break; this.count(); this.learn(this.long, measure) }
    this.count()
    return wake === MEASURE ? 0 : wake
  }
  told() { return JSON.parse(this.tell(6)) }
}
