(function () {
  const q = document.getElementById('q');
  const status = document.getElementById('status');
  const cards = [...document.querySelectorAll('.card')];
  const groups = [...document.querySelectorAll('.group')];
  const total = cards.length;
  function norm(s) { return (s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function filter() {
    const term = norm(q.value.trim());
    let shown = 0;
    cards.forEach((card) => {
      const ok = !term || norm(card.dataset.search).includes(term) || norm(card.textContent).includes(term);
      card.classList.toggle('hidden', !ok);
      if (ok) shown += 1;
    });
    groups.forEach((g) => {
      const any = [...g.querySelectorAll('.card')].some((c) => !c.classList.contains('hidden'));
      g.classList.toggle('hidden', !any);
    });
    if (!term) status.textContent = total + ' درس في الفهرس.';
    else if (shown === 0) status.textContent = 'مفيش درس مطابق للكلمة دي.';
    else status.textContent = shown + ' من ' + total + ' درس.';
  }
  if (q) {
    q.addEventListener('input', filter);
    filter();
  }

  const bar = document.getElementById('progress');
  const root = document.documentElement;
  let ticking = false;
  function onScroll() {
    if (bar) {
      const h = root.scrollHeight - root.clientHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, root.scrollTop / h) : 0) + ')';
    }
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  function scrollChipInBar(chip) {
    const scroller = chip.parentElement;
    if (!scroller) return;
    const br = scroller.getBoundingClientRect();
    const cr = chip.getBoundingClientRect();
    const delta = (cr.left + cr.width / 2) - (br.left + br.width / 2);
    if (Math.abs(delta) < 2) return;
    scroller.scrollLeft += delta;
  }
  const chips = {};
  document.querySelectorAll('.toc a[href^="#"]').forEach((c) => { chips[c.getAttribute('href').slice(1)] = c; });
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          Object.keys(chips).forEach((k) => chips[k].classList.remove('on'));
          const c = chips[e.target.id];
          if (c) {
            c.classList.add('on');
            scrollChipInBar(c);
          }
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    groups.forEach((b) => so.observe(b));
  }
})();
