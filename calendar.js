'use strict';
/* ---------- "Choose days on calendar": pick a first and last day, up to five days ---------- */
let calBtn = null; // the button the calendar belongs to, in the chat or on the search card
const CAL = { card: false, back: false, one: false, month: null, from: null, to: null, over: null, at: null };
const FIRST_DAY = '2026-12-24', MAX_DAYS = 5, MONTHS_AHEAD = 5; // the prototype's "today" and how far ahead it goes
const calBox = document.createElement('div');
calBox.id = 'cal'; calBox.popover = 'auto'; calBox.setAttribute('role', 'dialog'); calBox.setAttribute('aria-label', 'Choose your days');
dlg.append(calBox);
const monthOf = iso => iso.slice(0, 7), addMonth = (m, n) => { const d = new Date(m + '-01T00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
const lastMonth = addMonth(monthOf(FIRST_DAY), MONTHS_AHEAD);
const spanOf = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;

function wireCalendar(b) {
  b.popoverTargetElement = calBox; b.setAttribute('aria-haspopup', 'dialog');
  b.onclick = () => { if (calBox.parentNode !== dlg) dlg.append(calBox); calBtn = b; CAL.card = false; };
}
calBox.addEventListener('beforetoggle', e => {
  const b = calBtn; if (!b) return;
  b.setAttribute('aria-expanded', e.newState === 'open');
  if (e.newState !== 'open') return;
  CAL.one = CAL.card && oneWayOn();
  // Opening from Return keeps the first day and waits for the last one.
  const [from, to] = CAL.card ? [H.from, CAL.one || CAL.back ? null : H.to] : [A.from || null, A.from && A.days ? addDays(A.from, A.days - 1) : null];
  Object.assign(CAL, { from, to, over: null, at: from || addDays(FIRST_DAY, 1) });
  CAL.month = monthOf(CAL.at); paintCal(); placeCal();
});
function placeCal() {
  const b = calBtn; if (!b) return;
  // Opens under the option, above it when there is no room, or beside it in short windows.
  const r = b.getBoundingClientRect(), w = Math.min(340, innerWidth - 16), h = 428, gap = 8;
  let x = r.left, y = r.bottom + gap;
  if (y + h > innerHeight - 8) y = r.top - gap - h;
  if (y < 8) { y = Math.max(8, Math.min(r.top - h / 2, innerHeight - h - 8)); if (r.right + gap + w < innerWidth - 8) x = r.right + gap; }
  { const edge = calBtn.closest('.fil') ? calBtn.getBoundingClientRect().right : innerWidth - 8; calBox.style.left = Math.max(8, Math.min(x, edge - w)) + 'px'; } // stays inside the filter panel
  calBox.style.top = y + 'px';
}
calBox.addEventListener('toggle', e => { if (e.newState === 'open') focusCal(); });
const closeCal = () => { if (calBox.matches(':popover-open')) calBox.hidePopover(); };
addEventListener('resize', closeCal); stage.addEventListener('scroll', () => { if (calBox.matches(':popover-open')) placeCal(); }, true); addEventListener('scroll', () => { if (calBox.matches(':popover-open')) placeCal(); }, { passive: true }); // stays with its button
const focusCal = () => { const d = $(`[data-date="${CAL.at}"]`, calBox); if (d) d.focus({ preventScroll: true }); };

function calNote() {
  const { from, to } = CAL;
  if (CAL.one) return from ? [longDate(from), dayName(from)] : ['Pick your departure date', 'One way'];
  if (!from) return ['Pick your first day', 'Trips can be 1 to 5 days long.'];
  if (!to) return [longDate(from), `Now pick your last day, up to ${longDate(addDays(from, MAX_DAYS - 1))}.`];
  const n = spanOf(from, to); return [rangeText(from, n), n === 1 ? '1 day, no stay needed' : `${n} days, ${n - 1} ${n === 2 ? 'night' : 'nights'}`];
}
function paintCal() {
  const m = CAL.month, first = new Date(m + '-01T00:00Z'), lead = (first.getUTCDay() + 6) % 7, count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const cells = Array.from({ length: count }, (_, i) => `${m}-${String(i + 1).padStart(2, '0')}`);
  if (monthOf(CAL.at) !== m) CAL.at = cells.find(d => d >= FIRST_DAY);
  const note = calNote(), nav = (n, label, d) => `<button class="cal-nav" data-month="${n}" aria-label="${label}" ${(n < 0 ? m <= monthOf(FIRST_DAY) : m >= lastMonth) ? 'disabled' : ''}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
  calBox.innerHTML = `<div class="cal-head">${nav(-1, 'Previous month', 'M15 5l-7 7 7 7')}<b aria-live="polite">${MONTHS[first.getUTCMonth()]} ${first.getUTCFullYear()}</b>${nav(1, 'Next month', 'M9 5l7 7-7 7')}</div>
    <div class="cal-week" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span>${d}</span>`).join('')}</div>
    <div class="cal-days">${cells.map((d, i) => `<button data-date="${d}" ${i ? '' : `style="grid-column:${lead + 1}"`} ${d < FIRST_DAY ? 'disabled' : ''} tabindex="${d === CAL.at ? 0 : -1}" aria-label="${dayName(d)} ${longDate(d)}">${i + 1}</button>`).join('')}</div>
    <div class="cal-foot"><p role="status"><b></b><span></span></p><button class="btn" id="calUse">${CAL.one ? 'Use this date' : 'Use these dates'}</button></div>`;
  markCal();
  $$('.cal-nav', calBox).forEach(b => b.onclick = () => { const n = +b.dataset.month; CAL.month = addMonth(m, n); paintCal(); const same = $(`[data-month="${n}"]`, calBox); same.disabled ? focusCal() : same.focus(); });
  $$('[data-date]', calBox).forEach(b => {
    b.onclick = () => pickDate(b.dataset.date);
    b.onpointerenter = () => { CAL.over = b.dataset.date; markCal(); };
    b.onfocus = () => { CAL.over = CAL.at = b.dataset.date; markCal(); };
  });
  $('.cal-days', calBox).onpointerleave = () => { CAL.over = null; markCal(); };
  $('#calUse').onclick = () => { const { from, to } = CAL; closeCal(); if (CAL.card) return useCardDates(from, to); answer('days', spanOf(from, to || from), from); };
}
// The second click ends the trip. A click before the first day, or too far after it, starts again from there.
function pickDate(d) {
  const { from, to } = CAL;
  if (!CAL.one && from && !to && d >= from && spanOf(from, d) <= MAX_DAYS) CAL.to = d; else Object.assign(CAL, { from: d, to: null });
  CAL.at = d; markCal();
}
function markCal() {
  const { from, to, over } = CAL, far = from && !to && !CAL.one ? addDays(from, MAX_DAYS - 1) : null, end = to || (far && over > from && over <= far ? over : from);
  $$('[data-date]', calBox).forEach(b => {
    const d = b.dataset.date, inside = from && d >= from && d <= end;
    b.className = [d === from && 'first', inside && d === end && 'last', inside && 'in', inside && !to && d !== from && 'maybe', far && (d > far || d < from) && 'far'].filter(Boolean).join(' ');
    b.setAttribute('aria-pressed', !!(from && d >= from && d <= (to || from))); b.tabIndex = d === CAL.at ? 0 : -1;
  });
  const n = calNote(), p = $('.cal-foot p', calBox);
  if ($('b', p).textContent !== n[0]) $('b', p).textContent = n[0];
  if ($('span', p).textContent !== n[1]) $('span', p).textContent = n[1];
  $('#calUse').disabled = !from;
}
calBox.addEventListener('keydown', e => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (!step || !e.target.dataset.date) return;
  e.preventDefault(); const d = addDays(e.target.dataset.date, step);
  if (d < FIRST_DAY || monthOf(d) > lastMonth) return;
  CAL.at = d; if (monthOf(d) !== CAL.month) { CAL.month = monthOf(d); paintCal(); } focusCal();
});
