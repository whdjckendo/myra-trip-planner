'use strict';
/* ---------- The search card: starts empty, and whatever is filled in is passed to Myra ----------
   `adults` is a number picked here. `party` is Myra's wording when she only knows a range. */
const H = { from: null, to: null, adults: null, party: '', cabin: 'Economy' };
let otherTold = null; // a city Myra has already said she can't plan
const oneWayOn = () => $('[data-trip=one]').getAttribute('aria-pressed') === 'true';
const setVal = (id, v, sub, empty) => { const e = $(`#${id}Val`); e.textContent = v || empty; e.classList.toggle('empty', !v); $(`#${id}Sub`).textContent = v && sub || '\u00a0'; };
const cardDate = d => `${shortDate(d)} ${d.slice(0, 4)}`;
function paintCard() {
  const one = oneWayOn(), back = one ? null : H.to;
  setVal('from2', H.from && cardDate(H.from), H.from && dayName(H.from), 'Add date');
  setVal('back', back && cardDate(back), back && dayName(back), one ? 'Not needed' : 'Add date');
  setVal('who', H.adults ? `${H.adults} ${H.adults === 1 ? 'adult' : 'adults'}` : H.party, H.cabin, 'Add travellers');
  $('.fields').classList.toggle('one-way', one); $('#returnField').disabled = one;
}
function setTrip(one) { $$('[data-trip]').forEach(x => x.setAttribute('aria-pressed', (x.dataset.trip === 'one') === one)); paintCard(); }
$$('[data-trip]').forEach(b => b.onclick = () => setTrip(b.dataset.trip === 'one'));

/* Dates use the same calendar as the chat */
function wireCardDate(b, back) {
  b.popoverTargetElement = calBox; b.setAttribute('aria-haspopup', 'dialog');
  b.onclick = () => {
    if (calBtn !== b) closeCal();
    if (calBox.parentNode !== document.body) document.body.append(calBox);
    calBtn = b; CAL.card = true; CAL.back = back;
  };
}
wireCardDate($('#departField'), false); wireCardDate($('#returnField'), true);
function useCardDates(from, to) { H.from = from; H.to = to; paintCard(); }

/* Travellers and class */
const whoField = $('#whoField'), whoDrop = $('#whoDrop'), whoBtn = $('#whoBtn');
let count = 1;
const paintCount = () => { $('#adults').textContent = count; $('#fewer').disabled = count <= 1; $('#more').disabled = count >= 20; };
function openWho(open) { whoDrop.hidden = !open; whoField.classList.toggle('open', open); whoBtn.setAttribute('aria-expanded', open); }
whoBtn.onclick = () => { if (!whoDrop.hidden) return openWho(false); count = H.adults || 1; $$('[name=cabin]').forEach(r => { r.checked = r.value === H.cabin; }); paintCount(); openWho(true); $('#more').focus(); };
$('#fewer').onclick = () => { count--; paintCount(); if (count === 1) $('#more').focus(); };
$('#more').onclick = () => { count++; paintCount(); if (count === 20) $('#fewer').focus(); };
$('#whoUse').onclick = () => { H.adults = count; H.party = ''; H.cabin = $('[name=cabin]:checked').value; paintCard(); openWho(false); whoBtn.focus(); };
document.addEventListener('pointerdown', e => { if (!whoDrop.hidden && !whoField.contains(e.target)) openWho(false); });
whoDrop.addEventListener('keydown', e => { if (e.key === 'Escape') { openWho(false); whoBtn.focus(); } });

/* From the card to Myra: only what differs from what she already knows */
function cardNews() {
  const f = {}, to = $('#toVal'), city = to.classList.contains('empty') ? null : to.textContent, one = oneWayOn();
  if (city === 'Rishikesh') { if (A.place !== city) f.place = city; } else if (city && city !== otherTold) f.other = city;
  if (H.from) {
    const n = !one && H.to ? spanOf(H.from, H.to) : undefined, known = A.days ? startDay(A.days) : A.from;
    if (H.from !== known) f.from = H.from;
    if (n && n !== A.days) { f.days = n; f.from = H.from; }
  }
  if (H.adults && H.adults !== (A.who === 'solo' ? 1 : +A.size)) { f.who = H.adults === 1 ? 'solo' : 'group'; if (H.adults > 1) f.size = String(H.adults); }
  if (one !== !!A.oneWay) f.oneWay = one;
  return f;
}
function tellMyra(f) {
  const drop = [f.place && 'place', f.from && 'days', f.who && 'who', f.who && 'size'];
  log = log.filter(e => !drop.includes(e.k)); take(f);
  if (f.place) me(f.place, 'place');
  if (f.from) me(A.days ? dateRange(A.days) : `Leaving ${longDate(f.from)}`, 'days');
  if (f.who) me(`${H.adults} ${H.adults === 1 ? 'adult' : 'adults'}`, 'who');
  if (f.other) { me(f.other); otherTold = f.other; }
}
const cantPlan = city => `I can only plan Rishikesh in this prototype. ${city} isn’t ready yet.`;
// A new trip. With only a place, or nothing, Myra opens on her first page and asks for the rest.
function beginTrip() {
  otherTold = null; resetTrip();
  const f = cardNews(); delete f.oneWay;
  if (!f.from && !f.who && !f.other) return start(f.place);
  trail = []; here = null; tellMyra(f);
  say(f.other ? `${cantPlan(f.other)} Would Rishikesh work instead?` : `Got it from your search.${A.place ? '' : ' Now, the place.'}`);
  chat();
}
// A trip already under way takes in anything changed on the card since.
function updateTrip() {
  const f = cardNews(), keys = ['place', 'days', 'who', 'size'].filter(k => f[k] !== undefined);
  if (!Object.keys(f).length) return;
  if (view === 'finish') return beginTrip();
  tellMyra(f);
  const note = f.other ? cantPlan(f.other) : keys.length || f.from ? 'Updated from your search.' : TRIP_SAID[f.oneWay];
  say(note);
  if (!built) return chat();
  adapt(keys); P.say = `${note} ${P.say}`.trim(); redraw();
}
// Closing Myra fills the card with what she was told.
function syncCard() {
  if (PANE || !view || view === 'start') return;
  if (A.place) setCity(CITIES.find(c => c[0] === A.place));
  H.from = A.days ? startDay(A.days) : A.from || null; H.to = A.days ? addDays(H.from, A.days - 1) : null;
  const n = A.who === 'solo' ? 1 : +A.size;
  H.adults = n || null; H.party = !n && A.size ? `${A.size[0].toUpperCase() + A.size.slice(1)} people` : '';
  setTrip(!!A.oneWay);
}
dlg.addEventListener('close', syncCard);
paintCard();
