#!/usr/bin/env node
// Writes packages/client/core/pack.blood: the modules a client shows before any server has sent it some (the kit, the plain
// style, pairing, pasting and waiting) and a page for one that does not work.
//   node scripts/build-core.mjs          write it        --check   only say whether it is up to date
import fs from 'node:fs'
const root = new URL('../', import.meta.url), read = p => fs.readFileSync(new URL(p, root), 'utf8')
const paths = [...fs.readdirSync(new URL('kit', root)).filter(f => f.endsWith('.jsx')).sort().map(f => `kit/${f.slice(0, -4)}`), 'styles/night', 'screens/pairing', 'screens/paste', 'screens/waiting']
const quoted = s => s.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('$', '$$$$').replaceAll('\r', '').replaceAll('\n', '\\n').replaceAll('\t', '\\t')
const files = [...paths.map(p => [p, read(`${p}.jsx`)]), ['screens/broken', read('packages/client/core/broken.jsx')]]
for (const [p, s] of files) for (const [, i] of s.matchAll(/from '([^']+)'/g)) if (!files.some(([q]) => q === i)) throw Error(`${p} imports ${i}, which is not in the pack`)
const out = `/// Written by scripts/build-core.mjs from kit/, styles/night, screens/ and broken.jsx. Do not edit.\nnamespace vampi_client.core\n\nfn pack() -> Vec<(str, str)> {\n    [\n${files.map(([p, s]) => `        ("${p}", "${quoted(s)}")`).join(',\n')}\n    ]\n}\n`
const at = new URL('packages/client/core/pack.blood', root), had = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : ''
if (process.argv.includes('--check')) { if (had !== out) { console.error('packages/client/core/pack.blood is old: run node scripts/build-core.mjs'); process.exit(1) } }
else if (had !== out) fs.writeFileSync(at, out)
