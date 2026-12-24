'use strict';
/* ---------- Booking a stop: the card that opens under Book, and the seat pop-up ----------
   Coaches, taken seats and timings are sample data. No payment is ever taken. */
// How many seats sit on each side of the aisle, and how many rows there are.
const CABIN = { train: { sides: [2, 3], rows: 10, front: 'Coach C1, front' }, bus: { sides: [2, 2], rows: 9, front: 'Driver' }, flight: { sides: [3, 3], rows: 12, front: 'Front of the plane' } };
const TRIP = {
  train: { facts: [['Luggage', 'Two bags per person, kept overhead'], ['Food', 'Tea and meals are sold on board'], ['Cancellation', 'Free until 24 hours before departure']] },
  bus: { facts: [['Luggage', 'One bag and one backpack included'], ['Stops', 'One 20-minute food stop'], ['Cancellation', 'Free until 6 hours before departure']] },
  cab: { facts: [['Luggage', 'Two bags fit in the boot'], ['Included', 'Fuel, tolls and driver'], ['Cancellation', 'Free until 6 hours before pick-up']] },
  flight: { facts: [['Luggage', '7 kg in the cabin. Checked bags depend on the fare.'], ['Check-in', 'Closes 60 minutes before departure'], ['Cancellation', 'Depends on the fare']] }
};
const wrapDay = m => (m + 1440) % 1440;

// The seats chosen for one ride. They count only while the ride and the number of people stay the same.
const seatsOf = s => { const x = P.adds && P.adds.seats && P.adds.seats[s.key]; return x && x.sig === s.sig && x.list.length === partySize() ? x.list : null; };
const seatWord = list => `${list.length === 1 ? 'Seat' : 'Seats'} ${list.join(', ')}`;
const tripSeat = () => CABIN[P.c.transport] ? { key: 'transport', sig: P.c.transport + (fareOf().i || ''), kind: P.c.transport, rows: P.c.transport === 'bus' ? fareOf().what.match(/\d+/)[0] / 4 : CABIN[P.c.transport].rows } : null;
const rideSeat = (r, s) => s.kind === 'bus' ? { key: r.key, sig: s.name, kind: 'bus', rows: +s.what.match(/\d+/)[0] / 4, title: s.name, sub: `${rideText(r)}, ${r.day.name} ${clock(s.dep)}` } : null;
const seatNote = s => { const l = s && seatsOf(s); return l ? seatWord(l) : ''; };

// The end of every booking card: the price with Choose seat beside it, then Add to itinerary and Proceed to payment.
function payHTML({ price, per, note, seat, on, booked, kept, noPay }) {
  const list = seat && seatsOf(seat), many = partySize() > 1, wait = seat && !list && !booked && !noPay;
  return `<p class="price"><b>${rs(price)}</b> ${per || ''}${list ? `<span class="seat-now">${seatWord(list)}</span>` : ''}${seat && !booked ? `<button class="link" data-seat aria-haspopup="dialog">${list ? 'Change' : 'Choose'} ${many ? 'seats' : 'seat'}</button>` : ''}</p>
    <p>${booked ? 'Booked. This is a demo, so no payment was taken.' : `${note}${kept ? ' It’s in your itinerary.' : ''}`}</p>
    <div class="pay">${kept ? '' : `<button class="btn ${noPay ? '' : 'quiet'}" data-add>${on ? 'Remove from itinerary' : 'Add to itinerary'}</button>`}${noPay ? '' : booked ? '<button class="btn quiet" data-unpay>Cancel booking</button>' : `<button class="btn" data-pay ${wait ? 'disabled aria-describedby="payWait"' : ''}>Proceed to payment</button>`}</div>
    ${wait ? `<p class="pay-wait" id="payWait">Choose ${many ? `${partySize()} seats` : 'a seat'} to go to payment.</p>` : ''}`;
}

// What the card says for the travel, the stay or the activity at a stop.
function bookInfo(d, j) {
  const [label, time] = d.stops[j], b = bookable(d, j), per = isGroup() ? 'per person' : '', at = mins(time), line = (a, x, dur, c, y) => `<ol class="sv-time"><li><b>${a}</b>${x}</li><li class="dur">${dur}</li><li><b>${c}</b>${y}</li></ol>`;
  if (b.k === 'transport') {
    const f = fareOf(), t = { ...TRIP[P.c.transport], mins: f.mins, what: `${f.name}<br>${f.what}` }, home = /home/.test(label), here = placeName(placeOf(label)), dur = `${Math.floor(t.mins / 60) ? `${Math.floor(t.mins / 60)} hr ` : ''}${t.mins % 60 ? `${t.mins % 60} min` : ''}`;
    const seat = tripSeat(), sub = `${home ? `${here} to Delhi` : `Delhi to ${here}`}, ${d.name} ${d.date}`;
    return { b, per, art: P.c.transport, rate: f.rate, what: t.what, sub, time: home ? line(time, here, dur, clock(wrapDay(at + t.mins)), 'Delhi') : line(clock(wrapDay(at - t.mins)), 'Delhi', dur, time, here),
      facts: [[A.oneWay ? 'Ticket' : 'Return trip', A.oneWay ? 'One way' : seat ? 'Included. You keep the same seat number.' : 'Included in the price'], ...t.facts], seat: seat && { ...seat, title: b.name, sub }, note: A.oneWay ? 'One way.' : 'Covers both ways.' };
  }
  if (b.k === 'stay') {
    const s = stayAt(), n = nights();
    return { b, per, art: s.art, rate: s.rate, what: s.name, sub: `${n} ${n === 1 ? 'night' : 'nights'} from ${d.name} ${d.date}`, time: line(time, 'Check in', `${n} ${n === 1 ? 'night' : 'nights'}`, '11:00 am', 'Check out'),
      facts: [['Room', isGroup() && P.c.stay === 'hostel' ? 'Shared dorm for your group' : s.d], ['Also good', s.plus], ['What to bring', 'A photo ID for each person'], ['Cancellation', 'Free until 24 hours before check-in']], note: `${rs(s.p)} a night.` };
  }
  const raft = P.c.activity === 'raft', mine = raft && rafter(), long = raft ? 150 : 120;
  return { b, per, rate: mine && mine.rate, art: mine ? mine.art : P.c.activity, what: raft ? (mine ? mine.what : 'Shared raft with a guide') : 'Small group with a guide', sub: `${d.name} ${d.date}, ${time}`, time: line(time, raft ? 'Start at Shivpuri' : 'Start by the river', raft ? '2 hr 30 min' : '2 hr', clock(at + long), raft ? 'Finish in Rishikesh' : 'Finish at Ram Jhula'),
    facts: raft ? [['Meeting point', 'Shivpuri beach. Be there 15 minutes early.'], ['Included', 'Guide, helmet and life jacket'], ['What to bring', 'Dry clothes and shoes that can get wet'], ['Cancellation', 'Free until 6 pm the day before']]
      : [['Meeting point', 'Ram Jhula bridge, east side'], ['Included', 'A local guide and drinking water'], ['What to bring', 'Shoes with grip'], ['Cancellation', 'Free until 6 pm the day before']], note: 'Already counted in your trip total.' };
}
const bookCard = (d, j) => infoCard(bookInfo(d, j));
function infoCard(i, more = {}) {
  const booked = isBooked(i.b);
  return `<div class="svc open bk"><div class="svc-go"><b>${i.b.name}</b><span>${i.sub}</span></div><div class="more"><div class="more-top">${art(i.art)}<div><b>${i.what}</b>${i.rate ? stars(i.rate) : ''}</div></div>${i.time}
    <h3>Good to know</h3><dl>${i.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><div class="buy">${payHTML({ price: cost(i.b.k, P.c[i.b.k]), per: i.per, note: i.note, seat: i.seat, booked, ...more })}</div></div></div>`;
}
const setBooked = (key, v) => { P.adds.booked = { ...P.adds.booked }; if (v) P.adds.booked[key] = v; else delete P.adds.booked[key]; };
function wireBook(d, j) {
  const box = $('.bk'); if (!box) return;
  const i = bookInfo(d, j), on = (s, f) => { const e = $(s, box); if (e) e.onclick = f; };
  on('[data-seat]', () => openSeats(i.seat));
  // The stop is in the plan already, so this keeps it, with its seat, to pay for later.
  on('[data-add]', () => { X.pay = false; P.adds.kept = { ...P.adds.kept, [i.b.k]: pickSig(i.b.k) }; samePlace(); focusOn('#bookStop'); const got = seatNote(i.seat); sayAdded(i.b.name, `${got ? `${got}. ` : ''}Pay when you review the trip.`, true); });
  on('[data-pay]', e => busy(e.currentTarget, 'Processing…', () => { setBooked(i.b.key, `${i.b.name} ${i.b.sub}`); X.pay = false; samePlace(); focusOn('#unbook'); const a = $('.pl-acts'); reveal(a); setTimeout(() => cheer(a), 200); toast('Booked. This is a demo, so no payment was taken.'); }));
}

/* A service in the list of other options */
const svcBooked = (r, s) => s.kind === 'raft' ? !!rafter() && P.adds.raft.i === s.i && itemBooked('activity') : !!(P.adds.booked && P.adds.booked[`svc:${r.key}`] === s.name);
function wirePay(box, r, s, fail) {
  const seat = $('[data-seat]', box), pay = $('[data-pay]', box), un = $('[data-unpay]', box), back = () => focusOn(`.svc[data-i="${s.i}"] .svc-go`);
  if (seat) seat.onclick = () => openSeats(rideSeat(r, s));
  if (pay) pay.onclick = () => busy(pay, 'Processing…', () => {
    if (s.name === FULL) return fail();
    P.adds[r.key] = { kind: s.kind, i: s.i };
    if (s.kind === 'raft') { const b = { name: bookingName('activity'), sub: `${rs(cost('activity', 'raft'))}${isGroup() ? ' per person' : ''}` }; setBooked('activity', `${b.name} ${b.sub}`); } else setBooked(`svc:${r.key}`, s.name);
    X.more = null; samePlace(); back(); const card = $(`.svc[data-i="${s.i}"]`); reveal(card); setTimeout(() => cheer(card), 260); toast('Booked. This is a demo, so no payment was taken.');
  });
  if (un) un.onclick = () => { setBooked(s.kind === 'raft' ? 'activity' : `svc:${r.key}`); samePlace(); back(); toast('Booking cancelled.'); };
}

/* ---------- The seat pop-up ---------- */
const seatBox = document.createElement('dialog');
seatBox.id = 'seats'; seatBox.setAttribute('aria-labelledby', 'seatsH'); document.body.append(seatBox);
seatBox.onclick = e => { if (e.target === seatBox) seatBox.close(); };
seatBox.addEventListener('close', () => focusOn('[data-seat]'));
// The same seats are always taken on the same ride.
const isTaken = (sig, row, c) => { let h = 7; for (const x of `${sig}${row * 13}${c * 7}`) h = (h * 31 + x.charCodeAt(0)) % 9973; return h % 10 < 4; };
function openSeats(s) {
  const need = partySize(), { sides: [l, r], front } = CABIN[s.kind], all = l + r, name = (row, c) => `${row}${'ABCDEF'[c]}`;
  let mine = [...(seatsOf(s) || [])];
  const where = c => c === 0 || c === all - 1 ? 'window' : c === l - 1 || c === l ? 'aisle' : 'middle';
  const seat = (row, c) => { const n = name(row, c), gone = isTaken(s.sig, row, c); return `<button data-n="${n}" ${gone ? 'disabled' : ''} aria-pressed="false" aria-label="Seat ${n}, ${where(c)}${gone ? ', taken' : ''}">${'ABCDEF'[c]}</button>`; };
  seatBox.innerHTML = `<header><div><h2 id="seatsH">Choose ${need > 1 ? `${need} seats` : 'your seat'}</h2><p>${s.title}</p><p>${s.sub}</p></div><button class="icon" data-x aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    <ul class="seat-key"><li><i></i>Free</li><li><i class="gone"></i>Taken</li><li><i class="you"></i>Yours</li></ul>
    <div class="cabin"><p>${front}</p>${Array.from({ length: s.rows }, (_, i) => `<div class="seat-row">${Array.from({ length: l }, (_, c) => seat(i + 1, c)).join('')}<span>${i + 1}</span>${Array.from({ length: r }, (_, c) => seat(i + 1, l + c)).join('')}</div>`).join('')}</div>
    <footer><p aria-live="polite"></p><button class="btn quiet" data-x>Cancel</button><button class="btn" data-ok>Confirm</button></footer>`;
  const paint = () => {
    $$('[data-n]', seatBox).forEach(b => b.setAttribute('aria-pressed', mine.includes(b.dataset.n)));
    $('footer p', seatBox).innerHTML = mine.length ? `<b>${seatWord(mine)}</b>${need > 1 ? `${mine.length} of ${need} chosen` : ''}` : 'No seat chosen yet';
    $('[data-ok]', seatBox).disabled = mine.length !== need;
  };
  // With every seat chosen, picking one more swaps out the earliest.
  $$('[data-n]', seatBox).forEach(b => b.onclick = () => { const n = b.dataset.n; mine = mine.includes(n) ? mine.filter(x => x !== n) : [...mine, n].slice(-need); paint(); });
  $$('[data-x]', seatBox).forEach(b => b.onclick = () => seatBox.close());
  $('[data-ok]', seatBox).onclick = () => { P.adds.seats = { ...P.adds.seats, [s.key]: { sig: s.sig, list: mine } }; samePlace(); seatBox.close(); const b = $('.buy'); if (b) reveal(b); toast(`${seatWord(mine)} ${need > 1 ? 'are' : 'is'} yours.`); };
  paint(); seatBox.showModal(); $('.cabin', seatBox).scrollTop = 0;
  const first = $('[data-n][aria-pressed=true]', seatBox) || $('[data-n]:not(:disabled)', seatBox); first.focus(); first.scrollIntoView({ block: 'nearest' });
  endSkeleton($('.cabin', seatBox)); if (firstTime(`seats ${s.key} ${s.sig}`)) skeleton($('.cabin', seatBox), 900, 'Checking which seats are free');
}
