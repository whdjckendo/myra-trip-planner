'use strict';
/* ---------- Rafting services and places to eat ----------
   Names, prices, ratings and opening hours are all sample data. */
const RAFTS = [
  { name: 'Himgiri Rafting', art: 'raft-yellow', rate: 4.5, p: 1200, what: 'Shared raft, 8 seats', plus: ['16 km, back to Rishikesh', 'Good for a first time'], extra: 'Dry bag for your phone' },
  { name: 'Two Oars Rafting', art: 'raft-green', rate: 4.7, p: 1900, what: 'Small raft, 5 seats', plus: ['16 km, back to Rishikesh', 'Video of your run included'], extra: 'Video of your run' },
  { name: 'Shivpuri River School', art: 'raft-white', rate: 4.4, p: 1400, what: 'Shared raft, 6 seats', plus: ['16 km, back to Rishikesh', 'Practice in calm water first'], extra: 'A 20-minute paddling lesson' }
];
// The first one is the cafe Myra picks. A saved post swaps it for The Arches Cafe.
const EATS = [
  { name: 'Riverside cafe', art: 'none', rate: 4.4, two: 700, what: 'Cafe, all vegetarian', open: '8 am to 10 pm', seat: 'Tables above the river', dish: 'Wood-fired bread and salads' },
  { name: 'Banyan Thali House', art: 'food', rate: 4.5, two: 500, what: 'North Indian restaurant', open: '11 am to 10 pm', seat: 'Shaded courtyard', dish: 'Unlimited vegetarian thali',
    info: [['The place', 'A shaded courtyard under an old tree'], ['Busy times', 'Families fill it from 1 to 2 pm'], ['Food', 'Unlimited vegetarian thali'], ['Tip', 'Come hungry, as refills keep coming']] },
  { name: 'Jhula Pizza Garden', art: 'pizza', rate: 4.3, two: 900, what: 'Italian restaurant', open: '12 pm to 11 pm', seat: 'Garden tables', dish: 'Wood-oven vegetable pizza',
    info: [['The place', 'Garden tables with plenty of shade'], ['Busy times', 'Dinner is busier than lunch'], ['Food', 'Wood-oven vegetable pizza'], ['Tip', 'One large pizza is enough for two']] },
  { name: 'Little Lhasa Kitchen', art: 'momo', rate: 4.6, two: 450, what: 'Tibetan cafe', open: '10 am to 9 pm', seat: 'Low tables by the window', dish: 'Vegetable momos and thukpa',
    info: [['The place', 'Small, with low tables by the window'], ['Busy times', 'Only 8 tables, so it fills quickly'], ['Food', 'Vegetable momos and thukpa'], ['Tip', 'Ask for the chilli sauce on the side']] }
];
const eatAt = () => { const i = (P.adds && P.adds.lunch || { i: 0 }).i; return { ...EATS[i], i, name: !i && cafe() ? 'The Arches Cafe' : EATS[i].name }; };
const rafter = () => P.adds && P.adds.raft ? RAFTS[P.adds.raft.i] : null;
const table = () => P.adds && P.adds.table;
const eatTime = t => clock(mins(t) + (table() ? table().late : 0));
const folk = n => `${n} ${n === 1 ? 'person' : 'people'}`;
// What was booked for a stop, shown under it in the day list.
const noteOf = label => /^Rafting/.test(label) ? (rafter() ? rafter().name : '') : /^Lunch/.test(label) && table() ? `Table for ${table().n}` : '';

const partySize = () => !isGroup() ? 1 : A.type === 'partner' ? 2 : ({ '2 to 5': 4, '5 to 10': 6, 'more than 10': 12 }[A.size] || 2);

function spotAt(id, d, j) {
  if (id !== 'shivpuri' && id !== 'lunch') return null;
  const raft = id === 'shivpuri', at = mins(d.stops[j][1]) - (raft || !table() ? 0 : table().late);
  return { key: raft ? 'raft' : 'lunch', day: d, j, from: id, to: id, at };
}
function options(r) {
  if (r.key === 'raft') return RAFTS.map((s, i) => ({ ...s, kind: 'raft', i, per: isGroup() ? 'per person' : '', under: 'River rafting from Shivpuri',
    when: `<ol class="sv-time"><li><b>${clock(r.at)}</b>Start at Shivpuri</li><li class="dur">2 hr 30 min</li><li><b>${clock(r.at + 150)}</b>Finish in Rishikesh</li></ol>`,
    facts: [['Meeting point', 'Shivpuri beach. Be there 15 minutes early.'], ['Included', `Guide, helmet and life jacket. ${s.extra}.`], ['What to bring', 'Dry clothes and shoes that can get wet'], ['Cancellation', 'Free until 6 pm the day before']] }));
  return EATS.map((s, i) => ({ ...s, kind: 'eat', i, name: !i && cafe() ? 'The Arches Cafe' : s.name, under: s.what,
    when: `<p class="sv-dish">${s.dish}</p>`, facts: [['Open', s.open], ['Seating', s.seat], ['Price', `About ${rs(s.two)} for two`], ['Cancellation', 'Free until 1 hour before']] })).filter(s => s.i !== eatAt().i);
}

// `here` is true on the restaurant's own stop, which also has the booking box.
function spotHTML(r, here) {
  const raft = r.key === 'raft', has = P.adds.raft;
  const card = s => { const on = raft && has && has.i === s.i, open = X.more === s.i;
    return `<article class="svc spot ${on ? 'on' : ''} ${open ? 'open' : ''}" data-i="${s.i}">${s.kind === 'eat' && !s.i && cafe() ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(s.art)}
      <div class="spot-in"><h3>${s.name}</h3>${stars(s.rate)}<p>${s.what}</p>
        <ul>${(raft ? s.plus : [s.seat, `Open ${s.open}`]).map(x => `<li>${x}</li>`).join('')}</ul>
        <p class="price"><b>${rs(raft ? s.p : s.two)}</b> ${raft ? s.per : 'for two'}</p></div>
      <div class="spot-acts"><button class="call" data-call="${s.name}" aria-label="Call ${s.name}">${CALL}<span>Call</span></button><button class="btn svc-go ${open ? 'quiet' : ''}" data-spot="${s.i}" aria-expanded="${open}" aria-label="${open ? 'Hide details of' : raft ? (on ? 'See details of' : 'Choose') : 'Book a table at'} ${s.name}">${open ? 'Hide details' : raft ? (on ? 'See details' : 'Choose') : 'Book a table'}</button></div>${open ? moreHTML(r, s) : ''}
      ${on ? `<button class="tick" data-unraft aria-label="Added. Remove ${s.name} from your itinerary" title="Added. Remove ${s.name} from your itinerary">${TICK}</button>` : ''}</article>`; };
  return `${here ? bookHTML(r) : ''}<section class="pl-other spots" aria-labelledby="otherH"><h2 id="otherH">${raft ? 'Other rafting services' : here ? 'Other cafes and restaurants' : 'Cafes and restaurants nearby'}</h2>
    <p>${raft ? `From Shivpuri, ${r.day.name} ${r.day.date}. ${has ? `You’ve chosen ${rafter().name}.` : `Your plan has ${rs(DATA.activity.opts.raft.p)} for rafting.`}` : here ? 'Close to the same stretch of river. You pay at the table, so your trip total stays the same.' : `Choosing one replaces lunch at ${eatAt().name}. You pay at the table.`}</p>
    <div class="spot-row">${options(r).map(card).join('')}</div></section>`;
}
const fields = r => `<div class="tb-f"><span id="tbT">Time</span><div class="tb-times" role="group" aria-labelledby="tbT">${[0, 15, 30].map(m => `<button data-late="${m}" aria-pressed="${!m}">${clock(r.at + m)}</button>`).join('')}</div></div>
  <div class="tb-f"><span>People</span><div class="tb-n" role="group" aria-label="People"><button data-n="-1" aria-label="One less">&minus;</button><output aria-live="polite">${partySize()}</output><button data-n="1" aria-label="One more">+</button></div></div>`;
function bookHTML(r) {
  const t = table(), n = eatAt().name, call = `<button class="call" data-call="${n}" aria-label="Call ${n}">${CALL}<span>Call</span></button>`;
  return `<section class="table ${t ? 'done' : ''}" aria-label="Book a table at ${n}">${t
    ? `<i class="tick">${TICK}</i><p tabindex="-1"><b>Table for ${folk(t.n)} at ${clock(r.at + t.late)}</b><span>This is a demo, so nothing was sent to ${n}.</span></p><div class="tb-acts">${call}<div class="pair"><button class="btn quiet" id="dropStop" aria-label="Remove ${n} from your itinerary">Remove</button><button class="btn quiet" id="untable">Cancel booking</button></div></div>`
    : `${fields(r)}<div class="tb-acts">${call}<div class="pair"><button class="btn quiet" id="dropStop" aria-label="Remove ${n} from your itinerary">Remove</button><button class="btn" id="bookTable" aria-label="Book a table at ${n}">Book</button></div></div>`}</section>`;
}
// Returns the booking being filled in: minutes after the planned lunch time, and how many people.
function wireTable(root) {
  const T = { late: 0, n: partySize() };
  const paint = () => { $$('[data-late]', root).forEach(b => b.setAttribute('aria-pressed', +b.dataset.late === T.late)); $('output', root).textContent = T.n; $$('[data-n]', root).forEach(b => b.disabled = T.n + +b.dataset.n < 1 || T.n + +b.dataset.n > 12); };
  $$('[data-late]', root).forEach(b => b.onclick = () => { T.late = +b.dataset.late; paint(); });
  $$('[data-n]', root).forEach(b => b.onclick = () => { T.n += +b.dataset.n; paint(); });
  if ($('output', root)) paint();
  return T;
}
function wireSpot(r) {
  const main = $('.pl-main');
  $$('[data-spot]', main).forEach(b => b.onclick = () => { toggleMore(+b.dataset.spot); samePlace(); showMore(+b.dataset.spot); });
  wireCalls(main);
  const box = $('.table', main), T = box && wireTable(box);
  if ($('.more', main)) wireMore($('.more', main), r, options(r).find(s => s.i === X.more));
  if ($('[data-unraft]')) $('[data-unraft]').onclick = () => { const { i } = P.adds.raft; removeRide('raft'); samePlace(); focusOn(`.svc[data-i="${i}"] .svc-go`); toast('Removed from your itinerary.'); };
  if ($('#bookTable')) $('#bookTable').onclick = () => bookTable(T);
  if ($('#untable')) $('#untable').onclick = () => { delete P.adds.table; samePlace(); focusOn('#bookTable'); toast('Booking cancelled.'); };
}
// Ends on the restaurant's own stop, wherever the booking was made.
function bookTable(T) {
  P.adds.table = { ...T }; const [d, j] = lunchStop(); openPlace(d.k, j); reveal($('.table'));
  const box = $('.table'); focusOn('.table p'); setTimeout(() => cheer(box), 200);
  toast(`Table booked at ${eatAt().name}.`);
}
/* ---------- Ratings as stars. The number is read out, and shown beside them ---------- */
const STAR = '<svg viewBox="0 0 90 18" aria-hidden="true">' + [0, 18, 36, 54, 72].map(x => `<path transform="translate(${x})" d="M9 1.600l2.300 4.800 5.200.7-3.800 3.600.9 5.200L9 13.400l-4.600 2.500.9-5.200L1.500 7.100l5.200-.7z"/>`).join('') + '</svg>';
const stars = n => `<span class="stars" role="img" aria-label="Rated ${n} out of 5"><span class="st-row">${STAR}<span class="st-on" style="width:${n * 20}%">${STAR}</span></span><span class="st-n">${n}</span></span>`;

/* ---------- Places to stay: five for each type, the first at the price already in the plan ---------- */
// A sixth entry marks a women-safe place. Its words replace the last detail, or the room type in a hostel.
const STAYS = {
  guest: [['Ganga Hill Guesthouse', 4.6, 3200, 'Hill-view room', 'Breakfast included', 'Rated safe by women'], ['Neem Tree Guesthouse', 4.4, 2800, 'Garden room', 'Front desk all night', 'Rated safe by women'], ['Blue Lantern House', 4.7, 3600, 'River-view balcony', 'Close to cafes', 'Rated safe by women'], ['Tapovan Terrace Stay', 4.3, 2600, 'Shared rooftop', 'Breakfast included'], ['Cedar Lane Guesthouse', 4.5, 3400, 'Quiet lane, hill view', 'Parking included', 'Rated safe by women']],
  hostel: [['Riverbend Hostel', 4.4, 1250, '6-bed dorm', 'Lockers and hot water', 'Women-only dorm'], ['Backpack Junction', 4.2, 950, '8-bed dorm', 'Shared kitchen', 'Women-only dorm'], ['Slow Mornings Hostel', 4.6, 1450, '4-bed dorm', 'Morning yoga included'], ['Bridge View Hostel', 4.3, 1100, '6-bed dorm', 'Cafe downstairs', 'Women-only dorm'], ['Pine Bunk House', 4.1, 850, '8-bed dorm', 'Lockers included']],
  cottage: [['Marigold Cottage', 4.7, 3750, 'Own entrance and garden', 'Hill view'], ['Riverstone Cottage', 4.8, 4600, 'Private deck', 'River view'], ['Little Orchard Cottage', 4.5, 3500, 'Fruit garden', 'Small kitchen'], ['Sunny Side Cottage', 4.4, 3300, 'Morning sun', 'Parking included'], ['Fern Hollow Cottage', 4.6, 4100, 'Among the trees', 'Outdoor fireplace']]
};
const WOMEN_SAFE = /\bwom[ae]n.{0,3}safe|safe (?:stay |place |hotel )?for wom[ae]n|wom[ae]n.only/i;
// Groups share a dorm of their own, so a women-only dorm does not apply to them.
const safeStays = v => v === 'hostel' && isGroup() ? [] : STAYS[v].map((x, i) => x[5] ? i : -1).filter(i => i >= 0);
// True only for someone who has signed in and asked for women-safe stays, and only for a type that has them.
const womenSafe = (v = P.c.stay) => S.signedIn && !!A.safe && !!v && safeStays(v).length > 0;
const stayRow = (v, i) => { const [name, rate, p, d, plus, safe] = STAYS[v][i], on = safe && womenSafe(v); return [name, rate, p, on && v === 'hostel' ? safe : d, on && v !== 'hostel' ? safe : plus]; };
const stayList = v => STAYS[v].map((x, i) => i).filter(i => !womenSafe(v) || safeStays(v).includes(i));
// Picks are kept per type, so going back to a type brings the same place back.
function stayAt(v = P.c.stay) {
  const was = P.adds && P.adds.stay && P.adds.stay[v], i = stayList(v).includes(was || 0) ? was || 0 : stayList(v)[0], [name, rate, p, d, plus] = stayRow(v, i);
  return { i, name, rate, p, d, plus, chosen: was !== undefined && was !== null && was !== false, art: i ? `${v}-${i + 1}` : v };
}
function staysHTML(gap) {
  const v = P.c.stay, now = stayAt(), l = limit(), n = nights(), t = total(P.c), kind = { guest: 'Guesthouses', hostel: 'Hostels', cottage: 'Private cottages' }[v];
  const card = i => { const [name, rate, p, d, plus] = stayRow(v, i), on = i === now.i, over = l === null ? 0 : t + (p - now.p) * n - l;
    return `<label class="cmp-card">${art(i ? `${v}-${i + 1}` : v, 'top')}<span class="cmp-in"><span class="cmp-n"><input type="radio" name="place" value="${i}" ${on ? 'checked' : ''}><b>${name}</b></span>${stars(rate)}<span>${v === 'hostel' && isGroup() ? 'Shared dorm for your group' : d}</span><span>${plus}</span>
      <span class="cmp-p"><strong>${rs(p * n)}</strong><span>${on ? 'In your plan' : gap((p - now.p) * n)}</span>${on ? addPick : ''}</span>${over > 0 ? `<span class="cmp-over">${rs(over)} over your limit</span>` : ''}</span></label>`; };
  return `<section class="cmp" aria-labelledby="cmpH"><header><div><h2 id="cmpH">${kind} in Tapovan</h2><p>Prices are for ${n} ${n === 1 ? 'night' : 'nights'}${isGroup() ? ', per person' : ''}. Pick one and your total updates.</p></div><button class="link" id="cmpDone">Back to map</button></header>
    <div class="cmp-grid ${{ 5: 'five', 4: 'four' }[stayList(v).length] || ''}" role="radiogroup" aria-labelledby="cmpH">${stayList(v).map(card).join('')}</div></section>`;
}
/* ---------- Services for each way to travel: the first is at the price already in the plan ---------- */
// Name, rating, fare both ways, what it is, minutes each way, and one more thing worth knowing. Sample data.
const FARES = {
  train: [['Haridwar Morning Express', 4.4, 2900, 'AC chair car', 300, 'Meals sold on board'], ['Doab Superfast', 4.6, 3600, 'Executive chair car', 270, 'Breakfast included'], ['River Plains Mail', 4, 2300, 'Non-AC chair car', 360, 'Lowest train fare']],
  bus: [['Shivalik Coaches', 4.3, 1900, 'AC coach, 36 seats', 390, 'One food stop'], ['Upper Ganga Lines', 4.5, 2300, 'AC recliner, 28 seats', 360, 'Fewer stops'], ['Plains Connect', 4, 1500, 'Non-AC coach, 40 seats', 420, 'Lowest bus fare'], ['Hill Premium', 4.7, 2700, 'Luxury coach, 24 seats', 360, 'Blanket and water included']],
  cab: [['Hillway Cabs', 4.4, 6200, 'Sedan for up to 4 people', 270, 'Fuel and tolls included'], ['Doorstep Cabs', 4.6, 7400, 'SUV for up to 6 people', 270, 'More room for bags'], ['Town to Hills', 4.1, 5600, 'Hatchback for up to 3 people', 285, 'Lowest cab fare']],
  flight: [['Skylark Air', 4.3, 7800, 'Economy', 50, '15 kg checked in'], ['Northwind Air', 4.5, 8900, 'Economy with extra legroom', 50, 'Free changes'], ['Bluebird Air', 4.1, 7100, 'Economy, cabin bag only', 55, 'Lowest flight fare']]
};
const FARE_WORD = { train: 'Train', bus: 'Bus', cab: 'Cab', flight: 'Flight' };
// Picks are kept per way to travel, so going back to one brings the same service back.
function fareOf(v = P.c.transport) {
  const was = P.adds && P.adds.fare && P.adds.fare[v], i = was || 0, [name, rate, p, what, mins, plus] = FARES[v][i];
  return { i, name, rate, p, what, mins, plus, chosen: was !== undefined };
}
const fareCost = i => cost('transport', P.c.transport) + (FARES[P.c.transport][i][2] - fareOf().p) / (A.oneWay ? 2 : 1);
const durText = m => `${Math.floor(m / 60) ? `${Math.floor(m / 60)} hr` : ''}${m % 60 ? ` ${m % 60} min` : ''}${A.oneWay ? '' : ' each way'}`.trim();
function faresHTML(gap) {
  const v = P.c.transport, now = fareOf(), l = limit(), t = total(P.c), all = FARES[v];
  const card = ([name, rate, , what, mins, plus], i) => { const on = i === now.i, d = fareCost(i) - fareCost(now.i), over = l === null ? 0 : t + d - l;
    return `<label class="cmp-card">${art(v, 'top')}<span class="cmp-in"><span class="cmp-n"><input type="radio" name="ride" value="${i}" ${on ? 'checked' : ''}><b>${name}</b></span>${stars(rate)}<span>${what}, ${durText(mins)}</span><span>${plus}</span>
      <span class="cmp-p"><strong>${rs(fareCost(i))}</strong><span>${on ? 'In your plan' : gap(d)}</span>${on ? addPick : ''}</span>${over > 0 ? `<span class="cmp-over">Takes you ${rs(over)} over your limit</span>` : ''}</span></label>`; };
  return `<section class="cmp" aria-labelledby="cmpH"><header><div><h2 id="cmpH">${FARE_WORD[v]} options from Delhi</h2><p>${A.oneWay ? 'Prices are one way' : 'Prices cover both ways'}${isGroup() ? ', per person' : ''}. Pick one and your total updates.</p></div><button class="link" id="cmpDone">Back to map</button></header>
    <div class="cmp-grid ${all.length === 4 ? 'four' : ''}" role="radiogroup" aria-labelledby="cmpH">${all.map(card).join('')}</div></section>`;
}
function wireStays() {
  $$('.cmp input[name=place]').forEach(i => i.onchange = () => {
    P.adds.stay = { ...P.adds.stay, [P.c.stay]: +i.value }; P.say = ''; P.undo = null; render(); focusOn(`.cmp input[value="${i.value}"]`);
  });
}
