// Pop-up gallery. Anything with data-zoom="group name" opens large; pictures sharing a name can be stepped through.
//   Photo:   <a data-zoom="counter" data-caption="Words" href="/images/big.webp"><img src="/images/small.webp" alt="..."></a>
//   Drawing: <button type="button" data-zoom="counter" data-caption="Words"><svg ...></svg></button>
(() => {
  const all = [...document.querySelectorAll('[data-zoom]')];
  if (!all.length) return;

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const box = document.createElement('dialog');
  box.className = 'gallery';
  box.setAttribute('aria-label', 'Picture gallery');
  box.innerHTML = `
    <div class="stage"></div>
    <div class="under">
      <button type="button" class="prev" aria-label="Previous picture">${icon('M15 5l-7 7 7 7')}</button>
      <p aria-live="polite"><b></b><span></span></p>
      <button type="button" class="next" aria-label="Next picture">${icon('M9 5l7 7-7 7')}</button>
    </div>
    <button type="button" class="shut" aria-label="Close">${icon('M6 6l12 12M18 6L6 18')}</button>`;
  document.body.append(box);
  const $ = s => box.querySelector(s);

  let set = [], at = 0;
  const show = i => {
    at = (i + set.length) % set.length;
    const item = set[at], small = item.querySelector('img, svg');
    let big;
    if (item.href) {
      big = new Image();
      big.alt = small.alt;
      big.onerror = () => $('.stage').replaceChildren('Alas, that picture didn’t load.');
      big.src = item.href;
    } else big = small.cloneNode(true);
    big.draggable = false;
    $('.stage').replaceChildren(big);
    $('.under b').textContent = item.dataset.caption;
    $('.under span').textContent = set.length > 1 ? `${at + 1} of ${set.length}` : '';
    $('.prev').hidden = $('.next').hidden = set.length < 2;
  };

  for (const item of all) {
    item.setAttribute('aria-label', `Enlarge picture: ${item.dataset.caption}`);
    item.insertAdjacentHTML('beforeend', `<span class="lens">${icon('M10 4a6 6 0 100 12 6 6 0 000-12zM14.5 14.5L20 20M10 7.500v5M7.500 10h5')}</span>`);
    item.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // let people open a photo in a new tab
      e.preventDefault();
      set = all.filter(x => x.dataset.zoom === item.dataset.zoom);
      show(set.indexOf(item));
      box.showModal();
      document.documentElement.style.overflow = 'hidden';
    });
  }

  $('.prev').onclick = () => show(at - 1);
  $('.next').onclick = () => show(at + 1);
  $('.shut').onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; set[at].focus(); });
  box.addEventListener('keydown', e => {
    if (set.length < 2) return;
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  let from = null;
  box.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (!from || set.length < 2) return;
    const x = e.changedTouches[0].clientX - from.clientX, y = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) show(at + (x < 0 ? 1 : -1));
    from = null;
  });
})();
