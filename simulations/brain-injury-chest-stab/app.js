{
const $ = i => document.getElementById(i), KEY = 'tbi-sim-v1';
const GRADE = ['Missed', 'Partly', 'Strong'];
let st = { mode: null, a: [], fb: false };        // the whole session: mode, answers, whether feedback is showing
let cur, draft = null, sound = null, cal = false, live = null;

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const mon = new Monitor($('wave'), v => sound && beep(v));
window.claude?.hot?.snapshot?.(() => ({ st }));

function beep(v) {
  if (!v.spo2) return;
  const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime;
  o.frequency.value = 480 + (v.spo2 - 80) * 18; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);
  o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 0.1);
}

// ---------- monitor numbers ----------
function numbers(s) {
  const v = s.v, map = mapOf(v), hide = st.fb ? s.fl.icpOnly : cur?.n?.hideCpp, cpp = cppOf(v), set = (i, t) => { $(i).textContent = t; };
  set('nHr', Math.round(v.hr)); set('nBp', `${Math.round(v.sbp)}/${Math.round(v.dbp)}`); set('nMap', `MAP ${map}`);
  set('lBp', !v.art ? 'Cuff pressure' : s.fl.lev ? 'A-line, at ear' : 'A-line, at heart');
  $('noArt').hidden = v.art; $('noIcp').hidden = v.icp != null; $('noPaw').hidden = v.pip != null;
  set('nIcp', v.icp == null ? '--' : Math.round(v.icp)); set('nCpp', v.icp == null ? '' : hide ? 'CPP ?' : `CPP ${cpp}`);
  $('nCpp').className = v.icp != null && !hide && cpp < 60 ? 'lowcpp' : '';
  set('nSp', Math.round(v.spo2)); set('nEt', Math.round(v.et)); set('nPip', v.pip ?? '--'); set('nVte', v.vte ? `Vt ${v.vte}` : '');
  set('nT', v.temp.toFixed(1) + ' °C'); set('nRr', v.vent); set('nPe', v.peep); set('nFi', v.fio2.toFixed(1));
  const al = v.pip > 40 ? 'High airway pressure' : v.spo2 < 90 ? 'SpO₂ low' : v.sbp < 90 ? 'Pressure low' : v.vte && v.vte < 350 ? 'Exhaled volume low' : v.icp > 22 ? 'ICP high' : '';
  $('alarm').textContent = al; $('alarm').hidden = !al;
}
function show(s, now) { live = s.v; mon.set(s.v, now); numbers(s); }

// ---------- exhibits ----------
const row = (n, v, ref, off) => `<tr${off ? ' class="off"' : ''}><td>${n}</td><td><b>${v}</b>${off ? ' <span class="flag">' + off + '</span>' : ''}</td><td>${ref}</td></tr>`;
const hl = (v, lo, hi) => v < lo ? 'low' : v > hi ? 'high' : '';
function gasTable(g) {
  const R = [['pH', g.ph.toFixed(2), '7.35 to 7.45', hl(g.ph, 7.35, 7.45)], ['PaCO₂, mmHg', g.pco2, '35 to 45', hl(g.pco2, 35, 45)], ['PaO₂, mmHg', g.po2, 'Keep 80 to 120', hl(g.po2, 80, 120)],
    ['Bicarbonate, mmol/L', g.hco3.toFixed(1), '22 to 26', hl(g.hco3, 20.5, 26)], ['Base deficit', g.bd, 'Under 3', g.bd > 2 ? 'high' : ''], ['Lactate, mmol/L', g.lac.toFixed(1), 'Under 2', g.lac > 2 ? 'high' : ''],
    ['Hemoglobin, g/dL', g.hb.toFixed(1), '13 to 17', hl(g.hb, 13, 17)], ['Sodium, mmol/L', g.na, '135 to 145', hl(g.na, 135, 145)], ['Osmolality, mOsm/kg', g.osm, '275 to 295', hl(g.osm, 275, 295)],
    ['Potassium, mmol/L', g.k.toFixed(1), '3.5 to 5.0', hl(g.k, 3.5, 5)], ['Ionized calcium, mmol/L', g.ica.toFixed(2), '1.10 to 1.30', hl(g.ica, 1.1, 1.3)], ['Glucose, mg/dL', g.glu, '80 to 180', hl(g.glu, 80, 180)]];
  return `<table><caption>Arterial blood gas ${g.n}. ${g.when}</caption><thead><tr><th>Test</th><th>Result</th><th>Range</th></tr></thead><tbody>${R.map(r => row(...r)).join('')}</tbody></table>`;
}
const labTable = () => `<table><caption>Coagulation tests and TEG</caption><thead><tr><th>Test</th><th>Result</th><th>Range</th></tr></thead><tbody>${[['INR', '1.0', '0.9 to 1.2'], ['Platelets, ×10⁹/L', 224, '150 to 400'], ['Fibrinogen, mg/dL', 310, '200 to 400'], ['Rapid TEG ACT, s', 105, '86 to 118'], ['Rapid TEG MA, mm', 64, '55 to 70'], ['Rapid TEG LY30, %', 0.8, '0 to 3']].map(r => row(...r)).join('')}</tbody></table>`;
const pupils = s => {
  const f = s.fl;
  return f.end ? f.end4.pup : f.blown ? [f.sluggish ? [5, 'slow'] : [6, 'fixed'], [3, 'brisk']] : [[3, 'brisk'], [3, 'brisk']];
};
const fig = (svg, cap) => `<figure>${svg}<figcaption>${cap}</figcaption></figure>`;
function exhibit(k, s) {
  const v = s.v;
  if (k === 'ecg') return `<figure>${ecgStrip(v, cal)}<figcaption>Lead II, 25 mm/s, 10 mm/mV. One small box is 40 ms. ${cal ? `<b>Rate ${v.hr}. R to R ${Math.round(60000 / v.hr)} ms. QT ${v.qt} ms.</b>` : ''}</figcaption><button class="plain" data-do="cal">${cal ? 'Hide calipers' : 'Measure with calipers'}</button></figure>`;
  if (k === 'art') { const pp = v.sbp - v.dbp, d = v.ppv / 200; return fig(artStrip({ hr: v.hr, dbp: v.dbp, ppMax: pp * (1 + d), ppMin: pp * (1 - d), vent: v.vent, marks: v.ppv > 15 }), `Radial arterial line, 8 seconds, mmHg. Pulse pressure variation is ${v.ppv}%.${v.ppv > 15 ? ' A is the largest beat and B the smallest.' : ''}`); }
  if (k === 'vent') return fig(ventStrip(v), 'Airway pressure in cmH₂O above, volume in mL below. The second breath has an inspiratory hold.');
  if (k === 'icp') return fig(icpStrip(v, false), 'ICP from the ventricular drain, clamped to the drain and open to the transducer, mmHg.');
  if (k === 'pupils') return fig(pupilSvg(...pupils(s)), 'Pupils as you face the patient.');
  if (k === 'ct1' || k === 'ct2') return fig(k === 'ct1' ? ctSvg(8, 4) : ctSvg(15, 11), `Drawing of ${k === 'ct1' ? 'the first' : 'the second'} head CT, with the thickness and shift to scale. The dashed line is the true midline. It is not a patient scan.`);
  if (k === 'bed') return fig(bedSvg(), 'Seen from above.');
  if (k === 'level') return fig(levelSvg(), 'Bed tilted 30°, with the arterial transducer at the heart.');
  if (k === 'gas') return gasTable(s.gases[s.gases.length - 1]);
  if (k === 'labs') return labTable();
  if (k === 'trend') return trend(s);
}
function trend(s) {
  const g = s.gases, f = (n, k, d) => `<tr><td>${n}</td>${g.map(x => `<td>${x[k].toFixed(d)}</td>`).join('')}</tr>`;
  return `<table class="num"><caption>Blood gases so far</caption><thead><tr><th>Test</th>${g.map(x => `<th>Gas ${x.n}</th>`).join('')}</tr></thead><tbody>${f('pH', 'ph', 2)}${f('PaCO₂', 'pco2', 0)}${f('PaO₂', 'po2', 0)}${f('Sodium', 'na', 0)}${f('Osmolality', 'osm', 0)}${f('Glucose', 'glu', 0)}${f('Potassium', 'k', 1)}${f('Hemoglobin', 'hb', 1)}${f('Lactate', 'lac', 1)}</tbody></table>`;
}

// ---------- chart panel ----------
function chart(s) {
  const v = s.v, known = cur.done.some(d => d.n.id === 'drive'), r = (a, b) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`;
  $('chart').innerHTML = `<h2>Chart</h2>
    ${v.pip == null ? '<p class="small">Ventilator settings, drugs and gases collect here once he arrives.</p>' : `<table><caption>Ventilator, volume control</caption><tbody>${r('Set tidal volume', v.vts + ' mL')}${r('Exhaled tidal volume', v.vte + ' mL')}${r('Rate', v.vent)}${r('PEEP', v.peep + ' cmH₂O')}${r('FiO₂', v.fio2.toFixed(1))}${r('Peak pressure', v.pip + ' cmH₂O')}${r('Plateau pressure', v.plat + ' cmH₂O')}${known ? r('Driving pressure', v.plat - v.peep + ' cmH₂O') : ''}</tbody></table>`}
    ${s.given.length ? `<h3>Drugs given</h3><p>${s.given.join('. ')}.</p>` : ''}
    ${s.gases.length ? trend(s) : ''}
    <p class="small">Walter Ames, 70 years, 80 kg, 175 cm. Hypertension, takes lisinopril. No blood thinners, no allergies. Fictional patient.</p>`;
}

// ---------- questions ----------
function form(n, s) {
  const o = val(n.opts, s);
  if (n.type === 'one' || n.type === 'multi') {
    const t = n.type === 'one' ? 'radio' : 'checkbox';
    return o.map((x, i) => `<label class="opt"><input type="${t}" name="o" id="o${i}" value="${i}"><span>${x[0]}</span></label>`).join('');
  }
  if (n.type === 'num') return `<label class="numin" for="num">Your answer <input id="num" type="number" inputmode="decimal" step="any" autocomplete="off"> <span>${n.unit}</span></label>${n.help ? `<p class="small">${n.help}</p>` : ''}`;
  if (n.type === 'order') { draft = []; return `<div class="seq">${o.map((x, i) => `<button type="button" class="opt" data-seq="${i}"><i></i><span>${x[0]}</span></button>`).join('')}</div>`; }
  const names = Object.keys(n.agents); draft = { d: names[0], mg: 0, u: n.agents[names[0]][2] };
  return `<fieldset class="dose"><legend>Drug</legend>${names.map((x, i) => `<label class="pill"><input type="radio" name="d" id="d-${i}" value="${x}"${i ? '' : ' checked'}><span>${x}</span></label>`).join('')}
    <label class="slide" for="dmg"><output id="dout"></output><input type="range" id="dmg" min="0" value="0" aria-label="Dose"></label></fieldset>`;
}
function doseUi() {
  const e = $('dmg'), [max, step, u] = cur.n.agents[draft.d]; e.max = max; e.step = step; draft.u = u; draft.mg = Math.min(+e.value, max);
  $('dout').textContent = `${draft.mg} ${u}` + (u === 'g' ? `, ${(draft.mg / 80).toFixed(2)} g/kg` : '');
}
function read(n) {
  if (n.type === 'one') { const c = document.querySelector('[name=o]:checked'); return c ? +c.value : null; }
  if (n.type === 'multi') { const c = [...document.querySelectorAll('[name=o]:checked')].map(x => +x.value); return c.length && (!n.pick || c.length === n.pick) ? c : null; }
  if (n.type === 'num') { const v = $('num').value.trim(); return v === '' || isNaN(+v) ? null : +v; }
  if (n.type === 'order') return draft.length === n.opts.length ? [...draft] : null;
  return draft.mg ? { ...draft } : null;
}
const NEED = { one: 'Choose one to go on.', multi: 'Choose at least one to go on.', num: 'Enter a number to go on.', order: 'Tap every step to go on.', dose: 'Set a dose to go on.' };
const need = n => n.pick ? `Choose exactly ${n.pick} to go on.` : NEED[n.type];

// ---------- feedback ----------
const practice = ids => '../../questions/index.html#practice-' + [...new Set(ids)].join('-');
const link = ([, d,, , url], text) => `<a href="${d ? 'https://doi.org/' + d : url}" target="_blank" rel="noopener">${text}</a>`;
const cite = k => k.map(x => { const r = REFS[x]; return link(r, r[3] || r[0].split(/[ .]/)[0] + ' ' + r[0].match(/\b(19|20)\d\d\b/)[0]); }).join(', ');
const stop = t => /[.”?]$/.test(t) ? t : t + '.';
function answerText(d) {
  const { n, a, opts } = d;
  if (n.type === 'one') return opts[a][0];
  if (n.type === 'num') return `${a} ${n.unit}`;
  if (n.type === 'multi') return a.map(i => opts[i][0]).join('; ');
  if (n.type === 'order') return a.map(i => opts[i][0]).join(', then ');
  return `${a.d} ${a.mg} ${a.u}`;
}
function detail(d) {
  const { n, r, a, opts } = d; let h = '';
  if (n.type === 'multi') h = `<ul class="marks">${opts.map((o, i) => { const p = a.includes(i); return o[1] || p ? `<li class="${o[1] ? (p ? 'ok' : 'miss') : 'no'}"><b>${o[1] ? (p ? 'Right' : 'Missed') : 'Not this'}</b><span>${o[0]}. ${o[2]}</span></li>` : ''; }).join('')}</ul>`;
  if (n.type === 'one' && r.g < 2) { const b = opts.find(o => o[1] === 2); h = `<p><b>Better answer:</b> ${b[0]}</p>`; }
  return `${h}<h3>Why</h3><p>${n.why}</p><p class="small">Sources: ${cite(n.src)}</p>${r.g < 2 && QUIZ[n.id] ? `<p class="small"><a href="${practice(QUIZ[n.id])}">Practice ${QUIZ[n.id].length} quiz question${QUIZ[n.id].length > 1 ? 's' : ''} on this</a></p>` : ''}`;
}
function change(d) {
  const x = d.before.v, y = d.after.v, f = v => `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, c = [];
  if (f(x) !== f(y)) c.push(`Pressure ${f(x)}, now ${f(y)}`);
  if (x.icp != null && Math.round(x.icp) !== Math.round(y.icp)) c.push(`ICP ${x.icp}, now ${y.icp}`);
  if (x.icp != null && cppOf(x) !== cppOf(y)) c.push(`CPP ${cppOf(x)}, now ${cppOf(y)}`);
  if (Math.abs(x.spo2 - y.spo2) > 1) c.push(`SpO₂ ${x.spo2}%, now ${y.spo2}%`);
  if (Math.abs(x.hr - y.hr) > 3) c.push(`Heart rate ${x.hr}, now ${y.hr}`);
  if (x.pip != null && Math.abs(x.pip - y.pip) > 1) c.push(`Peak pressure ${x.pip}, now ${y.pip}`);
  if (x.vte != null && Math.abs(x.vte - y.vte) > 15) c.push(`Exhaled volume ${x.vte}, now ${y.vte} mL`);
  if (x.et !== y.et) c.push(`EtCO₂ ${x.et}, now ${y.et}`);
  return c.length ? `<p class="delta">${c.join('. ')}.</p>` : '';
}

// ---------- screens ----------
function render(focus) {
  cur = run(st.a); const s = cur.s;
  $('restart').hidden = !st.mode;
  if (!st.mode) { intro(); return tidy($('q')); }
  document.body.dataset.view = cur.n || st.fb ? 'case' : 'end';
  if (st.fb) {
    const d = cur.done[cur.done.length - 1], v = d.after, learn = st.mode === 'learn';
    head(d.n, v); show(v); chart(v);
    $('q').innerHTML = `<h1 id="qh" tabindex="-1">${d.n.title}</h1>
      <div class="fb g${learn ? d.r.g : 'x'}">${learn ? `<strong>${GRADE[d.r.g]}</strong>` : ''}<p>${learn ? d.r.say || '' : 'Your decision is recorded.'}</p>${change(d)}</div>
      <p class="small">You answered: ${stop(answerText(d))}</p>${learn ? detail(d) : '<p class="small">Explanations are held until the debrief.</p>'}
      <button class="go" data-do="next">${cur.n ? 'Next' : 'See the debrief'}</button>`;
  } else if (cur.n) {
    const n = cur.n; draft = null; head(n, s); show(s); chart(s);
    $('q').innerHTML = `<h1 id="qh" tabindex="-1">${n.title}</h1><div class="scene">${n.scene(s)}</div>${(n.ex ? n.ex(s) : []).map(k => `<div class="ex" data-ex="${k}">${exhibit(k, s)}</div>`).join('')}
      <form id="f"><fieldset class="qs"><legend>${n.q}</legend>${form(n, s)}</fieldset><p id="need" class="need" role="status"></p><button class="go">Commit</button></form>`;
    if (n.type === 'dose') doseUi();
  } else end();
  tidy($('q'));
  if (focus) { const h = $('qh'); h?.focus({ preventScroll: true }); $('q').scrollIntoView({ block: 'start' }); }
}
// keep a number and its unit on one line
function tidy(el) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const map = (m, a, b) => `${m}\u00a0(MAP\u00a0${Math.round((+a + 2 * b) / 3)})`;   // every pressure is shown with its MAP
  while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/(?<![\d./])(\d{2,3})\/(\d{2,3})(?![\d/])/g, map).replace(/(\d) (g|mg|mEq|mcg|mL|L|kg|cm|mm|ms|J|°C|°F|mmHg|cmH₂O|units|minutes|hours)(?!\w)/g, '$1\u00a0$2');
}
function head(n, s) {
  const i = cur.done.length + (st.fb ? 0 : 1), m = n.t + s.delay;
  $('stage').textContent = STAGES[n.st]; $('clock').textContent = m < 0 ? 'Before arrival' : `Minute ${m}`;
  $('prog').innerHTML = STAGES.map((x, k) => `<li class="${k < n.st ? 'was' : k === n.st ? 'is' : ''}"${k === n.st ? ' aria-current="step"' : ''}>${x}</li>`).join('');
  $('no').textContent = `Decision ${i}`;
}
function intro() {
  document.body.dataset.view = 'intro'; const s = newState(); show(s, true); chart(s);
  $('prog').innerHTML = STAGES.map(x => `<li>${x}</li>`).join(''); $('stage').textContent = ''; $('clock').textContent = 'Before arrival'; $('no').textContent = '';
  $('q').innerHTML = `<h1 id="qh" tabindex="-1">Brain injury and chest stab simulation</h1>
    <p class="lead">A 70-year-old man was hit on the head with a bat and stabbed once in the left chest. He is three minutes out, already intubated. Heart rate 96, pressure 148/82, SpO₂ 95%. His GCS was 7 before the tube.</p>
    <p>You run the anesthesia from the trauma bay through CT and craniotomy to the ICU. There are ${NODES.length} decisions on the chest, the ventilator, perfusion pressure and raised ICP. What you choose changes the monitor, how much the brain swells and whether he survives.</p>
    <div class="modes"><button class="go" data-mode="learn">Start with feedback after each decision</button><button class="go alt" data-mode="test">Start with feedback at the end</button></div>
    <p class="small">Have a calculator handy. Your place is saved in this browser. The patient is fictional and the tracings and scans are drawn by the program. The scoring has not been validated, so use it for teaching and not for grading.</p>`;
}
// MAP, ICP and CPP through the case. Decisions are evenly spaced, because the last hour holds only two of them.
function curveSvg() {
  const c = cur.s.curve, W = 640, H = 300, L = 44, top = 140, X = i => L + 8 + i / c.length * (W - L - 16), Y = p => 14 + (top - Math.min(p, top)) / top * (H - 46);
  const line = f => c.flatMap((x, i) => { const a = f(x.a), b = f(x.b); return a == null ? [] : [[X(i + 0.15), Y(a)], [X(i + 0.85), Y(b)]]; });
  const M = line(x => x.map), I = line(x => x.icp), C = line(x => x.icp == null ? null : x.map - x.icp);
  const y = [0, 20, 40, 60, 80, 100, 120].map(p => `<path d="M${L} ${Y(p)}H${W}" stroke="#d5e4d5"/>${p % 40 ? '' : `<text x="${L - 8}" y="${Y(p) + 6}" text-anchor="end" font-size="18" fill="#33443a">${p}</text>`}`).join('');
  const x = c.map((q, i) => [0, 7, 14, 21, 27].includes(i) ? `<text x="${X(i + 0.5)}" y="${H - 8}" text-anchor="middle" font-size="18" fill="#33443a">${i + 1}</text>` : '').join('');
  const lab = (p, t, k, dy = -9) => p.length ? `<text x="${p[0][0]}" y="${p[0][1] + dy}" font-size="18" font-weight="700" fill="${k}">${t}</text>` : '', draw = (p, k) => p.length ? `<path d="${path(p)}" fill="none" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>` : '';
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mean arterial pressure, intracranial pressure and cerebral perfusion pressure at each decision"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${L}" y="${Y(70)}" width="${W - L}" height="${Y(60) - Y(70)}" fill="#d9edc9"/><text x="${L + 6}" y="${Y(70) + 17}" font-size="16" fill="#195533">CPP goal 60 to 70</text>${y}${x}${draw(M, '#c4281a')}${draw(C, '#195533')}${draw(I, '#6b3fa0')}${lab(M, 'MAP', '#a5201a')}${lab(C, 'CPP', '#195533', 24)}${lab(I, 'ICP', '#6b3fa0')}</svg>`;
}
function results() {
  const by = {}; let got = 0; cur.done.forEach(d => { (by[d.n.sk] ??= [0, 0]); by[d.n.sk][0] += d.r.g; by[d.n.sk][1] += 2; got += d.r.g; });
  return { by, got, max: cur.done.length * 2 };
}
function end() {
  const s = cur.s, { by, got, max } = results(), n = g => cur.done.filter(d => d.r.g === g).length;
  show(s); chart(s); $('stage').textContent = 'Debrief'; $('no').textContent = ''; $('clock').textContent = `Ended at minute ${s.min}`;
  $('prog').innerHTML = STAGES.map(x => `<li class="was">${x}</li>`).join('');
  const o = outcome(s), missed = cur.done.filter(d => d.r.g < 2).flatMap(d => QUIZ[d.n.id] || []);
  const cost = cur.done.filter(d => (d.after.fl.harm || 0) > (d.before.fl.harm || 0));
  const story = ['He reached the ICU with the clot out, an ICP of 13 and both pupils brisk.', 'He reached the ICU with the clot out, but his ICP is 19 and the right pupil is still slow. Expect a longer ICU stay.',
    'He reached the ICU with the bone flap off, an ICP of 27 and a fixed right pupil. If he survives, severe disability is likely.', 'The swelling could not be controlled. Both pupils are fixed, and he died in the ICU the next day.'][o];
  const list = [...cur.done.map((d, i) => ({ d, i }))];
  $('q').innerHTML = `<h1 id="qh" tabindex="-1">Debrief</h1><p class="lead">${story} You had ${n(2)} strong decisions, ${n(1)} partly right and ${n(0)} missed.</p>
    <h2>What changed the outcome</h2>${cost.length ? `<p>These decisions put the injured brain at more risk:</p><ul>${cost.map(d => `<li>${d.n.title}</li>`).join('')}</ul>` : '<p>No decision lowered the pressure or oxygen reaching his brain.</p>'}<p class="small">Each of these adds to one running total that sets the swelling, the pupils and survival. It is a teaching rule written for this case and not a prediction for real patients.</p>
    ${missed.length ? `<p><a class="go" href="${practice(missed)}">Practice the quiz questions on what you missed</a></p>` : ''}
    <figure>${curveSvg()}<figcaption>MAP, ICP and CPP in mmHg at each of the 28 decisions. ICP and CPP start when the drain goes in, and the skull is open from decision 25 until closure. MAP reads about 11 lower from decision 16 because the transducer moves up to the ear.</figcaption></figure>
    <h2>By skill</h2><div class="bars">${Object.keys(SKILLS).filter(k => by[k]).map(k => `<div><span>${SKILLS[k]}</span><i><b style="width:${by[k][0] / by[k][1] * 100}%"></b></i><em>${by[k][0]} of ${by[k][1]}</em></div>`).join('')}</div>
    <h2>Every decision</h2><p class="small">Open one to read why. “Replay from here” takes you back to that point and clears what came after it.</p>
    ${list.map(({ d, i }) => `<details${d.r.g === 0 && i === list.find(x => x.d.r.g === 0)?.i ? ' open' : ''}><summary><span class="tag g${d.r.g}">${GRADE[d.r.g]}</span><span>${d.n.title.replace(/[“”]/g, '')}</span></summary><p><b>${d.n.q}</b></p><p>You answered: ${stop(answerText(d))}</p><p>${d.r.say || ''}</p>${detail(d)}<button class="plain" data-back="${i}">Replay from here</button></details>`).join('')}
    <h2>Talk these through</h2><ul><li>The airway pressure rose twice from the chest and once from a cough. How did you tell them apart?</li><li>What did you fix at the bedside before you reached for a drug?</li><li>When the pressure went to 198/96, what stopped you from treating it, or what made you treat it?</li><li>Where does your ICU level the arterial transducer, and do you say so at handoff?</li></ul>
    <div class="modes"><button class="go" data-do="copy">Copy my results</button><button class="go alt" data-do="again">Start over</button></div><p id="copied" class="small" role="status"></p>
    <h2>References</h2><ol class="refs">${Object.values(REFS).map(r => `<li>${r[0]} ${r[2] ? `PMID ${r[2]}. ` : ''}${link(r, r[1] ? 'DOI' : 'Link')}</li>`).join('')}</ol>`;
}
const copyText = () => { const { by, got, max } = results(); return `Brain injury and chest stab simulation, ${new Date().toLocaleDateString()}\n${st.mode === 'learn' ? 'Feedback after each decision' : 'Feedback at the end'}\nScore ${got} of ${max}. ${['ICP 13, pupils brisk.', 'ICP 19, right pupil slow.', 'ICP 27, right pupil fixed.', 'Died of brain swelling.'][outcome(cur.s)]}\n${Object.keys(SKILLS).filter(k => by[k]).map(k => `${SKILLS[k]}: ${by[k][0]} of ${by[k][1]}`).join('\n')}\n\n${cur.done.map((d, i) => `${i + 1}. ${d.n.title}: ${GRADE[d.r.g]}. ${answerText(d)}`).join('\n')}`; };

// ---------- events ----------
let armed = 0;
const reset = () => { st = { mode: null, a: [], fb: false }; cal = false; save(); render(true); };
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset;
  if (k.mode) { st = { mode: k.mode, a: [], fb: false }; save(); render(true); }
  if (k.do === 'next') { st.fb = false; cal = false; save(); render(true); }
  if (k.do === 'again') reset();
  if (k.back != null) { st.a = st.a.slice(0, +k.back); st.fb = false; save(); render(true); }
  if (k.do === 'cal') { cal = !cal; document.querySelectorAll('[data-ex^=ecg]').forEach(x => { x.innerHTML = exhibit(x.dataset.ex, cur.s); tidy(x); }); document.querySelector('[data-do=cal]')?.focus(); }
  if (k.seq != null) { const i = +k.seq, at = draft.indexOf(i); at < 0 ? draft.push(i) : draft.splice(at); document.querySelectorAll('[data-seq]').forEach(x => { const p = draft.indexOf(+x.dataset.seq); x.firstChild.textContent = p < 0 ? '' : p + 1; x.classList.toggle('on', p >= 0); }); }
  if (k.do === 'copy') { try { await navigator.clipboard.writeText(copyText()); $('copied').textContent = 'Copied. Paste it into an email or your portfolio.'; } catch { $('copied').innerHTML = '<textarea readonly rows="10" aria-label="Results"></textarea>'; $('copied').firstChild.value = copyText(); } }
  if (b.id === 'restart') { if (armed) { armed = 0; b.textContent = 'Restart'; reset(); } else { armed = setTimeout(() => { armed = 0; b.textContent = 'Restart'; }, 4000); b.textContent = 'Tap again to restart'; } }
  if (b.id === 'freeze') { mon.frozen = !mon.frozen; b.textContent = mon.frozen ? 'Run' : 'Freeze'; b.setAttribute('aria-pressed', mon.frozen); }
  if (b.id === 'snd') { if (sound) { sound.close(); sound = null; } else { try { sound = new AudioContext(); } catch {} } b.textContent = sound ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', !!sound); }
});
document.addEventListener('input', e => {
  if (cur?.n?.type === 'dose' && !st.fb) { if (e.target.name === 'd') { draft.d = e.target.value; $('dmg').value = 0; } doseUi(); }
  if ($('need')) $('need').textContent = '';
});
document.addEventListener('submit', e => {
  e.preventDefault(); const n = cur.n, a = read(n);
  if (a == null) { $('need').textContent = need(n); return; }
  st.a.push(a); st.fb = true; cal = false; save(); render(true);
});

function start(d) {
  let o = d?.st; if (!o) try { o = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (o?.mode && Array.isArray(o.a)) st = o;
  try { render(); } catch { st = { mode: null, a: [], fb: false }; render(); }
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
