#!/usr/bin/env node
// Draws the TEG and ROTEM figures for the quiz into data/figures/.  Run:  node tools/figures.js
// Every tracing is drawn from the numbers below. None is a patient recording.
const fs = require('fs'), path = require('path'), out = path.join(__dirname, '../data/figures');
// r: minutes to the split. k: minutes from the split to 20 mm. ma: widest point in mm. ly: percent lost 30 minutes after ma.
const NORMAL = { r: 6, k: 1.8, ma: 62, ly: 1 }, EXT = { r: 1, k: 1.6, ma: 62, ly: 1 }, FIB = { r: 1, k: 0, ma: 16, ly: 0 };
const SETS = {
  'VIS-01': [['TEG', { ...NORMAL, r: 14 }, NORMAL]],
  'VIS-02': [['TEG', { r: 6.5, k: 7.5, ma: 50, ly: 1 }, NORMAL]],
  'VIS-03': [['TEG', { r: 6, k: 2.6, ma: 42, ly: 1 }, NORMAL]],
  'VIS-04': [['TEG', { r: 6, k: 2, ma: 58, ly: 60 }, NORMAL]],
  'VIS-05': [['EXTEM', { r: 1, k: 3.4, ma: 36, ly: 1 }, EXT], ['FIBTEM', FIB, FIB]],
  'VIS-06': [['EXTEM', { r: 1, k: 2, ma: 54, ly: 85 }, EXT], ['APTEM', { r: 1, k: 1.8, ma: 59, ly: 1 }, EXT]],
  'VIS-08': [['TEG', { ...NORMAL, ma: 61 }, NORMAL]]
};
const W = 420, H = 250, L = 46, MIN = 60, mm = 2.6, mid = 116, X = t => L + t / MIN * (W - L - 12);
function shape(z) {
  const tau = z.k ? -z.k / Math.log(1 - 20 / z.ma) : 3, peak = z.r + 4.5 * tau, up = [], dn = [];
  for (let t = z.r; t <= MIN; t += 0.25) {
    let a = z.ma * (1 - Math.exp(-(t - z.r) / tau));
    if (t > peak) a *= Math.max(0.03, 1 - z.ly / 100 * (t - peak) / 30 * (z.ly > 10 ? 1.3 : 1));
    up.push([X(t), mid - a / 2 * mm]); dn.push([X(t), mid + a / 2 * mm]);
  }
  return 'M' + [...up, ...dn.reverse()].map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
}
function panel([name, z, n], y) {
  let g = '';
  for (let d = -40; d <= 40; d += 20) g += `<path d="M${L} ${mid + d * mm}H${W - 12}" stroke="#dfe9dc"/><text x="${L - 8}" y="${mid + d * mm + 6}" text-anchor="end" font-size="16" fill="#4a5a50">${Math.abs(d) * 2 || 0}</text>`;
  for (let t = 0; t <= MIN; t += 20) g += `<path d="M${X(t)} ${mid - 40 * mm}V${mid + 40 * mm}" stroke="#dfe9dc"/><text x="${X(t)}" y="${H - 14}" text-anchor="middle" font-size="16" fill="#4a5a50">${t}${t === MIN ? ' min' : ''}</text>`.replace(t === MIN ? 'middle' : '~', 'end');
  const s = shape(z);
  return `<g transform="translate(0 ${y})">${g}<path d="${s}" fill="#78BF43" fill-opacity=".85" stroke="#195533" stroke-width="2.5"/><path d="M${L} ${mid}H${X(z.r)}" stroke="#195533" stroke-width="4"/><path d="${shape(n)}" fill="none" stroke="#33443a" stroke-width="2" stroke-dasharray="7 6"/><text x="${L + 6}" y="26" font-size="20" font-weight="700" fill="#195533">${name}</text></g>`;
}
fs.mkdirSync(out, { recursive: true });
for (const [id, list] of Object.entries(SETS)) {
  const h = H * list.length + 44;
  fs.writeFileSync(path.join(out, id + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="Arial,sans-serif"><rect width="${W}" height="${h}" fill="#fff"/>${list.map((p, i) => panel(p, i * H)).join('')}<text x="8" y="${h - 28}" font-size="15" fill="#33443a">Dashed line: normal. Clot width in mm.</text><text x="8" y="${h - 8}" font-size="15" fill="#33443a">Drawn for teaching, not a patient tracing.</text></svg>\n`);
}
console.log(Object.keys(SETS).length + ' figures');
