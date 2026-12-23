'use strict';
/* ---------- Light, dark or custom colours. Loaded first, so the page never flashes the wrong ones ---------- */
const THEME_KEY = 'myra-theme';
const ACCENTS = [['Blue', '#065af3'], ['Teal', '#0b8a8a'], ['Green', '#2e8540'], ['Orange', '#d9480f'], ['Pink', '#d6336c'], ['Purple', '#7048e8']];
let theme = { mode: 'light', base: 'light', accent: '#d9480f' };
function readTheme() {
  try {
    const t = JSON.parse(localStorage.getItem(THEME_KEY)) || {};
    if (['light', 'dark', 'custom'].includes(t.mode)) theme.mode = t.mode;
    if (['light', 'dark'].includes(t.base)) theme.base = t.base;
    if (/^#[0-9a-f]{6}$/i.test(t.accent)) theme.accent = t.accent;
  } catch (e) { /* storage can be blocked; the light theme still works */ }
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const light = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
// A picked colour is made darker or lighter until its text can be read on cards and on tinted cards.
function readable(accent, dark) {
  const back = dark ? '#1a212a' : '#ffffff', to = dark ? '#ffffff' : '#000000';
  for (let t = 0; t < 1; t += .04) { const c = blend(accent, to, t); if (contrast(c, blend(back, c, .14)) >= 4.5) return c; }
  return to;
}
function paintTheme() {
  const r = document.documentElement, custom = theme.mode === 'custom', dark = (custom ? theme.base : theme.mode) === 'dark';
  r.classList.toggle('dark', dark); r.classList.toggle('custom', custom);
  const vars = {};
  if (custom) {
    const a = readable(theme.accent, dark);
    Object.assign(vars, { '--action': a, '--action-dark': blend(a, dark ? '#ffffff' : '#000000', .2), '--on': contrast(a, '#ffffff') >= 4.5 ? '#ffffff' : '#071426', '--hero': blend(theme.accent, '#0b1420', .62) });
  }
  ['--action', '--action-dark', '--on', '--hero'].forEach(k => vars[k] ? r.style.setProperty(k, vars[k]) : r.style.removeProperty(k));
}
function setTheme(change) {
  Object.assign(theme, change); paintTheme();
  try { localStorage.setItem(THEME_KEY, JSON.stringify(theme)); } catch (e) { /* the choice lasts until the page closes */ }
}
readTheme(); paintTheme();
addEventListener('storage', e => { if (e.key === THEME_KEY) { readTheme(); paintTheme(); } });

/* The settings panel in the site header */
addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('settings'), box = document.getElementById('settingsBox');
  const group = (name, label, list, now) => `<fieldset><legend>${label}</legend><div class="set-row">${list.map(([v, t]) => `<label class="set-opt"><input type="radio" name="${name}" value="${v}" ${v === now ? 'checked' : ''}><i class="set-${v}" aria-hidden="true"></i><span>${t}</span></label>`).join('')}</div></fieldset>`;
  const paint = () => {
    box.innerHTML = `<h2>Settings</h2>${group('mode', 'Appearance', [['light', 'Light'], ['dark', 'Dark'], ['custom', 'Custom']], theme.mode)}
      ${theme.mode === 'custom' ? `${group('base', 'Background', [['light', 'Light'], ['dark', 'Dark']], theme.base)}
      <fieldset><legend>Colour for buttons and links</legend><div class="set-dots">${ACCENTS.map(([n, c]) => `<label title="${n}"><input type="radio" name="accent" value="${c}" ${c === theme.accent ? 'checked' : ''} aria-label="${n}"><i style="background:${c}"></i></label>`).join('')}
        <label class="set-pick"><input type="color" value="${theme.accent}" aria-label="Pick any colour"><span>Pick any</span></label></div></fieldset>` : ''}
      <p>Applies to the whole site and to Myra. Saved in this browser.</p>`;
    box.querySelectorAll('[type=radio]').forEach(i => i.onchange = () => { setTheme({ [i.name]: i.value }); paint(); box.querySelector(`[name=${i.name}]:checked`).focus(); });
    const pick = box.querySelector('[type=color]');
    if (pick) pick.oninput = () => { setTheme({ accent: pick.value }); box.querySelectorAll('[name=accent]').forEach(i => { i.checked = i.value === pick.value; }); };
  };
  const open = on => { if (on) paint(); box.hidden = !on; btn.setAttribute('aria-expanded', on); };
  btn.onclick = () => open(box.hidden);
  document.addEventListener('pointerdown', e => { if (!box.hidden && !e.target.closest('.settings')) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { open(false); btn.focus(); } });
});
