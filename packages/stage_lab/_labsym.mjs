// Runs pages in the stage as it ships: psychoscript as WebAssembly, on Node.
//   sh packages/stage_lab/build.sh      builds dist/stage_sym.wasm
import fs from 'node:fs'
const file = new URL('../../dist/stage_sym.wasm', import.meta.url), utf8 = new TextEncoder(), text = new TextDecoder()
let code = null
export const load = async () => (code ??= await WebAssembly.compile(fs.readFileSync(file)))
export class Lab {
  constructor(seed = 1) { this.e = new WebAssembly.Instance(code, {}).exports; this.e.__wasm_call_ctors?.(); this.h = this.e.lab_open(BigInt(seed)); if (process.env.STAGE) this.do(6, fs.readFileSync(process.env.STAGE, 'utf8') + '\nexport { stage }\n') }
  do(verb, a = '', b = '') {
    const x = utf8.encode(a), y = utf8.encode(b), n = x.length + y.length, p = this.e.blood_alloc(n + 16, 16) >>> 0
    const m = new Uint8Array(this.e.memory.buffer, p, n); m.set(x); m.set(y, x.length)
    const len = this.e.lab_do(this.h, verb, x.length, p, n); this.e.blood_free(p, n + 16)
    if (!len) return ''
    const size = Math.abs(len), q = this.e.blood_alloc(size, 16) >>> 0; this.e.lab_said(this.h, q, size)
    const out = text.decode(new Uint8Array(this.e.memory.buffer, q, size)); this.e.blood_free(q, size)
    if (len < 0) throw Error(out)
    return out
  }
  get bytes() { return this.e.memory.buffer.byteLength }
}
