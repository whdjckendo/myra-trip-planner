'use strict';
/* ---------- Loading states ----------
   The data is made up and always ready, so these waits stand in for the ones a real product would have.
   Each thing loads once per trip. Going back to it, or changing something in it, shows it at once. */
const LOADED = new Set(), SPOKEN = new WeakSet();
let noWait = false; // on while the prototype's Empty states button opens its page
function firstTime(key) { const isNew = !LOADED.has(key); LOADED.add(key); return isNew && !noWait; }

// Grey bars are measured from the real content, so nothing moves when it appears.
const SK_BLOCK = 'img,svg,.stars,.btn,.cabin button';
function skeleton(el, ms, say) {
  if (!el || el.closest('.sk-on') || el.querySelector('.sk-on')) return;
  const box = el.getBoundingClientRect(), dx = el.scrollLeft - box.left - el.clientLeft, dy = el.scrollTop - box.top - el.clientTop, bars = [];
  const bar = (r, h, round) => { if (r.width > 3 && h > 3) bars.push(`<i style="left:${(r.left + dx).toFixed(1)}px;top:${(r.top + dy + (r.height - h) / 2).toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${h.toFixed(1)}px;border-radius:${round}"></i>`); };
  for (const b of $$(SK_BLOCK, el)) {
    if (b.parentElement.closest('.stars,.btn,svg')) continue;
    const r = b.getBoundingClientRect(), small = b.matches('img,svg') && r.width < 28;
    if (!small) bar(b.matches('.stars') ? { left: r.left, top: r.top, width: Math.min(r.width, 110), height: r.height } : r, b.matches('.stars') ? 12 : r.height, b.matches('.btn') ? '99px' : b.matches('.stars') ? '4px' : '8px');
  }
  const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  while (words.nextNode()) {
    const t = words.currentNode;
    if (!t.data.trim() || t.parentElement.closest(SK_BLOCK)) continue;
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) bar(r, Math.min(16, r.height * .62), '4px');
  }
  const cover = document.createElement('div'); cover.className = 'sk'; cover.innerHTML = `<span role="status">${say}</span>${bars.join('')}`;
  if (getComputedStyle(el).position === 'static') el.classList.add('sk-rel');
  el.classList.add('sk-on'); el.setAttribute('aria-busy', 'true'); el.append(cover);
  el.skTimer = setTimeout(() => endSkeleton(el), ms);
}
function endSkeleton(el) {
  clearTimeout(el.skTimer); el.classList.remove('sk-on', 'sk-rel'); el.removeAttribute('aria-busy');
  const cover = $(':scope>.sk', el); if (cover) cover.remove();
}
// The map has no words to measure, so soft tiles cover it.
function mapSkeleton(ms, say) {
  const m = $('.map'); if (!m || $('.sk-tiles', m)) return;
  m.insertAdjacentHTML('beforeend', `<div class="sk-tiles"><span role="status">${say}</span>${'<i></i>'.repeat(12)}</div>`);
  const t = m.lastElementChild; setTimeout(() => t.remove(), ms);
}

/* What loads on each page */
function loadStop(id, kind) {
  if (kind && kind !== 'food') LOADED.add(svcKey(rideAt(X.day, X.j), kind));
  if (firstTime(`stop ${id} ${kind === 'food'}`)) skeleton($('.pl-main'), 800, 'Loading reviews and tips');
}
function loadPlan() {
  if (P.filters) { if (firstTime('plans')) skeleton($('.fil .opts'), 700, 'Loading plans'); return; }
  if (P.plus) { if (firstTime(`plus ${P.plus}`)) skeleton($('.fil .fil-cards'), 700, 'Checking what fits in this day'); return; }
  if (view !== 'plan' || !P.open) return;
  const k = pickKind(), all = firstTime(`compare ${P.open} ${P.open === 'stay' ? P.c.stay : P.open === 'rides' ? P.c.transport : ''}`);
  if (all) skeleton($('.cmp-grid'), 900, 'Loading options');
  if (infoOpen() && firstTime(`details ${k} ${pickSig(k)}`)) skeleton($('.info .bk'), all ? 900 : 500, 'Loading details');
}
function loadReview() {
  if (!firstTime('review')) return;
  skeleton($('.rv-list'), 900, 'Checking the latest prices'); skeleton($('.rv-sum'), 900, 'Adding up your total'); skeleton($('.rv-dress>div'), 900, 'Loading clothes');
}

/* Looking for buses, cabs or rentals. The list, or the news that there is none, waits behind this. */
const svcKey = (r, kind) => `services ${r ? r.key : ''} ${kind}`;
function findServices(r) {
  const box = $('.found'); if (!X.kind || !box || !firstTime(svcKey(r, X.kind))) return;
  box.classList.add('finding'); box.setAttribute('aria-busy', 'true');
  box.insertAdjacentHTML('afterbegin', `<div class="find"><p><i class="spin"></i>Looking for ${{ bus: 'buses', cab: 'cabs', rent: 'rentals' }[X.kind]}…</p>${'<div class="find-row"><i></i><i></i></div>'.repeat(3)}</div>`);
  setTimeout(() => { if (!box.isConnected) return; box.classList.remove('finding'); box.removeAttribute('aria-busy'); $('.find', box).remove(); reveal(box); }, 1000);
}

/* Myra thinks before she answers. Her new message and the next question wait behind three dots. */
function think(from, typed) {
  const last = log[log.length - 1], isNew = last && !last.me && !SPOKEN.has(last) && ['chat', 'start'].includes(from);
  log.forEach(e => SPOKEN.add(e));
  if (!isNew) return;
  const all = [...$('.thread').children], mine = all.findLastIndex(e => e.matches('.mine')), wait = all.slice(mine + 1);
  wait.forEach(e => { e.hidden = true; });
  $('.thread').insertAdjacentHTML('beforeend', '<div class="reply thinking" role="status" aria-label="Myra is thinking"><img src="assets/myra.svg" alt="" width="36" height="40"><p class="dots"><i></i><i></i><i></i></p></div>');
  stage.scrollTop = stage.scrollHeight;
  timers.push(setTimeout(() => {
    $('.thinking').remove(); wait.forEach(e => { e.hidden = false; e.classList.add('arrive'); });
    stage.scrollTop = stage.scrollHeight; if (!typed) focusOn('.turn h2');
  }, 700));
}

/* A button that is working on it. Leaving the page cancels what it was about to do. */
function busy(b, text, work) {
  if (b.getAttribute('aria-busy')) return;
  const was = b.innerHTML, done = () => { b.innerHTML = was; b.removeAttribute('aria-busy'); b.style.minWidth = ''; };
  b.style.minWidth = `${b.offsetWidth}px`; b.setAttribute('aria-busy', 'true'); b.innerHTML = `<i class="spin"></i>${text}`;
  if (work instanceof Promise) return work.finally(done);
  setTimeout(() => { if (!b.isConnected) return; const seen = b.getClientRects().length; done(); if (seen) work(); }, 1100);
}

/* Offer pictures on the homepage really do load, so their place is marked until each one arrives. */
$$('.offer img').forEach(i => {
  if (i.complete) return;
  const done = () => i.classList.remove('sk-img'); i.classList.add('sk-img');
  i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true });
});
