'use strict';
/* ---------- One day up close: its card on the left, and a stack of cards under each stop on the map ----------
   The front card is what is planned. The ones behind it are the other options there. All sample data. */
const ALSO = {
  parmarth: [['diya', 'Float a flower lamp'], ['none', 'Tea by the river']],
  triveni: [['diya', 'Float a flower lamp'], ['food', 'Snacks in the market']],
  walk: [['none', 'Tea by the river'], ['yoga', 'Stretch on the sand']],
  neer: [['walk', 'Walk to the upper pool'], ['none', 'Tea at the stalls']],
  beatles: [['walk', 'Guided history walk'], ['yoga', 'Sit in a meditation hall']],
  kunjapuri: [['walk', 'Walk down through villages'], ['food', 'Breakfast on the way']],
  yoga: [['relax', 'Meditation session'], ['food', 'Breakfast nearby']],
  market: [['kurta', 'Shop for cotton clothes'], ['food', 'Sweets and fresh juice']],
  stay: [['none', 'Cafes in the lanes'], ['yoga', 'Rooftop yoga']]
};
const EATING = /Cafe|Tea|Snack|Breakfast|Sweets/;
function deckOf(d, j) {
  const s = d.stops[j], id = placeOf(s[0]), open = () => openPlace(d.k, j);
  const first = { art: /^Check in/.test(s[0]) ? stayAt().art : stopArt(s[0]), photo: id === 'lunch' && snap(), title: s[0], sub: s[1], go: open };
  if (id === 'lunch') return [first, ...options(spotAt(id, d, j)).map(o => ({ art: o.art, photo: !o.i && cafe(), title: o.name, sub: `${rs(o.two)} for two`, go: open }))];
  if (id === 'shivpuri') return [first, ...RAFTS.filter(r => !rafter() || r.name !== rafter().name).map(r => ({ art: r.art, title: r.name, sub: rs(r.p), go: open }))];
  if (/^Check in/.test(s[0])) {
    const stays = () => { P.open = 'stay'; render(); focusOn('.cmp input:checked'); };
    return [first, ...STAYS[P.c.stay].map((x, i) => ({ art: i ? `${P.c.stay}-${i + 1}` : P.c.stay, title: x[0], sub: `${rs(x[2])} a night`, go: stays, i })).filter(x => x.i !== stayAt().i && stayList(P.c.stay).includes(x.i))];
  }
  if (HUBS.includes(id)) {
    const r = rideAt(d.k, j); if (!r) return [first];
    const low = k => Math.min(...services(k, r).map(x => x.p)), to = r.from === id ? `to ${placeName(r.to)}` : 'to get here';
    return [first, ...[['bus', 'bus', 'Bus'], ['rent', 'scooter', 'Scooter']].map(([k, a, n]) => ({ art: a, title: `${n} ${to}`, sub: `From ${rs(low(k))}`, go: () => openPlace(d.k, j, k) }))];
  }
  // Cards about food lead to places to eat, never to buses and cabs.
  return [first, ...(ALSO[id] || []).filter(([, t]) => lunchStop() || !EATING.test(t)).map(([a, t]) => { const eat = EATING.test(t); return { art: a, title: t, sub: eat ? 'See places to eat' : 'Also here', go: eat ? () => openPlace(d.k, j, 'food') : open }; })];
}

let decks = []; // one per place, as { at, cards, n }
// The day's card on the left, its map in the middle. The panel on the right holds the plan, or the stop that was opened.
function openDay(k, from, j = -1, kind = null) {
  const D = dayPlan(snap()), i = D.findIndex(d => d.k === k), d = D[i];
  if (!d || j >= d.stops.length) return render();
  if (P.plus !== k) P.plus = null;
  const stay = $('.dv') && X.day === k, front = stay ? decks.map(x => [x.id, x.n]) : [], was = stay && X.j === j && $('.pl-main, .side'), scroll = was ? was.scrollTop : 0;
  if (X.j !== j || X.day !== k) down.clear();
  if (X.j !== j || X.day !== k || view !== 'place') X.pay = false;
  Object.assign(X, { day: k, j, kind }); view = j < 0 ? 'day' : 'place'; save();
  // A day that starts and ends at the same station has one stack there, not two.
  decks = [];
  d.stops.forEach((s, n) => {
    const id = placeOf(s[0]), same = decks.find(x => x.id === id && Math.hypot(x.at[0] - s[2][0], x.at[1] - s[2][1]) < 60), cards = deckOf(d, n);
    if (same) { same.cards.splice(1, 0, cards[0]); same.stops.push(n); } else decks.push({ id, at: s[2], cards, stops: [n], n: 0 });
  });
  front.forEach(([id, n]) => { const x = decks.find(o => o.id === id); if (x && n < x.cards.length) x.n = n; });
  // The other days stay in order: earlier ones above the open day, later ones below it.
  const others = (list, say) => list.length ? `<div class="dv-more" role="group" aria-label="${say}">${list.map(o => `<button data-go-day="${o.k}" style="--c:var(--${o.k})"><b>Day ${D.indexOf(o) + 1}: ${o.name}</b><span>${o.date}</span>${CHEV}</button>`).join('')}</div>` : '';
  show(`<div class="place dv"><aside class="dv-side" aria-label="Day ${i + 1}"><button class="link dv-all">Show all days</button>${others(D.slice(0, i), 'Earlier days')}${dayHTML(d, i, j)}
      ${others(D.slice(i + 1), 'Later days')}</aside>
    <section class="map dv-map ${X.sat ? 'sat' : ''}" aria-label="Map of day ${i + 1}">${canvasHTML(D, [])}
      <svg class="dv-lines" aria-hidden="true"></svg><div class="decks">${decks.map((x, n) => `<div class="deck ${x.stops.includes(j) ? 'now' : ''}" data-n="${n}" style="--c:var(--${k})"></div>`).join('')}</div></section>
    ${j < 0 ? sideHTML() : placeHTML(d, j)}</div>`);
  $$('.dv-map [data-d]').forEach(e => e.classList.toggle(e.matches('.pin') ? 'gone' : 'dim', e.dataset.d !== k));
  decks.forEach((x, n) => paintDeck(n)); fitDay();
  if (j < 0) wireSide(); else { wireDays(); wirePlace(d, j); }
  $('.dv-all').onclick = () => { render(); focusOn(`.day[data-day=${k}] .day-h`); };
  $$('[data-go-day]').forEach(b => b.onclick = () => openDay(b.dataset.goDay, { was: X.day, row: b.offsetHeight, tall: $('.dv-side .day').offsetHeight }));
  $('.pl-main, .side').scrollTop = scroll;
  if (!stay) { focusOn('.dv-side .day-h'); slide(from); }
  j < 0 ? loadPlan() : loadStop(placeOf(d.stops[j][0]), kind);
}
function paintDeck(n) {
  const x = decks[n], c = x.cards[x.n], many = x.cards.length, box = $(`.deck[data-n="${n}"]`);
  box.dataset.behind = Math.min(2, many - 1);
  box.innerHTML = `<div class="dk"><button class="dk-go">${c.photo ? '<img class="art photo" src="assets/cafe.jpg" alt="">' : art(c.art)}<b>${c.title}</b><span>${c.sub}</span></button>
    ${many > 1 ? `<button class="dk-next" aria-label="Show the next option at ${placeName(x.id)}. Now showing ${x.n + 1} of ${many}"><span>${x.n + 1} of ${many}</span>${CHEV}</button>` : ''}</div>`;
  // The open stop's front card closes it again.
  $('.dk-go', box).onclick = () => { if (x.stops.includes(X.j) && !x.n && X.kind !== 'food') return openDay(X.day); c.go(); if (view === 'place') showPanel(); };
  if (many > 1) $('.dk-next', box).onclick = () => {
    x.n = (x.n + 1) % many; paintDeck(n); $('.dk-next', box).focus({ preventScroll: true });
    if (!calm()) $('.dk', box).animate([{ transform: 'translate(12px,12px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  };
}
// In narrow windows the panel sits below the map, so it scrolls into view.
function showPanel() { focusOn('.pl-main h1'); if (!matchMedia('(min-width:1101px)').matches) reveal($('.pl-main')); }
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// A spring that runs 3% past its end before it settles.
const BOUNCE = (() => {
  const z = .745, r = Math.sqrt(1 - z * z), at = t => 1 - Math.exp(-z * 11 * t) * (Math.cos(r * 11 * t) + z / r * Math.sin(r * 11 * t));
  return `linear(${Array.from({ length: 41 }, (_, i) => i === 40 ? 1 : at(i / 40).toFixed(4)).join(',')})`;
})();
// The arrow on a day under the whole map: its stops ease out below the heading, or fold back up, while the map settles to fit.
function foldDay(card, on) {
  const c = $('.canvas'), was = card.offsetHeight, map = getComputedStyle(c).transform, ease = 'cubic-bezier(.16,.84,.3,1)';
  [card, c, ...card.children].forEach(e => e.getAnimations().filter(a => a.id === 'fold').forEach(a => { a.onfinish = null; a.cancel(); }));
  card.classList.toggle('shut', !on); fitMap();
  if (calm()) return;
  const to = card.offsetHeight, time = { duration: on ? 420 : 280, easing: ease, id: 'fold' };
  c.animate([{ transform: map }, { transform: getComputedStyle(c).transform }], time);
  // The stops stay in place while the card closes over them.
  card.classList.remove('shut');
  card.animate([{ height: was + 'px' }, { height: to + 'px' }], time).onfinish = () => { card.classList.toggle('shut', !on); };
  [...card.children].filter(e => !e.matches('.day-h,.day-tog')).forEach((e, i) => e.animate(on ? [{ opacity: 0, translate: '0 -10px' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 1 }, { opacity: 0 }], { ...time, delay: on ? 50 + i * 40 : 0, fill: 'backwards' }));
}
// Moving between days: the open day folds into its row while the new one unfolds from its own, in place.
function unfold({ was, row, tall }) {
  const side = $('.dv-side'), card = $('.day', side), old = $(`[data-go-day="${was}"]`, side), clip = { overflow: 'hidden' }, top = { ...clip, alignItems: 'flex-start', paddingTop: '13px' };
  const easing = CSS.supports('transition-timing-function', BOUNCE) ? BOUNCE : 'cubic-bezier(.3,1.3,.5,1)';
  side.style.overflow = 'hidden';
  if (old) old.animate([{ ...top, height: tall + 'px' }, { ...top, height: row + 'px' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
  card.animate([{ ...clip, height: row + 'px' }, { ...clip, height: card.offsetHeight + 'px' }], { duration: 700, easing }).onfinish = () => { side.style.overflow = ''; };
  $$('.deck').forEach((e, n) => e.animate([{ opacity: 0, translate: '0 -10px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: 120 + n * 70, easing: 'ease-out', fill: 'backwards' }));
}
// The day's card travels from where it was clicked to the left column, then the stacks appear one by one.
function slide(from) {
  if (calm()) return;
  if (from && from.was) return unfold(from);
  const side = $('.dv-side'), card = $('.day', side), to = card.getBoundingClientRect();
  if (from && from.width) {
    side.style.overflow = 'visible';
    const move = card.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    move.onfinish = move.oncancel = () => { side.style.overflow = ''; };
  }
  $$('.deck').forEach((b, i) => b.animate([{ opacity: 0, translate: '0 -10px' }, { opacity: 1, translate: '0 0' }], { duration: 260, delay: 220 + i * 90, easing: 'ease-out', fill: 'backwards' }));
}

// Zooms to the day's stops, then puts each stack under its stop, moving it only when something is in the way.
function fitDay() {
  const m = $('.dv-map'), boxes = $$('.deck'), W = m.clientWidth, H = m.clientHeight; if (!W || !H) return;
  let best;
  // A crowded day gets smaller cards first, then places further from their stops.
  for (const [tight, far] of [[false], [true], [true, true]]) { m.classList.toggle('tight', tight); const got = placeDecks(boxes, W, H, far); if (!far || got.cost < best.cost) best = got; if (best.cost < 1000) break; }
  const { s, ox, oy, spots, pins } = best;
  $('.dv-map .canvas').style.transform = `translate(${ox}px,${oy}px) scale(${s})`;
  m.style.setProperty('--inv', 1 / s);
  boxes.forEach((b, i) => { b.style.left = spots[i].x + 'px'; b.style.top = spots[i].y + 'px'; });
  $('.dv-lines').innerHTML = spots.map((p, i) => { const [x, y] = pins[i], near = (v, a, z) => Math.max(a, Math.min(z, v)); const a = near(x, p.x + 12, p.x + p.w - 12), b = near(y, p.y + 8, p.y + p.h - 8), k = 13 / (Math.hypot(a - x, b - y) || 1); return `<path d="M${x + (a - x) * k} ${y + (b - y) * k}L${a} ${b}"/>`; }).join('');
  $('.dv-lines').style.color = `var(--${X.day})`;
}
function placeDecks(boxes, W, H, far) {
  const size = boxes.map(b => { const c = b.firstElementChild; return [c.offsetWidth, c.offsetHeight]; }), w = size[0][0], h = Math.max(...size.map(z => z[1]));
  const day = dayPlan(snap()).find(d => d.k === X.day), all = day.stops.map(s => s[2]), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), dx = Math.max(...xs) - x0, dy = Math.max(...ys) - y0, room = H - h - 76;
  const s = Math.max(.25, Math.min(1.5, (W - w - 48) / (dx || 1), room / (dy || 1)));
  const ox = (W - 12 - dx * s) / 2 - x0 * s, oy = 32 + Math.max(0, (room - dy * s) / 2) - y0 * s, put = p => [p[0] * s + ox, p[1] * s + oy];
  const stops = all.map(put), pins = decks.map(x => put(x.at)), PEEK = 12, over = (a, b, g) => Math.max(0, Math.min(a.x + a.W, b.x + b.W) - Math.max(a.x, b.x) + g) * Math.max(0, Math.min(a.y + a.H, b.y + b.H) - Math.max(a.y, b.y) + g);
  const choices = pins.map(([px, py], i) => {
    const [cw, ch] = size[i], out = [], add = (mx, y, cost) => {
      const r = { x: px - cw / 2 + mx, y, w: cw, h: ch, W: cw + PEEK, H: ch + PEEK };
      const off = Math.max(0, 6 - r.x) + Math.max(0, r.x + r.W + 6 - W) + Math.max(0, 6 - r.y) + Math.max(0, r.y + r.H + 6 - H);
      let bad = off ? 1000 + off * 20 : 0;
      stops.forEach(([x, y]) => { const o = over(r, { x: x - 13, y: y - 13, W: 26, H: 26 }, 2); if (o) bad += 1000 + o; });
      out.push({ ...r, cost: cost + Math.abs(mx) + bad });
    };
    for (const mx of [0, .15, -.15, .3, -.3, .45, -.45, .62, -.62, .85, -.85, 1.1, -1.1]) {
      for (const down of far ? [0, 40, 80, 120, 170, 230, 300] : [0, 24, 48, 80, 120]) add(mx * cw, py + 20 + down, down * 1.2);
      for (const up of far ? [0, 40, 90, 150, 220] : [0, 24, 56]) add(mx * cw, py - 20 - ch - PEEK - up, 70 + up * 1.2);
    }
    for (const side of [1, -1]) for (const y of [.2, .5, .8]) for (const gap of far ? [0, 40, 90, 150] : [0]) add(side * (cw / 2 + 26 + gap + (side < 0 ? PEEK : 0)), py - ch * y, 10 + gap);
    return out.sort((a, b) => a.cost - b.cost);
  });
  let cost = Infinity, spots = null, steps = 0;
  (function go(i, sum, got) {
    if (sum >= cost) return;
    if (i === choices.length) { cost = sum; spots = [...got]; return; }
    for (const c of choices[i]) {
      if (sum + c.cost >= cost || ++steps > 60000) break;
      let hit = 0; for (const g of got) { const o = over(c, g, 6); if (o) hit += 1000 + o; }
      got.push(c); go(i + 1, sum + c.cost + hit, got); got.pop();
    }
  })(0, 0, []);
  return { s, ox, oy, spots, pins, cost };
}
