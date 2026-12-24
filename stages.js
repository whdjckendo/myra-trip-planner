'use strict';
/* ---------- Prototype stages ----------
   A bar for people viewing the prototype, not a part of Myra. It jumps to any of the seven stages, to an empty state (no cabs found), or to the celebration at the end.
   It keeps the trip in progress, and fills in any missing answers with a sample trip. */
const STAGES = [['Ask', 'say the whole trip in one sentence'], ['Refine', 'tap an answer, or skip ahead'], ['See', 'your choices on one map'], ['Explore', 'open a stop, then book or change it'], ['Compare', 'see the details, pick another'], ['Confirm', 'check it all before booking'], ['Travel', 'change plans over WhatsApp']];
const SAMPLE = [['place', 'Rishikesh'], ['who', 'solo'], ['size', '2 to 5'], ['type', 'friends'], ['budget', { max: 15000 }], ['days', 3]];

if (!PANE) {
  document.documentElement.classList.add('staged');
  document.body.insertAdjacentHTML('beforeend', `<nav id="stages" popover="manual" aria-label="Prototype stages"><div><span>Prototype stages</span><ol>${STAGES.map(([n, d], i) => `<li><button data-stage="${i + 1}" title="${n}: ${d}"><i>${i + 1}</i>${n}</button></li>`).join('')}</ol></div><button data-stage="empty" aria-label="Empty states" title="Empty states: no cabs found, look for a bus instead"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" stroke-dasharray="4 3.07"/><path d="M9 9l6 6M15 9l-6 6"/></svg><b><em>Empty states</em><u>Empty</u></b></button><button data-stage="end" aria-label="Celebration" title="Celebration: the animation once the trip is booked. Click again to replay it."><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4.500-11.500 7 7zM13 7c0-2 1-3 3-3M17 11c2 0 3-1 3-3M15 9l2-2M20 14v.01M9 4v.01"/></svg><b><em>Celebration</em><u>End</u></b></button></nav>`);
  const bar = $('#stages'), phoneOpen = () => !!$('#phone[open]');

  // The page behind an open pop-up can't be clicked, so the bar moves into whichever one is in front.
  const settle = () => {
    const host = pair && pair.open ? pair : $('#phone[open]') || (dlg.open ? dlg : document.body), had = bar.contains(document.activeElement) && document.activeElement;
    if (bar.parentNode !== host) host.append(bar);
    if (!bar.matches(':popover-open')) { bar.showPopover(); if (had) had.focus({ preventScroll: true }); }
  };
  const stageNow = () => phoneOpen() ? 7 : pair || !dlg.open ? 0 : { start: 1, chat: 2, gate: 2, working: 2, plan: P.open ? 5 : 3, day: 3, place: 4, review: 6, finish: 6 }[view] || 0;
  const emptyNow = () => !phoneOpen() && !pair && dlg.open && view === 'place' && !!$('#opts .oops') && !$('.finding');
  const nameOf = b => +b.dataset.stage || b.dataset.stage;
  const mark = () => {
    settle(); const n = emptyNow() ? 'empty' : view === 'finish' && stageNow() === 6 ? 'end' : stageNow();
    $$('button', bar).forEach(b => nameOf(b) === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  };
  new MutationObserver(mark).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  new MutationObserver(mark).observe(stage, { childList: true, subtree: true });

  // Going back to the first page starts a new trip, so the one in progress is set aside until it is needed.
  let aside = null;
  const bringBack = () => { if (view === 'start' && aside) carryOn(aside); aside = null; };
  function readyPlan() {
    if (built) return;
    let filled = false;
    for (const [k, v] of SAMPLE) if (applies(k) && A[k] === undefined) { take({ [k]: v }); me(labelOf(k, v), k); say(HEARD[k](v), k); filled = true; }
    focusItem = null; S.gated = true; firstPlan();
    if (filled) toast('Missing answers are filled in from a sample trip.');
  }
  // The first stop with ways to travel on from it, with cabs chosen. Myra finds none and offers the bus.
  function noCabs() {
    for (const d of dayPlan(snap())) {
      const j = d.stops.findIndex((x, i) => !spotFor(d, i) && rideAt(d.k, i));
      if (j > -1) { X.pay = false; noWait = true; openPlace(d.k, j, 'cab'); noWait = false; return $('#opts .oops').scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
    }
  }
  async function jump(n) {
    if (pair) await keepOther(2);
    if (phoneOpen()) { if (n === 7) return; $('#phone').close(); }
    if (!dlg.open) openMyra();
    if (n === 1) { if (view !== 'start') { aside = tripState(); start(); } return; }
    bringBack();
    if (n === 2) {
      if (view === 'chat') return;
      if (!A.place) return answer('place', 'Rishikesh');
      return nextQ() ? chat() : change('motive');
    }
    readyPlan();
    P.filters = false; P.plus = null; P.info = false; P.open = null;
    if (n === 5) { P.open = nights() ? 'stay' : 'transport'; P.info = true; render(); }
    if (n === 3) render();
    if (n === 4) { X.pay = false; openPlace(dayPlan(snap())[0].k, 0); showPanel(); }
    if (n === 'empty') noCabs();
    if (n === 'end') booked();
    if (n === 6) review();
    if (n === 7) { if (view !== 'finish') booked(); openPhone(); }
  }
  bar.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    await jump(nameOf(b)); mark(); b.focus({ preventScroll: true });
  };
  mark();
}
