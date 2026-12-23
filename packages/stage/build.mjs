// Writes source.blood: stage.js as a constant, because a Blood program cannot read files when it is built.
//   node packages/stage/build.mjs          write it        --check   only say whether it is up to date
import fs from 'node:fs'
const here = new URL('.', import.meta.url), js = fs.readFileSync(new URL('stage.js', here), 'utf8') + '\nexport { stage }\n'
const quoted = js.replaceAll('\\', '\\\\').replaceAll('"', '\\"').replaceAll('$', '$$$$').replaceAll('\n', '\\n').replaceAll('\t', '\\t')
const out = `/// Written by build.mjs from stage.js. Do not edit.\nnamespace stage\n\npriv const STAGE_JS: str = "${quoted}"\n`
const at = new URL('source.blood', here), had = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : ''
if (process.argv.includes('--check')) { if (had !== out) { console.error('packages/stage/source.blood is old: run node packages/stage/build.mjs'); process.exit(1) } }
else if (had !== out) fs.writeFileSync(at, out)
