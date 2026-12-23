'use strict';
/* ---------- Compare another trip: two Myra pop-ups side by side ----------
   Each pop-up is this same page in a frame, so both trips stay fully usable. PANE is 1 or 2 inside a frame. */

// Everything needed to carry on with a trip in another window.
function tripState() { return structuredClone({ view, A, log, current, built, extra, focusItem, lastLean, P, S, X, V, T, trail, down: [...down] }); }
function carryOn(s) {
  s = structuredClone(s);
  ({ A, log, current, built, extra, focusItem, lastLean, T } = s);
  Object.assign(P, s.P); Object.assign(S, s.S); Object.assign(X, s.X); Object.assign(V, s.V);
  down.clear(); s.down.forEach(x => down.add(x));
  here = null; trail = s.trail; view = s.view;
  const go = { chat: () => chat(current), gate: () => { S.gated = false; itinerary(); }, working, plan: render, day: () => openDay(X.day), place: () => openPlace(X.day, X.j, X.kind), review, finish: booked };
  go[s.view] ? go[s.view]() : start(A.place);
}

/* In the main page */
let pair = null;
const frames = () => $$('iframe', pair);
function comparePair() {
  if (pair) return;
  const now = tripState(); let ready = 0;
  document.body.insertAdjacentHTML('beforeend', '<dialog id="pair" aria-label="Compare two trips"><div class="pair-in"><div><iframe src="?pane=1" title="Trip 1"></iframe></div><div><iframe src="?pane=2" title="Trip 2"></iframe></div></div></dialog>');
  pair = $('#pair'); pair.addEventListener('cancel', e => e.preventDefault());
  // The current pop-up stays in view until both new ones are ready.
  frames().forEach((f, i) => f.addEventListener('load', () => {
    if (!pair) return;
    f.contentWindow.openPane(i ? null : now);
    if (++ready === 2) { pair.classList.add('ready'); dlg.close(); frames()[1].focus(); }
  }, { once: true }));
  pair.showModal(); fitPair();
}
// Frames are drawn a little smaller in narrower windows, so Myra keeps a roomy layout.
function fitPair() {
  if (!pair) return;
  frames().forEach(f => { const b = f.parentNode, s = Math.max(.82, Math.min(1, b.clientWidth / 780)); f.style.cssText = `width:${b.clientWidth / s}px;height:${b.clientHeight / s}px;transform:scale(${s})`; });
}
addEventListener('resize', fitPair);
// Closing one trip brings the other back to a single pop-up.
async function keepOther(closed) {
  if (!pair) return;
  const s = frames()[2 - closed].contentWindow.tripState();
  if (s.S.photo && s.S.photo.src.startsWith('blob:')) try { s.S.photo.src = URL.createObjectURL(await (await fetch(s.S.photo.src)).blob()); } catch (e) { s.S.photo = null; }
  if (!pair) return;
  pair.close(); pair.remove(); pair = null;
  dlg.showModal(); carryOn(s); $('#restart').focus({ preventScroll: true });
}

/* In each frame */
function openPane(s) {
  $('#myraName').nextElementSibling.textContent = `Trip ${PANE}`;
  $('#closeMyra').setAttribute('aria-label', `Close trip ${PANE}`);
  dlg.showModal(); paintPlane(); s ? carryOn(s) : start();
}
if (PANE) {
  dlg.addEventListener('cancel', e => e.preventDefault());
  $('#closeMyra').onclick = () => parent.keepOther(PANE);
} else $('#restart').onclick = comparePair;
