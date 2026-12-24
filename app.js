'use strict';
// Set when this page is one of the two pop-ups in a comparison.
const PANE = +new URLSearchParams(location.search).get('pane') || 0;
if (PANE) document.documentElement.classList.add('pane');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rs = n => '₹' + n.toLocaleString('en-IN');

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  // A modal dialog sits above the page, so the toast has to live inside it while open.
  (dlg.open ? dlg : document.body).append(t);
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

// Illustrations are decorative: the label next to each one says the same thing.
const art = (n, cls = '') => `<img class="art ${cls}" src="assets/art/${n}.svg" alt="">`;
// The solo and group pictures are drawn in the page, so each bag can hop while its shadow stays on the ground.
const BAG = ([x, y, s, main, dark, trim, bottle]) => `<g class="bag" transform="translate(${x} ${y}) scale(${s})"><path class="bag-shade" d="M-28 5L34 15 98-13 50-28z" fill="#0b0f14"/><g class="bag-body">
  <path d="M-32-70C-54-62-54-24-34-10" stroke-width="10"/><path d="M-32-70C-54-62-54-24-34-10" stroke="${trim}" stroke-width="6"/>
  <path d="M-10-88q0-15 13-15t13 15" stroke-width="7"/><path d="M-10-88q0-15 13-15t13 15" stroke="${trim}" stroke-width="3.4"/>
  <path d="M43-60v-8h8v8z" fill="#fff"/><path d="M40-55q0-5 5-5h4q5 0 5 5v30H40z" fill="${bottle}"/><path d="M36-34H57V-3Q57 5 49 5H36z" fill="${dark}"/>
  <path d="M-36-6V-60Q-36-90-8-90H14Q42-90 42-60V-6Q42 8 28 8H-22Q-36 8-36-6z" fill="${main}"/><path d="M33-80Q42-74 42-60V-6Q42 8 28 8H26Q34-30 33-80z" fill="${dark}" stroke="none"/><path d="M-36-6V-60Q-36-90-8-90H14Q42-90 42-60V-6Q42 8 28 8H-22Q-36 8-36-6z"/>
  <path d="M-27-27Q-27-33-21-33H26Q32-33 32-27V-7Q32 0 25 0H-20Q-27 0-27-7z" fill="${trim}"/><path d="M-20-22H25"/><path d="M14-22v7" stroke-width="3.2"/>
  <g class="bag-lid"><path d="M-40-58Q-40-92-8-92H14Q46-92 46-58V-56Q46-48 37-48H-31Q-40-48-40-56z" fill="${main}"/><path d="M36-82Q46-74 46-58V-56Q46-48 37-48H35Q39-64 36-82z" fill="${dark}" stroke="none"/><path d="M-40-58Q-40-92-8-92H14Q46-92 46-58V-56Q46-48 37-48H-31Q-40-48-40-56z"/>
  <path d="M-21-72h8v32h-8zM19-72h8v32h-8z" fill="${trim}"/><path d="M-24-52H-10V-42H-24zM16-52H30V-42H16z" fill="#fff"/></g></g></g>`;
const BAGS = {
  solo: ['-58 -112 162 132', [[0, 0, 1, '#ff5310', '#c93a05', '#ffd08a', '#0f7bff']]],
  group: ['-60 -122 226 152', [[46, -22, .8, '#0f7bff', '#0a58c2', '#b9d8ca', '#ffd08a'], [88, 8, .8, '#ffd08a', '#e5a955', '#ff5310', '#b9d8ca'], [-6, 6, .92, '#ff5310', '#c93a05', '#ffd08a', '#0f7bff']]]
};
// Every other picture option uses its normal illustration.
const bags = n => !BAGS[n] ? art(n) : `<svg xmlns="http://www.w3.org/2000/svg" class="art" viewBox="${BAGS[n][0]}" fill="none" stroke="#0b0f14" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${BAGS[n][1].map(BAG).join('')}</svg>`;

/* ---------- Homepage ---------- */
const dlg = $('#myra'), stage = $('#stage'), drop = $('#destDrop'), toField = $('#toField'), destInput = $('#destInput');
const CITIES = [
  ['Rishikesh', 'Uttarakhand', ''], ['Dehradun', 'Jolly Grant Airport', 'DED'], ['Goa', 'Dabolim Airport', 'GOI'],
  ['Jaipur', 'Jaipur International Airport', 'JAI'], ['Mumbai', 'Chhatrapati Shivaji Maharaj Intl', 'BOM'],
  ['Chhatrapati Sambhajinagar', 'Chhatrapati Sambhaji Maharaj Airport', 'IXU']
];
const ARROW = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M15 6l6 6-6 6"/></svg>';

document.addEventListener('click', e => { if (e.target.closest('[data-inert]')) toast('This part isn’t in the prototype. Try planning a trip with Myra.'); });
$('#openMyra').onclick = () => openMyra();
$('#toBtn').onclick = openDrop;
function openDrop() {
  drop.hidden = false; toField.classList.add('open'); $('#toBtn').setAttribute('aria-expanded', 'true');
  const v = $('#toVal'); destInput.value = v.classList.contains('empty') ? '' : v.textContent;
  results(); destInput.focus(); if (firstTime('places')) skeleton($('#destResults'), 600, 'Loading places');
}
function closeDrop() { drop.hidden = true; toField.classList.remove('open'); $('#toBtn').setAttribute('aria-expanded', 'false'); }
document.addEventListener('pointerdown', e => { if (!drop.hidden && !toField.contains(e.target)) closeDrop(); });
drop.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrop(); $('#toBtn').focus(); } });
destInput.addEventListener('input', results);
destInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('#destResults .city'); if (b) b.click(); } });

function results() {
  const q = destInput.value.trim().toLowerCase(), box = $('#destResults'); endSkeleton(box);
  const cityRow = c => `<button class="city" data-city="${c[0]}"><span><b>${c[0]}</b>${c[1]}</span><strong>${c[2]}</strong></button>`;
  const rishi = q.length > 1 && 'rishikesh'.startsWith(q);
  if (rishi) {
    box.innerHTML = `${cityRow(CITIES[0])}<button class="sug"><img src="assets/myra.svg" alt="" width="58" height="64"><span><b>Plan the whole trip with Myra</b>Travel, stay and activities, within your budget</span>${ARROW}</button>
      <p class="air-note">Rishikesh has no airport. Fly to one nearby:</p>
      <button class="city" data-city="Dehradun"><span><b>Dehradun</b>Jolly Grant Airport, closest to Rishikesh</span><strong>DED</strong></button>`;
    $('.sug', box).onclick = () => { setCity(CITIES[0]); openMyra(); };
  } else {
    const m = CITIES.filter(c => c[0].toLowerCase().includes(q));
    box.innerHTML = m.length ? m.map(cityRow).join('') : '<p class="air-note" style="padding-bottom:16px">No match in this prototype. Try Rishikesh.</p>';
  }
  $$('[data-city]', box).forEach(b => b.onclick = () => {
    setCity(CITIES.find(c => c[0] === b.dataset.city)); $('#toBtn').focus();
  });
}
function setCity(c) {
  $('#toVal').textContent = c[0]; $('#toVal').classList.remove('empty');
  $('#toSub').textContent = c[2] ? `${c[2]}, ${c[1]}` : c[1]; closeDrop();
}

/* ---------- Myra: what she knows ---------- */
// A holds the traveller's answers. An empty value means "not asked yet".
const S = { text: '', photo: null, signedIn: false, gated: false };
let A = {}, log = [], current = null, built = false, view = '', extra = false;
const DEFAULT_LIMIT = 15000;
const limit = () => A.budget ? A.budget.max : DEFAULT_LIMIT; // null means no upper limit
const days = () => A.days || 3;
const cafe = () => !!(S.photo && S.photo.sample);
// True while lunch is still at the cafe from the saved post.
const snap = () => cafe() && !eatAt().i;
const isGroup = () => A.who === 'group';

const PLACES = [['Rishikesh', 'Mountains and river, 5 hours by train and cab', 'rishikesh'], ['Jaipur', 'Forts and food, 4 to 5 hours by train', 'jaipur'], ['Mussoorie', 'Hill station, 6 to 7 hours by road', 'mussoorie']];
// The question flow. `art` draws a picture per option, `pic` one picture for the question.
// `when` hides follow-ups that don't apply. `extra` questions come after the main ones.
const QS = {
  place: { q: 'Where are you going?', pic: 'map', o: [['Rishikesh', 'Rishikesh']] },
  days: { q: 'How many days do you have?', pic: 'calendar', o: [[1, 'Single day'], [3, 'Weekend'], [4, 'Christmas, 24 to 27 Dec'], ['pick', 'Choose days on calendar']] },
  who: { q: 'Are you going solo or in a group?', art: ['solo', 'group'], o: [['solo', 'Solo'], ['group', 'In a group']] },
  size: { q: 'How many of you are going?', pic: 'group', when: isGroup, o: [['2 to 5', '2 to 5'], ['5 to 10', '5 to 10'], ['more than 10', 'More than 10']] },
  type: { q: 'Who are you going with?', pic: 'suitcase', when: isGroup, o: [['friends', 'Friends'], ['family', 'Family'], ['colleagues', 'Colleagues']] },
  budget: { q: 'What is your budget?', pic: 'budget', note: () => isGroup() ? 'Per person, for the whole trip.' : 'For the whole trip.', o: [[{ max: 10000 }, 'Under ₹10,000'], [{ max: 20000 }, '₹10,000 to ₹20,000'], [{ max: null }, 'Over ₹20,000']] },
  motive: { q: 'What is your motivation to travel?', slider: true, o: [] }, // 0 is all rest, 100 is all exploration
  stay: { q: 'What kind of stay do you like?', art: ['guest', 'cottage', 'hostel'], extra: true, when: () => days() > 1, o: [['guest', 'A guesthouse with a hill view'], ['cottage', 'A private place'], ['hostel', 'A hostel, to save money']] },
  travel: { q: 'What matters most when getting there?', art: ['bus', 'flight', 'cab', 'train'], extra: true, o: [['bus', 'Lowest price'], ['flight', 'Shortest time'], ['cab', 'Door to door'], ['train', 'A balance of price and time']] }
};
const LEAN = ['Full rest', 'Mostly rest', 'A bit of both', 'Mostly exploring', 'Full exploration'];
const lean = (v = A.motive) => v === undefined ? 3 : Math.round(v / 25); // one of five levels
const leanActivity = () => ['none', 'walk', 'walk', 'raft', 'raft'][lean()];
// What each level changes in the plan, for the number of days chosen so far.
function leanNote(v) {
  const l = lean(v), long = days() > 2;
  return ['A free morning and no early starts.', 'A guided riverside walk, with no early starts.', `A guided riverside walk${long ? ' and a waterfall' : ''}.`,
    `River rafting${long ? ' and a waterfall' : ''}.`, `River rafting${long ? ', a waterfall and a market' : ''}.`][l];
}
let lastLean = 50;
const applies = k => !QS[k].when || QS[k].when();
// An exact number of travellers comes from the search card. Myra then goes straight to the budget, and who they are can wait.
const isExtra = k => !!QS[k].extra || k === 'type' && /^\d+$/.test(A.size);
// The first day is known but not how long the stay is.
const openEnded = k => k === 'days' && !!A.from && !A.days;
const LENGTHS = [1, 2, 3, 4, 5].map(n => [n, n === 1 ? '1 day' : `${n} days`]);
const optsOf = k => openEnded(k) ? [...LENGTHS, QS.days.o[3]] : QS[k].o;
const left = ex => Object.keys(QS).filter(k => isExtra(k) === ex && applies(k) && A[k] === undefined);
const nextQ = () => left(false)[0] || (extra ? left(true)[0] : null) || null;
const labelOf = (k, v) => { if (k === 'motive') return LEAN[lean(v)]; if (k === 'days' && A.from) return dateRange(v); const o = QS[k].o.find(x => JSON.stringify(x[0]) === JSON.stringify(v)); return o ? o[1] : k === 'days' ? `${v} days` : k === 'budget' ? (v.max === null ? 'No upper limit' : `Up to ${rs(v.max)}`) : String(v); };

function readLimit(t) {
  const found = [], add = (n, k) => { const v = parseFloat(n.replace(/,/g, '')) * (k ? 1000 : 1); if (v >= 500) found.push(Math.round(v)); };
  for (const m of t.matchAll(/(?:₹|\brs\.?|\binr)\s*([\d,]*\d(?:\.\d+)?)\s*(k\b)?/gi)) add(m[1], m[2]);
  for (const m of t.matchAll(/\b(\d[\d,]*(?:\.\d+)?)\s*k\b/gi)) add(m[1], true);
  if (!found.length) for (const m of t.matchAll(/\b(\d{1,2},\d{3}|\d{4,6})\b/g)) if (!/^20[23]\d$/.test(m[1])) add(m[1]);
  return found.length ? Math.max(...found) : null; // a range uses its upper end
}
const NUM = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
// Reads answers out of a free-text message.
function parse(t) {
  const s = t.toLowerCase(), f = {}, lim = readLimit(t);
  if (/rishikesh/.test(s)) f.place = 'Rishikesh';
  const people = s.match(/\b(\d+|two|three|four|five|six|seven)\s*(?:of us|people|friends|adults|colleagues|members)\b/);
  if (/\b(solo|alone|just me|by myself)\b/.test(s)) f.who = 'solo';
  else if (people || /\b(group|friends?|family|parents|colleagues|office|team|partner|wife|husband|boyfriend|girlfriend|couple)\b/.test(s)) f.who = 'group';
  if (f.who === 'group') {
    const n = people ? +people[1] || NUM[people[1]] : 0;
    if (/\b(partner|wife|husband|boyfriend|girlfriend|couple)\b/.test(s)) { f.size = '2 to 5'; f.type = 'partner'; }
    else if (/\bfriends?\b/.test(s)) f.type = 'friends'; else if (/\b(family|parents)\b/.test(s)) f.type = 'family'; else if (/\b(colleagues|office|team)\b/.test(s)) f.type = 'colleagues';
    if (n === 1) f.size = '2 to 5'; else if (n) f.size = n <= 5 ? '2 to 5' : n <= 10 ? '5 to 10' : 'more than 10';
  }
  if (lim) f.budget = { max: /\b(over|above|more than)\s*(?:₹|rs\.?|inr)?\s*\d/.test(s) && !/\b(not|no|nothing|never)\s+(over|above|more than)/.test(s) ? null : lim };
  const d = s.match(/\b(\d+|two|three|four|five|six|seven)[\s-]*days?\b/), n = s.match(/\b(\d+|two|three|four|five|six)[\s-]*nights?\b/);
  const count = d ? +d[1] || NUM[d[1]] : n ? (+n[1] || NUM[n[1]]) + 1 : 0;
  if (count) { f.days = Math.min(5, Math.max(1, count)); if (count > 5) f.capped = true; }
  else if (/\b(single|one) day\b|\bday trip\b/.test(s)) f.days = 1; else if (/christmas|xmas/.test(s)) f.days = 4; else if (/weekend/.test(s)) f.days = 3;
  // Naming a weekend or Christmas replaces dates picked on the calendar. Changing only the length keeps the first day.
  if (f.days && /christmas|xmas|weekend/.test(s)) f.from = null;
  if (/\bone[\s-]?way\b/.test(s)) f.oneWay = true; else if (/\bround[\s-]?trip\b|\breturn (ticket|trip)\b/.test(s)) f.oneWay = false;
  if (/\b(relax|relaxing|unwind|peace|peaceful|calm|chill)\b/.test(s)) f.motive = 25; else if (/\b(explore|exploring|adventure|rafting|trek|trekking|sightseeing)\b/.test(s)) f.motive = 75;
  if (/\b(private|cottage)\b/.test(s)) f.stay = 'cottage'; else if (/\b(hostel|dorm)\b/.test(s)) f.stay = 'hostel'; else if (/hill|women.?safe|safe for women/.test(s)) f.stay = 'guest';
  if (/\b(fly|flight|flying)\b/.test(s)) f.travel = 'flight'; else if (/\bbus\b/.test(s)) f.travel = 'bus'; else if (/\btrain\b/.test(s)) f.travel = 'train'; else if (/\b(cab|taxi)\b/.test(s)) f.travel = 'cab';
  return f;
}
const otherPlace = t => { const m = t.replace(/\bfrom\s+(new\s+)?\w+/gi, '').match(/\b(goa|jaipur|mussoorie|manali|shimla|udaipur|mumbai|kerala|varanasi|dehradun|jodhpur|kashmir|ladakh|darjeeling|ooty|coorg|pondicherry|agra|amritsar|nainital|hampi|bali|dubai|thailand)\b/i); return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : null; };

/* ---------- Myra: conversation ---------- */
let timers = [];
function show(html) {
  timers.forEach(clearTimeout); timers = []; closeCal();
  if (!['plan', 'day'].includes(view)) { P.filters = false; P.plus = null; }
  if (view !== 'plan') P.info = false;
  // Keeps Myra's breathing in step when the content is redrawn.
  stage.style.setProperty('--breath', -(performance.now() % 3600) + 'ms');
  stage.innerHTML = html; stage.scrollTop = 0;
  $('#restart').hidden = view === 'start';
  $('#goBack').setAttribute('aria-label', view === 'start' ? 'Back to the homepage' : 'Back');
  remember(); progress();
}
// Each step is remembered so Back returns to it. Sign-in and the loading step are passed over.
let trail = [], here = null;
function remember() {
  const step = { view, key: view === 'chat' ? `chat ${current} ${log.length}` : view === 'place' ? `place ${X.day} ${X.j} ${X.kind === 'food'}` : view, at: { ...X }, A: { ...A }, log: [...log], current, extra };
  if (view === 'start') trail = [];
  else if (here && here.key !== step.key && !['gate', 'working'].includes(here.view)) trail.push(here);
  here = step;
}
function goBack() {
  if (P.filters) return showFilters(false);
  if (P.plus) return closePlus();
  if (infoOpen()) return closeInfo();
  if (P.open && view === 'plan' && !roomy.matches) return closePick();
  const to = trail.pop();
  if (!to) return dlg.close();
  here = null;
  // Changes made on the map and review pages are kept.
  if (to.view === 'plan') return render();
  if (to.view === 'day') return openDay(to.at.day);
  if (to.view === 'place') return openPlace(to.at.day, to.at.j, to.at.kind);
  if (to.view === 'review') return review();
  if (to.view === 'start') {
    const said = log.find(e => e.written); start(to.A.place);
    if (said) { const ta = $('.prompt textarea'); ta.value = said.text; ta.dispatchEvent(new Event('input')); }
    return;
  }
  A = { ...to.A }; log = [...to.log]; extra = to.extra; chat(to.current);
}
$('#goBack').onclick = goBack;
// How far the traveller is through the whole trip, from the first question to booking.
function progress(extraPart = 0) {
  const asked = Object.keys(QS).filter(k => !isExtra(k) && applies(k)).length;
  const v = Math.round({ start: 4, chat: built ? 78 : 8 + 50 * (1 - left(false).length / asked), gate: 62, working: 64 + extraPart * 14, plan: 80, day: 82, place: 84, review: 92, finish: 100 }[view]);
  $('#progress').setAttribute('aria-valuenow', v); view === 'finish' ? swoosh() : flyTo(v);
}
// A small plane pulls a dashed line along the bottom. It stays on the ground until 75%, then takes off.
let flown = 0, flight;
function planeAt(v) {
  const w = $('#progress').clientWidth, up = Math.max(0, (v - 75) / 25);
  return [64 + (w - 128) * v / 100, 31 - 17 * up ** 1.4, up];
}
function paintPlane() {
  const [x, y, up] = planeAt(flown), line = [[44, 31]], end = x - 17;
  for (let v = 0; v <= flown; v++) { const p = planeAt(v); if (p[0] - 17 > 44 && p[0] - 17 < end) line.push([p[0] - 17, p[1]]); }
  line.push([end, y]);
  $('#progress .trail path').setAttribute('d', 'M' + line.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'));
  const lift = Math.min(1, up * 3);
  $('#progress .plane').style.transform = `translate(${x - 20}px,${y - 17.8}px) rotate(${-18 * lift}deg)`;
  $('#progress .shade').style.opacity = 1 - lift;
}
// Once booked, the plane leaves the line, loops around the tickets and flies out past the right edge.
// Points are fractions of the pop-up's width and height.
const LOOP = [[.932, .938], [.941, .88], [.941, .73], [.93, .616], [.884, .479], [.791, .365], [.706, .317], [.588, .283], [.477, .265], [.381, .285], [.288, .348], [.237, .411], [.211, .491], [.206, .582], [.24, .662], [.292, .713], [.373, .748], [.44, .744], [.499, .693], [.625, .559], [.791, .365], [.884, .272], [1.041, .168], [1.25, .07]];
function swoosh() {
  cancelAnimationFrame(flight);
  const strip = $('#progress'), box = $('#flyer'), w = dlg.offsetWidth, h = dlg.offsetHeight;
  strip.classList.add('gone'); box.innerHTML = '';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { flown = 92; return; }
  const [sx, sy] = planeAt(flown), pts = [[sx, h - strip.offsetHeight + sy - 4], ...LOOP.map(p => [p[0] * w, p[1] * h])];
  // A smooth curve through every point
  let d = `M${pts[0]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  const NS = 'http://www.w3.org/2000/svg', route = document.createElementNS(NS, 'path'); route.setAttribute('d', d);
  const wake = document.createElementNS(NS, 'svg'), air = document.createElementNS(NS, 'path'), plane = $('.plane', strip).cloneNode(true);
  wake.append(air); box.append(wake, plane); $('.shade', plane).remove();
  const len = route.getTotalLength(), at = s => route.getPointAtLength(Math.max(0, Math.min(len, s))), t0 = performance.now(), TIME = 2900;
  const tick = now => {
    if (view !== 'finish' || !dlg.open) { box.innerHTML = ''; return; }
    const t = Math.min(1, Math.max(0, now - t0) / TIME), s = len * t ** 1.45, size = 1 + 1.3 * Math.min(1, t * 2.2);
    const p = at(s), a = at(s - 5), b = at(s + 5), turn = Math.atan2(b.y - a.y, b.x - a.x);
    plane.style.transform = `translate(${p.x - 20}px,${p.y - 13.3}px) rotate(${turn}rad) scale(${size})`;
    // The air behind it: a soft streak that is widest at the plane and longer the faster it goes
    const long = Math.min(s, 60 + 330 * t), left = [], right = [];
    for (let i = 0; i <= 24; i++) {
      const q = s - 12 * size - (long - 12) * i / 24; if (q < 0) break;
      const m = at(q), n = at(q + 2), k = Math.atan2(n.y - m.y, n.x - m.x), wide = 4.5 * size * (1 - i / 24) ** 1.3;
      left.push([m.x - Math.sin(k) * wide, m.y + Math.cos(k) * wide]); right.unshift([m.x + Math.sin(k) * wide, m.y - Math.cos(k) * wide]);
    }
    air.setAttribute('d', left.length > 1 ? 'M' + [...left, ...right].map(o => o[0].toFixed(1) + ' ' + o[1].toFixed(1)).join('L') + 'z' : '');
    if (t < 1) flight = requestAnimationFrame(tick); else { box.innerHTML = ''; flown = 92; }
  };
  flight = requestAnimationFrame(tick);
}
function flyTo(v) {
  cancelAnimationFrame(flight);
  $('#flyer').innerHTML = ''; $('#progress').classList.remove('gone');
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { flown = v; return paintPlane(); }
  const from = flown, t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, Math.max(0, now - t0) / 1000);
    flown = from + (v - from) * (p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2); paintPlane();
    if (p < 1) flight = requestAnimationFrame(tick);
  };
  flight = requestAnimationFrame(tick);
}
new ResizeObserver(() => { if (dlg.open) paintPlane(); }).observe(dlg);
// Closing keeps the conversation, so people can pick up where they stopped.
function openMyra() {
  if (!dlg.open) { dlg.showModal(); paintPlane(); fitMap(); }
  view && view !== 'start' ? updateTrip() : beginTrip();
}
$('#closeMyra').onclick = () => dlg.close();
// Full screen: the pop-up fills the window. In a comparison, that trip takes the whole space.
function fullScreen(on) {
  dlg.classList.toggle('full', on);
  const b = $('#fullMyra'); b.title = on ? 'Exit full screen' : 'Full screen'; b.setAttribute('aria-label', b.title);
  if (PANE) parent.soloPane(on ? PANE : 0);
  paintPlane(); fitMap();
}
$('#fullMyra').onclick = () => fullScreen(!dlg.classList.contains('full'));
// Esc leaves full screen first, then closes the pop-up. In a comparison it never closes a trip.
dlg.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || $('[popover=auto]:popover-open')) return;
  const full = dlg.classList.contains('full');
  if (full || PANE) e.preventDefault();
  if (full) fullScreen(false);
});
dlg.addEventListener('close', () => {
  document.body.append($('#toast'));
  $('#openMyra span').textContent = view && view !== 'start' ? 'Continue your trip with Myra' : 'Plan your trip with Myra';
});

const PHOTO_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.5"/></svg>';
// The paper plane that stands in for the word "Send".
const SEND = '<svg class="send" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 2.500 10.500 13.500M21.500 2.500l-6.500 19-4.500-8-8-4.500z"/></svg>';
const promptBox = (ph, send) => `<form class="prompt"><div class="prompt-box"><div class="ta"><div class="ghost" aria-hidden="true"></div><textarea rows="1" aria-label="Message Myra" placeholder="${ph}"></textarea></div>
  <div class="attach"></div><button class="btn${send === 'Send' ? ' icon-send" aria-label="Send" title="Send' : ''}">${send === 'Send' ? SEND : send}</button></div>
  <div class="prompt-more"><button type="button" class="photo-btn">${PHOTO_ICON}<span>Add a photo or saved post</span></button>
  <input type="file" accept="image/*" hidden></div></form>`;
const attachedHTML = () => S.photo ? `<div class="attached"><img src="${S.photo.src}" alt="${S.photo.sample ? 'Food on a cafe table above the river' : 'Your photo'}"><div><b>${S.photo.sample ? 'Saved post' : 'Your photo'}</b><span>1 photo added</span></div></div>` : '';

function wirePrompt(onSend, ghost, focus) {
  const f = $('.prompt'), ta = $('textarea', f), g = $('.ghost', f), send = $('.btn', f), file = $('[type=file]', f);
  let fresh = false; // a photo added in this box, not one sent earlier
  ta.value = S.text;
  const rest = () => ghost && ta.value.trim() && !/weekend|₹|budget|under|days?\b/i.test(ta.value) ? (/\s$/.test(ta.value) ? '' : ' ') + ghost : '';
  const paint = () => {
    S.text = ta.value;
    g.innerHTML = rest() ? `${esc(ta.value)}<i>${esc(rest())}</i> <button type="button" class="tabhint" tabindex="-1">Press Tab to add</button>` : '';
    const h = $('.tabhint', g); if (h) h.onclick = () => { ta.value += rest(); paint(); ta.focus(); };
    ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, g.scrollHeight) + 'px';
    send.disabled = !ta.value.trim() && !fresh;
  };
  const attach = () => {
    $('.attach', f).innerHTML = fresh ? attachedHTML().replace(/<\/div><\/div>$/, '<button type="button" class="link">Remove</button></div></div>') : '';
    $('.photo-btn span', f).textContent = fresh ? 'Use your own photo' : 'Add a photo or saved post'; $('.photo-btn', f).hidden = !!S.photo && !fresh;
    const rm = $('.attach .link', f); if (rm) rm.onclick = () => { S.photo = null; fresh = false; attach(); };
    paint();
  };
  ta.oninput = paint;
  ta.onkeydown = e => {
    if (e.key === 'Tab' && !e.shiftKey && rest()) { e.preventDefault(); ta.value += rest(); paint(); }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!send.disabled) f.requestSubmit(); }
  };
  // The first click brings in the sample cafe post. After that, the same button swaps it for the traveller's own photo.
  $('.photo-btn', f).onclick = () => { if (S.photo) return file.click(); S.photo = { src: 'assets/cafe.jpg', sample: true }; fresh = true; attach(); };
  // The photo stays in this browser tab. It is never uploaded.
  file.onchange = () => { if (file.files[0]) { S.photo = { src: URL.createObjectURL(file.files[0]) }; fresh = true; attach(); } };
  f.onsubmit = e => { e.preventDefault(); if (send.disabled) return; const t = ta.value.trim(); S.text = ''; onSend(t, fresh); };
  attach();
  // On touch screens, focusing would open the keyboard over the options.
  if (focus && matchMedia('(hover:hover)').matches) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
}

const TASKS = [['train', 'Compare transport prices', 'Flights, trains, buses and cabs', 'transport'], ['guest', 'Suggest nearby stays', 'By view, privacy and rating', 'stay'],
  ['balloon', 'Plan activities', 'Day by day, at your pace', 'activity'], ['budget', 'Stay within budget', 'Set a limit for the whole trip', 'budget']];
let focusItem = null;

function resetTrip(place) {
  lastLean = 50; A = place ? { place } : {}; A.oneWay = $('[data-trip=one]').getAttribute('aria-pressed') === 'true'; log = []; current = null; built = false; extra = false; focusItem = null; P.c = {}; P.adds = {}; X.open = null; view = 'start';
  S.text = ''; S.photo = null; S.gated = false; down.clear(); LOADED.clear();
}
function start(place) {
  resetTrip(place);
  const last = loadLast();
  show(`<div class="step"><div class="hero-row"><div><h1>${place ? `Plan your ${place} trip with Myra` : 'Where are you going?'}</h1><p class="lead">${place ? 'Answer a few quick questions, or describe the whole trip in your own words.' : 'Pick a place, or describe the whole trip in your own words.'}</p>
    <div class="chips first">${place ? '<button class="chip main" data-go="ask">Answer quick questions</button>' : '<button class="chip main" data-go="Rishikesh">Rishikesh</button><button class="chip" data-go="suggest">Suggest places</button>'}
    <button class="chip" data-go="last" ${last ? '' : 'disabled'}>${last ? 'Reload last itinerary' : 'Reload last itinerary (none saved yet)'}</button></div></div>${art(place ? 'rishikesh' : 'map')}</div>
    <div class="adds"><b>Or start with a task</b><div class="tasks">${TASKS.map((t, i) => `<button class="task" data-i="${i}">${art(t[0], 'top')}<b>${t[1]}</b><span>${t[2]}</span></button>`).join('')}</div></div>
    ${promptBox('Where are you going, when, and what is your budget?', 'Plan my trip')}
    <p>Try: <button class="link" id="try">Show me the best I can do in Rishikesh for ₹15,000 this weekend</button></p></div>`);
  wirePrompt(written, 'this weekend, from Delhi, under ₹15,000', true);
  $$('.task').forEach(b => b.onclick = () => {
    const t = TASKS[b.dataset.i]; focusItem = t[3]; me(t[1]);
    say(A.place ? 'Happy to. A few answers will help me get it right.' : 'Happy to. First, the place.'); chat(focusItem === 'budget' && A.place ? 'budget' : null);
  });
  $$('[data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'last') return openLast();
    if (g === 'ask') { say('Let’s plan Rishikesh. You can ask for the itinerary at any point.'); return chat(); }
    if (g === 'suggest') { me('Suggest places'); return suggest(); }
    answer('place', g);
  });
  $('#try').onclick = () => written('Show me the best I can do in Rishikesh for ₹15,000 this weekend');
}

const me = (text, k, photo) => log.push({ me: true, text, k, photo });
const say = (text, k) => log.push({ text, k });
function suggest() { say('These are good for a short trip from Delhi.'); log.push({ places: true }); chat(); }

// First message in the traveller's own words: suggest a plan straight away, then ask.
function written(t, photo) {
  const f = parse(t), other = !f.place && otherPlace(t);
  if (photo && cafe() && !other) f.place = f.place || 'Rishikesh';
  if (!t && photo) t = 'Plan a trip from this photo.';
  me(t, null, photo); log[log.length - 1].written = true; take(f);
  if (other && !A.place) { say(`I can only plan Rishikesh in this prototype. ${other} isn’t ready yet. Would Rishikesh work instead?`); return chat(); }
  if (!A.place) { say(`${photo ? 'Nice photo, but I can’t tell where it is.' : 'I can work with that.'} I just need the place.`); return chat(); }
  // Only the place was given, so carry on with the questions.
  if (!photo && Object.keys(f).length === 1 && t.split(/\s+/).length < 5) { say('Rishikesh it is.'); return chat(); }
  say(`${photo && cafe() ? 'That’s The Arches Cafe & Bakery. I’ll build the trip around it.' : 'I have enough to suggest a plan.'} ${assumes()}`);
  itinerary();
}
function take(f) { if (f.who === 'solo') { delete A.size; delete A.type; } Object.keys(QS).forEach(k => { if (f[k] !== undefined) A[k] = f[k]; }); if (f.oneWay !== undefined) A.oneWay = f.oneWay; if (f.from) A.from = f.from; else if (f.from === null) delete A.from; }

// Says what Myra will fill in herself if the traveller stops answering now.
function assumes() {
  const a = [];
  if (!A.who) a.push('you’re going solo');
  if (!A.days) a.push(A.from ? 'you’re staying 3 days' : 'it’s this weekend');
  if (!A.budget) a.push(`your budget is ${rs(DEFAULT_LIMIT)}`);
  return a.length ? `I’ll assume ${a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]}.` : '';
}

const TRIP_SAID = { true: 'One way it is. I’ve left out the trip home.', false: 'Round trip it is. The trip home is included.' };
const HEARD = {
  place: () => 'Rishikesh it is. I’ll plan it from Delhi.', who: v => v === 'solo' ? 'Solo trip, got it.' : 'A group trip. Two quick details.', size: v => `${v[0].toUpperCase() + v.slice(1)} people. Prices I show are per person.`,
  type: v => `Going with ${v === 'partner' ? 'your partner' : v}. Noted.`, budget: v => v.max === null ? 'No upper limit, then. I’ll still show what each part costs.' : `I’ll keep it under ${rs(v.max)}${isGroup() ? ' per person' : ''}.`,
  days: v => (v === 1 ? `A day trip on ${dayName(startDay(1))} ${dateRange(1)}, with no stay to book.` : `${v} days, ${dateRange(v)}.`) + (A.oneWay ? ' One way, so I’ll leave out the trip home.' : ''), motive: v => ['I’ll leave plenty of time to do nothing.', 'I’ll keep the pace easy.', 'I’ll mix rest with things to see.', 'I’ll fit in more to see and do.', 'I’ll fill the days with things to see and do.'][lean(v)],
  stay: () => 'I’ll match your stay to that.', travel: () => 'I’ll choose your transport on that basis.'
};
function answer(k, v, from = null) {
  // A filter can be changed again, so an earlier answer leaves the chat first.
  if (A[k] !== undefined) { const gone = k === 'who' ? ['who', 'size', 'type'] : [k]; log = log.filter(e => !gone.includes(e.k)); }
  take(k === 'days' ? { days: v, from } : { [k]: v });
  me(labelOf(k, v), k); say(HEARD[k](v), k);
  if (built) adapt([k]);
  if (['plan', 'day'].includes(view)) { P.say = `${HEARD[k](v)}${P.say ? ' ' + P.say : ''}`; P.undo = null; redraw(); focusOn(`.fil [data-k=${k}][aria-pressed=true]`); } else chat();
}

const sliderHTML = () => `<h2 tabindex="-1">${QS.motive.q}</h2><div class="lean" style="--v:${lastLean}">
  <div class="lean-art" aria-hidden="true"><span>${art('relax')}</span><span>${art('explore')}</span></div>
  <input type="range" min="0" max="100" step="5" value="${lastLean}" aria-label="How much you lean from rest to exploration">
  <div class="lean-ends"><span>Rest</span><span>Exploration</span></div>
  <div class="lean-now"><p><b></b><span></span></p><button class="btn quiet" type="button">Use this mix</button></div></div>`;
function wireSlider() {
  const box = $('.lean'); if (!box) return;
  const r = $('input', box), paint = () => {
    const v = lastLean = +r.value, name = LEAN[lean(v)];
    box.style.setProperty('--v', v); r.setAttribute('aria-valuetext', name);
    $('.lean-now b', box).textContent = name; $('.lean-now span', box).textContent = leanNote(v);
  };
  r.oninput = () => { box.dataset.moved = 1; paint(); }; paint();
  $('.lean-now .btn', box).onclick = () => answer('motive', +r.value);
}
const optionsHTML = k => k === 'motive' ? sliderHTML()
  : `${QS[k].pic ? art(QS[k].pic, 'pic') : ''}<h2 tabindex="-1">${openEnded(k) ? 'How many days will you stay?' : QS[k].q}</h2>${QS[k].note ? `<p>${QS[k].note()}</p>` : ''}${k === 'days' ? `<div class="trip-type" role="group" aria-label="Trip type"><button aria-pressed="${!A.oneWay}" data-way="">Round trip</button><button aria-pressed="${!!A.oneWay}" data-way="1">One way</button></div>` : ''}<div class="chips ${QS[k].art ? 'pics' : ''}">${optsOf(k).map((o, i) => o[0] === 'pick' ? `<button class="chip" id="pickDates" aria-expanded="false">${o[1]}<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>` : `<button class="chip" data-k="${k}" data-o="${i}">${QS[k].art ? bags(QS[k].art[i]) : ''}<span>${o[1]}</span></button>`).join('')}${k === 'place' && !log.some(e => e.places) ? '<button class="chip" id="suggest">Suggest places</button>' : ''}</div>`;
function wireOptions() {
  wireSlider();
  $$('[data-k]').forEach(b => b.onclick = () => answer(b.dataset.k, optsOf(b.dataset.k)[b.dataset.o][0], openEnded(b.dataset.k) ? A.from : null));
  const d = $('#pickDates'); if (d) wireCalendar(d);
  $$('[data-way]').forEach(b => b.onclick = () => setWay(!!b.dataset.way));
  const s = $('#suggest'); if (s) s.onclick = () => { me('Suggest places'); suggest(); };
}

function chat(ask, typed) {
  const from = view; view = 'chat';
  current = ask || nextQ();
  const more = left(false).length, bonus = left(true).length, done = !current;
  const line = e => e.places ? `<div class="places">${PLACES.map(p => `<button class="opt" data-place="${p[0]}">${art(p[2], 'top')}<b>${p[0]}</b><span>${p[1]}</span></button>`).join('')}</div>`
    : e.me ? `<div class="mine"><p>${esc(e.text)}</p>${e.photo ? attachedHTML() : ''}${e.k && e.k !== 'place' ? `<button class="link" data-change="${e.k}" aria-label="Change answer: ${esc(e.text)}">Change</button>` : ''}</div>`
    : `<div class="reply"><img src="assets/myra.svg" alt="Myra" width="36" height="40"><p>${esc(e.text)}</p></div>`;
  show(`<div class="chat"><div class="thread">${log.map(line).join('')}
    <section class="turn" aria-label="Myra’s question">${done ? `<h2 tabindex="-1">${bonus ? 'I have what I need. What next?' : 'That’s everything I need.'}</h2>`
      : `${A.place ? `<p class="count">${isExtra(current) ? 'Extra detail' : `${more} ${more === 1 ? 'question' : 'questions'} left`}</p>` : ''}${optionsHTML(current)}`}
    ${A.place ? `<div class="fork"><p>${done ? '' : assumes() || 'I can plan with what I have.'}</p>${done && bonus ? '<button class="btn quiet" id="askMore">Ask me more questions</button>' : ''}<button class="link" id="showPlan">Show complete itinerary</button></div>` : ''}</section></div>
    <div class="composer">${promptBox(done ? 'Add anything else' : 'Or type your answer', 'Send')}</div></div>`);
  wireOptions(); wirePrompt(typedReply, '', typed);
  $$('[data-place]').forEach(b => b.onclick = () => b.dataset.place === 'Rishikesh' ? answer('place', 'Rishikesh') : (me(b.dataset.place), say(`${b.dataset.place} isn’t ready in this prototype. I can plan Rishikesh from start to end.`), chat()));
  $$('[data-change]').forEach(b => b.onclick = () => change(b.dataset.change));
  if ($('#showPlan')) $('#showPlan').onclick = () => {
    // A slider that was moved counts as an answer, even without pressing its button.
    const moved = $('.lean[data-moved] input');
    if (moved) { const v = +moved.value; take({ motive: v }); me(labelOf('motive', v), 'motive'); say(HEARD.motive(v), 'motive'); if (built) adapt(['motive']); }
    itinerary();
  };
  if ($('#askMore')) $('#askMore').onclick = () => { extra = true; chat(); };
  stage.scrollTop = stage.scrollHeight;
  if (!typed) focusOn('.turn h2');
  think(from, typed);
}
// One way leaves out the trip home and its fare. In the chat it waits for the days, on the map it applies at once.
function setWay(one) {
  if (!!A.oneWay === one) return;
  A.oneWay = one; if (here) here.A.oneWay = one;
  if (built) { adapt([]); P.say = `${TRIP_SAID[one]} ${P.say}`.trim(); }
  if (['plan', 'day'].includes(view)) { redraw(); focusOn(`[data-way="${one ? 1 : ''}"]`); } else $$('[data-way]').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.way === one));
}
function change(k) {
  const gone = k === 'who' ? ['who', 'size', 'type'] : [k];
  if (k === 'motive' && A.motive !== undefined) lastLean = A.motive;
  gone.forEach(x => delete A[x]); if (k === 'days') delete A.from; log = log.filter(e => !gone.includes(e.k)); chat(k);
}
function typedReply(t, photo) {
  const f = parse(t), wants = /\b(show|see|give|make|build)\b.*\b(itinerary|plan)\b/i.test(t), was = current, other = !f.place && otherPlace(t);
  // A bare number answers the question on screen.
  const n = +t.trim();
  if (n > 0 && was === 'size') { f.who = 'group'; f.size = n <= 5 ? '2 to 5' : n <= 10 ? '5 to 10' : 'more than 10'; }
  if (n > 0 && n < 60 && was === 'days') { f.days = Math.min(5, Math.round(n) || 1); if (n > 5) f.capped = true; }
  if (photo && cafe()) f.place = f.place || A.place || 'Rishikesh';
  me(t || 'Here’s a photo.', null, photo);
  if (WOMEN_SAFE.test(t)) A.safe = true; // counts once they have signed in
  const got = Object.keys(QS).filter(k => f[k] !== undefined && (JSON.stringify(f[k]) !== JSON.stringify(A[k]) || k === 'days' && f.from === null && A.from));
  take(f); if (built) adapt(got);
  if (wants && A.place) { say('Here it is.'); return itinerary(); }
  if (photo && cafe()) say('That’s The Arches Cafe & Bakery. I’ll build the trip around it.');
  else if (got.length) say(got.map(k => HEARD[k](A[k])).join(' ') + (f.capped ? ' Five days is the longest I can plan in this prototype.' : ''));
  else if (f.oneWay !== undefined) say(TRIP_SAID[f.oneWay]);
  else if (other) say(`I can only plan Rishikesh in this prototype. ${other} isn’t ready yet.`);
  else say(photo ? 'Thanks. I can’t recognise this place, so I’ll keep going with your answers.' : 'I didn’t catch an answer in that. Pick an option below, or try something like “4 days, ₹20,000, with friends”.');
  chat(null, true);
}

// Sign-in is offered once, before the first plan. It is simulated and never asks for credentials.
function itinerary() {
  if (built) return render();
  if (S.gated) return working();
  S.gated = true; view = 'gate';
  // Only a message the traveller wrote is worth repeating here, not a tapped answer.
  const said = log.find(e => e.written), heard = said && log.filter(e => !e.me && e.text).pop();
  show(`<div class="step">${said ? `<div class="said"><header><span>You</span><button class="link" id="edit">Edit</button></header><p>${esc(said.text)}</p>${said.photo ? attachedHTML() : ''}</div>` : ''}
    ${heard ? `<div class="reply"><img src="assets/myra.svg" alt="Myra" width="43" height="48"><p>${esc(heard.text)}</p></div>` : ''}
    <div class="signin">${art('ticket')}<div><h2>Sign in for a plan that fits you better</h2><p class="lead">Myra can use your past trips, saved travellers and stay preferences. Your answers are kept.</p>
      <div class="acts"><button class="link" id="skip">Continue without signing in</button><button class="btn" id="signin">Sign in</button></div></div></div></div>`);
  if ($('#edit')) $('#edit').onclick = () => { const { text } = said, ph = said.photo && S.photo; start(A.place); S.text = text; const ta = $('.prompt textarea'); ta.value = text; ta.dispatchEvent(new Event('input')); if (ph && ph.sample) $('.photo-btn').click(); };
  $('#signin').onclick = () => { S.signedIn = true; working(); toast('Demo sign-in. No account details needed.'); };
  $('#skip').onclick = () => { S.signedIn = false; working(); };
}

// Loading takes about 4 seconds. Add ?load=9 to the address to see a 9 second wait.
const LOAD = Math.min(30, +new URLSearchParams(location.search).get('load') || 3.6) * 1000, FACT_AFTER = 7000;
function working() {
  view = 'working';
  const l = limit(), steps = ['Comparing 4 ways to get there from Delhi', days() > 1 ? 'Checking stays rated safe by people' : A.oneWay ? 'Checking it all fits in one day' : 'Checking you can get back the same day', cafe() ? 'Placing The Arches Cafe on your route' : 'Grouping places that are close together', l === null ? 'Adding up what everything costs' : `Fitting everything under ${rs(l)}`];
  show(`<div class="step">${packHTML()}<div><h1>Planning your trip</h1><p class="lead fact">Did you know that India has around 45 UNESCO World Heritage Sites?</p></div>
    <ul class="work" aria-live="polite">${steps.map(s => `<li><span class="dot"><svg width="14" height="14" viewBox="0 0 24 24" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></span><p>${s}</p></li>`).join('')}</ul></div>`);
  const li = $$('.work li'); li[0].className = 'now'; packSuitcase(LOAD);
  timers.push(setTimeout(() => $('.fact').classList.add('on'), FACT_AFTER)); // only a long wait needs something to read
  li.forEach((x, i) => timers.push(setTimeout(() => { x.className = 'done'; progress((i + 1) / li.length); if (li[i + 1]) li[i + 1].className = 'now'; else timers.push(setTimeout(firstPlan, 300)); }, LOAD / li.length * (i + 1))));
}

/* ---------- The last itinerary, kept in this browser only ---------- */
const KEY = 'myra-last-itinerary';
// The second trip in a comparison is saved only once it is the one kept.
function save() { if (PANE === 2) return; try { localStorage.setItem(KEY, JSON.stringify({ A, c: P.c, adds: P.adds, cafe: cafe() })); } catch (e) { /* storage can be blocked; the plan still works */ } }
function loadLast() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.A && d.A.place && Object.keys(DATA).every(k => DATA[k].opts[d.c[k]]) ? d : null; } catch (e) { return null; }
}
function openLast() {
  const d = loadLast(); if (!d) return;
  A = d.A; if (typeof A.motive === 'string') A.motive = A.motive === 'relax' ? 25 : 75;
  P.c = d.c; P.adds = d.adds || {}; S.photo = d.cafe ? { src: 'assets/cafe.jpg', sample: true } : null; S.gated = built = true;
  me('Reload last itinerary'); say('Here’s your last itinerary. Tell me what to change.');
  P.open = P.undo = null; P.say = 'Here’s your last itinerary, as you left it.'; render();
  mapSkeleton(900, 'Loading your map'); skeleton($('.side'), 900, 'Loading your itinerary');
}

/* ---------- Myra: the plan (all sample data, per person) ---------- */
// Dates are 'YYYY-MM-DD'. A.from is the first day picked on the calendar. Without one, the trip falls around this weekend.
const USUAL = { 1: '2026-12-26', 2: '2026-12-26', 3: '2026-12-25', 4: '2026-12-24', 5: '2026-12-24' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const startDay = n => A.from || USUAL[n];
const addDays = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const dayName = iso => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(iso).getUTCDay()];
const longDate = iso => `${+iso.slice(8)} ${MONTHS[iso.slice(5, 7) - 1]}`, shortDate = iso => `${+iso.slice(8)} ${MONTHS[iso.slice(5, 7) - 1].slice(0, 3)}`;
const rangeText = (a, n) => { const b = addDays(a, n - 1); return n === 1 ? longDate(a) : `${a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : longDate(a)} to ${longDate(b)}`; };
const dateRange = n => rangeText(startDay(n), n);
const nights = () => days() - 1;
const artOf = (k, v = P.c[k]) => k === 'food' ? 'food' : k === 'stay' && v === P.c.stay ? stayAt(v).art : v;
// Picks the illustration for a stop from its name.
const STOP_ART = [[/station|Train|Haridwar/, 'train'], [/Check in/, 'stay'], [/aarti|Parmarth|Triveni/, 'diya'], [/Lunch/, 'none'], [/Raft|Shivpuri/, 'raft'], [/walk/, 'walk'], [/Neer Garh/, 'fall'], [/Beatles/, 'ashram'], [/Kunjapuri/, 'temple'], [/Yoga/, 'yoga'], [/market/, 'market'], [/Slow afternoon/, 'relax'], [/Dehradun/, 'flight'], [/Bus|bus|Get off/, 'bus'], [/Drive/, 'cab']];
const stopArt = t => { if (/Lunch/.test(t)) return eatAt().art; const m = (P.c.transport === 'cab' && /Haridwar/.test(t)) ? 'cab' : (STOP_ART.find(x => x[0].test(t)) || [0, 'map'])[1]; return m === 'stay' ? P.c.stay : m; };
const DATA = {
  transport: { act: 'Compare 4', opts: {
    train: { n: 'Train to Haridwar, then cab', p: 2900, why: '₹4,900 less than flying', d: '5 hours each way' },
    bus: { n: 'Bus to Rishikesh', p: 1900, why: 'Lowest fare, slower on weekends', d: '6 to 7 hours each way' },
    cab: { n: 'Private cab from Delhi', p: 6200, why: 'Door to door, no changes', d: '5 to 6 hours each way' },
    flight: { n: 'Fly to Dehradun, then cab', p: 7800, why: 'Shortest time in transit', d: '3 hours each way' } } },
  // Stays are priced per night, food and local travel per day.
  stay: { act: 'Compare', opts: {
    guest: { n: 'Guesthouse in Tapovan', p: 3200, why: 'near the river', safe: 'rated safe by women', d: 'Hill-view room' },
    hostel: { n: 'Hostel dorm in Tapovan', p: 1250, why: 'shared dorm', safe: 'women-only dorm', group: 'shared dorm for your group', d: 'Shared room, lockers' },
    cottage: { n: 'Private cottage in Tapovan', p: 3750, why: 'own entrance and garden', d: 'Hill view, most private' } } },
  activity: { act: 'Compare', opts: {
    raft: { n: 'River rafting from Shivpuri', p: 1500, why: 'Morning, guide included', d: 'About 3 hours' },
    walk: { n: 'Guided riverside walk', p: 600, why: 'Morning, easy pace', d: 'About 2 hours' },
    none: { n: 'Free morning', p: 0, why: 'Nothing booked before lunch', d: 'No cost' } } },
  food: { act: 'Edit', opts: {
    mid: { n: 'Food and local travel', p: 1000, why: 'Estimate, paid during the trip', d: 'Cafes and shared autos' },
    low: { n: 'Food and local travel', p: 700, why: 'Estimate, paid during the trip', d: 'Simple meals, mostly walking' },
    high: { n: 'Food and local travel', p: 1400, why: 'Estimate, paid during the trip', d: 'Cafes and private cabs' } } }
};
const P = { c: {}, adds: {}, filters: false, open: null, day: null, say: '', undo: null };
const pick = k => DATA[k].opts[P.c[k]];
const perWay = t => A.oneWay ? t.replace(' each way', '') : t; // fares in DATA are for both ways
const cost = (k, v) => k === 'transport' ? fareOf(v).p / (A.oneWay ? 2 : 1) - savedCabs({ ...P.c, transport: v }) : k === 'activity' && v === 'raft' && rafter() ? rafter().p : k === 'stay' ? stayAt(v).p * nights() : DATA[k].opts[v].p * (k === 'stay' ? nights() : k === 'food' ? days() : 1);
const total = c => Object.entries(c).reduce((s, [k, v]) => s + cost(k, v), extras(c));
const items = () => Object.keys(DATA).filter(k => k !== 'stay' || nights());
const whyOf = (k, o = pick(k)) => k === 'stay' ? `${nights()} ${nights() === 1 ? 'night' : 'nights'}, ${womenSafe(Object.keys(DATA.stay.opts).find(v => DATA.stay.opts[v] === o)) ? o.safe : isGroup() && o.group || o.why}` : k === 'transport' && o === pick(k) && fareOf().chosen ? `${fareOf().name}, ${lower1(fareOf().what)}` : k === 'transport' && P.c.transport === 'train' && o === pick(k) ? `${rs(cost(k, 'flight') - cost(k, 'train'))} less than flying` : o.why;
// AC and SUV keep their capitals in the middle of a sentence.
const lower1 = s => /^[A-Z]{2}/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const dorm = () => womenSafe('hostel') ? 'a women-only dorm' : 'a shared dorm';
// Three plans to compare, shaped by the answers so far.
function plans() {
  const activity = leanActivity(), transport = A.travel || 'train', food = 'mid';
  return days() === 1 ? {
    best: { n: 'Best match', d: perWay(DATA.transport.opts[transport].d), c: { transport, stay: 'guest', activity, food } },
    cheap: { n: 'Lower cost', d: 'Bus and a walk', c: { transport: 'bus', stay: 'guest', activity: 'walk', food: 'low' } },
    priv: { n: 'More private', d: 'Own cab all day', c: { transport: 'cab', stay: 'guest', activity, food } }
  } : {
    best: { n: 'Best match', d: 'Hill-view room', c: { transport, stay: 'guest', activity, food } },
    cheap: { n: 'Lower cost', d: 'Hostel dorm', c: { transport, stay: 'hostel', activity, food } },
    priv: { n: 'More private', d: 'Own cottage', c: { transport, stay: 'cottage', activity, food } }
  };
}
const isPlan = p => items().every(k => P.c[k] === p.c[k]);
const fits = c => limit() === null || total(c) <= limit();
const LOWEST = { transport: 'bus', stay: 'hostel', activity: 'none', food: 'low' };

function firstPlan() {
  P.open = focusItem && DATA[focusItem] && (focusItem !== 'stay' || nights()) ? focusItem : null; P.undo = null; P.say = ''; P.adds = {}; P.plus = null; P.info = false;
  const p = plans(), first = { cottage: 'priv', hostel: 'cheap' }[A.stay] || 'best';
  const k = [first, 'best', 'cheap'].find(x => fits(p[x].c));
  if (k) { P.c = { ...p[k].c }; if (k !== first) P.say = `Your first choice of stay went over ${rs(limit())}, so I picked one that fits.`; }
  else { P.c = { ...LOWEST }; P.say = lowestNote(); }
  if (days() === 1) P.say = P.say.replace('Your first choice of stay', 'My first plan');
  built = true; render();
}
const lowestNote = () => total(LOWEST) > limit() ? `I couldn’t get this under ${rs(limit())}. The lowest I found is ${rs(total(LOWEST))}. You could raise the limit or go for fewer days.`
  : `To stay under ${rs(limit())} I chose the bus, ${nights() ? dorm() + ', ' : ''}a free morning and simple meals.`;

// Applies new answers to a plan that already exists, leaving the traveller's own swaps alone.
function adapt(keys) {
  P.say = ''; P.undo = null;
  if (keys.includes('motive')) P.c.activity = leanActivity();
  if (keys.includes('stay')) P.c.stay = A.stay;
  if (keys.includes('travel')) P.c.transport = A.travel;
  if (P.open === 'stay' && !nights()) P.open = null;
  if (fits(P.c)) return;
  const over = total(P.c) - limit();
  if (keys.includes('budget') || keys.includes('days')) {
    const p = plans(), k = ['best', 'cheap'].find(x => fits(p[x].c));
    P.c = k ? { ...p[k].c } : { ...LOWEST };
    P.say = k ? 'I changed the plan to fit.' : lowestNote();
  } else P.say = `That takes you ${rs(over)} over your limit. Try “make it cheaper”.`;
}

function choose(c, say) { P.undo = { ...P.c }; P.c = { ...P.c, ...c }; P.say = say || ''; view === 'review' ? review() : redraw(); }
// The plan panel sits beside the whole map and beside a single day. Changes made in it keep that map.
const redraw = () => { const y = stage.scrollTop, day = view === 'day'; day ? openDay(X.day) : render(); if (day || roomy.matches) stage.scrollTop = y; };

// On phones the plan is one long page. Opening a part of it starts at the top; closing it goes back to where the plan was.
let planTop = 0, planPart = '';
function render() {
  const same = view === 'plan', top = stage.scrollTop, part = P.filters ? 'filters' : P.plus ? 'plus' : P.open || 'plan', before = planPart;
  if (same && before === 'plan') planTop = top;
  planPart = part;
  // The panel and the comparison keep their place, unless something else is about to show in them.
  const old = $('.side'), grid = $('.cmp'), scroll = old ? old.scrollTop : 0, down = grid ? grid.scrollTop : 0, was = old && old.classList.contains('info'), kind = grid && grid.dataset.k;
  view = 'plan'; save();
  show(`<div class="plan">${P.open ? compareHTML(P.open) : `<section class="map ${X.sat ? 'sat' : ''}" aria-label="Map of the trip">${mapHTML(snap())}${satHTML()}</section>`}${sideHTML()}</div>`);
  if ($('.cmp')) { $('.cmp').dataset.k = P.open; if (kind === P.open) $('.cmp').scrollTop = down; }
  if (!!was === infoOn()) $('.side').scrollTop = scroll;
  drawArrows(); fitMap(); wireSat(); wireSide();
  if (!roomy.matches && same) stage.scrollTop = part === before ? top : part === 'plan' ? planTop : 0;
  loadPlan();
}
function sideHTML() {
  if (P.filters) return filtersHTML();
  if (P.plus) return addPlaces();
  if (infoOn()) return infoHTML();
  const t = total(P.c), n = days();
  const kind = n === 1 ? 'there and back in a day' : { guest: womenSafe() ? 'with a women-safe stay and a hill view' : 'with a guesthouse and a hill view', hostel: `with ${dorm()} to keep costs down`, cottage: 'with a private cottage and a hill view' }[P.c.stay];
  const name = n === 1 ? 'day trip' : n === 3 && dayName(startDay(3)) === 'Friday' ? 'weekend' : n === 4 && startDay(4) === USUAL[4] ? 'Christmas trip' : `${n} days`;
  const party = isGroup() ? ` For ${A.type === 'partner' ? 'you and your partner' : `${A.size || 'a group'}${A.type ? ' ' + (A.size ? 'of you, with ' : 'of ') + A.type : A.size ? ' of you' : ''}`}. Prices are per person.` : '';
  return `<section class="side" aria-label="Your plan"><div><h1>Your ${name} for ${rs(t)}</h1><p class="lead">${snap() ? 'Built around The Arches Cafe, ' : 'Rishikesh, '}${kind}.${party}</p><button class="btn quiet fil-btn" id="filters"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>Filters</button></div>
    <div>${items().map(k => { const o = pick(k); return `<div class="item">${art(artOf(k))}<div><span>${bookingName(k)}</span><span class="row-p">${rs(cost(k, P.c[k]))}${isKept(k) ? `<i class="row-tick" role="img" aria-label="Added to itinerary">${TICK}</i>` : ''}</span></div><div><span>${whyOf(k)}</span>${openLink(k, o)}</div>
      ${P.open === k && k === 'stay' && roomy.matches ? stayTypes() : ''}</div>${k === 'transport' ? added(P.c).map(a => `<div class="item">${art(KINDS[a.s.kind][1])}<div><span>${a.s.name}</span><span>${rs(a.s.p)}</span></div><div><span>${rideText(a)}</span><button class="link" data-drop="${a.key}" aria-label="Remove ${a.s.name}">Remove</button></div></div>`).join('') : ''}`; }).join('')}</div>
    <p class="kept"><button class="link" id="toChat">Back to chat</button> Saved in this browser.</p>
    <div class="sum"><div class="ask-in"><form class="ask"><input aria-label="Ask Myra to change anything" placeholder="Ask Myra to change anything"><button aria-label="Send" title="Send">${SEND}</button></form></div>${saysHTML()}
      <div class="sum-bar">${totHTML()}<button class="btn" id="review">Review and book</button></div></div></section>`;
}
const sumHTML = () => saysHTML() + totHTML();
// On phones an answer shows by the message box, and any other note under the heading.
let answered = '';
const saysHTML = () => P.say ? `<div class="says${P.say === answered ? ' near' : ''}" role="status">${P.say}${P.undo ? ' <button class="link" id="undo">Undo</button>' : ''}</div>` : '';
function totHTML() {
  const t = total(P.c), l = limit(), room = l === null ? 0 : l - t;
  return `<div class="${room < 0 ? 'over' : ''}"><div class="tot"><span>Total</span><span>${rs(t)}</span></div>${l === null ? '' : `<div class="bar"><i style="width:${Math.min(100, t / l * 100)}%"></i></div>`}
      <p>${l === null ? 'No upper limit set' : room < 0 ? `${rs(-room)} over your ${rs(l)} limit` : `${rs(room)} left from your ${rs(l)} limit`}</p></div>`;
}
// The link beside a booking. While the ways to travel are open, it leads on to the services for the chosen one, and back.
function openLink(k, o) {
  const on = P.open === k, rides = k === 'transport' && P.open === 'rides', to = on && k === 'transport' ? 'rides' : k;
  const text = rides ? 'Compare all transport' : on ? (k === 'transport' ? 'Compare options' : 'Done') : DATA[k].act;
  return `<button class="link" data-item="${k}" data-open="${to}" aria-expanded="${on || rides}" aria-label="${text}: ${o.n}">${text}</button>`;
}
const stayTypes = () => `<div class="swap" role="radiogroup" aria-label="Type of stay">${Object.entries(DATA.stay.opts).map(([v, x]) => `<label><input type="radio" name="stay" value="${v}" ${P.c.stay === v ? 'checked' : ''}>${art(artOf('stay', v))}<span>${x.n}<small>${perWay(x.d)}</small></span><b>${rs(cost('stay', v))}</b></label>`).join('')}</div>`;
// On phones the comparison is a page of its own, so what sits beside it in wide windows moves inside.
function phoneCompare() {
  const box = $('.cmp'); if (!box || roomy.matches) return;
  $('#cmpDone').textContent = 'Back to plan';
  const head = $('header', box);
  if (P.open === 'stay') head.insertAdjacentHTML('afterend', stayTypes());
  if (['transport', 'rides'].includes(P.open)) head.insertAdjacentHTML('afterend', `<div class="cmp-to">${openLink('transport', pick('transport'))}</div>`);
  if (infoOpen()) {
    const card = pickCard(), i = pickInfo(pickKind()); if (!card) return;
    card.insertAdjacentHTML('afterend', `<div class="info">${infoCard(i, { kept: isKept(i.b.key), noPay: i.noPay })}</div>`);
    if ($('#addPick')) $('#addPick').remove();
  }
}
const addPick = '<button class="btn add-pick" id="addPick">Add to itinerary</button>';
function closePick() { const k = P.open === 'rides' ? 'transport' : P.open; P.open = null; P.info = false; render(); focusOn(`[data-item=${k}]`); }
// The option last added for each part of the trip. Picking a different one brings the button back.
const pickKind = () => P.open === 'rides' ? 'transport' : P.open;
const pickSig = k => `${P.c[k]} ${k === 'transport' ? fareOf().i : k === 'stay' ? stayAt().i : ''}`;
const isKept = k => !!P.adds.kept && P.adds.kept[k] === pickSig(k);
const pickCard = () => { const i = $('.cmp-card input:checked'); return i && i.closest('label'); };
function markAdded() {
  const k = pickKind(), card = k && pickCard();
  if (!card || !isKept(k)) return;
  card.insertAdjacentHTML('beforeend', `<span class="added">${TICK}Added</span>`); if ($('#addPick')) $('#addPick').remove();
}
function wireSide() {
  wireDays(); phoneCompare();
  if ($('#undo')) $('#undo').onclick = () => { P.c = P.undo; P.undo = null; P.say = ''; redraw(); };
  if (P.filters) return wireFilters();
  if (P.plus) return wirePlaces();
  if (infoOpen()) wireInfo();
  if (!infoOn()) {
    $('#filters').onclick = () => showFilters(true);
    $('#toChat').onclick = () => { if (!left(false).length) extra = true; chat(); };
    $('#review').onclick = review;
    $('.ask').onsubmit = e => { e.preventDefault(); const v = $('.ask input').value.trim(); if (v) { ask(v); focusOn('.ask input'); answered = P.say; const a = !roomy.matches && $('.says'); if (a) { a.classList.add('near'); a.scrollIntoView({ block: 'center' }); } } };
  }
  $$('[data-open]').forEach(b => b.onclick = () => { P.open = P.open === b.dataset.open ? null : b.dataset.open; render(); focusOn(`[data-item=${b.dataset.item}]`); });
  if ($('#cmpDone')) $('#cmpDone').onclick = closePick;
  markAdded();
  if ($('#addPick')) $('#addPick').onclick = e => { e.preventDefault(); keepPick(); };
  wireCards();
  $$('input[name=ride]').forEach(i => i.onchange = () => { P.adds.fare = { ...P.adds.fare, [P.c.transport]: +i.value }; P.say = ''; P.undo = null; render(); focusOn(`input[name=ride][value="${i.value}"]`); });
  wireStays(); $$('.swap input:not([name=ride]),.cmp input:not([name=place],[name=ride])').forEach(i => i.onchange = () => { const { name, value } = i; choose({ [name]: value }); focusOn(`:is(.swap,.cmp) input[value=${value}]`); });
  $$('[data-drop]').forEach(b => b.onclick = () => { removeRide(b.dataset.drop); redraw(); toast('Removed from your itinerary.'); });
}
/* Filters: ready-made plans and every question as cards, in place of the plan panel */
const FILTERS = { stay: 'Stay', travel: 'Getting there', budget: 'Budget', motive: '', days: 'Trip length', who: 'Travellers', size: 'Group size', type: 'Travelling with' };
// Turning it on keeps the type of stay when that type has women-safe places, and moves to a guesthouse when it has none.
function setSafe(on) {
  const was = stayAt().name; P.undo = null; A.safe = on; P.say = '';
  if (!on) return;
  if (!safeStays(P.c.stay).length) P.c = { ...P.c, stay: 'guest' };
  P.say = stayAt().name === was ? 'Showing women-safe stays only.' : `Showing women-safe stays only, so I moved you to ${stayAt().name}.`;
}
function showFilters(on) {
  P.filters = on; P.plus = null; P.info = false; P.open = null; redraw(); $('.side').scrollTop = 0;
  focusOn(on ? '.fil h1' : '#filters'); if (on && !roomy.matches) reveal($('.side h1'));
}
// Stay and transport show what is in the plan now. The rest show what the traveller has said.
const picked = (k, v) => k === 'stay' ? P.c.stay === v : k === 'travel' ? P.c.transport === v
  : v === 'pick' ? !!A.days && (!!A.from || !QS.days.o.some(o => o[0] === A.days)) : k === 'days' && A.from ? false : JSON.stringify(A[k]) === JSON.stringify(v);
function filtersHTML() {
  const all = plans(), n = days();
  const note = { budget: A.budget ? QS.budget.note() : `I’ve assumed ${rs(DEFAULT_LIMIT)}.`, who: A.who ? '' : 'I’ve assumed you’re going solo.', days: A.days ? dateRange(n) : `I’ve assumed ${dateRange(n)}.` };
  const card = (k, o, i) => `<button class="fil-card" ${o[0] === 'pick' ? 'id="pickDates" aria-expanded="false"' : `data-k="${k}" data-o="${i}"`} aria-pressed="${picked(k, o[0])}">${QS[k].art ? bags(QS[k].art[i]) : ''}<b>${o[1]}</b></button>`;
  return `<section class="side fil" aria-label="Filters"><header><h1 tabindex="-1">Filters</h1><button class="link" data-done>Back to plan</button></header>
    <section><h2>Compare plans</h2><div class="opts">${Object.entries(all).map(([k, p]) => `<button class="opt" data-plan="${k}" aria-pressed="${isPlan(p)}">${art(n === 1 ? p.c.transport : p.c.stay, 'top')}<b>${p.n}</b><strong>${rs(total(p.c))}</strong><span>${p.d}</span></button>`).join('')}</div></section>
    ${Object.keys(FILTERS).filter(applies).map(k => k === 'motive' ? `<section>${sliderHTML()}</section>` : `<section><h2>${FILTERS[k]}</h2>${note[k] ? `<p>${note[k]}</p>` : ''}
      ${k === 'days' ? `<div class="trip-type" role="group" aria-label="Trip type"><button aria-pressed="${!A.oneWay}" data-way="">Round trip</button><button aria-pressed="${!!A.oneWay}" data-way="1">One way</button></div>` : ''}
      <div class="fil-cards ${QS[k].art ? '' : 'plain'}" role="group" aria-label="${FILTERS[k]}">${optsOf(k).map((o, i) => card(k, o, i)).join('')}</div>${k === 'stay' && S.signedIn ? `<button class="fil-card fil-safe" id="safeOnly" aria-pressed="${womenSafe()}"><b>Women-safe stays only</b></button>` : ''}</section>`).join('')}
    <div class="sum">${sumHTML()}<button class="btn" data-done>Show my plan</button></div></section>`;
}
function wireFilters() {
  const all = plans(); wireOptions();
  if ($('#safeOnly')) $('#safeOnly').onclick = () => { setSafe(!womenSafe()); redraw(); focusOn('#safeOnly'); };
  $$('[data-done]').forEach(b => b.onclick = () => showFilters(false));
  $$('[data-plan]').forEach(b => b.onclick = () => { choose(all[b.dataset.plan].c); focusOn(`[data-plan=${b.dataset.plan}]`); });
}
// In wide windows the options for one booking take the map's place, so each gets a full card.
const roomy = matchMedia('(min-width:1101px)');
roomy.addEventListener('change', () => { if (view === 'plan') render(); });
const CMP = { transport: () => 'Ways to get to Rishikesh', stay: () => 'Places to stay in Tapovan', activity: () => 'What to do that morning', food: () => 'Food and local travel' };
function compareHTML(k) {
  const gap = d => d === 0 ? 'Same price' : `${rs(Math.abs(d))} ${d < 0 ? 'less' : 'more'}`;
  if (k === 'stay') return staysHTML(gap);
  if (k === 'rides') return faresHTML(gap);
  const now = cost(k, P.c[k]), l = limit(), all = Object.entries(DATA[k].opts);
  const card = ([v, x]) => { const on = P.c[k] === v, over = l === null ? 0 : total({ ...P.c, [k]: v }) - l, why = v === 'train' ? `${rs(cost(k, 'flight') - cost(k, 'train'))} less than flying` : whyOf(k, x), d = k === 'food' ? '' : k === 'transport' && fareOf(v).chosen ? `${fareOf(v).name}, ${durText(fareOf(v).mins)}` : perWay(x.d);
    return `<label class="cmp-card">${art(artOf(k, v), 'top')}<span class="cmp-in"><span class="cmp-n"><input type="radio" name="${k}" value="${v}" ${on ? 'checked' : ''}><b>${k === 'food' ? x.d : x.n}</b></span>${d ? `<span>${d}</span>` : ''}${why && why !== d ? `<span>${why[0].toUpperCase() + why.slice(1)}</span>` : ''}
      <span class="cmp-p"><strong>${rs(cost(k, v))}</strong><span>${on ? 'In your plan' : gap(cost(k, v) - now)}</span>${on ? addPick : ''}</span>${over > 0 ? `<span class="cmp-over">Takes you ${rs(over)} over your limit</span>` : ''}</span></label>`; };
  return `<section class="cmp" aria-labelledby="cmpH"><header><div><h2 id="cmpH">${CMP[k]()}</h2><p>Pick one and your total updates.</p></div><button class="link" id="cmpDone">Back to map</button></header>
    <div class="cmp-grid ${all.length === 4 ? 'four' : ''}" role="radiogroup" aria-labelledby="cmpH">${all.map(card).join('')}</div></section>`;
}
const lower = s => s[0].toLowerCase() + s.slice(1);
const focusOn = s => { const e = $(s); if (e) e.focus({ preventScroll: true }); };

function ask(q) {
  const s = q.toLowerCase(), f = parse(q), told = ['budget', 'days', 'who', 'size', 'type'].filter(k => f[k] !== undefined);
  if (!told.length && f.oneWay !== undefined) {
    if (!!A.oneWay !== f.oneWay) setWay(f.oneWay); else { P.undo = null; P.say = 'Your plan already has that.'; redraw(); }
    return;
  }
  if (told.length) {
    take(f); const only = told.length === 1 && told[0] === 'budget';
    // Changing only the limit never swaps bookings without asking.
    if (only) { P.undo = null; P.say = ''; } else adapt(told);
    const over = limit() === null ? 0 : total(P.c) - limit();
    P.say = only ? (over > 0 ? `Your limit is now ${rs(limit())}. This plan is ${rs(over)} over. Try “make it cheaper”.` : `${HEARD.budget(A.budget)} This plan still fits.`)
      : `${told.map(k => HEARD[k](A[k])).join(' ')}${f.capped ? ' Five days is the longest I can plan in this prototype.' : ''} ${P.say}`.trim();
    return redraw();
  }
  if (WOMEN_SAFE.test(s)) {
    if (!nights()) { P.undo = null; P.say = 'A day trip has no stay. Try “make it 2 days”.'; }
    else if (S.signedIn) setSafe(true); else { P.undo = null; P.say = 'Women-safe stays are an option for travellers who have signed in.'; }
    return redraw();
  }
  if (/cheap|less|lower|save|budget/.test(s)) {
    // Take the single swap that saves the most.
    let best = null;
    for (const k of items()) for (const v in DATA[k].opts) { const d = total(P.c) - total({ ...P.c, [k]: v }); if (d > 0 && (!best || d > best.d)) best = { k, v, d }; }
    return best ? choose({ [best.k]: best.v }, `Changed to ${lower(best.k === 'food' ? 'Simpler meals and mostly walking' : DATA[best.k].opts[best.v].n)}. That saves ${rs(best.d)}.`) : (P.undo = null, P.say = 'This is already the lowest-cost plan I have.', redraw());
  }
  const rules = [[/(no|skip|remove|without|don.t).*(raft|activit)/, { activity: 'none' }, 'I removed the activity. That morning is free.'], [/raft/, { activity: 'raft' }, 'Rafting is in for the morning.'], [/walk|relax/, { activity: 'walk' }, 'Swapped to a guided riverside walk.'],
    [/fly|flight|fast/, { transport: 'flight' }, 'Switched to flying into Dehradun.'], [/bus/, { transport: 'bus' }, 'Switched to the bus.'], [/train/, { transport: 'train' }, 'Switched to the train.'], [/cab|car|taxi/, { transport: 'cab' }, 'Switched to a private cab.'],
    [/privat|cottage|quiet/, { stay: 'cottage' }, 'Moved you to the private cottage.'], [/hostel|dorm/, { stay: 'hostel' }, `Moved you to ${dorm()}.`], [/hill|view|guest/, { stay: 'guest' }, 'Moved you to the hill-view guesthouse.']];
  const r = rules.find(x => x[0].test(s));
  if (r && r[1].stay && !nights()) { P.undo = null; P.say = 'A day trip has no stay. Try “make it 2 days”.'; return redraw(); }
  if (r && Object.entries(r[1]).every(([k, v]) => P.c[k] === v)) { P.undo = null; P.say = 'Your plan already has that.'; return redraw(); }
  if (r) return choose(r[1], r[2]);
  P.undo = null; P.say = 'I can’t do that in this prototype. Try “make it cheaper”, “make it 4 days” or “fly instead”.'; redraw();
}

/* ---------- Map ---------- */
// `out` is the way home from the town centre, used on trips where the last stop is there.
const START = {
  train: { at: [140, 560], pre: 'M140 560L250 540L330 430', end: 'L174 562', back: [174, 560], out: 'L250 540L174 554', tag: ['Haridwar station', 141, 580, 'm'], fri: ['Arrive at Haridwar station', '11:15 am'], sun: ['Train home from Haridwar', '4:30 pm'] },
  cab: { at: [140, 560], pre: 'M140 560L250 540L330 430', end: 'L174 562', back: [174, 560], out: 'L250 540L174 554', tag: ['Haridwar', 157, 580, 'm'], fri: ['Pass through Haridwar', '11:30 am'], sun: ['Drive home to Delhi', '3:30 pm'] },
  flight: { at: [150, 420], pre: 'M150 420L250 540L330 430', end: 'L244 552L160 448', back: [158, 450], out: 'L250 540L160 440', tag: ['Dehradun airport', 150, 374, 'm'], fri: ['Land at Dehradun', '11:00 am'], sun: ['Fly home from Dehradun', '5:30 pm'] },
  bus: { at: [330, 430], pre: 'M330 430', end: 'L256 552L336 458', back: [328, 462], out: '', tag: ['Rishikesh bus stand', 308, 430, 'l'], fri: ['Get off at Rishikesh', '12:15 pm'], sun: ['Bus home to Delhi', '3:00 pm'] }
};
// Returns the days in order: colour, stops as [label, time, position], and the route line.
function dayPlan(cafe) {
  const st = START[P.c.transport], act = P.c.activity, n = days(), lunch = eatAt().i ? `Lunch at ${eatAt().name}` : cafe ? 'Lunch at The Arches Cafe' : 'Lunch by the river';
  const branch = { raft: 'M930 70C900 130 840 155 800 178S715 260 690 318L640 372L560 380', walk: 'M690 318L640 372L560 380', none: 'M560 380' }[act], town = 'L490 420L400 450';
  const doing = t => act === 'raft' ? [['Rafting from Shivpuri', t, [930, 70]]] : act === 'walk' ? [['Guided riverside walk', t, [690, 318]]] : [];
  const arrive = { k: 'fri', stops: [[...st.fri, st.at], ['Check in at Tapovan', '1:00 pm', [600, 270]], ['Evening aarti, Parmarth Niketan', '5:30 pm', [770, 370]]], route: st.pre + 'L430 360L520 290L600 270L657 304L717 339L770 370' };
  const river = { k: 'sat', stops: [...doing('9:30 am'), [lunch, eatTime('1:30 pm'), [560, 380]], ...(lean() === 4 && (n === 3 || n === 4) ? [['Ram Jhula market', '3:30 pm', [490, 420]]] : []), ['Sunset at Triveni Ghat', '5:00 pm', [400, 450]]], route: branch + town };
  const easy = lean() < 2;
  const last = { k: 'sun', stops: [...(easy ? [] : [['Neer Garh waterfall', '8:00 am', [690, 130]]]), ['Beatles Ashram', '11:30 am', [800, 500]], [...st.sun, st.back]], route: (easy ? 'M800 500' : 'M690 130L640 190L604 262L663 294L723 329L804 400L800 500') + 'L700 560L520 585L400 590L260 575' + st.end };
  const hill = { k: 'ex1', stops: [[easy ? 'Kunjapuri temple' : 'Sunrise at Kunjapuri temple', easy ? '10:30 am' : '6:15 am', [300, 170]], ['Slow afternoon near Tapovan', '2:00 pm', [645, 292]]], route: 'M300 170L520 290L600 270L645 292' };
  const slow = { k: 'ex2', stops: [['Yoga class in Tapovan', easy ? '10:00 am' : '7:30 am', [560, 200]], ['Ram Jhula market', '4:00 pm', [490, 420]]], route: 'M560 200L600 270L660 300L690 318L640 372L560 380L490 420' };
  // One- and two-day trips finish in town, so the way home starts from Triveni Ghat.
  const homeward = (arr, home) => [...arr, [lunch, eatTime(n === 1 ? '2:30 pm' : '2:00 pm'), [560, 380]], ['Triveni Ghat', n === 1 ? '5:00 pm' : '3:15 pm', [400, 450]], [st.sun[0], home, st.back]];
  const list = n === 1 ? [{ k: 'sat', stops: homeward([[st.fri[0], '10:30 am', st.at], ...doing('11:15 am')], '6:30 pm'), route: `${st.pre}L400 450L490 420L560 380${branch}${town}L330 430${st.out}` }]
    : n === 2 ? [arrive, { k: 'sat', stops: homeward(doing('9:30 am'), '5:30 pm'), route: `${branch}${town}L330 430${st.out}` }]
    : n === 3 ? [arrive, river, last] : n === 4 ? [arrive, river, hill, last] : [arrive, river, hill, slow, last];
  if (A.oneWay) {
    // No trip home: drop the last stop and the line that leads to it.
    const end = list[list.length - 1]; end.stops.pop();
    end.route = end.route.slice(0, n < 3 ? end.route.lastIndexOf('L400 450') + 8 : end.route.lastIndexOf('800 500') + 7);
  }
  return withMore(list.map(withoutOff)).map((d, i) => ({ ...d, name: dayName(addDays(startDay(n), i)), date: shortDate(addDays(startDay(n), i)) }));
}
function mapHTML(cafe) {
  const D = dayPlan(cafe), has = s => D.some(d => d.stops.some(x => x[0].includes(s)));
  const st = START[P.c.transport];
  const tags = [[...st.tag, '', placeOf(st.fri[0])], [eatAt().name, 574, 398, '', cafe, 'lunch'], ['Triveni Ghat', 400, 470, 'm', '', 'triveni'],
    ...[['Check in', ['Your stay, Tapovan', 580, 232, 'l']], ['Parmarth', ['Parmarth Niketan', 792, 356, '']], ['Shivpuri', ['Shivpuri', 952, 56, '']], ['Neer Garh', ['Neer Garh waterfall', 670, 116, 'l']], ['Beatles', ['Beatles Ashram', 822, 486, '']],
      ['Kunjapuri', ['Kunjapuri temple', 300, 190, 'm']], ['Yoga', ['Yoga class', 540, 186, 'l']], ['Ram Jhula', ['Ram Jhula market', 494, 440, '']]].filter(x => has(x[0])).map(x => [...x[1], '', placeOf(x[0])])].filter(t => D.some(d => d.stops.some(s => placeOf(s[0]) === t[5])));
  X.open = X.open || [D[0].k];
  return canvasHTML(D, tags) + `<div class="days">${D.map((d, i) => dayHTML(d, i)).join('')}</div>`;
}
// Each label opens its stop. Tags are [name, x, y, side, photo, place].
function canvasHTML(D, tags) {
  const stop = id => { for (const d of D) { const i = d.stops.findIndex(s => placeOf(s[0]) === id); if (i > -1) return `${d.k} ${i}`; } };
  return `<div class="mapbox"><div class="canvas"><svg width="1208" height="624" viewBox="0 0 1208 624" aria-hidden="true">
    <g stroke="none" fill="#e7e7e7"><path d="M-900-900H560V0C520 60 440 90 330 80S120 150 0 130L-900 200z"/><path d="M860 260C930 200 1060 190 1208 120L2200-200V1600H1208C1100 720 960 640 910 540S800 330 860 260z"/></g>
    <path d="M1130-500C1090-200 1040-100 1010-30C960 90 900 130 820 170S720 260 690 320S620 430 540 470S400 540 340 640S260 760 240 860L200 1400" stroke="#cce8ff" stroke-width="38"/>
    <g stroke="#fff" stroke-width="5"><path d="M-900 480L0 330L210 300L330 430M210 300L300 170L520 290M430 360L450 500L330 520M250 540L150 420L0 450L-900 560M600 270L560 200L560-600M640 190L760 100L840 0L900-500M770 370L900 420L1040 400L1208 460L2200 640M800 500L930 560L1060 700L1300 1400M800 400L900 300L1010 240L1208 230L2200 120M520 585L620 700L640 1400M150 420L210 300M250 540L300 640L340 1400"/></g>
    <path d="M-900 760L0 590L140 560L250 540L330 430L430 360L520 290L600 270L640 190L690 130L800 80L930 30L980-20L1160-500M600 270L660 300L720 335L770 370L800 400L800 500L700 560L520 585L400 590L260 575L140 560M560 380L640 372L690 318M560 380L490 420L400 450L330 430" stroke="#fff" stroke-width="11"/>
    <text x="478" y="550" fill="#16477f" stroke="none" font-size="14">Ganga</text>
    ${D.map(d => `<path class="route" data-d="${d.k}" d="${d.route}" stroke="var(--${d.k})" stroke-width="4"/>`).join('')}</svg>
    ${tags.map(t => `<button class="tag ${t[3] || ''}" data-stop="${stop(t[5])}" style="left:${t[1]}px;top:${t[2]}px">${t[4] ? '<img src="assets/cafe.jpg" alt="">' : art(placeArt(t[5]))}${t[0]}</button>`).join('')}
    ${D.map(d => d.stops.map((s, i) => `<span class="pin" data-d="${d.k}" style="--c:var(--${d.k});left:${s[2][0]}px;top:${s[2][1]}px">${i + 1}</span>`).join('')).join('')}${view === 'plan' ? D.map((d, i) => `<b class="daymark" style="left:${d.stops[0][2][0]}px;top:${d.stops[0][2][1] - 18}px">Day ${i + 1}</b>`).join('') : ''}</div></div>`;
}
// Under the whole map the first day starts with its stops listed. The arrow opens or closes only its own day, which then stays
// that way until it is clicked again. The heading opens the day up close.
const NEXT = '<svg class="to" width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h19M15 1.500L20 6l-5 4.500"/></svg>';
const dayHTML = (d, i, open) => { const rode = added(P.c).filter(r => r.day.k === d.k), all = view === 'plan', shut = all && !X.open.includes(d.k);
  return `<div class="day ${all ? 'tint' : ''} ${shut ? 'shut' : ''}" data-day="${d.k}" style="--c:var(--${d.k})"><button class="day-h"><span class="scene">${d.stops.map(s => /Lunch/.test(s[0]) && snap() ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(stopArt(s[0]))).join(all && d.stops.length < 4 ? NEXT : '')}</span><span><b>Day ${i + 1}: ${view === 'plan' && days() > 3 ? d.name.slice(0, 3) : d.name}</b><span class="date">${d.date}</span></span></button>${all ? `<button class="day-tog" aria-expanded="${!shut}" aria-label="Stops on day ${i + 1}">${CHEV}</button>` : ''}${d.stops.map((s, j) => { const r = rode.find(x => x.j === j);
    return `<button class="stop" data-stop="${d.k} ${j}" ${open === j ? 'aria-current="true"' : ''}><i class="pin">${j + 1}</i><span class="t">${stopLink(s[0])}</span><time>${s[1]}</time></button>${[noteOf(s[0]), [isBooked(bookable(d, j)) && 'Booked', HUBS.includes(placeOf(s[0])) && seatNote(tripSeat())].filter(Boolean).join(', ')].filter(Boolean).map(t => `<p class="rode"><span>${t}</span></p>`).join('')}${r ? `<p class="rode"><span>${[r.s.name, svcBooked(r, r.s) && 'booked', lower(seatNote(rideSeat(r, r.s)) || ' ').trim()].filter(Boolean).join(', ')}</span><time>${clock(r.s.dep)}</time></p>` : ''}`; }).join('')}${plusHTML(d, i)}${d.off.map(o => `<p class="was-off"><span>${o.name} removed</span><button class="link" data-back="${o.key}" aria-label="Put back ${o.name}">Put back</button></p>`).join('')}</div>`; };
function wireDays() {
  wirePlus();
  $$('[data-back]').forEach(b => b.onclick = () => putBack(b.dataset.back));
  $$('.day-h').forEach(b => b.onclick = () => { const k = b.parentNode.dataset.day; view === 'day' ? $('.dv-all').click() : openDay(k, b.parentNode.getBoundingClientRect()); });
  $$('.day-tog').forEach(b => b.onclick = () => {
    const card = b.parentNode, k = card.dataset.day, on = !X.open.includes(k);
    X.open = on ? [...X.open, k] : X.open.filter(x => x !== k);
    b.setAttribute('aria-expanded', on); foldDay(card, on);
  });
  $$('[data-stop]').forEach(b => b.onclick = () => { const [k, j] = b.dataset.stop.split(' '); if (view === 'place' && k === X.day && +j === X.j && X.kind !== 'food') return openDay(k); openPlace(k, +j); showPanel(); });
}
// Small arrows along each route show which way the day goes.
function drawArrows() {
  $$('.plan .route').forEach(p => {
    const len = p.getTotalLength(), n = len < 40 ? 0 : Math.max(1, Math.round(len / 260));
    for (let i = 0; i < n; i++) {
      const at = len * (i + .5) / n, a = p.getPointAtLength(at - 2), b = p.getPointAtLength(at + 2);
      p.insertAdjacentHTML('afterend', `<path d="M-6-7L4 0L-6 7" transform="translate(${b.x} ${b.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})" stroke="${p.getAttribute('stroke')}" stroke-width="2.500"/>`);
    }
  });
}
// Moves labels up or down by the smallest amount that stops them covering each other, a stop or a day heading.
// Where up and down is full, the label takes the nearest free spot to the side.
function spaceTags(s) {
  const map = $('.map').getBoundingClientRect(), top = map.top + 4, floor = $('.days').getBoundingClientRect().top - 2, taken = $$('.canvas .pin, .maptype').map(p => p.getBoundingClientRect());
  // Day headings settle first, so the labels keep off them.
  const tags = [...$$('.canvas .daymark'), ...$$('.tag')]; tags.forEach(t => { t.style.translate = ''; });
  const clear = (b, dy, dx = 0) => b.top + dy >= top && b.bottom + dy <= floor && b.left + dx > map.left + 4 && b.right + dx < map.right - 4 && taken.every(o => b.right + dx < o.left || b.left + dx > o.right || b.bottom + dy < o.top || b.top + dy > o.bottom);
  tags.forEach(t => {
    const b = t.getBoundingClientRect(), tries = [0]; for (let i = 3; i <= 60; i += 3) tries.push(i, -i);
    // A heading near the top edge stays by its stop unless something is in its way.
    const stay = t.matches('.daymark') && taken.every(o => b.right < o.left || b.left > o.right || b.bottom < o.top || b.top > o.bottom);
    let dx = 0, dy = stay ? 0 : tries.find(d => clear(b, d) && (roomy.matches || Math.abs(d) < 12)); // small maps look sideways sooner
    if (dy === undefined) {
      const spots = []; for (let x = -200; x <= 200; x += 5) tries.forEach(y => spots.push([x, y]));
      [dx, dy] = spots.sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).find(p => clear(b, p[1], p[0])) || [0, 0];
    }
    if (dx || dy) t.style.translate = `${dx / s}px ${dy / s}px`;
    taken.push({ left: b.left + dx, right: b.right + dx, top: b.top + dy, bottom: b.bottom + dy });
  });
}
function fitMap() {
  const c = $('.canvas'); if (!c) return;
  if ($('.dv-map')) return fitDay();
  const m = $('.map'), box = $('.mapbox'), wide = matchMedia('(min-width:1101px)').matches;
  if (wide) {
    const h = m.clientHeight - $('.days').offsetHeight - 44, s = Math.min(1.15, m.clientWidth / 1130, h / 612);
    c.style.setProperty('--zoom', Math.max(1, .86 / s));
    c.style.transform = `translate(${-590 * s}px,${Math.max(0, (h - 612 * s) / 2)}px) scale(${s})`;
    // Long trips and small windows drop the label pictures so every name stays readable.
    c.classList.toggle('busy', days() > 3 || lean() === 4 || s < .55); spaceTags(s);
  } else {
    // Narrow windows fit the stops, with room around them for the names.
    const at = $$('.canvas .pin').map(p => [parseFloat(p.style.left), parseFloat(p.style.top)]), xs = at.map(p => p[0]), ys = at.map(p => p[1]), W = box.clientWidth;
    const x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(1, Math.max(...xs) - x0), dy = Math.max(1, Math.max(...ys) - y0), side = W < 701 ? 46 : 110;
    const s = Math.min(1, (W - side * 2) / dx, 420 / dy), H = Math.max(320, Math.min(560, dy * s + 150));
    box.style.height = H + 'px'; c.style.setProperty('--zoom', Math.max(1, .86 / s));
    c.style.transform = `translate(${(W - dx * s) / 2 - x0 * s}px,${88 + Math.max(0, (H - 150 - dy * s) / 2) - y0 * s}px) scale(${s})`;
    c.classList.add('busy'); spaceTags(s);
  }
}
addEventListener('resize', fitMap);

/* ---------- Review: check the trip, swap parts of it or compare plans ---------- */
const V = {}; // which optional panels are open
const DRESS = [['jacket', 'Warm layers', 'For cold mornings'], ['kurta', 'Cotton kurtas', 'For the evening aarti']];
function review() {
  const again = view === 'review', at = again && $('.rv-list') ? [$('.rv-list').scrollTop, stage.scrollTop] : [0, 0];
  if (!again) { V.plans = V.transport = V.activity = V.food = false; P.say = ''; P.undo = null; }
  view = 'review'; save();
  const n = days(), t = total(P.c), all = plans(), over = limit() === null ? 0 : t - limit();
  const book = items().filter(k => k !== 'food' && !itemBooked(k)).reduce((s, k) => s + cost(k, P.c[k]), added(P.c).filter(r => !svcBooked(r, r.s)).reduce((s, r) => s + r.s.p, 0));
  const gap = d => d === 0 ? 'Same price' : `${rs(Math.abs(d))} ${d < 0 ? 'less' : 'more'}`;
  // The closest alternatives by price come first.
  const others = k => Object.keys(DATA[k].opts).filter(v => v !== P.c[k]).map(v => [v, total({ ...P.c, [k]: v }) - total(P.c)]).sort((x, y) => Math.abs(x[1]) - Math.abs(y[1]));
  const swaps = (k, max) => `<div class="rv-swaps" role="group" aria-label="Swap for">${others(k).slice(0, max).map(([v, d]) => { const o = DATA[k].opts[v], name = k === 'food' ? o.d : o.n;
    return `<button class="rv-card" data-swap="${k}" data-v="${v}">${art(artOf(k, v), 'top')}<b>${name}</b>${k === 'food' ? '' : `<span>${perWay(o.d)}</span>`}<strong>${gap(d)}</strong></button>`; }).join('')}</div>`;
  const row = (k, sub, link = '') => `<div class="rv-row">${art(artOf(k))}<div><b>${bookingName(k)}</b>${sub || itemBooked(k) ? `<span>${[sub, k !== 'food' && itemBooked(k) && 'Booked'].filter(Boolean).join('. ')}</span>` : ''}</div>${link}<strong>${rs(cost(k, P.c[k]))}</strong></div>`;
  const toggle = (k, closed, open) => `<button class="link" data-panel="${k}" aria-expanded="${!!V[k]}">${V[k] ? open : closed}</button>`;
  const act = pick('activity'), isAct = s => /^(Rafting|Guided riverside)/.test(s[0]);
  const day = (d, i) => {
    const has = d.k === 'sat', stops = [...d.stops];
    if (has && P.c.activity === 'none') stops.splice(n === 1 ? 1 : 0, 0, ['Free morning', 'Before lunch', null]);
    return `<section class="rv-day" style="--c:var(--${d.k})"><h2><i></i>Day ${i + 1}: ${d.name}<span>${d.date}</span></h2><ol class="rv-stops">${stops.map(s => {
      const swap = has && (isAct(s) || !s[2]);
      return `<li class="rv-card">${/Lunch/.test(s[0]) && snap() ? '<img class="art top photo" src="assets/cafe.jpg" alt="">' : art(s[2] ? stopArt(s[0]) : 'relax', 'top')}<time>${s[1]}</time><b>${s[0]}</b>${noteOf(s[0]) ? `<span>${noteOf(s[0])}</span>` : ''}${swap ? `<div>${act.p ? `<strong>${rs(cost('activity', P.c.activity))}</strong>` : ''}${toggle('activity', act.p ? 'Change' : 'Add an activity', 'Close')}</div>` : ''}</li>`; }).join('')}</ol>${has && V.activity ? swaps('activity') : ''}</section>`;
  };
  show(`<div class="rv">
    <section class="rv-main"><header><h1>Want to change anything?</h1><p class="lead">Rishikesh, ${dateRange(n)}.${isGroup() ? ' Prices are per person.' : ''} ${['transport', 'stay', 'activity'].some(k => items().includes(k) && itemBooked(k)) || added(P.c).some(r => svcBooked(r, r.s)) ? 'The rest is booked when you confirm.' : 'Nothing is booked until you confirm.'}</p></header>
      <div class="rv-list" tabindex="0" role="region" aria-label="Your trip">
        ${V.plans ? `<section class="rv-plans" aria-label="Compare plans"><h2>Compare plans</h2><div class="opts">${Object.entries(all).map(([k, p]) => `<button class="opt" data-plan="${k}" aria-pressed="${isPlan(p)}">${art(n === 1 ? p.c.transport : p.c.stay, 'top')}<b>${p.n}</b><strong>${rs(total(p.c))}</strong><span>${p.d}</span></button>`).join('')}</div></section>` : ''}
        <section>${row('transport', fareOf().chosen ? `${fareOf().name}, ${lower1(fareOf().what)}` : '')}<div class="rv-choice">${swaps('transport', V.transport ? 3 : 2)}${toggle('transport', 'Choose different transport', 'Show fewer')}</div></section>
        ${added(P.c).map(a => `<section><div class="rv-row">${art(KINDS[a.s.kind][1])}<div><b>${a.s.name}</b><span>${rideText(a)}, ${a.day.name} ${clock(a.s.dep)}${svcBooked(a, a.s) ? '. Booked' : ''}</span></div><button class="link" data-drop="${a.key}" aria-label="Remove ${a.s.name}">Remove</button><strong>${rs(a.s.p)}</strong></div></section>`).join('')}
        ${nights() ? `<section>${row('stay', `${nights()} ${nights() === 1 ? 'night' : 'nights'}, ${n} days`)}<div class="rv-choice">${swaps('stay')}</div></section>` : ''}
        ${dayPlan(snap()).map(day).join('')}
        <section>${row('food', 'Not part of this booking. You pay as you go.', toggle('food', 'Change', 'Close'))}${V.food ? `<div class="rv-choice">${swaps('food')}</div>` : ''}</section>
      </div>
      <footer>${P.say ? `<p class="says" role="status">${P.say}${P.undo ? ' <button class="link" id="undo">Undo</button>' : ''}</p>` : ''}
        <p class="rv-sum">To book now <b>${rs(book)}</b><span class="${over > 0 ? 'bad' : ''}">${rs(t)} with food and local travel${over > 0 ? `, ${rs(over)} over your limit` : ''}</span></p>
        <button class="link" data-panel="plans" aria-expanded="${!!V.plans}">${V.plans ? 'Hide plans' : 'Compare different plans'}</button><button class="btn" id="book">Go ahead to booking</button></footer></section>
    <aside class="rv-dress"><img class="rv-brand" src="assets/myntra.png" alt="Myntra" width="74" height="24"><h2>Want to dress for Rishikesh?</h2><p>Shop on Myntra for exclusive discounts for customers booking their trip with us.</p>
      <div>${DRESS.map(d => `<button class="rv-card" data-inert>${art(d[0], 'top')}<b>${d[1]}</b><span>${d[2]}</span></button>`).join('')}</div></aside></div>`);
  $('.rv-list').scrollTop = at[0]; stage.scrollTop = at[1];
  $$('[data-panel]').forEach(b => b.onclick = () => {
    const k = b.dataset.panel; V[k] = !V[k]; review();
    if (k === 'plans' && V.plans) { $('.rv-list').scrollTop = 0; if (matchMedia('(max-width:1000px)').matches) $('.rv-plans').scrollIntoView(); focusOn('[data-plan]'); } else focusOn(`[data-panel=${k}]`);
  });
  $$('[data-drop]').forEach(b => b.onclick = () => { removeRide(b.dataset.drop); review(); toast('Removed from your itinerary.'); });
  $$('[data-swap]').forEach(b => b.onclick = () => {
    const { swap: k, v } = b.dataset, was = P.c[k], o = DATA[k].opts[v]; if (k === 'activity') V.activity = false;
    choose({ [k]: v }, `${k === 'food' ? o.d : o.n}: now in your plan.`);
    focusOn(`[data-swap=${k}][data-v=${was}]`); if (k === 'activity') focusOn('[data-panel=activity]');
  });
  $$('[data-plan]').forEach(b => b.onclick = () => { const k = b.dataset.plan; choose(all[k].c, `You’re now on the “${all[k].n}” plan.`); focusOn(`[data-plan=${k}]`); });
  if ($('#undo')) $('#undo').onclick = () => { P.c = P.undo; P.undo = null; P.say = 'Changed back.'; review(); focusOn('#book'); };
  $('#book').onclick = e => busy(e.currentTarget, 'Booking your trip…', booked);
  loadReview();
}
function booked() {
  view = 'finish';
  show(`<div class="finish"><canvas class="burst" aria-hidden="true"></canvas><div class="step"><button class="fan" id="fan" aria-label="Fan the tickets again">${tickets()}</button>
    <div><h1>Enjoy your trip!</h1><p class="lead">This is a prototype, so nothing was booked and no payment was taken.</p></div>
    <div class="acts"><button class="link" id="back">Back to the plan</button><button class="btn wa" id="showWa">${WA}Show on WhatsApp</button></div></div></div>`);
  $('#back').onclick = render;
  $('#showWa').onclick = openPhone;
  $('#fan').onclick = celebrate;
  celebrate();
}

const WA = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

/* The last screen: tickets fan out while ribbons and sparkles rise from the bottom centre. */
const INK = '#0b0f14';
function tickets() {
  const edge = 'M0 10H176V36a9 9 0 0 0 0 18V84H0V54a9 9 0 0 0 0-18z';
  const bars = '<path d="M144 30V84" stroke-dasharray="4 4"/><path d="M152 42V76M156 42V76M162 42V76M167 42V76" stroke-width="2.6"/>';
  const word = (x, y, t, s, c) => `<text x="${x}" y="${y}" font-family="Lato,Arial,sans-serif" font-weight="900" font-size="${s}" fill="${c}" stroke="none">${t}</text>`;
  const one = (paper, band, inside) => `<svg viewBox="-2 8 180 78" aria-hidden="true"><g stroke="${INK}" stroke-width="1.6"><path d="${edge}" fill="${paper}"/><path d="M0 10H176V30H0z" fill="${band}"/>${inside}${bars}</g></svg>`;
  const lines = '<path d="M12 48H76M12 60H124M12 72H62" stroke-width="3"/>';
  return one('#0f7bff', '#fff', lines) + one('#ffd08a', '#eb2026', lines)
    + one('#fff', '#ff5310', word(10, 25, 'ONE TRIP', 12, '#fff') + word(12, 60, 'DEL', 22, INK) + word(84, 60, 'RISH', 22, INK)
      + '<path d="M58 53h18M71 48l5 5-5 5" fill="none" stroke-width="2.4"/><path d="M12 72H62M84 72H124" stroke-width="3"/>');
}
let burst = 0;
function celebrate() {
  const fan = $('#fan'), cv = $('.burst'), run = ++burst;
  fan.classList.remove('open'); void fan.offsetWidth;
  setTimeout(() => fan.classList.add('open'), 180);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), g = cv.getContext('2d');
  cv.width = w * dpr; cv.height = h * dpr;
  const R = (a, b) => a + Math.random() * (b - a), colours = ['#0f7bff', '#ff5310', '#eb2026', '#ffd08a', '#8fc7ad'];
  const reach = Math.min(w * .46, 560), small = w < 700;
  const bits = Array.from({ length: small ? 34 : 63 }, (_, i) => {
    const side = R(-1, 1), ribbon = i % 5 < 2;
    return { ribbon, dx: side * reach, dy: h * R(.35, 1) * (1 - Math.abs(side) * .25), wait: R(0, 420), life: R(1700, 2700),
      colour: colours[Math.floor(R(0, colours.length))], turn: R(-1, 1), size: ribbon ? R(52, 96) * (small ? .75 : 1) : R(7, 17), phase: R(0, 6.3) };
  });
  const star = s => { g.beginPath(); for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](Math.cos(t) * s, Math.sin(t) * s); g.quadraticCurveTo(0, 0, Math.cos(t + Math.PI / 2) * s, Math.sin(t + Math.PI / 2) * s); } g.closePath(); };
  const ribbon = (b, t) => {
    const at = k => [Math.sin(k * .46 + b.phase + t * 5) * 8, (k - 12.5) * b.size / 25];
    // Outline first, then the colour, so the ribbon matches the illustrations.
    for (const [wide, colour] of [[9, INK], [6.4, b.colour]]) { g.beginPath(); for (let k = 0; k <= 25; k++) g[k ? 'lineTo' : 'moveTo'](...at(k)); g.lineWidth = wide; g.strokeStyle = colour; g.stroke(); }
  };
  g.lineJoin = 'round'; let t0;
  const frame = now => {
    if (run !== burst || !cv.isConnected) return;
    t0 = t0 ?? now; let alive = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    for (const b of bits) {
      const t = (now - t0 - 260 - b.wait) / b.life;
      if (t >= 1) continue; alive = true; if (t <= 0) continue;
      const go = 1 - Math.pow(1 - t, 3);
      g.save(); g.globalAlpha = t < .6 ? 1 : (1 - t) / .4;
      g.translate(w / 2 + b.dx * go + Math.sin(t * 6 + b.phase) * 8, h + 40 - (b.dy + 40) * go);
      if (b.ribbon) { g.rotate(b.dx / reach * .7 + b.turn * t * 1.4); ribbon(b, t); }
      else { const s = b.size * (.65 + .35 * Math.sin(t * 16 + b.phase)); g.rotate(b.turn * t * 2); star(s); g.fillStyle = b.colour; g.fill(); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); }
      g.restore();
    }
    if (alive) requestAnimationFrame(frame); else g.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(frame);
}
