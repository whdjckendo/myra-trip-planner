'use strict';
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

/* ---------- Homepage ---------- */
const dlg = $('#myra'), stage = $('#stage'), drop = $('#destDrop'), toField = $('#toField'), destInput = $('#destInput');
const CITIES = [
  ['Rishikesh', 'Uttarakhand', ''], ['Dehradun', 'Jolly Grant Airport', 'DED'], ['Goa', 'Dabolim Airport', 'GOI'],
  ['Jaipur', 'Jaipur International Airport', 'JAI'], ['Mumbai', 'Chhatrapati Shivaji Maharaj Intl', 'BOM'],
  ['Chhatrapati Sambhajinagar', 'Chhatrapati Sambhaji Maharaj Airport', 'IXU']
];
const ARROW = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M15 6l6 6-6 6"/></svg>';

document.addEventListener('click', e => { if (e.target.closest('[data-inert]')) toast('This part isn’t in the prototype. Try planning a trip with Myra.'); });
$$('[data-trip]').forEach(b => b.onclick = () => {
  $$('[data-trip]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('.fields').classList.toggle('one-way', b.dataset.trip === 'one');
});
$('#openMyra').onclick = () => openMyra();
$('#toBtn').onclick = openDrop;
function openDrop() {
  drop.hidden = false; toField.classList.add('open'); $('#toBtn').setAttribute('aria-expanded', 'true');
  const v = $('#toVal'); destInput.value = v.classList.contains('empty') ? '' : v.textContent;
  results(); destInput.focus();
}
function closeDrop() { drop.hidden = true; toField.classList.remove('open'); $('#toBtn').setAttribute('aria-expanded', 'false'); }
document.addEventListener('pointerdown', e => { if (!drop.hidden && !toField.contains(e.target)) closeDrop(); });
drop.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrop(); $('#toBtn').focus(); } });
destInput.addEventListener('input', results);
destInput.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#destResults button'); if (b) b.click(); } });

function results() {
  const q = destInput.value.trim().toLowerCase(), box = $('#destResults');
  const cityRow = c => `<button class="city" data-city="${c[0]}"><span><b>${c[0]}</b>${c[1]}</span><strong>${c[2]}</strong></button>`;
  const rishi = q.length > 1 && 'rishikesh'.startsWith(q);
  if (rishi) {
    box.innerHTML = `<button class="sug"><img src="assets/myra.svg" alt="" width="58" height="64"><span><b>Plan the whole trip with Myra</b>Travel, stay and activities, within your budget</span>${ARROW}</button>
      <p class="air-note">Rishikesh has no airport. Fly to one nearby:</p>
      <button class="city" data-city="Dehradun"><span><b>Dehradun</b>Jolly Grant Airport, closest to Rishikesh</span><strong>DED</strong></button>`;
    $('.sug', box).onclick = () => { setCity(CITIES[0]); openMyra('Rishikesh'); };
  } else {
    const m = CITIES.filter(c => c[0].toLowerCase().includes(q));
    box.innerHTML = m.length ? m.map(cityRow).join('') : '<p class="air-note" style="padding-bottom:16px">No match in this prototype. Try Rishikesh.</p>';
  }
  $$('[data-city]', box).forEach(b => b.onclick = () => {
    if (b.dataset.city === 'Rishikesh') { destInput.value = 'Rishikesh'; results(); destInput.focus(); return; }
    setCity(CITIES.find(c => c[0] === b.dataset.city)); $('#toBtn').focus();
  });
}
function setCity(c) {
  $('#toVal').textContent = c[0]; $('#toVal').classList.remove('empty');
  $('#toSub').textContent = c[2] ? `${c[2]}, ${c[1]}` : c[1]; closeDrop();
}

/* ---------- Myra: conversation ---------- */
const S = { text: '', photo: null, who: 'Just me', limit: 15000, signedIn: false };
let timers = [];
function show(html, wide) {
  timers.forEach(clearTimeout); timers = [];
  dlg.classList.toggle('wide', !!wide);
  stage.innerHTML = html; stage.scrollTop = 0;
}
function openMyra() { if (!dlg.open) dlg.showModal(); start(); }
$('#closeMyra').onclick = () => dlg.close();
dlg.addEventListener('close', () => { timers.forEach(clearTimeout); document.body.append($('#toast')); });

const PHOTO_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.5"/></svg>';
const promptBox = ph => `<form class="prompt"><div class="ta"><div class="ghost" aria-hidden="true"></div><textarea rows="2" aria-label="Your travel plans" placeholder="${ph}"></textarea></div>
  <div class="attach"></div><div class="prompt-foot"><button type="button" class="photo-btn">${PHOTO_ICON}Add a photo or saved post</button><button type="button" class="link sample">Use the sample cafe post</button>
  <input type="file" accept="image/*" hidden><button class="btn">Plan my trip</button></div></form>`;
const attachedHTML = () => S.photo ? `<div class="attached"><img src="${S.photo.src}" alt="${S.photo.sample ? 'Food on a cafe table above the river' : 'Your photo'}"><div><b>${S.photo.sample ? 'Saved post' : 'Your photo'}</b><span>1 photo added</span></div></div>` : '';

function wirePrompt(onSend, ghost) {
  const f = $('.prompt'), ta = $('textarea', f), g = $('.ghost', f), send = $('.btn', f), file = $('[type=file]', f);
  ta.value = S.text;
  const rest = () => ghost && ta.value.trim() && !/weekend|₹|budget|under/i.test(ta.value) ? (/\s$/.test(ta.value) ? '' : ' ') + ghost : '';
  const paint = () => {
    S.text = ta.value;
    g.innerHTML = rest() ? `${esc(ta.value)}<i>${esc(rest())}</i> <span class="tabhint">Press Tab to add</span>` : '';
    ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight, g.scrollHeight) + 'px';
    send.disabled = !ta.value.trim() && !S.photo;
    $$('[data-add]').forEach(c => c.setAttribute('aria-pressed', ta.value.toLowerCase().includes(c.dataset.add.toLowerCase())));
  };
  const attach = () => {
    $('.attach', f).innerHTML = S.photo ? attachedHTML().replace(/<\/div><\/div>$/, '<button type="button" class="link">Remove</button></div></div>') : '';
    $('.sample', f).hidden = !!S.photo; const rm = $('.attach .link', f); if (rm) rm.onclick = () => { S.photo = null; attach(); };
    paint();
  };
  ta.oninput = paint;
  ta.onkeydown = e => {
    if (e.key === 'Tab' && !e.shiftKey && rest()) { e.preventDefault(); ta.value += rest(); paint(); }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!send.disabled) f.requestSubmit(); }
  };
  $('.photo-btn', f).onclick = () => file.click();
  // The photo stays in this browser tab. It is never uploaded.
  file.onchange = () => { if (file.files[0]) { S.photo = { src: URL.createObjectURL(file.files[0]) }; attach(); } };
  $('.sample', f).onclick = () => { S.photo = { src: 'assets/cafe.jpg', sample: true }; attach(); };
  f.onsubmit = e => { e.preventDefault(); if (!send.disabled) onSend(); };
  attach(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  return { ta, paint };
}

function start() {
  S.text = ''; S.photo = null; S.who = 'Just me'; S.signedIn = false;
  const T = [['trains', 'Compare transport prices', 'Flights, trains, buses and cabs', 'Compare ways to reach Rishikesh'],
    ['hotels', 'Suggest nearby stays', 'By view, privacy and women-safe ratings', 'Suggest a stay in Rishikesh'],
    ['tours', 'Plan activities', 'Day by day, at your pace', 'Plan activities in Rishikesh'],
    ['forex', 'Stay within budget', 'Set a limit for the whole trip', 'A trip to Rishikesh']];
  show(`<div class="step"><div><h1>Plan your Rishikesh weekend with Myra</h1><p class="lead">Pick a task to start with, or describe the whole trip.</p></div>
    <div class="tasks">${T.map((t, i) => `<button class="task" data-i="${i}"><img src="assets/icon-${t[0]}.png" alt="" width="51" height="42"><b>${t[1]}</b>${t[2]}</button>`).join('')}</div>
    ${promptBox('Where are you going, when, and what is your budget?')}
    <p>Try: <button class="link" id="try">Show me the best I can do for ₹15,000 this weekend</button></p></div>`);
  wirePrompt(next);
  $$('.task').forEach(b => b.onclick = () => { S.text = T[b.dataset.i][3]; more(); });
  $('#try').onclick = () => { S.text = 'Show me the best I can do for ₹15,000 this weekend'; confirmStep(); };
}
// Short messages get one nudge for detail. Full ones go straight on.
function next() { S.photo || (/₹|\d|budget/i.test(S.text) && S.text.split(/\s+/).length > 6) ? confirmStep() : more(); }

function more() {
  const chips = { Trip: ['this weekend', 'under ₹15,000', 'just me', 'with friends'], Stay: ['women-safe', 'hill view', 'river view', 'private area'] };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  show(`<div class="step"><div><h1>Tell Myra a little more</h1><p class="lead">Dates, budget and the kind of stay you like make the plan more accurate.</p></div>
    ${promptBox('A trip to Rishikesh')}
    <div class="adds"><b>Tap to add to your message</b>${Object.entries(chips).map(([k, v]) => `<div class="chips"><span>${k}</span>${v.map(c => `<button class="chip" data-add="${c}" aria-pressed="false">${cap(c)}</button>`).join('')}</div>`).join('')}</div></div>`);
  const { ta, paint } = wirePrompt(confirmStep, 'this weekend, from Delhi, under ₹15,000');
  $$('[data-add]').forEach(c => c.onclick = () => {
    const w = c.dataset.add, i = ta.value.toLowerCase().indexOf(w.toLowerCase());
    if (i >= 0) ta.value = (ta.value.slice(0, i).replace(/,?\s*$/, '') + ta.value.slice(i + w.length)).replace(/^[,\s]+/, '');
    else ta.value = ta.value.trim().replace(/,$/, '') + (ta.value.trim() ? ', ' : '') + w;
    paint();
  });
}

function readLimit(t) {
  const m = t.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k)?/i) || t.match(/\b(\d[\d,]*(?:\.\d+)?)\s*(k)\b/i) || t.match(/\b(\d{1,2},\d{3}|\d{4,6})\b/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1);
  return n >= 500 ? Math.round(n) : null;
}

function confirmStep() {
  const said = readLimit(S.text); S.limit = said || 15000;
  if (/friends/i.test(S.text)) S.who = 'With friends'; else if (/partner|wife|husband|girlfriend|boyfriend/i.test(S.text)) S.who = 'With a partner';
  const heard = S.photo && S.photo.sample ? `That’s The Arches Cafe & Bakery. I’ll build the weekend around it and keep the total under ${rs(S.limit)}.`
    : `I’ll plan 25 to 27 December in Rishikesh, from Delhi, and keep the total under ${rs(S.limit)}.${said ? '' : ' You didn’t give a budget, so that’s my starting point. You can change it later.'}`;
  show(`<div class="step"><div class="said"><header><span>You</span><button class="link" id="edit">Edit</button></header><p>${esc(S.text) || 'Plan a trip from this photo.'}</p>${attachedHTML()}</div>
    <div class="reply"><img src="assets/myra.svg" alt="Myra" width="43" height="48"><div><p>${heard}</p><b>Are you going alone or with others?</b>
    <div class="chips">${['Just me', 'With a partner', 'With friends'].map(w => `<button class="chip" data-who="${w}" aria-pressed="${w === S.who}">${w}</button>`).join('')}</div></div></div>
    <div class="signin"><div><h2>Sign in for a plan that fits you better</h2><p class="lead">Myra can use your past trips, saved travellers and stay preferences. Your message is kept.</p></div>
    <div><button class="btn" id="signin">Sign in</button><button class="link" id="skip">Continue without signing in</button></div></div></div>`);
  $('#edit').onclick = more;
  $$('[data-who]').forEach(b => b.onclick = () => { S.who = b.dataset.who; $$('[data-who]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  // Sign-in is simulated on purpose: this page never asks for credentials.
  $('#signin').onclick = () => { S.signedIn = true; working(); toast('Demo sign-in. No account details needed.'); };
  $('#skip').onclick = working;
}

function working() {
  const steps = ['Comparing 4 ways to get there from Delhi', 'Checking stays rated safe by women, with a hill view', S.photo && S.photo.sample ? 'Placing The Arches Cafe on your route' : 'Grouping places that are close together', `Fitting everything under ${rs(S.limit)}`];
  show(`<div class="step"><div><h1>Planning your weekend</h1><p class="lead">You can change any part of this afterwards.</p></div>
    <ul class="work" aria-live="polite">${steps.map(s => `<li><span class="dot"><svg width="14" height="14" viewBox="0 0 24 24" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></span>${s}</li>`).join('')}</ul></div>`);
  const li = $$('.work li'); li[0].className = 'now';
  li.forEach((x, i) => timers.push(setTimeout(() => { x.className = 'done'; if (li[i + 1]) li[i + 1].className = 'now'; else timers.push(setTimeout(firstPlan, 350)); }, 750 * (i + 1))));
}

/* ---------- Myra: the plan (all sample data, per person) ---------- */
const DATA = {
  transport: { act: 'Compare 4', opts: {
    train: { n: 'Train to Haridwar, then cab', p: 2900, why: '₹4,900 less than flying', d: '5 hours each way' },
    bus: { n: 'Bus to Rishikesh', p: 1900, why: 'Lowest fare, slower on weekends', d: '6 to 7 hours each way' },
    cab: { n: 'Private cab from Delhi', p: 6200, why: 'Door to door, no changes', d: '5 to 6 hours each way' },
    flight: { n: 'Fly to Dehradun, then cab', p: 7800, why: 'Shortest time in transit', d: '3 hours each way' } } },
  stay: { act: 'Swap', opts: {
    guest: { n: 'Guesthouse in Tapovan', p: 6400, why: '2 nights, rated safe by women', d: 'Hill-view room' },
    hostel: { n: 'Hostel dorm in Tapovan', p: 2500, why: '2 nights, women-only dorm', d: 'Shared room, lockers' },
    cottage: { n: 'Private cottage in Tapovan', p: 7500, why: '2 nights, own entrance and garden', d: 'Hill view, most private' } } },
  activity: { act: 'Swap', opts: {
    raft: { n: 'River rafting from Shivpuri', p: 1500, why: 'Saturday morning, guide included', d: 'About 3 hours' },
    walk: { n: 'Guided riverside walk', p: 600, why: 'Saturday morning, easy pace', d: 'About 2 hours' },
    none: { n: 'Free Saturday morning', p: 0, why: 'Nothing booked before lunch', d: 'No cost' } } },
  food: { act: 'Edit', opts: {
    mid: { n: 'Food and local travel', p: 3000, why: 'Estimate, paid during the trip', d: 'Cafes and shared autos' },
    low: { n: 'Food and local travel', p: 2200, why: 'Estimate, paid during the trip', d: 'Simple meals, mostly walking' },
    high: { n: 'Food and local travel', p: 4200, why: 'Estimate, paid during the trip', d: 'Cafes and private cabs' } } }
};
const PLANS = {
  best: { n: 'Best match', d: 'Hill-view room', c: { transport: 'train', stay: 'guest', activity: 'raft', food: 'mid' } },
  cheap: { n: 'Lower cost', d: 'Hostel dorm', c: { transport: 'train', stay: 'hostel', activity: 'raft', food: 'mid' } },
  priv: { n: 'More private', d: 'Own cottage', c: { transport: 'train', stay: 'cottage', activity: 'raft', food: 'mid' } }
};
const P = { c: {}, open: null, day: null, say: '', undo: null };
const pick = k => DATA[k].opts[P.c[k]];
const total = c => Object.entries(c).reduce((s, [k, v]) => s + DATA[k].opts[v].p, 0);
const isPlan = k => Object.entries(PLANS[k].c).every(([a, b]) => P.c[a] === b);

function firstPlan() {
  P.open = P.day = P.undo = null; P.say = '';
  const wantsPrivate = /private/i.test(S.text), fits = k => total(PLANS[k].c) <= S.limit;
  const k = wantsPrivate && fits('priv') ? 'priv' : fits('best') ? 'best' : 'cheap';
  P.c = { ...PLANS[k].c };
  if (!fits(k)) {
    const low = { transport: 'bus', stay: 'hostel', activity: 'none', food: 'low' };
    P.c = low;
    P.say = total(low) > S.limit ? `I couldn’t get this under ${rs(S.limit)}. The lowest I found is ${rs(total(low))}. You could raise the limit or go for one night.` : `To stay under ${rs(S.limit)} I chose the bus, a women-only dorm and a free Saturday morning.`;
  }
  render();
}

function choose(c, say) { P.undo = { ...P.c }; P.c = { ...P.c, ...c }; P.say = say || ''; render(); }

function render() {
  const t = total(P.c), left = S.limit - t, scroll = $('.side') ? $('.side').scrollTop : 0, cafe = S.photo && S.photo.sample;
  const kind = { guest: 'a women-safe stay and a hill view', hostel: 'a women-only dorm to keep costs down', cottage: 'a private cottage and a hill view' }[P.c.stay];
  show(`<div class="plan"><section class="side" aria-label="Your plan"><div><h1>Your weekend for ${rs(t)}</h1><p class="lead">${cafe ? 'Built around The Arches Cafe, with' : 'Two nights in Rishikesh, with'} ${kind}.${S.who === 'Just me' ? '' : ' Prices are per person.'}</p></div>
    <div><b>Compare plans</b><div class="opts">${Object.entries(PLANS).map(([k, p]) => `<button class="opt" data-plan="${k}" aria-pressed="${isPlan(k)}"><b>${p.n}</b><strong>${rs(total(p.c))}</strong>${p.d}</button>`).join('')}</div></div>
    <div>${Object.keys(DATA).map(k => { const o = pick(k); return `<div class="item"><div><span>${o.n}</span><span>${rs(o.p)}</span></div><div><span>${o.why}</span><button class="link" data-open="${k}" aria-expanded="${P.open === k}" aria-label="${DATA[k].act}: ${o.n}">${P.open === k ? 'Done' : DATA[k].act}</button></div>
      ${P.open === k ? `<div class="swap" role="radiogroup" aria-label="Options">${Object.entries(DATA[k].opts).map(([v, x]) => `<label><input type="radio" name="${k}" value="${v}" ${P.c[k] === v ? 'checked' : ''}><span>${x.n}<small>${x.d}</small></span><b>${rs(x.p)}</b></label>`).join('')}</div>` : ''}</div>`; }).join('')}</div>
    <div class="sum">${P.say ? `<div class="says" role="status">${P.say}${P.undo ? ' <button class="link" id="undo">Undo</button>' : ''}</div>` : ''}
      <div class="${left < 0 ? 'over' : ''}"><div class="tot"><span>Total</span><span>${rs(t)}</span></div><div class="bar"><i style="width:${Math.min(100, t / S.limit * 100)}%"></i></div>
      <p>${left < 0 ? `${rs(-left)} over your ${rs(S.limit)} limit` : `${rs(left)} left from your ${rs(S.limit)} limit`}</p></div>
      <button class="btn" id="review">Review and book</button>
      <form class="ask"><input aria-label="Ask Myra to change anything" placeholder="Ask Myra to change anything"><button>Send</button></form></div></section>
    <section class="map" aria-label="Map of the weekend">${mapHTML(cafe)}</section></div>`, true);
  $('.side').scrollTop = scroll; fitMap(); paintDay();
  $$('[data-plan]').forEach(b => b.onclick = () => { P.open = null; choose(PLANS[b.dataset.plan].c); focusOn(`[data-plan=${b.dataset.plan}]`); });
  $$('[data-open]').forEach(b => b.onclick = () => { P.open = P.open === b.dataset.open ? null : b.dataset.open; render(); focusOn(`[data-open=${b.dataset.open}]`); });
  $$('.swap input').forEach(i => i.onchange = () => { const { name, value } = i; choose({ [name]: value }); focusOn(`.swap input[value=${value}]`); });
  if ($('#undo')) $('#undo').onclick = () => { P.c = P.undo; P.undo = null; P.say = ''; render(); };
  $('#review').onclick = review;
  $('.ask').onsubmit = e => { e.preventDefault(); const v = $('.ask input').value.trim(); if (v) { ask(v); focusOn('.ask input'); } };
  $$('.day').forEach(b => b.onclick = () => { P.day = P.day === b.dataset.day ? null : b.dataset.day; paintDay(); });
}
const lower = s => s[0].toLowerCase() + s.slice(1);
const focusOn = s => { const e = $(s); if (e) e.focus({ preventScroll: true }); };

function ask(q) {
  const s = q.toLowerCase(), lim = readLimit(q);
  if (lim) { S.limit = lim; const over = total(P.c) - lim; P.undo = null; P.say = over > 0 ? `Your limit is now ${rs(lim)}. This plan is ${rs(over)} over. Try “make it cheaper”.` : `Your limit is now ${rs(lim)}. This plan still fits.`; return render(); }
  if (/cheap|less|lower|save|budget/.test(s)) {
    // Take the single swap that saves the most.
    let best = null;
    for (const k in DATA) for (const v in DATA[k].opts) { const d = pick(k).p - DATA[k].opts[v].p; if (d > 0 && (!best || d > best.d)) best = { k, v, d }; }
    return best ? choose({ [best.k]: best.v }, `Changed to ${lower(best.k === 'food' ? 'Simpler meals and mostly walking' : DATA[best.k].opts[best.v].n)}. That saves ${rs(best.d)}.`) : (P.undo = null, P.say = 'This is already the lowest-cost plan I have.', render());
  }
  const rules = [[/(no|skip|remove|without|don.t).*(raft|activit)/, { activity: 'none' }, 'I removed rafting. Saturday morning is free.'], [/raft/, { activity: 'raft' }, 'Rafting is in for Saturday morning.'], [/walk/, { activity: 'walk' }, 'Swapped to a guided riverside walk.'],
    [/fly|flight|fast/, { transport: 'flight' }, 'Switched to flying into Dehradun.'], [/bus/, { transport: 'bus' }, 'Switched to the bus.'], [/train/, { transport: 'train' }, 'Switched to the train.'], [/cab|car|taxi/, { transport: 'cab' }, 'Switched to a private cab.'],
    [/privat|cottage|quiet/, { stay: 'cottage' }, 'Moved you to the private cottage.'], [/hostel|dorm/, { stay: 'hostel' }, 'Moved you to the women-only dorm.'], [/hill|view|guest/, { stay: 'guest' }, 'Moved you to the hill-view guesthouse.']];
  const r = rules.find(x => x[0].test(s));
  if (r && Object.entries(r[1]).every(([k, v]) => P.c[k] === v)) { P.undo = null; P.say = 'Your plan already has that.'; return render(); }
  if (r) return choose(r[1], r[2]);
  P.undo = null; P.say = 'I can’t do that in this prototype. Try “make it cheaper”, “skip rafting” or “fly instead”.'; render();
}

/* ---------- Map ---------- */
const START = {
  train: { at: [140, 560], pre: 'M140 560L250 540L330 430', end: 'L174 562', back: [174, 560], tag: ['Haridwar station', 141, 580, 'm'], fri: ['Arrive at Haridwar station', '11:15 am'], sun: ['Train home from Haridwar', '4:30 pm'] },
  cab: { at: [140, 560], pre: 'M140 560L250 540L330 430', end: 'L174 562', back: [174, 560], tag: ['Haridwar', 157, 580, 'm'], fri: ['Pass through Haridwar', '11:30 am'], sun: ['Drive home to Delhi', '3:30 pm'] },
  flight: { at: [150, 420], pre: 'M150 420L250 540L330 430', end: 'L244 552L160 448', back: [158, 450], tag: ['Dehradun airport', 150, 374, 'm'], fri: ['Land at Dehradun', '11:00 am'], sun: ['Fly home from Dehradun', '5:30 pm'] },
  bus: { at: [330, 430], pre: 'M330 430', end: 'L256 552L336 458', back: [328, 462], tag: ['Rishikesh bus stand', 308, 430, 'l'], fri: ['Get off at Rishikesh', '12:15 pm'], sun: ['Bus home to Delhi', '3:00 pm'] }
};
function mapHTML(cafe) {
  const st = START[P.c.transport], act = P.c.activity;
  const pins = { fri: [st.at, [600, 270], [770, 370]], sat: [[560, 380], [400, 450]], sun: [[690, 130], [800, 500], st.back] };
  const stops = {
    fri: [st.fri, ['Check in at Tapovan', '1:00 pm'], ['Evening aarti, Parmarth Niketan', '5:30 pm']],
    sat: [[cafe ? 'Lunch at The Arches Cafe' : 'Lunch by the river', '1:30 pm'], ['Sunset at Triveni Ghat', '5:00 pm']],
    sun: [['Neer Garh waterfall', '8:00 am'], ['Beatles Ashram', '11:30 am'], st.sun]
  };
  let sat = 'M560 380L490 420L400 450';
  const tags = [st.tag, ['Your stay, Tapovan', 580, 232, 'l'], ['Parmarth Niketan', 792, 356, ''], [cafe ? 'The Arches Cafe' : 'Riverside cafe', 574, 398, '', cafe], ['Triveni Ghat', 400, 470, 'm'], ['Neer Garh waterfall', 670, 116, 'l'], ['Beatles Ashram', 822, 486, '']];
  if (act === 'raft') { sat = 'M930 70C900 130 840 155 800 178S715 260 690 318L640 372L' + sat.slice(1); pins.sat.unshift([930, 70]); stops.sat.unshift(['Rafting from Shivpuri', '9:30 am']); tags.push(['Shivpuri', 952, 56, '']); }
  if (act === 'walk') { sat = 'M690 318L640 372L' + sat.slice(1); pins.sat.unshift([690, 318]); stops.sat.unshift(['Guided riverside walk', '9:30 am']); }
  const route = { fri: st.pre + 'L430 360L520 290L600 270L657 304L717 339L770 370', sat, sun: 'M690 130L640 190L604 262L663 294L723 329L804 400L800 500L700 560L520 585L400 590L260 575' + st.end };
  const D = [['fri', 'Friday', '25 Dec'], ['sat', 'Saturday', '26 Dec'], ['sun', 'Sunday', '27 Dec']];
  return `<div class="mapbox"><div class="canvas"><svg width="1208" height="624" viewBox="0 0 1208 624" aria-hidden="true">
    <g stroke="none" fill="#e7e7e7"><path d="M-900-900H560V0C520 60 440 90 330 80S120 150 0 130L-900 200z"/><path d="M860 260C930 200 1060 190 1208 120L2200-200V1600H1208C1100 720 960 640 910 540S800 330 860 260z"/></g>
    <path d="M1130-500C1090-200 1040-100 1010-30C960 90 900 130 820 170S720 260 690 320S620 430 540 470S400 540 340 640S260 760 240 860L200 1400" stroke="#cce8ff" stroke-width="38"/>
    <g stroke="#fff" stroke-width="5"><path d="M-900 480L0 330L210 300L330 430M210 300L300 170L520 290M430 360L450 500L330 520M250 540L150 420L0 450L-900 560M600 270L560 200L560-600M640 190L760 100L840 0L900-500M770 370L900 420L1040 400L1208 460L2200 640M800 500L930 560L1060 700L1300 1400M800 400L900 300L1010 240L1208 230L2200 120M520 585L620 700L640 1400M150 420L210 300M250 540L300 640L340 1400"/></g>
    <path d="M-900 760L0 590L140 560L250 540L330 430L430 360L520 290L600 270L640 190L690 130L800 80L930 30L980-20L1160-500M600 270L660 300L720 335L770 370L800 400L800 500L700 560L520 585L400 590L260 575L140 560M560 380L640 372L690 318M560 380L490 420L400 450L330 430" stroke="#fff" stroke-width="11"/>
    <text x="455" y="534" fill="#16477f" stroke="none" font-size="14">Ganga</text>
    ${D.map(([k]) => `<path class="route" data-d="${k}" d="${route[k]}" stroke="var(--${k})" stroke-width="4"/>`).join('')}</svg>
    ${tags.map(t => `<span class="tag ${t[3]}" style="left:${t[1]}px;top:${t[2]}px">${t[4] ? '<img src="assets/cafe.jpg" alt="">' : ''}${t[0]}</span>`).join('')}
    ${D.map(([k]) => pins[k].map((p, i) => `<span class="pin" data-d="${k}" style="--c:var(--${k});left:${p[0]}px;top:${p[1]}px">${i + 1}</span>`).join('')).join('')}</div></div>
    <div class="days">${D.map(([k, n, d]) => `<button class="day" data-day="${k}" aria-pressed="false" style="--c:var(--${k})"><span><b>${n}</b><span class="date">${d}</span></span>${stops[k].map((s, i) => `<span><i class="pin" style="font-style:normal">${i + 1}</i><span class="t">${s[0]}</span><time>${s[1]}</time></span>`).join('')}</button>`).join('')}</div>`;
}
function fitMap() {
  const c = $('.canvas'); if (!c) return;
  const m = $('.map'), box = $('.mapbox'), wide = matchMedia('(min-width:1101px)').matches;
  if (wide) {
    const h = m.clientHeight - $('.days').offsetHeight - 36, s = Math.min(1.15, m.clientWidth / 1130, h / 612);
    c.style.transform = `translate(${-590 * s}px,${Math.max(0, (h - 612 * s) / 2)}px) scale(${s})`;
  } else {
    const s = Math.max(.7, box.clientWidth / 1208);
    c.style.transform = `scale(${s})`; box.style.height = 624 * s + 'px'; box.scrollLeft = 600 * s - box.clientWidth / 2;
  }
}
addEventListener('resize', fitMap);
function paintDay() {
  $$('.day').forEach(b => b.setAttribute('aria-pressed', b.dataset.day === P.day));
  $$('[data-d]').forEach(e => e.classList.toggle('dim', !!P.day && e.dataset.d !== P.day));
}

/* ---------- Review ---------- */
function review() {
  const now = ['transport', 'stay', 'activity'].filter(k => pick(k).p), t = total(P.c), book = now.reduce((s, k) => s + pick(k).p, 0), over = t - S.limit;
  show(`<div class="step"><div><h1>Review your weekend</h1><p class="lead">Rishikesh, 25 to 27 December. Nothing is booked until you confirm.</p></div>
    <ul class="review">${now.map(k => `<li><span>${pick(k).n}<small>${pick(k).why}</small></span><b>${rs(pick(k).p)}</b></li>`).join('')}
    <li><span>Food and local travel<small>Not part of this booking. You pay as you go.</small></span><b>${rs(pick('food').p)}</b></li>
    <li><b>To book now</b><b>${rs(book)}</b></li></ul>
    ${over > 0 ? `<p class="over" style="color:var(--error);font-weight:700">With food and local travel, this is ${rs(over)} over your ${rs(S.limit)} limit.</p>` : ''}
    <div class="acts"><button class="btn" id="book">Book for ${rs(book)}</button><button class="link" id="back">Back to the plan</button></div></div>`);
  $('#back').onclick = render;
  $('#book').onclick = () => {
    show(`<div class="step"><div><h1>That’s the end of the prototype</h1><p class="lead">Nothing was booked and no payment was taken. In the real product, payment would come next.</p></div><div class="acts"><button class="btn" id="again">Plan another trip</button><button class="link" id="back">Back to the plan</button></div></div>`);
    $('#again').onclick = start; $('#back').onclick = render;
  };
}
