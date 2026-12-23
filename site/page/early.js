/* Before anything is drawn: the design somebody chose, from the address or from the page they come from. */
(() => {
  const h = document.documentElement; let d = new URLSearchParams(location.search).get('design');
  try { d ??= h.dataset.own ? null : sessionStorage.design } catch {}
  if (!d || !/^[a-z0-9-]+$/.test(d) || d === h.dataset.design) return;
  const l = document.querySelector('link[href*="d/"][rel=stylesheet]:not([href*="base.css"])');
  l.href = BASE + 'd/' + d + '.css?' + MARK; h.dataset.design = d;
  l.onerror = () => { h.dataset.design = h.dataset.first; l.href = BASE + 'd/' + h.dataset.first + '.css?' + MARK }
})();
