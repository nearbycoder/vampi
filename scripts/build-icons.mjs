// Makes packages/client/icons_data.blood from packages/lair/icons.txt, because a Blood program cannot
// hold a file. Run it when icons.txt changed: node scripts/build-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const all = readFileSync(new URL('../packages/lair/icons.txt', import.meta.url), 'utf8').trim().split('\n').map(l => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)])
all.sort(([a], [b]) => a < b ? -1 : 1)
if (all.some(l => /["\\$]/.test(l.join('')))) throw Error('an icon has a sign that Blood would read as something else')
writeFileSync(new URL('../packages/client/icons_data.blood', import.meta.url), `/// Made by scripts/build-icons.mjs from packages/lair/icons.txt: names in order, and paths on a square of 24.
namespace vampi_client

priv const ICONS: [(str, str); ${all.length}] = [
${all.map(([n, d]) => `    ("${n}", "${d}")`).join('\n')}
]
`)
console.log(all.length, 'icons')
