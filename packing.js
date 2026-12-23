'use strict';
/* ---------- Loading: a suitcase that gets packed while the plan is made ---------- */
// Points inside the case: u runs along the long side, v towards the viewer, z down from the rim. The case is 96 x 34 x 70.
const at3 = (u, v, z) => [.866 * (u - v), -74 + .5 * (u + v) + z];
const poly = (...p) => 'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') + 'z';
const onFront = (u, v, z) => `matrix(.866 .5 0 1 ${at3(u, v, z).join(' ')})`, onTop = (u, v, z) => `matrix(.866 .5 -.866 .5 ${at3(u, v, z).join(' ')})`;
function block([u0, u1, v0, v1, z0, z1], [top, front, side], onF = '', onT = '') {
  return `<path d="${poly(at3(u0, v0, z0), at3(u1, v0, z0), at3(u1, v1, z0), at3(u0, v1, z0))}" fill="${top}"/><path d="${poly(at3(u0, v1, z0), at3(u1, v1, z0), at3(u1, v1, z1), at3(u0, v1, z1))}" fill="${front}"/><path d="${poly(at3(u1, v1, z0), at3(u1, v0, z0), at3(u1, v0, z1), at3(u1, v1, z1))}" fill="${side}"/>
    <g transform="${onFront(u0, v1, z0)}">${onF}</g><g transform="${onTop(u0, v0, z0)}">${onT}</g>`;
}
// In the order they go in: jumper, jeans, shirt, camera, guidebook, towel.
const THINGS = [
  block([4, 46, 4, 31, 50, 66], ['#ff7a45', '#ff5310', '#c93a05'], '<path d="M0 8H42"/>', '<path d="M12 0q9 12 18 0"/>'),
  block([50, 92, 4, 31, 50, 66], ['#4d9bff', '#0f7bff', '#0a58c2'], '<path d="M0 8H42"/>', '<path d="M8 8h11v11H8z"/>'),
  block([4, 46, 4, 31, 34, 50], ['#fff', '#f2f2f2', '#d8d8d8'], '<path d="M0 8H42"/>', '<path d="M14 0l7 9 7-9M21 9v18"/>'),
  block([54, 86, 8, 26, 28, 50], ['#5c6b7a', '#3b4754', '#29323c'], '<path d="M0 6H32" stroke="#ffd08a" stroke-width="3"/><circle cx="16" cy="13" r="7" fill="#cce8ff"/><circle cx="16" cy="13" r="3" fill="#0b0f14"/>', '<path d="M22 5h6v6h-6z" fill="#ff5310"/>'),
  block([8, 42, 6, 29, 26, 34], ['#eb2026', '#fff', '#fff'], '<path d="M0 4H34"/>', '<path d="M7 6h20v7H7z" fill="#ffd08a"/>'),
  block([12, 82, 5, 30, -10, 20], ['#ffd08a', '#ffd08a', '#e5a955'], '<path d="M0 10H70M0 20H70"/><path d="M10 0V30M60 0V30" stroke="#ff5310" stroke-width="5"/>', '<path d="M10 0V25M60 0V25" stroke="#ff5310" stroke-width="5"/>')
];
const packHTML = () => `<svg class="pack" viewBox="-31 -152 187 241" stroke="#0b0f14" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <path d="M-29.4 17L0 0L66.6 18.5L149.8 66.5L120.3 83.5L53.7 65z" fill="#0b0f14" stroke="none"/>
  <g class="pk-case"><g class="pk-behind"></g><path d="${poly(at3(0, 0, 0), at3(96, 0, 0), at3(96, 0, 70), at3(0, 0, 70))}" fill="#3e584c"/><path d="${poly(at3(0, 0, 0), at3(0, 34, 0), at3(0, 34, 70), at3(0, 0, 70))}" fill="#2f453b"/>
  ${THINGS.map(t => `<g class="pk-thing">${t}</g>`).join('')}
  <path d="M-29.4 -57L53.7 -9L53.7 61L-29.4 13z" fill="#7fa593"/><path d="M53.7 -9L83.1 -26L83.1 44L53.7 61z" fill="#4d6b5d"/>
  <g transform="matrix(.866 .5 0 1 -29.4 -57)"><path d="M16 0h7v70h-7zM73 0h7v70h-7z" fill="#ffd08a"/><path d="M14 20h11v8H14zM71 20h11v8H71z" fill="#fff"/><g transform="rotate(-8 44 34)"><path d="M30 14h30v24H30z" fill="#0f7bff"/><path d="M30 38l10-14 7 8 5-5 8 11z" fill="#fff"/><circle cx="53" cy="20" r="3" fill="#ffd08a"/></g><g transform="rotate(7 48 52)"><path d="M32 44h32v14H32z" fill="#ff5310"/><text x="35" y="54" font-weight="900" font-size="9.5" fill="#fff" stroke="none">INDIA</text></g></g>
  <g transform="matrix(.866 -.5 0 1 53.7 -9)"><path d="M5 24h24v16H5z" fill="#fff"/><text x="8" y="35" font-weight="900" font-size="9" fill="#0b0f14" stroke="none">DEL</text></g>
  <g class="pk-front"></g></g></svg>`;

// Draws the case at one moment: t runs from 0 (closed and empty) to 1 (packed and closed).
function packAt(svg, t) {
  const part = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), soft = x => x * x * (3 - 2 * x);
  const open = soft(part(.01, .11)) * (1 - part(.84, .94) ** 2), a = open * 1.85, press = part(.9, .94);
  let bump = part(.94, .95) * (1 - part(.95, 1)) * .05;
  $$('.pk-thing', svg).forEach((g, i) => {
    const s = .1 + i * .115, p = part(s, s + .15), rest = p === 1 ? Math.sin(Math.PI * part(s + .15, s + .2)) : 0;
    g.style.opacity = Math.min(1, p * 5); g.setAttribute('transform', `translate(0 ${(-84 * (1 - p * p) - rest * 3 + (i === 5 ? press * 12 : 0)).toFixed(2)})`);
    bump += rest * .02;
  });
  $('.pk-case', svg).setAttribute('transform', `translate(0 61) scale(${1 + bump * .5} ${1 - bump}) translate(0 -61)`);
  // The lid turns on the back edge, so its free edge and handle follow the angle.
  const c = Math.cos(a), s = Math.sin(a), v = [-.866 * c, .5 * c - s], n = [.866 * s, -c - .5 * s];
  const on = (u, d, h = 0) => { const q = at3(u, 0, 0); return [q[0] + v[0] * d + n[0] * h, q[1] + v[1] * d + n[1] * h]; };
  const inside = .866 * v[1] - .5 * v[0] < 0, line = [on(34, 17), on(34, 17, 14), on(62, 17, 14), on(62, 17)].map(q => q.map(x => x.toFixed(1)).join(' ')).join('L');
  const handle = `<path d="M${line}" fill="none" stroke-width="8"/><path d="M${line}" fill="none" stroke="#ff5310" stroke-width="4.6"/>`;
  const lid = `<path d="${poly(on(0, 0), on(96, 0), on(96, 34), on(0, 34))}" fill="${inside ? '#d5e8de' : '#b9d8ca'}"/>${inside ? `<path d="${poly(on(8, 6), on(88, 6), on(88, 28), on(8, 28))}" fill="none"/>` : ''}`;
  // An open lid is behind everything going in. A closing one comes down in front.
  $('.pk-behind', svg).innerHTML = inside ? handle + lid : ''; $('.pk-front', svg).innerHTML = inside ? '' : lid + handle;
}
function packSuitcase(ms) {
  const svg = $('.pack'), begin = performance.now();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return packAt(svg, 1);
  const frame = now => { if (!svg.isConnected) return; const t = Math.max(0, Math.min(1, (now - begin) / ms)); packAt(svg, t); if (t < 1) requestAnimationFrame(frame); };
  packAt(svg, 0); requestAnimationFrame(frame);
}
