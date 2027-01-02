{
const $ = i => document.getElementById(i), KEY = 'mh-sim-v1';
const GRADE = ['Missed', 'Partly', 'Strong'];
let st = { mode: null, a: [], fb: false };        // the whole session: mode, answers, whether feedback is showing
let cur, draft = null, sound = null, cal = false, live = null;

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const mon = new Monitor($('wave'), v => sound && beep(v));
window.claude?.hot?.snapshot?.(() => ({ st }));

function beep(v) {
  if (v.pea || !v.spo2) return;
  const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime;
  o.frequency.value = 480 + (v.spo2 - 80) * 18; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);
  o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 0.1);
}

// ---------- monitor numbers ----------
function numbers(v) {
  const map = Math.round((v.sbp + 2 * v.dbp) / 3), set = (i, t) => { $(i).textContent = t; };
  set('nHr', Math.round(v.hr)); set('nBp', `${Math.round(v.sbp)}/${Math.round(v.dbp)}`); set('nMap', `MAP ${map}`);
  set('lBp', v.art ? 'Arterial line' : 'Cuff pressure'); $('noArt').hidden = v.art; $('noEt').hidden = !!v.et;
  set('nSp', v.spo2 ? Math.round(v.spo2) : '--'); set('nEt', v.et ? Math.round(v.et) : '--');
  set('nT', v.temp ? v.temp.toFixed(1) + ' °C' : 'Not measured'); set('nRr', v.vent);
  const al = v.pea ? 'Check the patient' : v.sbp < 65 ? 'Pressure critically low' : v.sbp < 90 ? 'Pressure low' : v.et && v.et < 25 ? 'EtCO₂ low' : '';
  $('alarm').textContent = al; $('alarm').hidden = !al;
}
function show(v, now) { live = v; mon.set(v, now); numbers(v); }

// ---------- exhibits ----------
const row = (n, v, ref, off) => `<tr${off ? ' class="off"' : ''}><td>${n}</td><td><b>${v}</b>${off ? ' <span class="flag">' + off + '</span>' : ''}</td><td>${ref}</td></tr>`;
const hl = (v, lo, hi) => v < lo ? 'low' : v > hi ? 'high' : '';
function gasTable(g) {
  const R = [['pH', g.ph.toFixed(2), '7.35 to 7.45', hl(g.ph, 7.35, 7.45)], ['PaCO₂, mmHg', g.pco2, '35 to 45', hl(g.pco2, 35, 45)], ['PaO₂, mmHg', g.po2, 'On ' + (g.n === 1 ? 'mask' : 'FiO₂ ' + (g.n === 2 ? '1.0' : '0.5')), ''],
    ['Bicarbonate, mmol/L', g.hco3.toFixed(1), '22 to 26', hl(g.hco3, 22, 26)], ['Base deficit', g.bd, 'Under 2', g.bd > 2 ? 'high' : ''], ['Lactate, mmol/L', g.lac.toFixed(1), 'Under 2', g.lac > 2 ? 'high' : ''],
    ['Hemoglobin, g/dL', g.hb.toFixed(1), '12 to 17', hl(g.hb, 12, 17)], ['Ionized calcium, mmol/L', g.ica.toFixed(2), '1.10 to 1.30', hl(g.ica, 1.1, 1.3)], ['Potassium, mmol/L', g.k.toFixed(1), '3.5 to 5.0', hl(g.k, 3.5, 5)],
    ['Sodium, mmol/L', g.na, '135 to 145', ''], ['Glucose, mg/dL', g.glu, '70 to 180', hl(g.glu, 70, 180)]];
  return `<table><caption>Arterial blood gas ${g.n}. ${g.when}</caption><thead><tr><th>Test</th><th>Result</th><th>Normal</th></tr></thead><tbody>${R.map(r => row(...r)).join('')}</tbody></table>`;
}
function tegBlock(z, l) {
  const R = [['ACT, s', z.act, 'Over 128', z.act > 128], ['K, min', z.k.toFixed(1), 'Over 2.5', z.k > 2.5], ['Angle, °', z.ang, 'Under 65', z.ang < 65], ['MA, mm', z.ma, 'Under 55', z.ma < 55], ['LY30, %', z.ly.toFixed(1), 'Over 3', z.ly > 3]];
  return `<figure>${tegSvg(z)}<figcaption>Rapid TEG, ${z.n.toLowerCase()}. The dashed line is a normal study. Drawn from the numbers, not a patient recording.</figcaption></figure>
  <table><thead><tr><th>Rapid TEG</th><th>Result</th><th>Treat if</th></tr></thead><tbody>${R.map(r => row(r[0], r[1], r[2], r[3] ? (r[2][0] === 'O' ? 'high' : 'low') : '')).join('')}</tbody></table>
  <p class="small">INR ${l.inr}. Fibrinogen ${l.fib} mg/dL. Platelets ${l.plt} ×10⁹/L.</p>`;
}
const counts = b => `<dl class="count">${[['Red cells', b.r], ['Plasma', b.p], ['Platelets', b.l], ['Cryo units', b.c]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function exhibit(k, s) {
  const last = a => a[a.length - 1], v = s.v;
  if (k === 'ecg') return `<figure>${ecgStrip(v, cal)}<figcaption>Lead II, 25 mm/s, 10 mm/mV. One small box is 40 ms. ${cal ? `<b>Rate ${v.hr}. R to R ${Math.round(60000 / v.hr)} ms. QT ${v.qt} ms.</b>` : ''}</figcaption><button class="plain" data-do="cal">${cal ? 'Hide calipers' : 'Measure with calipers'}</button></figure>`;
  if (k === 'ecgOld') { const o = { hr: 132, qt: 270 }; return `<figure>${ecgStrip(o, cal)}<figcaption>For comparison, the strip from the trauma bay.${cal ? ' <b>Rate 132. R to R 455 ms. QT 270 ms.</b>' : ''}</figcaption></figure>`; }
  if (k === 'art') return `<figure>${artStrip({ hr: 136, dbp: 50, ppMax: 40, ppMin: 30, vent: 16, marks: true })}<figcaption>Radial arterial line, 8 seconds, mmHg. A is the largest beat and B the smallest.</figcaption></figure>`;
  if (k === 'art2') return `<figure>${artStrip({ hr: v.hr, dbp: v.dbp, ppMax: (v.sbp - v.dbp) * (1 + v.ppv / 200), ppMin: (v.sbp - v.dbp) * (1 - v.ppv / 200), vent: v.vent })}<figcaption>Radial arterial line now, 8 seconds, mmHg. Pulse pressure variation is ${v.ppv}%.</figcaption></figure>`;
  if (k === 'gas') return gasTable(last(s.gases));
  if (k === 'teg') return tegBlock(last(s.tegs), s.labs);
  if (k === 'count') return counts(s.b);
  if (k === 'trend') return trend(s);
}
function trend(s) {
  const g = s.gases, f = (n, k, d) => `<tr><td>${n}</td>${g.map(x => `<td>${x[k].toFixed(d)}</td>`).join('')}</tr>`;
  return `<table class="num"><caption>Blood gases so far</caption><thead><tr><th>Test</th>${g.map(x => `<th>Gas ${x.n}</th>`).join('')}</tr></thead><tbody>${f('pH', 'ph', 2)}${f('PaCO₂', 'pco2', 0)}${f('Base deficit', 'bd', 0)}${f('Lactate', 'lac', 1)}${f('Hemoglobin', 'hb', 1)}${f('Potassium', 'k', 1)}${f('Ionized calcium', 'ica', 2)}</tbody></table>`;
}

// ---------- chart panel ----------
function chart(s) {
  const t = s.tegs;
  $('chart').innerHTML = `<h2>Chart</h2><h3>Products given</h3>${counts(s.b)}
    ${s.gases.length ? trend(s) : '<p class="small">No results yet. Gases, TEG and labs collect here as they come back.</p>'}
    ${t.length ? `<table class="num"><caption>Rapid TEG</caption><thead><tr><th>Value</th>${t.map(x => `<th>${x.n}</th>`).join('')}</tr></thead><tbody>${[['ACT, s', 'act'], ['K, min', 'k'], ['Angle, °', 'ang'], ['MA, mm', 'ma'], ['LY30, %', 'ly']].map(([n, k]) => `<tr><td>${n}</td>${t.map(x => `<td>${x[k]}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    <p class="small">Morgan Reyes, 41 years, 80 kg, 178 cm. Healthy, no medicines, no allergies. Fictional patient.</p>`;
}

// ---------- questions ----------
function form(n, s) {
  const o = typeof n.opts === 'function' ? n.opts(s) : n.opts;
  if (n.type === 'one' || n.type === 'multi') {
    const t = n.type === 'one' ? 'radio' : 'checkbox';
    return o.map((x, i) => `<label class="opt"><input type="${t}" name="o" id="o${i}" value="${i}"><span>${x[0]}</span></label>`).join('');
  }
  if (n.type === 'num') return `<label class="numin" for="num">Your answer <input id="num" type="number" inputmode="decimal" step="any" autocomplete="off"> <span>${n.unit}</span></label>${n.help ? `<p class="small">${n.help}</p>` : ''}`;
  if (n.type === 'order') { draft = []; return `<div class="seq">${o.map((x, i) => `<button type="button" class="opt" data-seq="${i}"><i></i><span>${x[0]}</span></button>`).join('')}</div>`; }
  draft = { d: 'ketamine', mg: 0, p: 'rocuronium', pm: 0 };
  const pick = (name, list, k) => `<fieldset class="dose"><legend>${name}</legend>${list.map(x => `<label class="pill"><input type="radio" name="${k}" id="${k}-${x}" value="${x}"${draft[k] === x ? ' checked' : ''}><span>${x[0].toUpperCase() + x.slice(1)}</span></label>`).join('')}
    <label class="slide" for="${k}mg"><output id="${k}out">0 mg</output><input type="range" id="${k}mg" min="0" value="0"></label></fieldset>`;
  return pick('Sedative', ['ketamine', 'etomidate', 'propofol'], 'd') + pick('Paralytic', ['rocuronium', 'succinylcholine'], 'p');
}
const RANGE = { ketamine: [160, 10], etomidate: [30, 2], propofol: [200, 10], rocuronium: [128, 8], succinylcholine: [160, 10] };
function doseUi() {
  for (const [k, m] of [['d', 'mg'], ['p', 'pm']]) {
    const e = $(k + 'mg'), [max, step] = RANGE[draft[k]]; e.max = max; e.step = step; draft[m] = Math.min(+e.value, max);
    const kg = draft[m] / 80; $(k + 'out').textContent = `${draft[m]} mg, ${kg.toFixed(2)} mg/kg`;
  }
}
function read(n) {
  if (n.type === 'one') { const c = document.querySelector('[name=o]:checked'); return c ? +c.value : null; }
  if (n.type === 'multi') { const c = [...document.querySelectorAll('[name=o]:checked')].map(x => +x.value); return c.length && (!n.pick || c.length === n.pick) ? c : null; }
  if (n.type === 'num') { const v = $('num').value.trim(); return v === '' || isNaN(+v) ? null : +v; }
  if (n.type === 'order') return draft.length === n.opts.length ? [...draft] : null;
  return draft.mg && draft.pm ? { ...draft } : null;
}
const NEED = { one: 'Choose one to go on.', multi: 'Choose at least one to go on.', num: 'Enter a number to go on.', order: 'Tap every step to go on.', dose: 'Set a dose for both drugs to go on.' };
const need = n => n.pick ? `Choose exactly ${n.pick} to go on.` : NEED[n.type];

// ---------- feedback ----------
const practice = ids => '../../questions/index.html#practice-' + [...new Set(ids)].join('-');
const cite = k => k.map(x => { const [t, d] = REFS[x], m = t.match(/^(.*?)[ ,.](?:.*?)(\d{4})/), n = t.split(/[ .]/)[0] + ' ' + (t.match(/\b(19|20)\d\d\b/) || [''])[0]; return d ? `<a href="https://doi.org/${d}" target="_blank" rel="noopener">${n}</a>` : n; }).join(', ');
const stop = t => /[.”?]$/.test(t) ? t : t + '.';
function answerText(d) {
  const { n, a, opts } = d;
  if (n.type === 'one') return opts[a][0];
  if (n.type === 'num') return `${a} ${n.unit}`;
  if (n.type === 'multi') return a.map(i => opts[i][0]).join('; ');
  if (n.type === 'order') return a.map(i => opts[i][0]).join(', then ');
  return `${a.d} ${a.mg} mg and ${a.p} ${a.pm} mg`;
}
function detail(d) {
  const { n, r, a, opts } = d; let h = '';
  if (n.type === 'multi') h = `<ul class="marks">${opts.map((o, i) => { const p = a.includes(i); return o[1] || p ? `<li class="${o[1] ? (p ? 'ok' : 'miss') : 'no'}"><b>${o[1] ? (p ? 'Right' : 'Missed') : 'Not this'}</b><span>${o[0]}. ${o[2]}</span></li>` : ''; }).join('')}</ul>`;
  if (n.type === 'one' && r.g < 2) { const b = opts.find(o => o[1] === 2); h = `<p><b>Better answer:</b> ${b[0]}</p>`; }
  return `${h}<h3>Why</h3><p>${typeof n.why === 'function' ? n.why(d.before) : n.why}</p><p class="small">Sources: ${cite(n.src)}</p>${r.g < 2 && QUIZ[n.id] ? `<p class="small"><a href="${practice(QUIZ[n.id])}">Practice ${QUIZ[n.id].length} quiz question${QUIZ[n.id].length > 1 ? 's' : ''} on this</a></p>` : ''}`;
}
function change(d) {
  const x = d.before.v, y = d.after.v, f = v => `${Math.round(v.sbp)}/${Math.round(v.dbp)}`, c = [];
  if (f(x) !== f(y)) c.push(`Pressure ${f(x)}, now ${f(y)}`);
  if (Math.abs(x.hr - y.hr) > 3) c.push(`Heart rate ${x.hr}, now ${y.hr}`);
  if (y.et && x.et !== y.et) c.push(`EtCO₂ ${x.et || 'off'}, now ${y.et}`);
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
    head(d.n, v); show(v.v); chart(v);
    $('q').innerHTML = `<h1 id="qh" tabindex="-1">${d.n.title}</h1>
      <div class="fb g${learn ? d.r.g : 'x'}">${learn ? `<strong>${GRADE[d.r.g]}</strong>` : ''}<p>${learn ? d.r.say || '' : 'Your decision is recorded.'}</p>${change(d)}</div>
      <p class="small">You answered: ${stop(answerText(d))}</p>${learn ? detail(d) : '<p class="small">Explanations are held until the debrief.</p>'}
      <button class="go" data-do="next">${cur.n ? 'Next' : 'See the debrief'}</button>`;
  } else if (cur.n) {
    const n = cur.n; draft = null; head(n, s); show(s.v); chart(s);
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
  while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/(?<![\d./])(\d{2,3})\/(\d{2})(?![\d/])/g, map).replace(/(\d) (g|mg|mEq|mcg|mL|L|kg|cm|ms|J|°C|°F|mmHg|units|minutes|hours)(?!\w)/g, '$1\u00a0$2');
}
function head(n, s) {
  const i = cur.done.length + (st.fb ? 0 : 1), m = n.t + s.delay;
  $('stage').textContent = STAGES[n.st]; $('clock').textContent = m < 0 ? 'Before arrival' : `Minute ${m}`;
  $('prog').innerHTML = STAGES.map((x, k) => `<li class="${k < n.st ? 'was' : k === n.st ? 'is' : ''}"${k === n.st ? ' aria-current="step"' : ''}>${x}</li>`).join('');
  $('no').textContent = `Decision ${i}`;
}
function intro() {
  document.body.dataset.view = 'intro'; const s = newState(); show(s.v, true); chart(s);
  $('prog').innerHTML = STAGES.map(x => `<li>${x}</li>`).join(''); $('stage').textContent = ''; $('clock').textContent = 'Before arrival'; $('no').textContent = '';
  $('q').innerHTML = `<h1 id="qh" tabindex="-1">Massive hemorrhage simulation</h1>
    <p class="lead">A 41-year-old motorcyclist was hit by a car 35 minutes ago and is five minutes out by helicopter. Heart rate 128, pressure 86/54, GCS 14 and asking the same question over and over. The pelvis is open with a binder on.</p>
    <p>You run the anesthesia from the trauma bay to the ICU. There are 21 decisions, plus one more if the patient arrests. What you choose changes the monitor, the blood used, the later results and whether the patient lives.</p>
    <div class="modes"><button class="go" data-mode="learn">Start with feedback after each decision</button><button class="go alt" data-mode="test">Start with feedback at the end</button></div>
    <p class="small">Have a calculator handy. Your place is saved in this browser. The patient is fictional and the tracings are drawn by the program. The scoring has not been validated, so use it for teaching and not for grading.</p>`;
}
function curveSvg() {
  const c = cur.s.curve, W = 640, H = 230, t0 = -3, t1 = Math.max(...c.map(x => x.t)) + 2, X = t => 44 + (t - t0) / (t1 - t0) * (W - 56), Y = p => 14 + (130 - p) / 130 * (H - 44);
  const pts = [], mp = []; let p0 = -9; c.forEach(x => { const t = Math.max(x.t, p0 + 0.8); p0 = t; pts.push([X(t - 0.35), Y(x.low)], [X(t), Y(x.sbp)]); mp.push([X(t - 0.35), Y(x.mlow)], [X(t), Y(x.map)]); });
  const lab = (p, t, c) => `<text x="${p[0]}" y="${p[1] - 8}" font-size="18" font-weight="700" fill="${c}">${t}</text>`;
  const y = [0, 40, 80, 120].map(p => `<path d="M44 ${Y(p)}H${W}" stroke="#d5e4d5"/><text x="36" y="${Y(p) + 6}" text-anchor="end" font-size="18" fill="#33443a">${p}</text>`).join('');
  const x = [0, 5, 10, 15, 20, 25, 30].filter(t => t < t1).map(t => `<text x="${X(t)}" y="${H - 6}" text-anchor="middle" font-size="18" fill="#33443a">${t}</text>`).join('');
  return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Systolic and mean arterial pressure through the case">${y}${x}<path d="M44 ${Y(110)}H${W}" stroke="#195533" stroke-width="2" stroke-dasharray="6 6"/><text x="52" y="${Y(110) - 7}" font-size="18" fill="#195533">Systolic target 110</text><path d="${path(pts)}" fill="none" stroke="#c4281a" stroke-width="3" stroke-linejoin="round"/><path d="${path(mp)}" fill="none" stroke="#0d6670" stroke-width="3" stroke-linejoin="round"/>${lab(pts[0], 'Systolic', '#a5201a')}${lab(mp[0], 'MAP', '#0d6670')}</svg>`;
}
function results() {
  const by = {}; let got = 0; cur.done.forEach(d => { (by[d.n.sk] ??= [0, 0]); by[d.n.sk][0] += d.r.g; by[d.n.sk][1] += 2; got += d.r.g; });
  return { by, got, max: cur.done.length * 2 };
}
function end() {
  const s = cur.s, { by, got, max } = results(), n = g => cur.done.filter(d => d.r.g === g).length;
  show(s.v); chart(s); $('stage').textContent = 'Debrief'; $('no').textContent = ''; $('clock').textContent = `Ended at minute ${s.min}`;
  $('prog').innerHTML = STAGES.map(x => `<li class="was">${x}</li>`).join('');
  const o = outcome(s), cost = costs(s), missed = cur.done.filter(d => d.r.g < 2).flatMap(d => QUIZ[d.n.id] || []);
  const arr = s.fl.arrests ? `The patient lost a pulse ${s.fl.arrests > 1 ? 'twice' : 'once'}. ` : 'The patient never lost a pulse. ';
  const story = [arr + 'They reached the ICU packed, warming and making clot.', arr + 'They survived, but reached the ICU colder and more acidotic than they needed to be, and needed extra blood.',
    arr + 'They reached the ICU alive but still bleeding, on norepinephrine. Expect a return to the OR tonight, with a high risk of ARDS and organ failure.', `The patient died in the operating room at minute ${s.min}.`][o];
  const list = [...cur.done.map((d, i) => ({ d, i }))];
  $('q').innerHTML = `<h1 id="qh" tabindex="-1">Debrief</h1><p class="lead">${story} You had ${n(2)} strong decisions, ${n(1)} partly right and ${n(0)} missed.</p>
    <h2>What changed the outcome</h2><p>${s.fl.dead ? `The patient had received ${s.b.r} units of red cells when the heart stopped for good.` : `Red cells given: <b>${s.b.r}</b>. With every decision right it is 16.`}</p>${cost.length ? `<ul>${cost.map(x => `<li>${x}.</li>`).join('')}</ul>` : '<p>No decision cost the patient blood or time.</p>'}<p class="small">Each of these adds to one running total that sets the blood used, the later results and survival. It is a teaching rule written for this case and not a prediction for real patients.</p>
    ${missed.length ? `<p><a class="go" href="${practice(missed)}">Practice the quiz questions on what you missed</a></p>` : ''}
    <figure>${curveSvg()}<figcaption>Systolic pressure and MAP in mmHg against minutes since arrival. Dips are the hemorrhage and the choices that made it worse.</figcaption></figure>
    <h2>By skill</h2><div class="bars">${Object.keys(SKILLS).filter(k => by[k]).map(k => `<div><span>${SKILLS[k]}</span><i><b style="width:${by[k][0] / by[k][1] * 100}%"></b></i><em>${by[k][0]} of ${by[k][1]}</em></div>`).join('')}</div>
    <h2>Every decision</h2><p class="small">Open one to read why. “Replay from here” takes you back to that point and clears what came after it.</p>
    ${list.map(({ d, i }) => `<details${d.r.g === 0 && i === list.find(x => x.d.r.g === 0)?.i ? ' open' : ''}><summary><span class="tag g${d.r.g}">${GRADE[d.r.g]}</span><span>${d.n.title.replace(/[“”]/g, '')}</span></summary><p><b>${d.n.q}</b></p><p>You answered: ${stop(answerText(d))}</p><p>${d.r.say || ''}</p>${detail(d)}<button class="plain" data-back="${i}">Replay from here</button></details>`).join('')}
    ${o === 3 ? '<p>The case stopped early, so later decisions are not scored. Replay from any point above to try for a different result.</p>' : ''}
    <h2>Talk these through</h2><ul><li>What were you weighing when you decided on blood?</li><li>When the pressure fell, what was on your list before you acted?</li><li>What did you say to the surgeon, and what would you say next time?</li><li>What will you do differently on your next trauma call?</li></ul>
    <div class="modes"><button class="go" data-do="copy">Copy my results</button><button class="go alt" data-do="again">Start over</button></div><p id="copied" class="small" role="status"></p>
    <h2>References</h2><ol class="refs">${Object.values(REFS).map(([t, d, p]) => `<li>${t} ${p ? `PMID ${p}. <a href="https://doi.org/${d}" target="_blank" rel="noopener">DOI</a>` : ''}</li>`).join('')}</ol>`;
}
const copyText = () => { const { by, got, max } = results(); return `Massive hemorrhage simulation, ${new Date().toLocaleDateString()}\n${st.mode === 'learn' ? 'Feedback after each decision' : 'Feedback at the end'}\nScore ${got} of ${max}. ${['Reached the ICU stable.', 'Survived with avoidable blood loss.', 'Reached the ICU still bleeding.', 'Died in the OR.'][outcome(cur.s)]} Red cells given: ${cur.s.b.r}.\n${Object.keys(SKILLS).filter(k => by[k]).map(k => `${SKILLS[k]}: ${by[k][0]} of ${by[k][1]}`).join('\n')}\n\n${cur.done.map((d, i) => `${i + 1}. ${d.n.title}: ${GRADE[d.r.g]}. ${answerText(d)}`).join('\n')}`; };

// ---------- events ----------
let armed = 0;
const reset = () => { st = { mode: null, a: [], fb: false }; cal = false; save(); render(true); };
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset;
  if (k.mode) { st = { mode: k.mode, a: [], fb: false }; save(); render(true); }
  if (k.do === 'next') { st.fb = false; cal = false; save(); render(true); }
  if (k.do === 'again') reset();
  if (k.back != null) { st.a = st.a.slice(0, +k.back); st.fb = false; save(); render(true); }
  if (k.do === 'cal') { cal = !cal; document.querySelectorAll('[data-ex^=ecg]').forEach(x => { x.innerHTML = exhibit(x.dataset.ex, cur.s); }); document.querySelector('[data-do=cal]')?.focus(); }
  if (k.seq != null) { const i = +k.seq, at = draft.indexOf(i); at < 0 ? draft.push(i) : draft.splice(at); document.querySelectorAll('[data-seq]').forEach(x => { const p = draft.indexOf(+x.dataset.seq); x.firstChild.textContent = p < 0 ? '' : p + 1; x.classList.toggle('on', p >= 0); }); }
  if (k.do === 'copy') { try { await navigator.clipboard.writeText(copyText()); $('copied').textContent = 'Copied. Paste it into an email or your portfolio.'; } catch { $('copied').innerHTML = '<textarea readonly rows="10" aria-label="Results"></textarea>'; $('copied').firstChild.value = copyText(); } }
  if (b.id === 'restart') { if (armed) { armed = 0; b.textContent = 'Restart'; reset(); } else { armed = setTimeout(() => { armed = 0; b.textContent = 'Restart'; }, 4000); b.textContent = 'Tap again to restart'; } }
  if (b.id === 'freeze') { mon.frozen = !mon.frozen; b.textContent = mon.frozen ? 'Run' : 'Freeze'; b.setAttribute('aria-pressed', mon.frozen); }
  if (b.id === 'snd') { if (sound) { sound.close(); sound = null; } else { try { sound = new AudioContext(); } catch {} } b.textContent = sound ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', !!sound); }
});
document.addEventListener('input', e => {
  if (cur?.n?.type === 'dose' && !st.fb) { if (e.target.name === 'd' || e.target.name === 'p') { draft[e.target.name] = e.target.value; $(e.target.name + 'mg').value = 0; } doseUi(); }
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
