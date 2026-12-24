'use strict';
/* ---------- Details of a compared option ----------
   Clicking a card in a comparison picks it and opens its details in the panel on the right, in place of the plan.
   P.info is on while they show. All sample data. */
// In wide windows they fill the panel. On phones they open under the picked card.
const infoOpen = () => !!P.info && !!P.open && view === 'plan' && !P.filters && !P.plus;
const infoOn = () => infoOpen() && roomy.matches;
const INFO_WORD = { transport: () => `${FARE_WORD[P.c.transport]} details`, stay: () => 'Stay details', activity: () => 'Activity details', food: () => 'Food and travel details' };
const FOOD_FACTS = {
  low: [['Meals', 'Thalis, street snacks and tea stalls'], ['Getting around', 'Mostly walking, with a shared auto when it’s far']],
  mid: [['Meals', 'One cafe meal a day and simple food for the rest'], ['Getting around', 'Shared autos between Tapovan and town']],
  high: [['Meals', 'Cafes and restaurants for every meal'], ['Getting around', 'A private cab for each trip']]
};
// The same facts as the booking card at a stop, found through the first stop the booking is for.
function pickInfo(k) {
  const v = P.c[k], o = pick(k), n = days(), per = isGroup() ? 'per person' : '', b = { k, key: k, name: k === 'food' ? o.d : bookingName(k), sub: '' };
  if (k === 'food') return { b, per, art: 'food', what: 'Paid as you go', sub: `${n} ${n === 1 ? 'day' : 'days'} in Rishikesh`, time: '', facts: [...FOOD_FACTS[v], ['How you pay', 'At each place, in cash or by UPI'], ['Good to know', 'This is an estimate, so there’s nothing to book']], note: `About ${rs(o.p)} a day.`, noPay: true };
  if (v === 'none') return { b, per, art: 'none', what: 'No plans before lunch', sub: 'Nothing to book', time: '', facts: [['Ideas', 'Sleep in, or walk down to the river'], ['Nearby', 'Tapovan cafes open from 8 am']], note: 'Adds nothing to your total.', noPay: true };
  // Stops taken off a day are counted here, because the booking itself is still in the plan.
  const adds = P.adds; let D; P.adds = { ...adds, off: null }; try { D = dayPlan(snap()); } finally { P.adds = adds; }
  for (const d of D) for (let j = 0; j < d.stops.length; j++) if (bookable(d, j).k === k) return bookInfo(d, j);
}
function infoHTML() {
  const k = pickKind(), i = pickInfo(k);
  return `<section class="side fil info" aria-label="${INFO_WORD[k]()}"><header><h1>${INFO_WORD[k]()}</h1><button class="link" id="infoDone">Back to plan</button></header>
    ${infoCard(i, { kept: isKept(k), noPay: i.noPay })}<div class="sum">${sumHTML()}</div></section>`;
}
function closeInfo() { P.info = false; render(); focusOn('.cmp input:checked'); }
// Keeps the picked option, then shows the plan again so its new tick can be seen.
function keepPick() {
  const k = pickKind(), n = k === 'food' ? pick(k).d : bookingName(k), seat = k === 'transport' && seatNote(tripSeat()), y = stage.scrollTop;
  // On phones the plan comes back, with the new tick in view.
  P.adds.kept = { ...P.adds.kept, [k]: pickSig(k) }; P.info = false; if (!roomy.matches) P.open = null; render(); if (roomy.matches) stage.scrollTop = y;
  const line = $(`.item [data-item=${k}]`).closest('.item'), row = line.querySelector('.row-tick'); if (row) row.classList.add('new');
  if (roomy.matches) { focusOn('.cmp input:checked'); cheer(pickCard()); } else { focusOn(`.item [data-item=${k}]`); line.scrollIntoView({ block: 'center' }); cheer(line); }
  sayAdded(n, seat ? `${seat}. It’s in your itinerary.` : undefined);
}
function wireInfo() {
  const k = pickKind(), i = pickInfo(k), box = $('.info .bk'), on = (s, f) => { const e = $(s, box); if (e) e.onclick = f; };
  if ($('#infoDone')) $('#infoDone').onclick = closeInfo;
  on('[data-seat]', () => openSeats(i.seat));
  on('[data-add]', keepPick);
  on('[data-pay]', e => busy(e.currentTarget, 'Processing…', () => { setBooked(k, `${i.b.name} ${i.b.sub}`); render(); focusOn('.info [data-unpay]'); cheer($('.info .bk')); toast('Booked. This is a demo, so no payment was taken.'); }));
  on('[data-unpay]', () => { setBooked(k); render(); focusOn('.info [data-pay]'); toast('Booking cancelled.'); });
}
// Picking a new card redraws the page by itself. The card already in the plan only needs its details opened.
function wireCards() {
  // On phones the picked card moves up, so its details are in view.
  const show = () => { const c = infoOpen() && !roomy.matches && pickCard(); if (c) stage.scrollTo({ top: stage.scrollTop + c.getBoundingClientRect().top - stage.getBoundingClientRect().top - 12, behavior: calm() ? 'auto' : 'smooth' }); };
  $$('.cmp-card input').forEach(e => e.onclick = () => { setTimeout(show); P.info = roomy.matches || !(e.defaultChecked && P.info); if (e.defaultChecked) { const { name, value } = e; render(); focusOn(`.cmp input[name=${name}][value="${value}"]`); } });
}
