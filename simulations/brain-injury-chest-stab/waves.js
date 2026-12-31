// Waveforms. Everything on the monitor and on the printed strips is drawn from these functions.
// Times are in milliseconds, ECG in mV, pressures in mmHg.
const gauss = (x, c, w, a) => a * Math.exp(-((x - c) ** 2) / (2 * w * w));

// tb: time since the last R wave. rr: R to R interval. qt: QT interval measured from QRS onset.
// ta: T wave height in mV. Negative is inverted.
function ecgAt(tb, rr, qt, ta = 0.27) {
  let y = 0;
  for (const x of [tb, tb - rr]) {
    y += gauss(x, -102, 15, 0.13) + gauss(x, -23, 6, -0.09) + gauss(x, 0, 8, 1.05) + gauss(x, 23, 8, -0.24);
    const k = ta < 0 ? 1.7 : 1, c = qt - 35 - 54 * k;   // inverted T waves after brain injury are broad
    y += gauss(x, c, (x < c ? 30 : 23) * k, ta);
  }
  return y;
}
// u: fraction of the beat since the upstroke, 0 to 1. Returns 0 to 1.
function pulseAt(u) {
  if (u < 0.2) return 0.5 - 0.5 * Math.cos(Math.PI * u / 0.2);
  const v = (u - 0.2) / 0.8;
  return (1 - v) ** 1.35 - gauss(v, 0.3, 0.04, 0.06) + gauss(v, 0.4, 0.055, 0.08);
}
const beatFrac = (tb, rr, delay) => (((tb - delay) % rr) + rr) % rr / rr;
// b: fraction of the breath, 0 to 1. A square capnogram with a slightly rising plateau.
function co2At(b, et) {
  if (b < 0.42) return 0;
  if (b < 0.48) return et * 0.9 * (b - 0.42) / 0.06;
  if (b < 0.88) return et * (0.9 + 0.1 * (b - 0.48) / 0.4);
  if (b < 0.92) return et * (1 - (b - 0.88) / 0.04);
  return 0;
}

// ICP: three peaks in each beat. p2 is the height of P2 against P1. The pulse gets bigger as pressure rises.
function icpAt(u, icp, p2) {
  const amp = 3 + icp * 0.28, y = gauss(u, 0.13, 0.05, 1) + gauss(u, 0.3, 0.07, p2) + gauss(u, 0.5, 0.075, 0.55 * Math.min(p2, 1.1));
  return icp + amp * (y / Math.max(1, p2) - 0.42);
}
// Airway pressure in volume control. Peak minus plateau is resistance. Coughs are spikes on top of the breath.
function pawAt(b, v, hold) {
  if (v.pip == null) return NaN;
  const pk = v.cough ? v.plat + 5 : v.pip, res = pk - v.plat, ti = 0.36, te = hold ? 0.62 : ti;
  let p;
  if (b < ti) p = v.peep + res * Math.min(1, b / 0.03) + (v.plat - v.peep) * b / ti;
  else if (b < te) p = v.plat + res * Math.exp(-(b - ti) / 0.012);
  else p = v.peep + ((hold ? v.plat : pk) - v.peep) * Math.exp(-(b - te) / 0.07);
  return p + (v.cough && !hold ? gauss(b, 0.24, 0.022, v.pip - v.plat) + gauss(b, 0.66, 0.02, (v.pip - v.peep) * 0.7) + gauss(b, 0.76, 0.02, (v.pip - v.peep) * 0.45) : 0);
}

// ---- live monitor ----
class Monitor {
  constructor(canvas, onBeat) {
    this.c = canvas; this.onBeat = onBeat; this.v = null; this.to = null;
    this.t = 0; this.tb = 0; this.br = 0; this.x = 0; this.last = 0; this.frozen = false;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas);
    requestAnimationFrame(n => this.frame(n));
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2), w = this.c.clientWidth, h = this.c.clientHeight;
    if (!w || (w === this.w && h === this.h)) return;
    this.w = w; this.h = h; this.c.width = w * d; this.c.height = h * d;
    this.g = this.c.getContext('2d'); this.g.setTransform(d, 0, 0, d, 0, 0);
    this.buf = [0, 1, 2, 3, 4, 5].map(() => new Float32Array(w).fill(NaN));
    this.x = 0; this.fill();
  }
  set(v, now) { this.to = { ...v }; if (now || !this.v || this.still) this.v = { ...v }; if (this.buf && (now || this.still)) this.fill(); }
  fill() { if (!this.v || !this.buf) return; this.x = 0; for (let i = 0; i < this.w; i++) this.step(1000 / 85, true); this.draw(); }
  step(dt, quiet) {
    const v = this.v, rr = 60000 / v.hr;
    this.tb += dt; this.br += dt / (60000 / (v.vent || 14)); this.br %= 1;
    if (this.tb >= rr) { this.tb -= rr; if (!quiet && this.onBeat) this.onBeat(v); }
    const swing = 1 + (v.ppv / 200) * Math.cos(2 * Math.PI * this.br);
    const i = Math.floor(this.x) % this.w;
    this.buf[0][i] = ecgAt(this.tb, rr, v.qt, v.ta);
    this.buf[1][i] = v.art ? v.dbp + (v.sbp - v.dbp) * swing * pulseAt(beatFrac(this.tb, rr, 150)) : NaN;
    this.buf[2][i] = v.icp == null ? NaN : icpAt(beatFrac(this.tb, rr, 170), v.icp, v.p2) + 0.8 * Math.sin(2 * Math.PI * this.br);
    this.buf[3][i] = v.perf * pulseAt(beatFrac(this.tb, rr, 230)) * swing + (Math.random() - 0.5) * (0.16 * (1 - v.perf));
    this.buf[4][i] = v.et ? co2At(this.br, v.et) : NaN;
    this.buf[5][i] = pawAt(this.br, v);
    this.x = (this.x + 1) % this.w;
  }
  frame(n) {
    requestAnimationFrame(k => this.frame(k));
    const dt = Math.min(n - this.last, 100); this.last = n;
    if (!this.v || !this.buf || this.still || this.frozen || document.hidden) return;
    const a = 1 - Math.exp(-dt / 1600);
    for (const k of ['hr', 'sbp', 'dbp', 'spo2', 'et', 'qt', 'ppv', 'perf', 'ta', 'icp', 'p2', 'pip', 'plat', 'peep']) {
      const to = this.to[k]; this.v[k] = to == null || this.v[k] == null ? to : this.v[k] + (to - this.v[k]) * a;
    }
    this.v.art = this.to.art; this.v.vent = this.to.vent; this.v.cough = this.to.cough;
    this.acc = (this.acc || 0) + dt * 0.085;            // 85 px per second
    while (this.acc >= 1) { this.step(1000 / 85); this.acc--; }
    this.draw();
  }
  draw() {
    const { g, w, h, buf } = this, r = h / 6, col = ['#5fe07a', '#ff7566', '#d7b3ff', '#5cc9f2', '#f5d44f', '#f2a65a'];
    const top = buf[1].some(p => p > 148) ? 220 : 150, bar = (k, p, max, f = 0.84) => r * (k + 0.94) - Math.min(p, max) / max * r * f;
    const y = [e => r * 0.7 - e * r * 0.56, p => bar(1, p, top), p => bar(2, p, 60), p => bar(3, p, 1.1, 0.7), p => bar(4, p, 50), p => bar(5, p, 60)];
    g.clearRect(0, 0, w, h); g.lineWidth = 1.8; g.lineJoin = 'round';
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = col[k]; g.beginPath(); let pen = false;
      for (let i = 0; i < w; i++) {
        const gap = !this.still && (i - this.x + w) % w < 16, val = buf[k][i];
        if (gap || Number.isNaN(val)) { pen = false; continue; }
        pen ? g.lineTo(i, y[k](val)) : g.moveTo(i, y[k](val)); pen = true;
      }
      g.stroke();
    }
  }
}

// ---- printed strips ----
const path = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');

// Lead II at 25 mm/s and 10 mm/mV. One small box is 10 units.
function ecgStrip(v, cal) {
  const W = 640, H = 200, rr = 60000 / v.hr, base = 140, off = 190, pts = [];
  for (let x = 0; x <= W; x += 1) { const t = x * 4; pts.push([x, base - 100 * ecgAt((((t - off) % rr) + rr) % rr, rr, v.qt, v.ta)]); }
  let grid = '';
  for (let x = 0; x <= W; x += 10) grid += `<path d="M${x} 0V${H}" stroke="#f3b9b3" stroke-width="${x % 50 ? 0.6 : 1.5}"/>`;
  for (let y = 0; y <= H; y += 10) grid += `<path d="M0 ${y}H${W}" stroke="#f3b9b3" stroke-width="${y % 50 ? 0.6 : 1.5}"/>`;
  let c = '';
  if (cal) {
    const q = (off + rr - 35) / 4, e = q + v.qt / 4, r1 = (off + rr) / 4, r2 = r1 + rr / 4;
    c = `<rect x="${q}" y="10" width="${e - q}" height="180" fill="#2AA6B1" opacity=".2"/><path d="M${q} 10V190M${e} 10V190" stroke="#0d6670" stroke-width="2.5"/>
      <path d="M${r1} 22H${r2}M${r1} 14V30M${r2} 14V30" stroke="#195533" stroke-width="3" fill="none"/>`;
  }
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lead two rhythm strip, rate ${Math.round(v.hr)}, QT ${Math.round(v.qt)} milliseconds${v.ta < 0 ? ', deep inverted T waves' : ''}"><rect width="${W}" height="${H}" fill="#fff6f4"/>${grid}${c}<path d="${path(pts)}" fill="none" stroke="#161616" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
}

// Arterial line strip. a: {hr, dbp, ppMax, ppMin, vent, marks}
function artStrip(a) {
  const W = 640, H = 250, top = 130, secs = 8, rr = 60000 / a.hr, L = 44, pts = [], beats = [];
  const Y = p => H - 22 - p / top * (H - 40), T = x => (x - L) / (W - L) * secs * 1000;
  const m = (a.ppMax + a.ppMin) / 2, k = (a.ppMax - a.ppMin) / 2;
  const pp = n => m + k * Math.cos(2 * Math.PI * (n * rr) / (60000 / a.vent));
  for (let x = L; x <= W; x += 1) { const t = T(x), n = Math.floor(t / rr); pts.push([x, Y(a.dbp + pp(n) * pulseAt(t % rr / rr))]); }
  let g = '';
  for (let p = 0; p <= 120; p += 20) g += `<path d="M${L} ${Y(p)}H${W}" stroke="#d5e4d5" stroke-width="1"/>` + (p % 40 ? '' : `<text x="${L - 8}" y="${Y(p) + 7}" text-anchor="end" font-size="20" fill="#33443a">${p}</text>`);
  let c = '';
  if (a.marks) {
    let hi = 1, lo = 1; const N = Math.floor(secs * 1000 / rr) - 1;
    for (let n = 1; n < N; n++) { if (pp(n) > pp(hi) + 0.01) hi = n; if (pp(n) < pp(lo) - 0.01) lo = n; }
    for (const [n, s] of [[hi, 'A'], [lo, 'B']]) {
      const x = L + (n + 0.2) * rr / (secs * 1000) * (W - L), y1 = Y(a.dbp + pp(n)), y2 = Y(a.dbp);
      c += `<path d="M${x} ${y1}V${y2}M${x - 7} ${y1}H${x + 7}M${x - 7} ${y2}H${x + 7}" stroke="#195533" stroke-width="3"/><text x="${x}" y="${y1 - 10}" text-anchor="middle" font-size="24" font-weight="700" fill="#195533">${s}</text>`;
    }
  }
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Arterial line tracing over ${secs} seconds"><rect width="${W}" height="${H}" fill="#fff"/>${g}<path d="${path(pts)}" fill="none" stroke="#c4281a" stroke-width="2.6" stroke-linejoin="round"/>${c}</svg>`;
}

// ICP strip: about five beats on a mmHg scale.
function icpStrip(v, marks) {
  const W = 640, H = 230, L = 44, rr = 60000 / v.hr, ms = 4.6 * rr, top = Math.max(40, Math.ceil((v.icp + 12) / 10) * 10), pts = [];
  const Y = p => H - 20 - p / top * (H - 38), X = t => L + t / ms * (W - L);
  for (let x = L; x <= W; x++) { const t = (x - L) / (W - L) * ms; pts.push([x, Y(icpAt((t / rr + 0.92) % 1, v.icp, v.p2))]); }
  let g = '';
  for (let p = 0; p <= top; p += 10) g += `<path d="M${L} ${Y(p)}H${W}" stroke="#d5e4d5"/>` + (p % 20 ? '' : `<text x="${L - 8}" y="${Y(p) + 7}" text-anchor="end" font-size="20" fill="#33443a">${p}</text>`);
  const c = marks ? [[0.13, 'P1'], [0.3, 'P2'], [0.5, 'P3']].map(([u, s]) => `<text x="${X((u + 1.08) * rr)}" y="${Y(icpAt(u, v.icp, v.p2)) - 9}" text-anchor="middle" font-size="20" font-weight="700" fill="#195533">${s}</text>`).join('') : '';
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Intracranial pressure waveform, mean ${Math.round(v.icp)}"><rect width="${W}" height="${H}" fill="#fff"/>${g}<path d="${path(pts)}" fill="none" stroke="#6b3fa0" stroke-width="2.6" stroke-linejoin="round"/>${c}</svg>`;
}

// Ventilator screen: a normal breath, then one with an inspiratory hold. Pressure above, volume below.
function ventStrip(v) {
  const W = 640, H = 330, L = 50, mid = (W + L) / 2, P0 = 190, V0 = 310, top = 60, lim = v.vte < 400, vin = lim ? v.vte : v.vts, left = lim ? 0 : v.vts - v.vte;
  const Y = p => P0 - p / top * 168, Q = m => V0 - m / 600 * 84, p = [], q = [];
  for (let x = L; x <= W; x++) {
    const second = x >= mid, b = second ? (x - mid) / (W - mid) : (x - L) / (mid - L), te = second ? 0.62 : 0.36;
    p.push([x, Y(pawAt(b, v, second))]);
    q.push([x, Q(b < 0.36 ? vin * b / 0.36 : b < te ? vin : left + (vin - left) * Math.exp(-(b - te) / 0.08))]);
  }
  let g = '';
  for (const n of [0, 20, 40, 60]) g += `<path d="M${L} ${Y(n)}H${W}" stroke="#d5e4d5"/><text x="${L - 8}" y="${Y(n) + 7}" text-anchor="end" font-size="19" fill="#33443a">${n}</text>`;
  for (const n of [0, 500]) g += `<path d="M${L} ${Q(n)}H${W}" stroke="#d5e4d5"/><text x="${L - 8}" y="${Q(n) + 7}" text-anchor="end" font-size="19" fill="#33443a">${n}</text>`;
  const t = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="19" font-weight="700" fill="#195533">${s}</text>`, w2 = W - mid;
  const c = t(L + (mid - L) * (v.cough ? 0.24 : 0.36) + 10, Math.max(20, Y(v.pip) + 6), `Peak ${v.pip}`) + t(mid + w2 * 0.65, Y(v.plat) + 6, `Plateau ${v.plat}`)
    + t(L + (mid - L) * 0.42, Q(vin) + 4, `In ${vin} mL`) + t(W - 6, Q(vin) + 4, `Out ${v.vte} mL`, 'end');
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventilator tracing. Peak ${v.pip}, plateau ${v.plat}, PEEP ${v.peep}. Exhaled volume ${v.vte} mL"><rect width="${W}" height="${H}" fill="#fff"/>${g}<path d="${path(p)}" fill="none" stroke="#a8540a" stroke-width="2.6" stroke-linejoin="round"/><path d="${path(q)}" fill="none" stroke="#0d6670" stroke-width="2.6" stroke-linejoin="round"/>${c}</svg>`;
}

// ---- drawings ----
// Axial head CT, drawn to scale: 2.3 units to the millimeter. The patient's right is on the left of the picture.
function ctSvg(mm, shift) {
  const cx = 320, cy = 190, a = 138, b = 164, k = 2.1, out = [], inn = [], sh = shift * k;
  for (let d = 112; d <= 262; d += 3) {
    const r = d * Math.PI / 180, th = mm * k * Math.min(1, Math.sin((d - 112) / 150 * Math.PI) * 1.5);
    out.push([cx + a * Math.cos(r), cy - b * Math.sin(r)]); inn.push([cx + (a - th) * Math.cos(r), cy - (b - th) * Math.sin(r)]);
  }
  const vent = (s, sq) => `<path d="M${cx + sh + s * 5} ${cy - 46}q${s * 26 * sq} -26 ${s * 30 * sq} -34q${s * 6} 36 ${s * -8} 62q${s * 2} 34 ${s * 26 * sq} 66q${s * -30 * sq} -14 ${s * -40 * sq} -56z" fill="#1b1f21"/>`;
  const sq = Math.max(0.35, 1 - shift / 14), blot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="#55595b"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d3d6d6"/>`;
  return `<svg class="strip" viewBox="0 0 640 380" role="img" aria-label="Drawing of a head CT with a right subdural hematoma ${mm} millimeters thick and ${shift} millimeters of midline shift"><rect width="640" height="380" fill="#050606"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${a + 15}" ry="${b + 15}" fill="#f4f5f3"/><ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${b}" fill="#7f8486"/>
    <path d="M${cx} ${cy - b}Q${cx + sh * 1.5} ${cy} ${cx} ${cy + b}" fill="none" stroke="#b9bdbd" stroke-width="2.5"/>
    ${vent(-1, sq)}${vent(1, 1)}${blot(cx - 84, cy - 66, 8)}${blot(cx - 68, cy - 48, 5)}${blot(cx - 88, cy - 42, 4)}
    <path d="${path([...out, ...inn.reverse()])}Z" fill="#eceeec"/>
    <path d="M${cx} ${cy - b}V${cy + b}" stroke="#78BF43" stroke-width="1.6" stroke-dasharray="6 6"/>
    <g fill="#fff" font-size="22" font-weight="700"><text x="24" y="42">R</text><text x="600" y="42">L</text><text x="24" y="250" font-size="19">Subdural</text><text x="24" y="273" font-size="19">${mm} mm</text><text x="506" y="178" font-size="19">Midline shift</text><text x="506" y="201" font-size="19">${shift} mm</text></g>
    <path d="M104 244L${cx - a + mm} 222M500 180L${cx + sh + 6} 186" stroke="#fff" stroke-width="1.6"/></svg>`;
}
// r, l: [size in mm, reaction]. The patient's right eye is on the left, as you face the patient.
function pupilSvg(r, l) {
  const eye = (x, p, side) => `<path d="M${x - 104} 96Q${x} 14 ${x + 104} 96Q${x} 172 ${x - 104} 96Z" fill="#fff" stroke="#33443a" stroke-width="3"/><circle cx="${x}" cy="93" r="46" fill="#7c5a3a" stroke="#4a331f" stroke-width="3"/><circle cx="${x}" cy="93" r="${p[0] * 6}" fill="#0b0b0b"/><text x="${x}" y="200" text-anchor="middle" font-size="21" font-weight="700" fill="#195533">${side}: ${p[0]} mm, ${p[1]}</text>`;
  return `<svg class="strip" viewBox="0 0 640 220" role="img" aria-label="Right pupil ${r[0]} millimeters, ${r[1]}. Left pupil ${l[0]} millimeters, ${l[1]}."><rect width="640" height="220" fill="#EFF6EA"/>${eye(170, r, 'Right')}${eye(470, l, 'Left')}</svg>`;
}
const noteSvg = (x, y, a, b, end = 'start') => `<text x="${x}" y="${y}" text-anchor="${end}" font-size="20" font-weight="700" fill="#195533">${a}<tspan x="${x}" dy="23" font-weight="400" fill="#1d2a23">${b}</tspan></text>`;
// Head and shoulders from above, with four things that block venous drainage.
function bedSvg() {
  return `<svg class="strip" viewBox="0 0 640 390" role="img" aria-label="Patient seen from above. Head turned to the left, tight collar, tube tie around the neck, bed flat"><rect width="640" height="390" fill="#fff"/>
    <rect x="186" y="14" width="268" height="376" rx="10" fill="#EFF6EA" stroke="#c3d6c1" stroke-width="2"/><rect x="222" y="28" width="196" height="150" rx="16" fill="#fff" stroke="#c3d6c1" stroke-width="2"/>
    <path d="M206 390Q206 280 280 268H360Q434 280 434 390Z" fill="#cfe3d6" stroke="#33443a" stroke-width="2.5"/>
    <rect x="286" y="190" width="68" height="84" fill="#e2bd9c"/>
    <g transform="rotate(24 320 150)"><ellipse cx="320" cy="134" rx="54" ry="70" fill="#e2bd9c" stroke="#33443a" stroke-width="2.5"/><path d="M268 118Q270 62 320 62T372 118Q352 88 320 90T268 118Z" fill="#b9bdbd"/>
      <path d="M296 128h15M329 128h15" stroke="#33443a" stroke-width="3.5"/><path d="M320 132l7 22h-10" fill="none" stroke="#33443a" stroke-width="2.5"/><path d="M308 174h24" stroke="#8a4a3a" stroke-width="4"/></g>
    <path d="M272 206Q320 238 370 206L376 262Q320 288 264 262Z" fill="#f6f2e2" stroke="#33443a" stroke-width="2.5"/>
    <path d="M270 212Q320 246 372 212" fill="none" stroke="#2AA6B1" stroke-width="7"/><path d="M309 172Q318 206 392 196T450 214" fill="none" stroke="#fff" stroke-width="13"/><path d="M309 172Q318 206 392 196T450 214" fill="none" stroke="#6fa9b4" stroke-width="8"/>
    <g stroke="#195533" stroke-width="2" fill="none"><path d="M172 116H262M172 242H266M468 262L374 224M172 346H200"/></g>
    ${noteSvg(166, 112, 'Head', 'turned to his left', 'end')}${noteSvg(166, 238, 'Collar', 'no finger fits', 'end')}${noteSvg(474, 262, 'Tube tie', 'circles the neck')}${noteSvg(166, 342, 'Bed', 'flat, 0°', 'end')}</svg>`;
}
// Patient tilted 30 degrees. The ear canal is 15 cm above the heart.
function levelSvg() {
  const X = 250, Y = 230, c = Math.cos(Math.PI / 6), s = 0.5, at = d => [X + d * c, Y - d * s], [ex, ey] = at(200);
  return `<svg class="strip" viewBox="0 0 640 340" role="img" aria-label="Bed tilted thirty degrees. The arterial transducer is at the heart. The ear canal is 15 centimeters higher"><rect width="640" height="340" fill="#fff"/>
    <g transform="rotate(-30 ${X} ${Y})"><rect x="20" y="${Y + 30}" width="480" height="12" rx="4" fill="#c3d6c1"/><path d="M40 ${Y + 28}V${Y + 4}Q150 ${Y - 26} 240 ${Y - 32}Q350 ${Y - 38} 392 ${Y - 14}V${Y + 28}Z" fill="#cfe3d6" stroke="#33443a" stroke-width="2.5"/><circle cx="450" cy="${Y - 4}" r="35" fill="#e2bd9c" stroke="#33443a" stroke-width="2.5"/><rect x="394" y="${Y - 18}" width="26" height="40" fill="#f6f2e2" stroke="#33443a" stroke-width="2"/></g>
    <path d="M${X} ${Y}H590M${ex} ${ey}H590" stroke="#195533" stroke-width="2" stroke-dasharray="7 6"/><path d="M566 ${Y - 3}V${ey + 3}M558 ${Y - 12}L566 ${Y - 2}L574 ${Y - 12}M558 ${ey + 12}L566 ${ey + 2}L574 ${ey + 12}" stroke="#195533" stroke-width="3" fill="none"/>
    <circle cx="${X}" cy="${Y}" r="9" fill="#c4281a"/><circle cx="${ex}" cy="${ey}" r="7" fill="#195533"/><rect x="592" y="${Y - 15}" width="34" height="30" rx="4" fill="#ff7566" stroke="#33443a" stroke-width="2"/>
    <text x="556" y="${(Y + ey) / 2 + 7}" text-anchor="end" font-size="22" font-weight="700" fill="#195533">15 cm</text>
    <g font-size="20" font-weight="700" fill="#195533"><text x="634" y="${Y + 40}" text-anchor="end">Arterial transducer</text><text x="${X}" y="${Y + 64}" text-anchor="middle" fill="#a5201a">Heart</text><text x="${ex + 10}" y="${ey - 52}" text-anchor="middle">Ear canal</text><text x="352" y="302" text-anchor="middle">30°</text></g><path d="M196 311H400" stroke="#195533" stroke-width="2" stroke-dasharray="7 6"/><path d="M${X} ${Y + 10}V${Y + 44}M${ex} ${ey - 8}V${ey - 46}" stroke="#195533" stroke-width="1.6"/></svg>`;
}
