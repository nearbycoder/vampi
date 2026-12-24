// What a client draws for <Trusted>: the words the server writes for each action (docs/SCREENS.md), in the style in force.
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s
const low = s => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s
const DAYS = { '*': 'every day', '1-5': 'on weekdays', '6,0': 'at weekends', 0: 'on Sundays', 1: 'on Mondays', 2: 'on Tuesdays', 3: 'on Wednesdays', 4: 'on Thursdays', 5: 'on Fridays', 6: 'on Saturdays' }
export const whenWords = w => {
  if (w === 'hook') return 'when something is sent to it'
  const e = w.match(/^every (\d+)([smh])$/); if (e) return +e[1] === 1 ? `every ${{ s: 'second', m: 'minute', h: 'hour' }[e[2]]}` : `every ${e[1]} ${{ s: 'seconds', m: 'minutes', h: 'hours' }[e[2]]}`
  const [m, h, , , d] = w.split(' '); const l = d.split(',').map(x => DAYS[x]?.slice(3)); return `${DAYS[d] ?? `on ${l.slice(0, -1).join(', ')} and ${l.at(-1)}`} at ${h.padStart(2, '0')}:${m.padStart(2, '0')}`
}
export const wordsOf = (d, db) => {
  const name = (kind, id) => { const r = (db[kind] ?? []).find(r => r.id === id); return r?.title ?? r?.name ?? cap(String(id ?? '').split('/').pop()) }
  if (d.show) return ''
  if (d.add) { const p = db.pasted?.[0] ?? {}, l = d.add === 'both' ? [p.page, p.style] : [p[d.add]]; return d.replace ? `Replace ${l.filter(Boolean).map(x => x.title).join(' and ')}` : { page: 'Add page', style: 'Add style', both: 'Add both' }[d.add] }
  if (d.option) return db.asks?.find(a => a.id === d.answer)?.options?.find(o => o.id === d.option)?.name
  if (d.delete_page) return `Delete ${name('pages', d.delete_page)}`
  if (d.code !== undefined) return 'Connect'
  if (d.chat) return 'Delete'
  if (d.forget) return `Remove ${name('environments', d.forget)}`
  if (d.restore && (d.restore.startsWith('pages/') || db.pages?.some(p => p.path === d.restore))) return `Go back to version ${d.version}`
  if (d.agent) { const a = name('agents', d.agent), m = db.agents?.find(a => a.id === d.agent)?.methods?.find(m => m.id === d.method)
    return { install: `Install ${a}`, update: `Update ${a}`, sign_out: `Sign out of ${a}`, sign_in: `Sign in ${m && m.name ? `with ${/^[A-Z]{2}/.test(m.name) ? 'an ' + m.name : 'a ' + m.name}` : `to ${a}`}`, code: 'Enter the code' }[d.task] }
  if (d.connection !== undefined) { const c = name(db.connections?.some(c => c.id === d.connection) ? 'connections' : 'catalog', d.connection), f = d.fields ?? {}, need = db.connections?.find(c => c.id === d.connection)?.needs?.find(n => n.name === d.name)
    return { add: f.command ? `Run ${f.command} on ${name('machine', 'here')}` : f.url ? `Add ${f.title} from ${f.url.replace(/^https?:\/\//, '').split('/')[0]}` : `Connect ${c}`, paste: 'Paste a configuration', connect: `Turn on ${c}`, sign_in: `Sign in to ${c}`, remove: `Remove ${c}`, key: need ? `Enter the ${low(need.label)}` : 'Enter its keys', forget: `Delete the ${low(need?.label ?? 'key')}`, back: 'Paste the address',
      mode: d.all ? `Let agents ${d.all === 'writes' ? 'change things' : 'read'} in ${c} without asking` : `Let agents use ${name('tools', `${d.connection}/${d.tool}`)} without asking` }[d.task] }
  if (d.automation) { const a = name('automations', d.automation); return { allow: `Allow ${a}`, refuse: "Don't allow", run: 'Run now', resume: 'Resume', when: d.when && `Run it ${whenWords(d.when)}`, secret: 'Set the secret', show_secret: 'Take the secret' }[d.task] }
  if (d.ask) return { once: 'Allow once', always: 'Always allow', no: "Don't allow" }[d.answer]
  if (d.flow) return `Let data from ${name('connections', d.flow.from)} go to ${name('connections', d.flow.to)}`
  if (d.rule) return `Stop asking: ${name('rules', d.rule).toLowerCase()}`
  if (d.live) return `Let changes to ${d.live} go live`
  if (d.publish) return 'Put it live'
  if (d.pair) return 'Pair a device'
  if (d.device) return `Remove ${name('devices', d.device)}`
  if (d.restore?.startsWith('copies/')) return `Put everything back to ${(db.copies ?? []).find(c => 'copies/' + c.id === d.restore)?.when}`
  if (d.restore) return `Put ${name('modules', d.restore)} back to ${d.version ? 'version ' + d.version : 'how it came'}`
  if (d.limit) { const n = d.to % 1024 ? `${d.to} MB` : `${d.to / 1024} GB`; return `Allow ${{ kind_mb: `${n} for each kind of records`, page_mb: `${n} for each page`, all_mb: `${n} for everything together`, history_mb: `${n} of changes to records that can be undone`, asks_hour: `${d.to} prompts an hour from each device`, runs_hour: `${d.to} runs an hour of each automation`, calls_minute: `${d.to} tool calls a minute of each agent` }[d.limit]}` }
  if (d.copy) return 'Make a copy'
  if (d.update) return db.session?.[0]?.app?.ready ? 'Restart to update' : 'Update now'
}
// Fills in every Trusted of a drawn tree, and says which have no words.
export const trust = e => {
  const c = e.scope.style.colors, s = e.scope.style, bad = []
  const skins = { primary: [c.accent, c.onAccent, c.accent], plain: [c.raised, c.text, c.line], outline: ['transparent', c.text, c.line], quiet: ['transparent', c.text, c.line], danger: [c.bad + '26', c.bad, c.bad + '26'] }
  const go = l => { for (const n of l ?? []) { if (n.t === 'trusted') { const w = n.do && wordsOf(n.do, e.db); if (w === undefined) bad.push(`<Trusted do={${JSON.stringify(n.do)}}> is not in docs/SCREENS.md`)
    n.words = w ?? '?'; const [bg, color, border] = skins[n.kind ?? 'plain'] ?? skins.plain; n.skin ??= { bg, color, border, h: Math.max(s.control.h, e.names.screen.narrow ? 40 : 0), pad: s.control.pad, radius: s.radius.control, size: s.sizes.sm, line: s.line } } go(n.kids) } }
  go(e.tree.kids); return bad
}
// Something that looks like the code a client draws. It cannot be scanned.
export const code = side => { const n = 29, u = 100 / (n + 4); let d = '', r = 7; const eye = (x, y) => x < 8 && y < 8 || x > n - 9 && y < 8 || x < 8 && y > n - 9
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { r = (r * 1103515245 + 12345) % 2147483648; if (!eye(x, y) && r / 2147483648 > .52) d += `M${(x + 2) * u} ${(y + 2) * u}h${u}v${u}h${-u}z` }
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) { const p = (a, b, w) => `M${(x + a + 2) * u} ${(y + b + 2) * u}h${w * u}v${w * u}h${-w * u}z`; d += p(0, 0, 7) + p(1, 1, 5) + p(2, 2, 3) }
  return `<svg viewBox="0 0 100 100" width="${side}" height="${side}" style="display:block;background:#fff;border-radius:8px"><path fill="#000" fill-rule="evenodd" d="${d}"/></svg>` }
