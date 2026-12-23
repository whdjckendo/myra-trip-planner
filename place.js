'use strict';
/* ---------- A stop up close: what travellers say, and other ways to get to the next stop ----------
   Place notes, services, fares and ratings are all sample data. */
const PLACE = {
  station: ['Haridwar station', 'train', ['Getting out', 'Autos wait right by the main exit'], ['Busy times', 'Weekend mornings, so keep 15 minutes spare'], ['Food', 'Tea and snack stalls on the platform'], ['Tip', 'Agree the auto fare before you get in']],
  haridwar: ['Haridwar', 'cab', ['On the way', 'A good place for a tea break'], ['Busy times', 'Traffic builds up near the river by noon'], ['Food', 'Simple vegetarian places along the main road'], ['Tip', 'Keep small change for parking']],
  airport: ['Dehradun airport', 'flight', ['Getting out', 'Small terminal, so bags arrive quickly'], ['Busy times', 'Late mornings, when flights land together'], ['Food', 'One cafe inside, little outside'], ['Tip', 'Sort out your ride before you land']],
  busstand: ['Rishikesh bus stand', 'bus', ['Getting out', 'Shared autos to Tapovan leave from the gate'], ['Busy times', 'Friday nights and Sunday afternoons'], ['Food', 'Tea stalls open early'], ['Tip', 'Check which side your bus leaves from']],
  stay: ['Tapovan', 'stay', ['The area', 'Cafes, yoga studios and hill views'], ['Busy times', 'Quiet before 9 am, lively after sunset'], ['Food', 'Plenty of cafes within a short walk'], ['Tip', 'Lanes are steep, so pack light']],
  parmarth: ['Parmarth Niketan', 'diya', ['The aarti', 'Singing and lamps by the river at sunset'], ['Busy times', 'Arrive 30 minutes early for a seat'], ['Good to know', 'You leave your shoes at the entrance'], ['Tip', 'Bring a layer, as evenings by the river are cold']],
  lunch: ['Riverside cafe', 'none', ['The view', 'Tables look out over the river'], ['Busy times', 'Fullest between 1 and 2 pm'], ['Food', 'Large vegetarian menu'], ['Tip', 'Ask for a seat by the edge']],
  triveni: ['Triveni Ghat', 'diya', ['The place', 'Wide steps down to the water'], ['Busy times', 'Sunset, when the evening aarti begins'], ['Food', 'Street snacks in the market behind'], ['Tip', 'Watch your step, as the stone gets wet']],
  shivpuri: ['Shivpuri', 'raft', ['Rafting', 'Guides give a safety talk before you start'], ['Busy times', 'Weekend mornings, so arrive on time'], ['Good to know', 'You will get wet, so bring dry clothes'], ['Tip', 'Leave your phone in the locker']],
  walk: ['Riverside walk', 'walk', ['The path', 'Mostly flat, with places to sit'], ['Busy times', 'Calmest before 10 am'], ['Good to know', 'Some stretches have no shade'], ['Tip', 'Wear shoes with grip']],
  neer: ['Neer Garh waterfall', 'fall', ['The walk', 'A short uphill climb to the pools'], ['Busy times', 'Quietest in the early morning'], ['Food', 'Tea and noodles at small stalls'], ['Tip', 'The water is very cold in winter']],
  beatles: ['Beatles Ashram', 'ashram', ['The place', 'Murals inside old meditation halls'], ['Busy times', 'Late morning at weekends'], ['Good to know', 'There is an entry fee'], ['Tip', 'Allow about 90 minutes to see it all']],
  kunjapuri: ['Kunjapuri temple', 'temple', ['The view', 'Clear mornings show the snow peaks'], ['Busy times', 'Sunrise'], ['Good to know', 'Expect a long flight of steps'], ['Tip', 'Carry a warm jacket']],
  yoga: ['Yoga class', 'yoga', ['The class', 'Beginners are welcome'], ['Busy times', 'Morning classes fill first'], ['Good to know', 'Mats are provided'], ['Tip', 'Eat after the class, not before']],
  market: ['Ram Jhula market', 'market', ['Shopping', 'Books, beads and cotton clothes'], ['Busy times', 'Late afternoon'], ['Food', 'Sweet shops and juice stalls'], ['Tip', 'Compare prices at a few stalls']]
};
const PLACE_OF = [[/Haridwar station|Train home/, 'station'], [/Haridwar|Drive home/, 'haridwar'], [/Dehradun/, 'airport'], [/Get off|Bus home/, 'busstand'], [/Check in|Slow afternoon/, 'stay'], [/Parmarth/, 'parmarth'], [/Lunch/, 'lunch'], [/Triveni/, 'triveni'], [/Shivpuri/, 'shivpuri'], [/walk/, 'walk'], [/Neer Garh/, 'neer'], [/Beatles/, 'beatles'], [/Kunjapuri/, 'kunjapuri'], [/Yoga/, 'yoga'], [/Ram Jhula/, 'market']];
const placeOf = label => PLACE_OF.find(p => p[0].test(label))[1];
const placeName = id => id === 'lunch' ? eatAt().name : PLACE[id][0];
const placeArt = id => id === 'stay' ? P.c.stay : id === 'lunch' ? eatAt().art : PLACE[id][1];
// The part of a stop's label that names the place is shown as a link.
const PLACE_WORDS = /Haridwar station|Haridwar|Dehradun|Rishikesh|Tapovan|Parmarth Niketan|Triveni Ghat|The Arches Cafe|Riverside cafe|Banyan Thali House|Jhula Pizza Garden|Little Lhasa Kitchen|the river$|Shivpuri|riverside walk|Neer Garh waterfall|Beatles Ashram|Kunjapuri temple|Ram Jhula market|Delhi/;
// The arrow stays attached to the last word, so it never wraps onto a line of its own.
const stopLink = label => { const t = label.replace(PLACE_WORDS, '<em>$&</em>'), cut = t.replace(/<\/?em>$/, '').lastIndexOf(' ') + 1, open = t.lastIndexOf('<em>') < cut && t.indexOf('</em>') > cut; return `${t.slice(0, cut)}${open ? '</em>' : ''}<span class="keep">${open ? '<em>' : ''}${t.slice(cut)}${CHEV}</span>`; };

const HUBS = ['station', 'haridwar', 'airport', 'busstand'];
const SHARE = { station: 600, airport: 900 }; // the cab that is already part of the train and flight prices
const mins = t => { const m = t.match(/(\d+):(\d+) (am|pm)/); return (m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; };
const clock = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`;

// Every ride between two stops of the current plan, in order.
function rides() {
  const D = dayPlan(snap()), list = [];
  D.forEach((d, i) => d.stops.forEach((s, j) => {
    const from = placeOf(s[0]), next = d.stops[j + 1], last = i === D.length - 1;
    const to = next ? placeOf(next[0]) : from === 'stay' || last ? null : 'stay';
    if (!to || to === from) return;
    list.push({ key: `${d.k}:${from}>${to}`, day: d, n: i + 1, j, from, to, at: mins(s[1]), by: next ? mins(next[1]) : null });
  }));
  return list;
}
// The ride that matters at a stop: onwards from it, or into it when nothing follows.
const rideAt = (k, j) => { const l = rides().filter(r => r.day.k === k); return l.find(r => r.j === j) || l.find(r => r.j === j - 1); };

const KINDS = { bus: ['Bus', 'bus'], cab: ['Cab', 'cab'], rent: ['Rentals', 'scooter'] };
const NAMES = {
  bus: [['Himgiri Shuttle', 4.4, 'AC minibus, 20 seats'], ['Ganga Valley Bus', 4.2, 'AC coach, 36 seats'], ['Tapovan Local', 3.9, 'Non-AC bus, 28 seats']],
  rent: [['Pahadi Scooters', 4.5, 'Automatic scooter, 110cc'], ['Riverbend Bikes', 4.3, 'Motorcycle, 350cc'], ['Laxman Cycles', 4.1, 'Geared bicycle']]
};
function services(kind, r) {
  if (kind === 'cab') return []; // the empty state: no other cabs found
  const long = [r.from, r.to].some(x => HUBS.includes(x) && x !== 'busstand');
  if (kind === 'rent') return NAMES.rent.map((n, i) => ({ kind, i, name: n[0], rate: n[1], what: n[2], p: [500, 1200, 300][i], per: 'per day', dep: r.at + 10 }));
  const gap = r.by === null ? 180 : r.by - r.at, ride = Math.min(long ? 50 : 20, Math.max(10, gap - 15)), slack = gap - ride;
  return NAMES.bus.map((n, i) => {
    const dep = r.at + Math.round(slack * [.3, .55, .85][i] / 5) * 5;
    return { kind, i, name: n[0], rate: n[1], what: n[2], p: (long ? [180, 150, 90] : [60, 50, 30])[i], per: isGroup() ? 'per person' : '', dep, arr: dep + ride, ride };
  });
}
// P.adds holds what the traveller added, one service per ride. Rides that left the plan are ignored.
const added = c => {
  if (!P.adds || !Object.keys(P.adds).length || !c.transport) return [];
  const was = P.c; P.c = c; const list = rides(); P.c = was;
  return list.filter(r => P.adds[r.key]).map(r => ({ ...r, s: services(P.adds[r.key].kind, r)[P.adds[r.key].i] }));
};
const cabShare = r => SHARE[r.from] || SHARE[r.to] || 0;
const extras = c => added(c).reduce((s, r) => s + r.s.p, 0);
const savedCabs = c => added(c).reduce((s, r) => s + cabShare(r), 0);
const rideText = r => `${placeName(r.from)} to ${placeName(r.to)}`;
const kindWord = s => s.kind === 'rent' ? (s.i === 2 ? 'Bicycle' : s.i ? 'Motorcycle' : 'Scooter') : 'Bus';
// "Train to Haridwar, then cab" becomes "then bus" once a bus replaces that cab.
function bookingName(k, o = pick(k)) {
  if (k === 'stay' && o === pick(k) && stayAt().chosen) return stayAt().name;
  if (k === 'activity' && P.c.activity === 'raft' && o === pick(k) && rafter()) return `Rafting with ${rafter().name}`;
  const r = k === 'transport' && o === pick(k) && added(P.c).find(x => SHARE[x.from]);
  return r ? o.n.replace('then cab', `then ${lower(kindWord(r.s))}`) : o.n;
}
function removeRide(key) { delete P.adds[key]; save(); }

/* ---------- The place screen ---------- */
const X = { day: null, j: 0, kind: null, sat: false };
const CALL = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 3.500l3 .5 1.500 4-2 1.700a13 13 0 0 0 5.300 5.300l1.700-2 4 1.500.5 3c0 1.700-1.300 3-3 3C10 20.500 3.500 14 3.500 6.500c0-1.700 1.300-3 3-3z"/></svg>';
const TICK = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const CHEV = '<svg class="chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

function openPlace(k, j, kind = null) {
  const D = dayPlan(snap()), at = D.findIndex(d => d.k === k), d = D[at], s = d && d.stops[j];
  if (!s) return render();
  const id = placeOf(s[0]), info = id === 'lunch' && eatAt().info ? [0, 0, ...eatAt().info] : PLACE[id], spot = spotAt(id, d, j), r = spot ? null : rideAt(k, j);
  Object.assign(X, { day: k, j, kind }); view = 'place';
  show(`<div class="place"><section class="map near ${X.sat ? 'sat' : ''}" aria-label="Map around ${placeName(id)}">${canvasHTML(D, [[placeName(id), s[2][0], s[2][1] + 21, 'm', id === 'lunch' && snap(), id]])}
      <div class="maptype" role="group" aria-label="Map type"><button aria-pressed="${!X.sat}" data-sat="">Simplified</button><button aria-pressed="${X.sat}" data-sat="1">Satellite</button></div>
      <div class="days">${dayHTML(d, at, j)}</div></section>
    <section class="pl-main"><header><h1 tabindex="-1">${placeName(id)}</h1>${id === 'lunch' ? stars(eatAt().rate) : ''}<p>Based on Google reviews of travellers (sample)</p></header>
      <div class="pl-about">${id === 'lunch' && snap() ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(placeArt(id))}<dl>${info.slice(2).map(n => `<div><dt>${n[0]}</dt><dd>${n[1]}</dd></div>`).join('')}</dl></div>
      ${spot ? spotHTML(spot) : ''}${r ? `<section class="pl-other" aria-labelledby="otherH"><h2 id="otherH">Other options</h2><p>${rideText(r)}, ${r.day.name} ${r.day.date}</p><div class="pl-opts" id="opts"></div></section>` : ''}</section></div>`);
  $('.place').prepend($('.pl-main'));
  $('.canvas').dataset.at = s[2];
  $('.canvas').insertAdjacentHTML('beforeend', `<b class="daymark" style="left:${s[2][0]}px;top:${s[2][1] - 18}px">Day ${at + 1}</b>`);
  fitMap(); wireDays();
  wireSat(); wireMap(); if (spot) wireSpot(spot);
  if (r) paintOpts(r);
}
function wireSat() {
  $$('[data-sat]').forEach(b => b.onclick = () => { X.sat = !!b.dataset.sat; $('.map').classList.toggle('sat', X.sat); $$('[data-sat]').forEach(x => x.setAttribute('aria-pressed', !!x.dataset.sat === X.sat)); });
}

// A dashed route that draws itself and ends in a cross. Each use needs its own id.
const deadEnd = id => `<svg viewBox="0 0 220 108" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="108"><path class="reveal" d="M4 100C50 90 92 74 84 40C78 12 40-4 22 16C4 40 40 74 76 84C116 96 160 88 192 64"/></mask></defs><path mask="url(#${id})" stroke-dasharray="6 5" d="M4 100C50 90 92 74 84 40C78 12 40-4 22 16C4 40 40 74 76 84C116 96 160 88 192 64"/><path class="cross" d="M176 48l32 32M208 48l-32 32"/></svg>`;
function paintOpts(r) {
  const has = P.adds[r.key], box = $('#opts');
  const tick = (label, attr = '') => `<button class="tick" ${attr} aria-label="${label}" title="${label}">${TICK}</button>`;
  box.innerHTML = `<div class="kinds" role="group" aria-label="Ways to travel">${Object.entries(KINDS).map(([k, v]) => `<button class="kind" data-kind="${k}" aria-pressed="${X.kind === k}"><span>${art(v[1])}${has && has.kind === k ? `<i class="tick">${TICK}</i>` : ''}</span><b>${v[0]}</b></button>`).join('')}</div>
    <div class="found" aria-live="polite">${X.kind === 'cab' ? `<div class="oops">${deadEnd('drawn')}
        <p>Oops! Could not find cab options. Look for <button class="link" data-kind="bus">bus instead</button>?</p></div>`
      : X.kind ? services(X.kind, r).map(s => { const on = has && has.kind === s.kind && has.i === s.i;
        return `<div class="svc ${on ? 'on' : ''}" data-i="${s.i}"><button class="svc-go" data-go="${s.i}"><b>${s.name} ${stars(s.rate)}</b><span>${isDown(r, s) && !on ? 'Unavailable' : `${s.kind === 'bus' ? `${clock(s.dep)}, ` : ''}${rs(s.p)} ${s.per}`}</span></button><button class="call" data-call="${s.name}" aria-label="Call ${s.name}">${CALL}<span>Call</span></button>${on ? tick(`Added. Remove ${s.name} from your itinerary`, 'data-remove') : ''}</div>`; }).join('') : ''}</div>`;
  $$('[data-kind]', box).forEach(b => b.onclick = () => { X.kind = b.dataset.kind; paintOpts(r); focusOn(`.kind[data-kind=${X.kind}]`); });
  $$('[data-go]', box).forEach(b => b.onclick = () => openService(r, services(X.kind, r)[b.dataset.go]));
  wireCalls(box);
  const off = $('[data-remove]', box);
  if (off) off.onclick = () => { const i = has.i; removeRide(r.key); openPlace(X.day, X.j, X.kind); focusOn(`.svc[data-i="${i}"] .svc-go`); toast('Removed from your itinerary.'); };
}
// Calls are shown but not placed, because the services are made up.
function wireCalls(root) {
  $$('[data-call]', root).forEach(b => b.onclick = () => {
    const on = b.classList.toggle('calling'); $('span', b).textContent = on ? 'End call' : 'Call'; clearTimeout(b.t);
    if (!on) return;
    toast(`Calling ${b.dataset.call}. This is a demo, so no real call is made.`);
    b.t = setTimeout(() => { b.classList.remove('calling'); $('span', b).textContent = 'Call'; }, 5000);
  });
}

/* ---------- The service's own page, outside Myra ---------- */
let shown = null, after = null;
// Ganga Valley Bus stands in for a service that has run out. That shows once someone tries to add it.
const FULL = 'Ganga Valley Bus', down = new Set();
const isDown = (r, s) => down.has(`${r.key} ${s.name}`);
const page = $('#service'), home = $('main'), navs = $$('.site-header nav .nav-link'), navFirst = navs[0];
function openService(r, s) {
  shown = { r, s }; dlg.close(); paintService();
  if (!PANE) history.pushState({ service: true }, ''); scrollTo(0, 0); $('h1', page).focus({ preventScroll: true });
}
function paintService() {
  const { r, s } = shown, bus = s.kind === 'bus', has = P.adds[r.key], on = has && has.kind === s.kind && has.i === s.i, share = cabShare(r);
  home.hidden = true; page.hidden = false;
  navs.forEach(n => { const cur = n.textContent === (bus ? 'Buses' : 'More'); n.classList.toggle('current', cur); cur ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'); });
  const own = s.kind === 'raft' || s.kind === 'eat', facts = own ? s.facts : bus ? [['Pick-up point', `Main gate, ${placeName(r.from)}. Be there 10 minutes early.`], ['Drop-off point', placeName(r.to)], ['Luggage', 'One bag and one backpack included'], ['Cancellation', 'Free until 2 hours before departure']]
    : [['Pick-up point', `Near ${placeName(r.from)}`], ['Return', 'Same place, by 8:00 pm'], ['What to bring', s.i === 2 ? 'Any photo ID' : 'Driving licence and a photo ID'], ['Included', s.i === 2 ? 'Helmet and lock' : 'Two helmets. Fuel is extra.']];
  page.innerHTML = `<div class="sv-top"><div class="wrap"><button class="link" id="svBack"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>Back to Myra</button><h1 tabindex="-1">${s.name}</h1><p>${own ? s.under : rideText(r)}, ${r.day.name} ${r.day.date}</p></div></div>
    <div class="wrap sv"><div class="sv-main">
      <section class="sv-card sv-head">${s.kind === 'eat' && !s.i && cafe() ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(own ? s.art : bus ? 'bus' : 'scooter')}<div><h2>${s.what}</h2><p>${stars(s.rate)} Sample rating</p>
        ${own ? s.when : bus ? `<ol class="sv-time"><li><b>${clock(s.dep)}</b>${placeName(r.from)}</li><li class="dur">${s.ride} min</li><li><b>${clock(s.arr)}</b>${placeName(r.to)}</li></ol>` : `<ol class="sv-time"><li><b>${clock(s.dep)}</b>Pick up near ${placeName(r.from)}</li><li class="dur">1 day</li><li><b>8:00 pm</b>Return</li></ol>`}</div></section>
      <section class="sv-card"><h2>Good to know</h2><dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></section></div>
    <aside class="sv-card sv-buy">${!on && isDown(r, s) ? `<div class="oops" role="alert">${deadEnd('drawnOut')}<p tabindex="-1">Sorry, the service is unavailable.</p></div>
      <button class="btn" id="svMore">See more options on Myra</button>` : s.kind === 'eat' ? eatBuy(r, s) : `<p class="price"><b>${rs(s.p)}</b> ${s.per}</p><p>${on ? 'This is in your itinerary.' : s.kind === 'raft' ? `Replaces the ${rs(has ? rafter().p : DATA.activity.opts.raft.p)} rafting in your plan.` : has ? 'This replaces the service you added for this ride.' : share ? `Replaces the ${rs(share)} cab in your plan.` : 'Added to your trip total.'}</p>
      <button class="btn" id="svAdd">${on ? 'Remove from itinerary' : 'Add to itinerary'}</button><button class="btn quiet" id="svMore">See more options on Myra</button>
      <button class="call" data-call="${s.name}">${CALL}<span>Call</span></button>`}</aside></div>`;
  const leave = what => () => { after = what; PANE ? dispatchEvent(new PopStateEvent('popstate')) : history.back(); };
  $('#svBack').onclick = $('#svMore').onclick = leave('more');
  if (s.kind === 'eat') wireTable(page);
  if ($('#svAdd')) $('#svAdd').onclick = !on && s.name === FULL ? () => { down.add(`${r.key} ${s.name}`); paintService(); $('.oops p', page).focus({ preventScroll: true }); } : leave(on ? 'remove' : 'add');
  wireCalls(page);
}
// Leaving the page, by a button or the browser's Back, returns to where the traveller was in Myra.
addEventListener('popstate', () => {
  if (!shown) return;
  const { r, s } = shown, what = after; shown = after = null;
  page.hidden = true; page.innerHTML = ''; home.hidden = false;
  navs.forEach(n => { n.classList.toggle('current', n === navFirst); n === navFirst ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current'); });
  if (what === 'home') return;
  if (what === 'add') { P.adds[r.key] = { kind: s.kind, i: s.i }; if (s.kind === 'eat') P.adds.table = { ...T }; save(); }
  if (what === 'remove') removeRide(r.key);
  dlg.showModal(); openPlace(X.day, X.j, X.kind);
  if (s.kind === 'eat' && what === 'add') return tableBooked();
  focusOn(`.svc[data-i="${s.i}"] .svc-go`);
  if (what === 'remove') toast('Removed from your itinerary.');
  if (what === 'add') { const card = $(`.svc[data-i="${s.i}"]`); card.scrollIntoView({ block: 'nearest' }); setTimeout(() => cheer(card), 260); toast(`${s.name} is in your itinerary.`); }
});
navFirst.addEventListener('click', () => { if (shown) { after = 'home'; history.back(); } });

// The card lights up while small ribbons and sparkles pop out of it.
function cheer(card) {
  if (!card.isConnected) return;
  card.classList.add('cheer');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const box = $('#flyer'), a = card.getBoundingClientRect(), b = dlg.getBoundingClientRect(), colours = ['#0f7bff', '#ff5310', '#eb2026', '#ffd08a', '#8fc7ad'];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span'), ribbon = i % 5 < 2, side = i / 25, x = a.left - b.left + a.width * side, y = a.top - b.top + (i % 2 ? 0 : a.height), R = (m, n) => m + Math.random() * (n - m);
    s.className = 'bit'; s.style.left = x + 'px'; s.style.top = y + 'px';
    s.innerHTML = ribbon ? `<svg width="14" height="30" viewBox="0 0 14 30"><path d="M7 3C1 9 13 13 7 19S7 27 7 27" stroke="${INK}" stroke-width="6"/><path d="M7 3C1 9 13 13 7 19S7 27 7 27" stroke="${colours[i % 5]}" stroke-width="3.6"/></svg>`
      : `<svg width="18" height="18" viewBox="-9 -9 18 18"><path d="M8 0Q0 0 0 8Q0 0-8 0Q0 0 0-8Q0 0 8 0z" fill="${colours[i % 5]}" stroke="${INK}" stroke-width="1.2"/></svg>`;
    box.append(s);
    const dx = (side - .5) * R(60, 130), dy = (i % 2 ? -1 : 1) * R(26, 64), turn = R(-200, 200);
    s.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .8}px),calc(-50% + ${dy}px)) rotate(${turn * .6}deg) scale(1)`, opacity: 1, offset: .35 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy + 26}px)) rotate(${turn}deg) scale(.7)`, opacity: 0 }],
      { duration: R(900, 1500), delay: R(0, 140), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }).onfinish = () => s.remove();
  }
}
