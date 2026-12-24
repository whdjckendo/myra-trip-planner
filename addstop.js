'use strict';
/* ---------- Adding a stop to a day ----------
   The plus under a day's last stop opens the places that still fit that day. P.adds.more holds the ones added.
   Myra finds the time: the first free slot after the last stop, or else the latest gap before it. Sample data. */
// Label, place on the map, and the first and last time it makes sense to start.
const MORE = {
  market: ['Ram Jhula market', [490, 420], '10:00 am', '7:30 pm'], triveni: ['Triveni Ghat', [400, 450], '7:00 am', '7:30 pm'], parmarth: ['Evening aarti, Parmarth Niketan', [770, 370], '5:30 pm', '5:30 pm'],
  beatles: ['Beatles Ashram', [800, 500], '9:00 am', '3:30 pm'], neer: ['Neer Garh waterfall', [690, 130], '8:00 am', '3:30 pm'], yoga: ['Yoga class in Tapovan', [560, 200], '7:30 am', '7:00 pm'], kunjapuri: ['Kunjapuri temple', [300, 170], '7:00 am', '4:00 pm']
};
const GETTING = 30; // minutes kept free to get from one stop to the next
const stayTime = label => /Rafting/.test(label) ? 150 : /^(Arrive|Pass|Land|Get off|Check in)/.test(label) ? 45 : /Beatles/.test(label) ? 90 : 60;
// Where a place fits among a day's stops, as [position, minutes], or null when the day is full.
function slotFor(stops, id) {
  const [label, , from, to] = MORE[id], need = stayTime(label);
  for (let i = stops.length; i >= 0; i--) {
    const prev = stops[i - 1], next = stops[i];
    // Nothing goes before arriving, or after setting off for home.
    if (!prev && /^(Arrive|Pass|Land|Get off)/.test(next[0]) || !next && /home/.test(prev[0])) continue;
    const start = Math.ceil(Math.max(mins(from), prev ? mins(prev[1]) + stayTime(prev[0]) + GETTING : 0) / 15) * 15;
    if (start <= mins(to) && (!next || start + need + GETTING <= mins(next[1]))) return [i, start];
  }
  return null;
}
const addedTo = k => P.adds && P.adds.more && P.adds.more[k] || [];
// Puts the added places into their day. One that is already in the trip, or no longer fits, is left out.
function withMore(list) {
  const have = new Set(list.flatMap(d => d.stops.map(s => placeOf(s[0]))));
  return list.map(d => {
    const stops = [...d.stops], keys = [...d.keys], tight = [];
    addedTo(d.k).forEach(id => {
      if (have.has(id)) return;
      const at = slotFor(stops, id); if (!at) return tight.push(id);
      stops.splice(at[0], 0, [MORE[id][0], clock(at[1]), MORE[id][1]]); keys.splice(at[0], 0, `${d.k}:+${id}`); have.add(id);
    });
    return { ...d, stops, keys, tight, route: stops.length > d.stops.length ? roadRoute(stops) : d.route };
  });
}
/* The line for a day with added stops follows the roads drawn on the map. */
const ROADS = [[[140, 560], [250, 540], [330, 430], [430, 360], [520, 290], [600, 270], [640, 190], [690, 130], [800, 80], [930, 30]], [[600, 270], [660, 300], [720, 335], [770, 370], [800, 400], [800, 500], [700, 560], [520, 585], [400, 590], [260, 575], [140, 560]],
  [[660, 300], [690, 318], [640, 372], [560, 380], [490, 420], [400, 450], [330, 430]], [[330, 430], [210, 300], [300, 170], [520, 290]], [[560, 200], [600, 270]], [[250, 540], [150, 420], [210, 300]]];
const RIVER = [[930, 70], [896, 118], [850, 156], [800, 178], [745, 222], [710, 268], [690, 318]]; // rafting comes down the water
function roadRoute(stops) {
  const edges = ROADS.flatMap(r => r.slice(1).map((p, i) => [r[i], p])), id = p => p.join(), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const snap = p => edges.map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))), q = [a[0] + dx * t, a[1] + dy * t]; return { a, b, q, g: gap(p, q) }; }).reduce((x, y) => y.g < x.g ? y : x);
  const leg = (from, to) => {
    const s = snap(from), e = snap(to), links = [...edges, [from, s.a], [from, s.b], [to, e.a], [to, e.b], ...(id(s.a) === id(e.a) && id(s.b) === id(e.b) ? [[from, to]] : [])];
    const best = { [id(from)]: [0, null, from] }, done = {};
    for (;;) {
      const now = Object.keys(best).filter(k => !done[k]).sort((x, y) => best[x][0] - best[y][0])[0];
      if (!now || now === id(to)) break;
      done[now] = true; const here = best[now][2];
      links.forEach(([a, b]) => { const o = id(a) === now ? b : id(b) === now ? a : null; if (!o) return; const d = best[now][0] + gap(here, o); if (!best[id(o)] || d < best[id(o)][0]) best[id(o)] = [d, now, o]; });
    }
    const path = []; for (let k = id(to); k; k = best[k][1]) path.unshift(best[k][2]); return path;
  };
  const line = stops.slice(1).flatMap((s, i) => { const a = stops[i]; return /Rafting/.test(a[0]) ? [...RIVER, ...leg([690, 318], s[2])] : leg(a[2], s[2]); });
  return 'M' + line.filter((p, i) => !i || id(p) !== id(line[i - 1])).map(p => `${p[0]} ${p[1]}`).join('L');
}

/* The plus button, and the places it offers in the panel on the right */
const PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const plusHTML = (d, i) => `${d.tight.map(id => `<p class="was-off"><span>No time for ${PLACE[id][0]}</span><button class="link" data-untight="${d.k} ${id}" aria-label="Remove ${PLACE[id][0]}">Remove</button></p>`).join('')}<button class="stop-plus" data-plus="${d.k}" aria-expanded="${P.plus === d.k}" aria-label="Add a stop to day ${i + 1}" title="Add a stop"><i>${PLUS}</i></button>`;
function wirePlus() {
  $$('[data-plus]').forEach(b => b.onclick = () => P.plus === b.dataset.plus ? closePlus() : openPlus(b.dataset.plus));
  $$('[data-untight]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.untight.split(' '); dropMore(k, id); redrawDay(); });
}
const redrawDay = () => { if (view === 'place') { forgetPlaces(); openDay(X.day); } else redraw(); };
function openPlus(k) {
  P.plus = k; P.filters = false; P.open = null; redrawDay();
  $('.side').scrollTop = 0; focusOn('.fil h1'); if (!roomy.matches) reveal($('.side h1'));
}
function closePlus() { const k = P.plus; P.plus = null; redraw(); focusOn(`[data-plus="${k}"]`); }
function addPlaces() {
  const D = dayPlan(snap()), i = D.findIndex(d => d.k === P.plus), d = D[i], have = new Set(D.flatMap(x => x.stops.map(s => placeOf(s[0]))));
  const free = Object.keys(MORE).filter(id => !have.has(id)).map(id => { const at = slotFor(d.stops, id); return { id, at: at && clock(at[1]) }; }).sort((a, b) => !a.at - !b.at);
  return `<section class="side fil" aria-label="Add a stop"><header><h1 tabindex="-1">Add a stop</h1><button class="link" id="plusDone">Back to plan</button></header>
    <section><h2>Day ${i + 1}, ${d.name} ${d.date}</h2><p>${!free.length ? 'Every place I know in Rishikesh is already in your trip.' : free.some(x => x.at) ? 'Pick a place and I’ll fit it in at the time shown.' : 'This day is full. Remove a stop to make room.'}</p>
    <div class="fil-cards">${free.map(x => `<button class="fil-card" data-put="${x.id}" ${x.at ? '' : 'disabled'}>${art(PLACE[x.id][1])}<b>${PLACE[x.id][0]}</b><span>${x.at || 'No free time'}</span></button>`).join('')}</div></section></section>`;
}
function wirePlaces() {
  $('#plusDone').onclick = closePlus;
  $$('[data-put]').forEach(b => b.onclick = () => {
    const k = P.plus, id = b.dataset.put;
    P.adds.more = { ...P.adds.more, [k]: [...addedTo(k).filter(x => x !== id), id] };
    P.plus = null; P.say = ''; P.undo = null; if (X.open && !X.open.includes(k)) X.open = [...X.open, k];
    forgetPlaces(); redraw(); focusOn(`[data-plus="${k}"]`);
    const D = dayPlan(snap()), i = D.findIndex(d => d.k === k), s = D[i].stops.find(x => placeOf(x[0]) === id);
    sayAdded(PLACE[id][0], `Day ${i + 1}, ${D[i].name} at ${s[1]}.`, true);
  });
}
function dropMore(k, id) { P.adds.more = { ...P.adds.more, [k]: addedTo(k).filter(x => x !== id) }; }
