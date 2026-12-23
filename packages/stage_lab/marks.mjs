// Writes vendor/psychoscript/src/page/marks.blood: which letters are a letter and a mark (é is e and ´), from Node.
import fs from 'node:fs'
const out = []
for (const [a, b] of [[0xc0, 0x24f], [0x370, 0x3ff], [0x400, 0x4ff], [0x1e00, 0x1fff]]) for (let c = a; c <= b; c++) {
  const s = String.fromCodePoint(c), d = [...s.normalize('NFD')]; if (d.length < 2 || s.normalize('NFC') !== s) continue
  const last = d.pop(), first = d.join('').normalize('NFC'); if ([...first].length === 1) out.push([c, first.codePointAt(0), last.codePointAt(0)])
}
const n = out.flat().map(x => x.toString()), lines = []; for (let i = 0; i < n.length; i += 30) lines.push('    ' + n.slice(i, i + 30).join(', ') + ',')
fs.writeFileSync(new URL('../../vendor/psychoscript/src/page/marks.blood', import.meta.url), `namespace ps

/// Letters that are another letter and a mark, in threes: \`é\`, \`e\`, \`´\`. Latin, Greek and Cyrillic; Hangul is worked out.
/// Made by packages/stage_lab/marks.mjs.
priv const PAGE_MARKS: [u16; ${n.length}] = [\n${lines.join('\n')}\n]
`)
console.log(out.length, 'letters')
