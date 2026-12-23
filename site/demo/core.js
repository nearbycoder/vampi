// The server's core, as apps/demo builds it: one message in, one answer out. This file only moves bytes.
// `code` is the WebAssembly, or a module made of it. `pack` has the kit, the screens and the library, as scripts/pack.mjs writes
// them, or without the sources of the library, which then come as messages `source`.
export async function openCore(code, pack) {
  const made = await WebAssembly.instantiate(code, {}), { exports: e } = made.instance ?? made
  e.__wasm_call_ctors?.()
  const said = e.open_said(), utf8 = new TextEncoder(), text = new TextDecoder()
  let at = 0, room = 0
  const reserve = size => {
    if (size <= room) return
    if (at) e.blood_free(at, room)
    room = Math.max(size, 65536)
    at = e.blood_alloc(room, 16) >>> 0
  }
  const lay = data => { reserve(data.length); new Uint8Array(e.memory.buffer, at, data.length).set(data) }
  lay(new Uint8Array(pack))
  const store = e.open_demo(Date.now(), at, pack.byteLength)
  if (!store) throw Error('The pack could not be read.')
  return message => {
    const data = utf8.encode(JSON.stringify(message))
    lay(data)
    const random = BigInt(Math.floor(Math.random() * 2 ** 52)) * 2048n + 1n
    const size = e.tell_demo(store, said, Date.now(), random, at, data.length)
    if (!size) throw Error('The core gave no answer.')
    reserve(size)
    return JSON.parse(text.decode(new Uint8Array(e.memory.buffer, at, e.read_demo(said, at, room))))
  }
}
