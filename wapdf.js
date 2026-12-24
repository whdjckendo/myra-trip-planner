'use strict';
/* ---------- The itinerary as a PDF, made in the browser ----------
   Each page is a picture of the plan with real text behind it, so it can be searched, copied and read aloud.
   "Directions" links open Google Maps. Changes made during the trip go into a new copy. */
const PDF_INK = { fri: '#065af3', sat: '#077a7a', sun: '#7a3ea8', ex1: '#8a4b00', ex2: '#4d7c0f' };
const PDF_W = 595, PDF_H = 842, PDF_S = 2.5;
const pdfCache = new Map();
const pdfName = () => 'Rishikesh itinerary.pdf';

// The days to print. "changed" holds today's stops when times have moved during the trip.
function pdfDays(changed) {
  return waDays().map((d, i) => ({ k: d.k, name: d.name, date: d.date, day: d, stops: d.stops.map((s, j) => {
    const c = !i && changed ? changed[j] : null;
    return { label: s[0], time: c ? clock(c.at) : s[1], was: c && c.was ? clock(c.was) : '', note: waNote(s[0]), src: (waArt(s[0]).match(/src="([^"]+)"/) || [])[1], photo: /photo/.test(waArt(s[0])) };
  }) }));
}
function itineraryPdf(changed) {
  const D = pdfDays(changed), facts = { D, dates: dateRange(days()), cost: `${rs(total(P.c))}${isGroup() ? ' per person' : ' in total'}`, changed: !!changed };
  const key = JSON.stringify(facts);
  if (!pdfCache.has(key)) pdfCache.set(key, drawPdf(facts).catch(e => { pdfCache.delete(key); throw e; }));
  return pdfCache.get(key);
}
const loadImg = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });
// The map is styled by the page, so its colours are written into the drawing before it is copied.
function mapPicture(d) {
  const box = document.createElement('div'); box.className = 'iphone'; box.style.cssText = 'position:fixed;left:-9999px;top:0'; box.innerHTML = waMap(d); document.body.append(box);
  const svg = box.firstElementChild;
  svg.querySelectorAll('*').forEach(e => { const c = getComputedStyle(e); e.setAttribute('style', ['display', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'vector-effect', 'font-size', 'font-weight'].map(p => `${p}:${c.getPropertyValue(p)}`).join(';') + ';font-family:Arial,sans-serif'); });
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', 780); svg.setAttribute('height', 392); svg.removeAttribute('class');
  const xml = new XMLSerializer().serializeToString(svg); box.remove();
  return loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml));
}

async function drawPdf({ D, dates, cost, changed }) {
  await Promise.all(['400', '700', '900'].map(w => document.fonts.load(`${w} 16px Lato`))).catch(() => {});
  const srcs = [...new Set(D.flatMap(d => d.stops.map(s => s.src)).filter(Boolean))], pics = {};
  const [mark, ...maps] = await Promise.all([loadImg('assets/logo-mark.png'), ...D.map(d => mapPicture(d.day)), ...srcs.map(async s => { pics[s] = await loadImg(s); })]);
  const pages = []; let c, page, y;
  const text = (t, x, ty, size, weight, color, right) => {
    c.font = `${weight} ${size}px Lato, Arial, sans-serif`; c.fillStyle = color;
    const w = c.measureText(t).width, at = right ? x - w : x; c.fillText(t, at, ty);
    page.text.push([t, at, ty, size, w]); return w;
  };
  const round = (x, ty, w, h, r) => { c.beginPath(); c.moveTo(x + r, ty); c.arcTo(x + w, ty, x + w, ty + h, r); c.arcTo(x + w, ty + h, x, ty + h, r); c.arcTo(x, ty + h, x, ty, r); c.arcTo(x, ty, x + w, ty, r); c.closePath(); };
  const picture = (img, x, ty, w, h, r, cover, pad = 0) => {
    if (!img) return;
    c.save(); round(x, ty, w, h, r); c.clip();
    const iw = img.naturalWidth || w, ih = img.naturalHeight || h, k = cover ? Math.max(w / iw, h / ih) : Math.min((w - pad * 2) / iw, (h - pad * 2) / ih);
    c.drawImage(img, x + (w - iw * k) / 2, ty + (h - ih * k) / 2, iw * k, ih * k); c.restore();
  };
  const wrap = (t, max) => { const out = ['']; for (const w of t.split(' ')) { const n = (out[out.length - 1] + ' ' + w).trim(); if (c.measureText(n).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = n; } return out; };
  const add = () => {
    const v = document.createElement('canvas'); v.width = Math.round(PDF_W * PDF_S); v.height = Math.round(PDF_H * PDF_S);
    c = v.getContext('2d'); c.scale(PDF_S, PDF_S); c.fillStyle = '#fff'; c.fillRect(0, 0, PDF_W, PDF_H); c.textBaseline = 'alphabetic';
    page = { v, text: [], links: [] }; pages.push(page); y = 44;
  };
  add();
  c.fillStyle = '#16477f'; c.fillRect(0, 0, PDF_W, 100); picture(mark, 40, 28, 44, 44, 22);
  text(changed ? 'Your Rishikesh trip, updated' : 'Your Rishikesh trip', 98, 48, 23, 900, '#fff'); text(`${dates}, ${cost}`, 98, 69, 13, 400, '#fff');
  text('Sample itinerary', 555, 46, 11, 700, '#fff', true); text('Nothing is booked', 555, 62, 11, 400, '#fff', true);
  y = 130;
  D.forEach((d, i) => {
    const ink = PDF_INK[d.k] || '#065af3', tall = Math.max(d.stops.length * 54, 96) + 46;
    if (y + tall > PDF_H - 40) add();
    c.fillStyle = ink; c.fillRect(40, y - 8, 18, 4); text(`Day ${i + 1}: ${d.name}`, 66, y, 16, 900, '#000'); text(d.date, 372, y, 12, 400, '#4a4a4a', true);
    const top = y + 14;
    d.stops.forEach((s, j) => {
      const r = top + j * 54, mid = r + 24;
      c.lineWidth = 1.8; c.strokeStyle = ink; c.beginPath(); c.arc(51, mid, 10, 0, 7); c.stroke();
      c.font = '700 11px Lato, Arial, sans-serif'; text(String(j + 1), 51 - c.measureText(String(j + 1)).width / 2, mid + 4, 11, 700, '#000');
      picture(pics[s.src], 70, r + 4, 50, 40, 5, s.photo, 4);
      c.font = '700 13px Lato, Arial, sans-serif'; const lines = wrap(s.label, 176); let ty = mid - (lines.length * 15 - 7) / 2 + 3;
      lines.forEach(l => { text(l, 130, ty, 13, 700, '#000'); ty += 15; });
      let lx = 130; if (s.note) lx += text(s.note, lx, ty, 11, 400, '#4a4a4a') + 10;
      const lw = text('Directions', lx, ty, 11, 700, '#065af3'); page.links.push([lx - 2, ty - 11, lw + 4, 15, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(waWhere(s.label))]);
      text(s.time, 372, mid + (s.was ? -1 : 4), 12, 700, '#000', true); if (s.was) text(`was ${s.was}`, 372, mid + 13, 10, 400, '#4a4a4a', true);
      if (j < d.stops.length - 1) { c.fillStyle = '#d8d8d8'; c.fillRect(130, r + 51, 242, .7); }
    });
    picture(maps[i], 392, top + 4, 163, 82, 8, true);
    y += tall;
  });
  pages.forEach((p, i) => {
    page = p; c = p.v.getContext('2d');
    text('Design concept with sample data. Not affiliated with MakeMyTrip or WhatsApp.', 40, PDF_H - 20, 9.5, 400, '#4a4a4a'); text(`${i + 1} of ${pages.length}`, 555, PDF_H - 20, 9.5, 400, '#4a4a4a', true);
  });
  const jpgs = await Promise.all(pages.map(p => new Promise(done => p.v.toBlob(async b => done(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', .9))));
  return { blob: writePdf(pages, jpgs), pages: pages.length };
}

/* ---------- Writing the file ---------- */
function writePdf(pages, jpgs) {
  const parts = [], at = [], enc = new TextEncoder(); let size = 0;
  const put = x => { const b = typeof x === 'string' ? Uint8Array.from(x, ch => ch.charCodeAt(0)) : x; parts.push(b); size += b.length; };
  const obj = (n, body) => { at[n] = size; put(`${n} 0 obj\n`); [].concat(body).forEach(put); put('\nendobj\n'); };
  const safe = t => t.replace(/₹/g, 'Rs ').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\xff]/g, '').replace(/[\\()]/g, '\\$&');
  const m = document.createElement('canvas').getContext('2d'), f = n => +n.toFixed(2);
  put('%PDF-1.5\n%\xe2\xe3\xcf\xd3\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(en-IN)/ViewerPreferences<</DisplayDocTitle true>>>>');
  obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((p, i) => `${5 + i * 3} 0 R`).join(' ')}]>>`);
  obj(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
  obj(4, '<</Title(Rishikesh itinerary)/Subject(Sample itinerary from a design concept)>>');
  pages.forEach((p, i) => {
    const n = 5 + i * 3, J = jpgs[i];
    const links = p.links.map(([x, y, w, h, u]) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${f(x)} ${f(PDF_H - y - h)} ${f(x + w)} ${f(PDF_H - y)}]/A<</S/URI/URI(${safe(u)})>>>>`).join('');
    const words = p.text.map(([t, x, y, s, w]) => { const q = safe(t); m.font = `${s}px Arial, Helvetica, sans-serif`; const own = m.measureText(q.replace(/\\/g, '')).width || 1; return `/F ${s} Tf ${f(w / own * 100)} Tz 1 0 0 1 ${f(x)} ${f(PDF_H - y)} Tm (${q}) Tj`; }).join('\n');
    const body = `q ${PDF_W} 0 0 ${PDF_H} 0 0 cm /I Do Q\nBT 3 Tr\n${words}\nET`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PDF_W} ${PDF_H}]/Resources<</Font<</F 3 0 R>>/XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R/Annots[${links}]>>`);
    obj(n + 1, `<</Length ${body.length}>>\nstream\n${body}\nendstream`);
    obj(n + 2, [`<</Type/XObject/Subtype/Image/Width ${p.v.width}/Height ${p.v.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${J.length}>>\nstream\n`, J, '\nendstream']);
  });
  const start = size, count = at.length;
  put(`xref\n0 ${count}\n0000000000 65535 f \n${at.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${count}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* ---------- Opening and forwarding it ---------- */
function savePdf(blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfName(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function openPdf(changed) {
  const { blob } = await itineraryPdf(changed), u = URL.createObjectURL(blob);
  if (!open(u, '_blank')) savePdf(blob);
}
// Hands the real file to the device's own share menu, or saves it where there isn't one.
async function sharePdf(changed) {
  const { blob } = await itineraryPdf(changed), file = new File([blob], pdfName(), { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Rishikesh itinerary' }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return ''; }
  }
  savePdf(blob); return 'saved';
}
const WA_CHATS = [['Rishikesh trip', 'Group', '#077a7a'], ['Family', 'Group', '#8a4b00'], ['You', 'Message yourself', '#7a3ea8']];
function waForward() {
  return `<div class="wa-shade"></div><section class="wa-sheet wa-fwd" role="group" aria-labelledby="waFwdH"><header><button data-nofwd aria-label="Cancel forwarding"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke-width="2.200"/></svg></button><h3 id="waFwdH" tabindex="-1">Forward to</h3></header>
    <div class="wa-file">${WA_I.pdf}<span><b>${pdfName()}</b><small>PDF</small></span></div>
    <ul>${WA_CHATS.map((x, i) => `<li><button data-chat="${i}"><i style="background:${x[2]}">${x[0][0]}</i><span><b>${x[0]}</b><small>${x[1]}</small></span></button></li>`).join('')}</ul>
    <footer><button class="wa-cta" data-share>Share with another app</button></footer></section>`;
}
function waFile(m, i) {
  return `<div class="bub card file"><button class="wa-file" data-act="pdf" data-m="${i}" aria-label="Open ${pdfName()}">${WA_I.pdf}<span><b>${pdfName()}</b><small data-size="${i}">Preparing PDF…</small></span></button><span class="meta"><time>${W.at}</time></span>
    <div class="wa-two"><button class="wa-act" data-act="pdf" data-m="${i}">Open</button><button class="wa-act" data-act="forward" data-m="${i}">${WA_I.fwd}Forward</button></div></div>`;
}
const waStops = i => W.log[i] ? W.log[i].stops : W.trip && W.stops.some(s => s.was) ? W.stops : null;
// The file is made as soon as its message appears, so it opens and shares at once.
function wireFiles() {
  W.log.forEach((m, i) => { if (m.kind === 'pdf') itineraryPdf(m.stops).then(r => { const e = $(`#phone [data-size="${i}"]`); if (e) e.textContent = `${m.stops ? 'Updated, ' : ''}${r.pages} ${r.pages === 1 ? 'page' : 'pages'}, ${Math.round(r.blob.size / 1024)} KB, PDF`; }).catch(() => { const e = $(`#phone [data-size="${i}"]`); if (e) e.textContent = 'PDF'; }); });
  if (!W.fwd) return;
  const from = W.fwd, end = note => { W.fwd = null; if (note) W.log.push({ kind: 'note', text: note }); waPaint(!!note); };
  $('[data-nofwd]').onclick = () => end();
  $$('[data-chat]').forEach(b => b.onclick = () => end(`Forwarded to ${WA_CHATS[b.dataset.chat][0]}. Sample chat, nothing was sent.`));
  $('[data-share]').onclick = async e => { const job = sharePdf(waStops(from.m)); busy(e.currentTarget, 'Preparing PDF…', job); const how = await job; if (W.fwd === from) end(how === 'saved' ? 'PDF saved to your downloads. Send it from any app.' : ''); };
}
