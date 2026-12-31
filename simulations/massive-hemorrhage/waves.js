// Waveforms. Everything on the monitor and on the printed strips is drawn from these functions.
// Times are in milliseconds, ECG in mV, pressures in mmHg.
const gauss = (x, c, w, a) => a * Math.exp(-((x - c) ** 2) / (2 * w * w));

// tb: time since the last R wave. rr: R to R interval. qt: QT interval measured from QRS onset.
// Low calcium lengthens the ST segment, so the T wave keeps its width and moves later.
function ecgAt(tb, rr, qt) {
  let y = 0;
  for (const x of [tb, tb - rr]) {
    y += gauss(x, -102, 15, 0.13) + gauss(x, -23, 6, -0.09) + gauss(x, 0, 8, 1.05) + gauss(x, 23, 8, -0.24);
    const c = qt - 35 - 54;
    y += gauss(x, c, x < c ? 30 : 23, 0.27);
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
    this.buf = [0, 1, 2, 3].map(() => new Float32Array(w).fill(NaN));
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
    this.buf[0][i] = ecgAt(this.tb, rr, v.qt);
    this.buf[1][i] = v.art ? v.dbp + (v.sbp - v.dbp) * swing * pulseAt(beatFrac(this.tb, rr, 150)) : NaN;
    this.buf[2][i] = v.perf * pulseAt(beatFrac(this.tb, rr, 230)) * swing + (Math.random() - 0.5) * (0.16 * (1 - v.perf));
    this.buf[3][i] = v.et ? co2At(this.br, v.et) : NaN;
    this.x = (this.x + 1) % this.w;
  }
  frame(n) {
    requestAnimationFrame(k => this.frame(k));
    const dt = Math.min(n - this.last, 100); this.last = n;
    if (!this.v || !this.buf || this.still || this.frozen || document.hidden) return;
    const a = 1 - Math.exp(-dt / 1600);
    for (const k of ['hr', 'sbp', 'dbp', 'spo2', 'et', 'qt', 'ppv', 'perf']) {
      const to = this.to[k]; this.v[k] = to == null || this.v[k] == null ? to : this.v[k] + (to - this.v[k]) * a;
    }
    this.v.art = this.to.art; this.v.vent = this.to.vent;
    this.acc = (this.acc || 0) + dt * 0.085;            // 85 px per second
    while (this.acc >= 1) { this.step(1000 / 85); this.acc--; }
    this.draw();
  }
  draw() {
    const { g, w, h, buf } = this, r = h / 4, col = ['#5fe07a', '#ff7566', '#5cc9f2', '#f5d44f'];
    const y = [
      e => r * 0.74 - e * r * 0.56,
      p => r * 1.93 - Math.min(p, 130) / 130 * r * 0.84,
      p => r * 2.86 - p * r * 0.66,
      p => r * 3.9 - Math.min(p, 45) / 45 * r * 0.72];
    g.clearRect(0, 0, w, h); g.lineWidth = 1.8; g.lineJoin = 'round';
    for (let k = 0; k < 4; k++) {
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
  for (let x = 0; x <= W; x += 1) { const t = x * 4; pts.push([x, base - 100 * ecgAt((((t - off) % rr) + rr) % rr, rr, v.qt)]); }
  let grid = '';
  for (let x = 0; x <= W; x += 10) grid += `<path d="M${x} 0V${H}" stroke="#f3b9b3" stroke-width="${x % 50 ? 0.6 : 1.5}"/>`;
  for (let y = 0; y <= H; y += 10) grid += `<path d="M0 ${y}H${W}" stroke="#f3b9b3" stroke-width="${y % 50 ? 0.6 : 1.5}"/>`;
  let c = '';
  if (cal) {
    const q = (off + rr - 35) / 4, e = q + v.qt / 4, r1 = (off + rr) / 4, r2 = r1 + rr / 4;
    c = `<rect x="${q}" y="10" width="${e - q}" height="180" fill="#2AA6B1" opacity=".2"/><path d="M${q} 10V190M${e} 10V190" stroke="#0d6670" stroke-width="2.5"/>
      <path d="M${r1} 22H${r2}M${r1} 14V30M${r2} 14V30" stroke="#195533" stroke-width="3" fill="none"/>`;
  }
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lead two rhythm strip, rate ${Math.round(v.hr)}, QT ${Math.round(v.qt)} milliseconds"><rect width="${W}" height="${H}" fill="#fff6f4"/>${grid}${c}<path d="${path(pts)}" fill="none" stroke="#161616" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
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

// Rapid TEG outline drawn from its numbers over 45 minutes. The dashed outline is a normal study.
function tegShape(z, W, mid, mm) {
  const X = t => t / 45 * W, r = z.act / 60, tau = -z.k / Math.log(1 - 20 / z.ma), end = r + 5 * tau, up = [], dn = [];
  for (let t = r; t <= 45; t += 0.25) {
    let a = z.ma * (1 - Math.exp(-(t - r) / tau));
    if (t > end * 0.7) a *= 1 - Math.min(0.95, z.ly / 100 * 2 * (t - end * 0.7) / 30);
    up.push([X(t), mid - a / 2 * mm]); dn.push([X(t), mid + a / 2 * mm]);
  }
  return { d: path([...up, ...dn.reverse()]) + 'Z', x: X(r) };
}
function tegSvg(z) {
  const W = 640, H = 210, mid = H / 2, n = tegShape({ act: 105, k: 1.5, ma: 64, ly: 1 }, W, mid, 2.9), s = tegShape(z, W, mid, 2.9);
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Thromboelastogram with maximum amplitude ${z.ma} millimeters and LY30 ${z.ly} percent"><rect width="${W}" height="${H}" fill="#fff"/><path d="${s.d}" fill="#78BF43"/><path d="M0 ${mid}H${s.x}" stroke="#195533" stroke-width="4"/><path d="${s.d}" fill="none" stroke="#195533" stroke-width="2.5"/><path d="${n.d}" fill="none" stroke="#4a5a50" stroke-width="2" stroke-dasharray="7 7"/></svg>`;
}
