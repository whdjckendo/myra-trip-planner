/* The trip inside the MakeMyTrip WhatsApp chat, on an iPhone 13 (390 by 844).
   1. The itinerary arrives.  2. It opens in full, day by day.  3. On the trip, a reminder comes before a stop.
   Everything is sample data. Nothing is sent to WhatsApp. */
let W = null, waWait = 0;
const waEsc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const waDays = () => dayPlan(snap());
const waLong = label => /^Rafting/.test(label) ? 150 : 60;
const waNote = label => /^Check in/.test(label) ? (stayAt().chosen ? stayAt().name : '') : noteOf(label);
const waArt = label => /Lunch/.test(label) && snap() ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(/^Check in/.test(label) ? stayAt().art : stopArt(label));
const WA_PLACES = [[/Haridwar/, 'Haridwar railway station'], [/Dehradun/, 'Dehradun airport'], [/Delhi/, 'New Delhi'], [/Get off/, 'Rishikesh bus stand'], [/Shivpuri/, 'Shivpuri, Rishikesh'], [/riverside walk/, 'Ram Jhula, Rishikesh'], [/Tapovan/, 'Tapovan, Rishikesh'],
  [/Parmarth/, 'Parmarth Niketan, Rishikesh'], [/Triveni/, 'Triveni Ghat, Rishikesh'], [/Neer Garh/, 'Neer Garh waterfall, Rishikesh'], [/Beatles/, 'Beatles Ashram, Rishikesh'], [/Kunjapuri/, 'Kunjapuri temple'], [/Ram Jhula/, 'Ram Jhula, Rishikesh']];
const waWhere = label => (WA_PLACES.find(p => p[0].test(label)) || [0, 'Riverside cafes, Rishikesh'])[1];
const WA_STEPS = [['The itinerary arrives', 'A short summary, and a PDF to keep or forward.'], ['The full itinerary opens', 'Each day on a map, without leaving WhatsApp.'], ['A reminder on the trip', 'Running late? The day and the PDF update.']];
const WA_I = {
  back: '<svg width="13" height="22" viewBox="0 0 13 22" aria-hidden="true"><path d="M11 2L2 11l9 9" stroke-width="2.6"/></svg>',
  call: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.500h3.500l1.800 4.500-2.200 1.700a12 12 0 0 0 6.200 6.200l1.700-2.200 4.500 1.800V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.500a2 2 0 0 1 2-2z" stroke-width="1.800"/></svg>',
  list: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" stroke-width="2.200" stroke-linecap="round"/></svg>',
  bell: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4" stroke-width="2"/></svg>',
  pin: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.300 7-11.500A7 7 0 0 0 5 9.500C5 14.700 12 21 12 21z" stroke-width="2"/><circle cx="12" cy="9.500" r="2.400" stroke-width="2"/></svg>',
  clock: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-width="2"/><path d="M12 7v5l3.500 2" stroke-width="2"/></svg>',
  fwd: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5l7 7-7 7v-4.500C8 14.500 5.500 16 4 19c0-6 3-9.500 9-10z" stroke-width="2" stroke-linejoin="round"/></svg>',
  pdf: '<svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true"><path d="M4 1h19l12 12v26a4 4 0 0 1-4 4H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" fill="#c4161c" stroke="none"/><path d="M23 1l12 12H26a3 3 0 0 1-3-3z" fill="#f3a6a8" stroke="none"/><text x="18" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" stroke="none">PDF</text></svg>',
  send: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.500L21 4l-5 17-4-7z" fill="#fff" stroke="none"/></svg>',
  status: '<svg width="68" height="14" viewBox="0 0 68 14" aria-hidden="true"><g fill="#000" stroke="none"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/><rect x="10" y="3.500" width="3" height="8.500" rx="1"/><rect x="15" y="1" width="3" height="11" rx="1"/><path d="M31 2.200c2.400 0 4.600.9 6.200 2.500l1.200-1.200A10.600 10.600 0 0 0 31 .5c-2.900 0-5.500 1.100-7.400 3l1.200 1.200A8.900 8.900 0 0 1 31 2.200zm0 3.700c1.400 0 2.700.5 3.700 1.400l1.200-1.200A7 7 0 0 0 31 4.200c-1.900 0-3.600.7-4.900 1.900l1.200 1.200c1-.9 2.300-1.400 3.700-1.400zm2.400 2.700A3.500 3.500 0 0 0 31 7.700c-.9 0-1.800.3-2.400.9L31 11z"/><rect x="46" y="2.500" width="16" height="7.500" rx="1.800"/><path d="M65.500 4.500v3.600c.8-.3 1.300-1 1.300-1.800s-.5-1.500-1.300-1.800z"/></g><rect x="44.500" y="1" width="19" height="10.500" rx="3.200" stroke="#000" stroke-opacity=".4"/></svg>'
};

function openPhone() {
  let d = $('#phone');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="phone" aria-labelledby="waTitle"><button id="waBack" class="wa-back"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>Back to Myra</button>
      <section class="wa-side"><h2 id="waTitle">Your trip on WhatsApp</h2><ol>${WA_STEPS.map((s, i) => `<li><button data-step="${i}"><i>${i + 1}</i><span><b>${s[0]}</b>${s[1]}</span></button></li>`).join('')}</ol>
      <p>Design concept with sample data. Not affiliated with MakeMyTrip or WhatsApp.</p></section>
      <div class="iphone"><div class="screen"></div></div></dialog>`);
    d = $('#phone');
    $('#waBack').onclick = () => d.close();
    d.addEventListener('close', () => { clearTimeout(waWait); if ($('#showWa')) $('#showWa').focus(); });
    $$('[data-step]').forEach(b => b.onclick = () => waStep(+b.dataset.step));
  }
  d.showModal(); waStep(0);
  // The first time, the itinerary arrives after a moment of typing.
  if (firstTime('whatsapp')) { const l = W.log; W.log = []; W.typing = true; waPaint(); waWait = setTimeout(() => { W.typing = false; W.log = l; waPaint(true); $('.wa-chat').scrollTop = 0; }, 1100); }
}
function waStep(n) {
  clearTimeout(waWait);
  const D = waDays();
  if (n < 2) {
    if (!W || W.trip || W.typing || n === 0) W = { trip: false, at: '9:41', log: [{ kind: 'trip' }, { kind: 'pdf' }] };
    W.fwd = null; W.sheet = n === 1 ? { d: 0, open: -1 } : null;
  } else {
    const j = Math.min(1, D[0].stops.length - 1), at = mins(D[0].stops[j][1]) - 60;
    W = { trip: true, sheet: null, j, at: clock(at).replace(/ .m$/, ''), stops: D[0].stops.map(s => ({ label: s[0], at: mins(s[1]) })), log: [{ kind: 'next' }] };
  }
  waPaint();
}

/* ---------- Messages ---------- */
const waTicks = '<svg width="17" height="11" viewBox="0 0 17 11" aria-hidden="true"><path d="M1 6l3.500 3.500L11 2M7 8.500l1 1L15.500 2" stroke="#1c8fd6" stroke-width="1.500"/></svg>';
const waBtn = (act, icon, text) => `<button class="wa-act" data-act="${act}">${WA_I[icon]}${text}</button>`;
function waMsg(m, i) {
  if (m.kind === 'pdf') return waFile(m, i);
  if (m.kind === 'note') return `<p class="wa-date" role="status">${m.text}</p>`;
  const time = `<time>${W.at}</time>`;
  if (m.kind === 'me') return `<div class="bub me"><p>${waEsc(m.text)}</p><span class="meta">${time}${waTicks}</span></div>`;
  if (m.kind === 'text') return `<div class="bub"><p>${m.html}</p>${m.list ? waList(m.list) : ''}<span class="meta">${time}</span>${(m.acts || []).map(a => waBtn(...a)).join('')}</div>`;
  if (m.kind === 'trip') {
    const D = waDays();
    return `<div class="bub card"><div class="wa-scene">${art('rishikesh')}</div><h3>Your Rishikesh trip is ready</h3>
      <p>${dateRange(days())}, ${rs(total(P.c))}${isGroup() ? ' per person' : ' in total'}</p>
      <ul class="wa-days">${D.map((d, i) => `<li><b>Day ${i + 1}</b><span>${waShort(d)}</span></li>`).join('')}</ul><span class="meta">${time}</span>
      ${waBtn('sheet', 'list', 'View itinerary')}${waBtn('remind', 'bell', 'Remind me before each stop')}</div>`;
  }
  const s = W.stops[W.j], first = P.adds && waNote(s.label);
  return `<div class="bub card"><div class="wa-scene">${waArt(W.stops[W.j].label)}</div><h3>Next: ${s.label}</h3><p>Be there by <b>${clock(mins(waDays()[0].stops[W.j][1]))}</b>${first ? `. ${first}` : ''}</p>
    <span class="meta">${time}</span>${waBtn('go', 'pin', 'Get directions')}${waBtn('late', 'clock', 'I’m running late')}</div>`;
}
// The two or three words that say what a day holds.
const waShort = d => d.stops.map(s => /Rafting/.test(s[0]) ? 'Rafting' : /^Lunch/.test(s[0]) ? 'Lunch' : /aarti/.test(s[0]) ? 'Evening aarti' : /^(Arrive|Pass|Land|Get off)/.test(s[0]) ? '' : /^Check in/.test(s[0]) ? 'Check in' : /home/.test(s[0]) ? 'Home' : s[0].replace(/^(Sunset|Sunrise) at |^Slow afternoon near | in Tapovan$/g, '')).filter(Boolean).join(', ');
const waList = l => `<ol class="wa-list">${l.map(x => `<li><span>${x.label}</span><time>${x.was ? `<s>${clock(x.was)}</s> ` : ''}${clock(x.at)}</time></li>`).join('')}</ol>`;
function waSay(me, reply, then) {
  if (me) W.log.push({ kind: 'me', text: me });
  W.typing = true; waPaint(true); clearTimeout(waWait);
  waWait = setTimeout(() => { W.typing = false; W.log.push(...[].concat(reply())); waPaint(true); if (then) then(); }, 900);
}
const WA_DO = {
  sheet: () => { W.sheet = { d: 0, open: -1 }; waPaint(); $('.wa-sheet h3').focus(); },
  remind: () => waSay('Remind me before each stop', () => ({ kind: 'text', html: 'Done. I’ll message you one hour before each stop.', acts: [['sample', 'bell', 'See a reminder']] })),
  pdf: b => b.matches('.wa-file') ? openPdf(waStops(b.dataset.m)) : busy(b, 'Opening…', openPdf(waStops(b.dataset.m))),
  forward: b => { W.fwd = { m: b.dataset.m }; waPaint(); $('.wa-fwd h3').focus(); },
  sample: () => waStep(2),
  go: () => open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(waWhere(W.stops[W.j].label)), '_blank', 'noopener'),
  late: () => waSay('I’m running late', () => ({ kind: 'text', html: 'No problem. How late will you be?', acts: [['by30', 'clock', '30 minutes'], ['by60', 'clock', '1 hour']] })),
  by30: () => waLate(30, '30 minutes'), by60: () => waLate(60, '1 hour')
};
// Moves the next stop, and only pushes later stops when there is no longer time for them.
function waLate(n, text) {
  waSay(text, () => {
    const base = waDays()[0].stops.map(s => ({ label: s[0], at: mins(s[1]) })); let free = 0;
    W.stops = base.map((s, i) => { if (i < W.j) return s; const at = i === W.j ? s.at + n : Math.max(s.at, free); free = at + waLong(s.label); return at === s.at ? s : { ...s, at, was: s.at }; });
    const rest = W.stops.slice(W.j), moved = rest.filter(s => s.was).length;
    return [{ kind: 'text', html: `Sorted. ${moved === 1 ? 'Only this stop moves' : `${moved} stops move`}${moved < rest.length ? ', and the rest of your day stays the same.' : '.'} Here’s your updated PDF.`, list: rest }, { kind: 'pdf', stops: W.stops }];
  });
}
// Answers a typed question from the plan itself.
function waAnswer(q) {
  const D = waDays(), t = q.toLowerCase(), n = (t.match(/day\s*(\d)/) || [])[1];
  if (n && D[n - 1]) return { kind: 'text', html: `Day ${n}, ${D[n - 1].name} ${D[n - 1].date}`, list: D[n - 1].stops.map(s => ({ label: s[0], at: mins(s[1]) })) };
  if (/pdf|download|forward|share|print|file/.test(t)) return [{ kind: 'text', html: 'Here’s your itinerary as a PDF. You can forward it to anyone.' }, { kind: 'pdf', stops: waStops() }];
  if (/cost|price|total|budget|how much/.test(t)) return { kind: 'text', html: `Your trip comes to <b>${rs(total(P.c))}</b>${isGroup() ? ' per person' : ''}.` };
  if (/late|delay/.test(t) && W.trip) return { kind: 'text', html: 'No problem. How late will you be?', acts: [['by30', 'clock', '30 minutes'], ['by60', 'clock', '1 hour']] };
  const words = (t.match(/[a-z]{4,}/g) || []).filter(w => !/^(when|what|where|time|with|your|from|have|does|will|home)$/.test(w));
  if (/stay|hotel|guest|hostel|cottage/.test(t)) words.push('check in');
  for (const [i, d] of D.entries()) for (const s of d.stops) if (words.some(w => s[0].toLowerCase().includes(w))) return { kind: 'text', html: `<b>${s[0]}</b> is on day ${i + 1}, ${d.name}, at ${s[1]}.` };
  return { kind: 'text', html: `I can answer questions about this trip. Try “day ${Math.min(2, D.length)}” or “lunch”.`, acts: [['sheet', 'list', 'View itinerary']] };
}

/* ---------- The itinerary sheet ---------- */
function waMap(d) {
  const inner = canvasHTML([d], []).match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1].replace(/<text[\s\S]*?<\/text>/, ''), p = d.stops.map(s => s[2]);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), W0 = 390, H0 = 196;
  const w = Math.max(Math.max(...xs) - Math.min(...xs) + 170, (Math.max(...ys) - Math.min(...ys) + 130) * W0 / H0, 420), h = w * H0 / W0, k = w / W0;
  const x = (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2;
  const at = []; p.forEach(q => { let [a, b] = q; while (at.some(o => Math.hypot(o[0] - a, o[1] - b) < 25 * k)) a += 6 * k; at.push([a, b]); });
  return `<svg class="wa-map" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Map of ${d.name}’s stops"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f2f2f2" stroke="none"/>${inner}
    ${at.map((q, i) => `<g transform="translate(${q[0]} ${q[1]}) scale(${k})"><circle r="12" fill="#fff" stroke="var(--${d.k})" stroke-width="2.500"/><text y="4.500" text-anchor="middle" font-size="13" font-weight="700" fill="#000" stroke="none">${i + 1}</text></g>`).join('')}</svg>`;
}
function waSheet() {
  const D = waDays(), d = D[W.sheet.d];
  return `<div class="wa-shade"></div><section class="wa-sheet" role="group" aria-labelledby="waSheetH"><header><button data-shut aria-label="Close itinerary"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke-width="2.200"/></svg></button><h3 id="waSheetH" tabindex="-1">Your itinerary</h3><button data-act="forward" aria-label="Forward the itinerary as a PDF" title="Forward as a PDF">${WA_I.fwd}</button></header>
    <div class="wa-tabs">${D.map((x, i) => `<button data-tab="${i}" aria-pressed="${i === W.sheet.d}"><b>Day ${i + 1}</b>${x.date}</button>`).join('')}</div>${waMap(d)}
    <ol class="wa-stops">${d.stops.map((s, i) => `<li><button data-row="${i}" aria-expanded="${W.sheet.open === i}"><i style="--c:var(--${d.k})">${i + 1}</i>${waArt(s[0])}<span><b>${s[0]}</b>${waNote(s[0]) ? `<em>${waNote(s[0])}</em>` : ''}</span><time>${s[1]}</time></button>
      ${W.sheet.open === i ? `<div class="wa-row"><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(waWhere(s[0]))}" target="_blank" rel="noopener">Get directions</a><button data-ask="${i}">Ask about this stop</button></div>` : ''}</li>`).join('')}</ol>
    <footer><button class="wa-cta" data-act="remind">Remind me before each stop</button></footer></section>`;
}

/* ---------- Drawing the phone ---------- */
function waPaint(fresh) {
  const s = $('#phone .screen'), old = $('.wa-stops') && W.sheet ? $('.wa-stops').scrollTop : 0, had = !!$('.wa-sheet'), was = $('.wa-chat') ? $('.wa-chat').scrollTop : 0;
  const today = W.trip ? `${waDays()[0].name}, ${waDays()[0].date}` : 'Today';
  s.innerHTML = `<div class="wa-main" ${W.sheet || W.fwd ? 'inert' : ''}><div class="wa-bar"><b>${W.at}</b>${WA_I.status}</div>
    <header class="wa-head"><button data-out aria-label="Back to Myra">${WA_I.back}</button><img src="assets/logo-mark.png" alt=""><span><b>MakeMyTrip</b><small>${W.typing ? 'typing…' : 'Business account'}</small></span><button data-call aria-label="Call">${WA_I.call}</button></header>
    <div class="wa-chat" role="log" aria-label="Chat with MakeMyTrip"><p class="wa-date">${today}</p>${W.log.map(waMsg).join('')}${W.typing ? '<div class="bub dots" aria-label="MakeMyTrip is typing"><i></i><i></i><i></i></div>' : ''}</div>
    <form class="wa-ask"><input aria-label="Message MakeMyTrip" placeholder="Ask about your trip" autocomplete="off"><button aria-label="Send">${WA_I.send}</button></form></div>
    ${W.fwd ? waForward() : W.sheet ? waSheet() : ''}<span class="notch"></span><span class="homebar"></span>`;
  if (had && W.sheet) $('.wa-sheet').classList.add('still');
  const chat = $('.wa-chat'); if (W.fwd) chat.scrollTop = was; if (fresh) { chat.scrollTop = chat.scrollHeight; chat.lastElementChild.classList.add('new'); }
  if (W.sheet) $('.wa-stops').scrollTop = old;
  if (W.sheet && !W.fwd && firstTime(`sheet ${W.sheet.d}`)) { $('.wa-map').classList.add('sk-map'); setTimeout(() => $$('.sk-map').forEach(m => m.classList.remove('sk-map')), 800); skeleton($('.wa-stops'), 800, 'Loading your day'); }
  const now = W.trip ? 2 : W.sheet ? 1 : 0;
  $$('[data-step]').forEach((b, i) => i === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  $$('#phone [data-act]').forEach(b => b.onclick = () => { if (W.typing) return; W.sheet = b.dataset.act === 'sheet' ? W.sheet : null; WA_DO[b.dataset.act](b); });
  wireFiles();
  $('#phone [data-out]').onclick = () => $('#phone').close();
  $('#phone [data-call]').onclick = () => { if (!W.typing) waSay('', () => ({ kind: 'text', html: 'Calls aren’t part of this prototype. Ask me here instead.' })); };
  $('.wa-ask').onsubmit = e => { e.preventDefault(); const q = $('.wa-ask input').value.trim(); if (!q || W.typing) return; waSay(q, () => waAnswer(q), () => $('.wa-ask input').focus()); };
  if (W.sheet && !W.fwd) {
    $('[data-shut]').onclick = () => { W.sheet = null; waPaint(); $('#phone [data-act=sheet]').focus(); };
    $$('[data-tab]').forEach(b => b.onclick = () => { W.sheet = { d: +b.dataset.tab, open: -1 }; waPaint(); $('.wa-stops').scrollTop = 0; $(`[data-tab="${b.dataset.tab}"]`).focus(); });
    $$('[data-row]').forEach(b => b.onclick = () => { const i = +b.dataset.row; W.sheet.open = W.sheet.open === i ? -1 : i; waPaint(); const r = $(`[data-row="${i}"]`); r.focus(); r.parentNode.scrollIntoView({ block: 'nearest' }); });
    $$('[data-ask]').forEach(b => b.onclick = () => { const x = waDays()[W.sheet.d], s = x.stops[+b.dataset.ask], n = W.sheet.d + 1; W.sheet = null;
      waSay(`Tell me about ${s[0].replace(/^[A-Z](?=[a-z]+ (at|in|by|from|through|off|home))/, c => c.toLowerCase())}`, () => ({ kind: 'text', html: `It’s on day ${n}, ${x.name}, at <b>${s[1]}</b>.${waNote(s[0]) ? ` Booked: ${waNote(s[0])}.` : ''}`, acts: [['sheet', 'list', 'View itinerary']] })); });
  }
}
