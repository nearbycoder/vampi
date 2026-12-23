/* Before anything is drawn: the design somebody chose and how much is shown, from the address or from the page they come from. */
(() => {
  const h = document.documentElement, q = new URLSearchParams(location.search), parts = ['style', 'app', 'ask', 'make']; let d = q.get('design'), n = q.get('depth'), has = '';
  h.classList.add('js');
  try { d ??= h.dataset.own ? null : sessionStorage.design; has = n === null ? sessionStorage.has ?? '' : parts.slice(0, +n).join(' ') } catch {}
  h.dataset.has = has;
  if (!d || !/^[a-z0-9-]+$/.test(d) || d === h.dataset.design || h.dataset.own) return;
  const l = document.querySelector('link[rel=stylesheet][href*="/' + h.dataset.first + '.css"],link[rel=stylesheet][href^="d/"]');
  l.href = BASE + 'd/' + d + '.css?' + MARK; h.dataset.design = d;
  l.onerror = () => { h.dataset.design = h.dataset.first; l.href = BASE + 'd/' + h.dataset.first + '.css?' + MARK }
})();
