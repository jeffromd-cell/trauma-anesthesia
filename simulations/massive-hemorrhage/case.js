// The case: references, decision points and what each choice does to the patient.
// To update a dose, a number or a source, edit this file. Nothing clinical lives in app.js.
const REFS = {
  simmons: ['Simmons JW, Powell MF. Acute traumatic coagulopathy. Br J Anaesth 2016;117(S3):iii31-43.', '10.1093/bja/aew328', '27940454'],
  lagrone: ['LaGrone LN, et al. AAST/ACS-COT protocol for damage-control resuscitation. J Trauma Acute Care Surg 2024;96:510-20.', '10.1097/TA.0000000000004088', '37697470'],
  lammers: ['Lammers DT, Holcomb JB. Damage control resuscitation in adult trauma patients. J Trauma Acute Care Surg 2023;95:464-71.', '10.1097/TA.0000000000004103', '37735778'],
  buzzard: ['Buzzard L, Schreiber M. Trauma-induced coagulopathy. J Trauma Acute Care Surg 2024;96:179-85.', '10.1097/TA.0000000000004170', '37828662'],
  brill: ['Brill JB, et al. TEG and ROTEM in trauma. Shock 2021;56(1S):52-61.', '10.1097/SHK.0000000000001686', '33769424'],
  wray: ['Wray JP, et al. The diamond of death. Am J Emerg Med 2021;41:104-9.', '10.1016/j.ajem.2020.12.065', '33421674'],
  brown: ['Brown CVR, et al. WTA airway management algorithm. Trauma Surg Acute Care Open 2020;5:e000539.', '10.1136/tsaco-2020-000539', '33083558'],
  tobin: ['Tobin JM, et al. A checklist for trauma and emergency anesthesia. Anesth Analg 2013;117:1178-84.', '10.1213/ANE.0b013e3182a44d3e', '24108256'],
  carney: ['Carney N, et al. Guidelines for severe traumatic brain injury, 4th edition. Neurosurgery 2017.', '10.1227/NEU.0000000000001432', '27654000'],
  crash2: ['CRASH-2 collaborators. Early treatment with tranexamic acid. Lancet 2011;377:1096-101.', '10.1016/S0140-6736(11)60278-X', '21439633'],
  casey: ['Casey JD, et al. Ketamine or etomidate for intubation. N Engl J Med 2026;394:1608-20.', '10.1056/NEJMoa2511420', '41369227'],
  proppr: ['Holcomb JB, et al. PROPPR. JAMA 2015;313:471-82.', '10.1001/jama.2015.12', '25647203'],
  avert: ['Sims CA, et al. AVERT-Shock. JAMA Surg 2019;154:994-1003.', '10.1001/jamasurg.2019.2884', '31461138'],
  cryo: ['Davenport R, et al. CRYOSTAT-2. JAMA 2023;330:1882-91.', '10.1001/jama.2023.21019', '37824155'],
  procoag: ['Bouzat P, et al. PROCOAG. JAMA 2023;329:1367-75.', '10.1001/jama.2023.4080', '36942533'],
  elshafy: ['El-Shafy IA, et al. Closed-loop communication and trauma task time. J Surg Educ 2018;75:58-64.', '10.1016/j.jsurg.2017.06.025', '28780315'],
  joseph: ['Joseph B, et al. The Revised Assessment of Bleeding and Transfusion (RABT) score. World J Surg 2018;42:3560-7.', '10.1007/s00268-018-4674-y', '29785693'],
  albert: ['Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med 1967;66:312-22.', '10.7326/0003-4819-66-2-312', '6016545'],
  cann: ['Cannesson M, et al. Pulse pressure variation and fluid responsiveness, a gray zone approach. Anesthesiology 2011;115:231-41.', '10.1097/ALN.0b013e318225b80a', '21705869'],
  tyb: ['Tyburski JG, et al. End-tidal CO2-arterial CO2 differences in trauma surgery. J Trauma 2003;55:892-6.', '10.1097/01.TA.0000097827.51916.7E', '14608162'],
  dubin: ['Dubin A, et al. End-tidal CO2 pressure determinants during hemorrhagic shock. Intensive Care Med 2000;26:1619-23.', '10.1007/s001340000669', '11193267'],
  carenzo: ['Carenzo L, et al. Contemporary management of traumatic cardiac arrest and peri-arrest states. J Anesth Analg Crit Care 2024;4:66.', '10.1186/s44158-024-00197-9', '39327636'],
  crash3: ['CRASH-3 collaborators. Tranexamic acid in acute traumatic brain injury. Lancet 2019;394:1713-23.', '10.1016/S0140-6736(19)32233-0', '31623894'],
  egan: ['Egan ED, Johnson KB. Hemorrhagic shock and intravenous anesthetics. Anesth Analg 2020;130:1320-30.', '10.1213/ANE.0000000000004654', '32149755'],
  keep: ['Smischney NJ, et al. KEEP PACE, ketamine/propofol or reduced-dose etomidate for intubation. J Trauma Acute Care Surg 2019;87:883-91.', '10.1097/TA.0000000000002448', '31335755'],
  kang: ['Kang BH, Sohn HM. Trauma anesthesia for severe hemorrhage. Korean J Anesthesiol 2026;79:42-55.', '10.4097/kja.25734', '41243767']
};
const STAGES = ['Trauma bay', 'Induction', 'Hemorrhage', 'Coagulopathy', 'Recovery'];
const SKILLS = { rec: 'Recognizing shock', res: 'Resuscitation', air: 'Airway and induction', mon: 'EKG and arterial line', lab: 'Gases and TEG', com: 'Communication' };

const bp = (s, a, b, hr, o) => Object.assign(s.v, { sbp: a, dbp: b }, hr ? { hr } : {}, o || {});
const newState = () => ({
  fl: {}, delay: 0, gases: [], tegs: [], labs: null, log: [], curve: [], b: { r: 0, p: 0, l: 0, c: 0 },
  v: { hr: 128, sbp: 86, dbp: 54, spo2: 95, vent: 28, et: null, temp: null, qt: 270, ppv: 8, perf: 0.55, art: false, pea: false }
});
// Blood gases. Bicarbonate is calculated from pH and PCO2, so the numbers always agree.
function gas(n, when, ph, pco2, o) {
  const hco3 = 24 * pco2 / 10 ** (9 - ph);
  return { n, when, ph, pco2, hco3: +hco3.toFixed(1), ...o };
}

// ---- what earlier decisions cost ----
// Each mistake adds to one running total, in extra red cell units. The total sets the blood used, the later vital
// signs, gases and TEG, and the outcome. The weights and cutoffs are teaching rules for this case, not a validated model.
// The best path adds nothing, so it matches the facilitator guide.
const load = s => { const f = s.fl; return Math.min(6, s.delay * 0.6) + (f.cryst ? 2 : 0) + (f.noTxa ? 2 : 0) + (f.pressor ? 2 : 0) + (f.cold ? 2 : 0) + (f.arrests || 0) * 4 + (f.noPack ? 3 : 0) + (f.caLate ? 2 : 0) + (f.ratio ? 2 : 0) + (f.tegMiss || 0) * 2 + (f.late ? 3 : 0); };
const sev = s => Math.min(1, load(s) / 24), extra = s => Math.round(load(s));
const mix = (good, bad, k) => good + (bad - good) * k;
const bdOf = (ph, pco2) => Math.max(0, Math.round(-0.93 * (24 * pco2 / 10 ** (9 - ph) - 24.4 + 14.8 * (ph - 7.4))));
const DEATH = 20;                                    // at this total the bleeding cannot be stopped
const outcome = s => s.fl.dead ? 3 : load(s) < 4 ? 0 : load(s) < 12 ? 1 : 2;
const costs = s => { const f = s.fl, d = Math.round(s.delay); return [
  [d > 0, `Blood or surgery was held up by about ${d} minute${d > 1 ? 's' : ''}`], [f.cryst, 'Saline was used in place of blood'], [f.noTxa, 'TXA was not ordered on arrival'],
  [f.cold, 'The room and the patient were not warmed early'], [f.pressor, 'A vasopressor was used in place of volume'], [f.noPack, 'The surgeon was not asked to pack when the pressure fell'],
  [f.caLate, 'Low calcium was missed on the strip'], [f.ratio, 'The plasma count was wrong, so plasma fell behind'], [f.tegMiss, 'The TEG was not fully treated'],
  [f.late, 'The operation went on after it should have stopped'], [f.arrests, `The patient arrested ${f.arrests > 1 ? f.arrests + ' times' : 'once'}`]].filter(x => x[0]).map(x => x[1]); };
const died = s => { s.fl.dead = 1; bp(s, 11, 9, 34, { pea: true, et: 5, perf: 0.01, spo2: null }); };

const NODES = [
/* ---------------- 1. TRAUMA BAY ---------------- */
{ id: 'prep', st: 0, t: -2, sk: 'res', type: 'multi', pick: 4,
  title: 'Two minutes before the doors open',
  scene: () => `<p>The helicopter is on approach. You have one junior resident, an anesthesia technician and a circulating nurse. The rapid infuser is not primed and the room is 68 °F.</p>`,
  q: 'Pick the four jobs that matter most right now.',
  opts: [
    ['Hang 2 L of warm saline as the first fluid', 0, 'Crystalloid dilutes clotting factors and cools the patient. Blood is what is missing.'],
    ['Say who leads and who has airway, lines and blood', 1, 'Everyone starts with a job, so nothing waits for a volunteer.'],
    ['Prime the rapid infuser with blood tubing and call for the quick pack', 1, 'Two red cells and two plasma can be running within minutes of arrival.'],
    ['Draw up propofol 160 mg', 0, 'A full dose of propofol can take away the last of the pressure.'],
    ['Turn the room up and plug in the forced-air warmer', 1, 'Heat lost now is hard to get back once the belly is open.'],
    ['Have TXA, calcium and a reduced induction dose ready', 1, 'All three are needed early and none should wait for someone to find them.'],
    ['Wait for a crossmatch so only matched blood is used', 0, 'Emergency-release blood is the right product until the type is back.']],
  fx: (s, r) => { s.fl.warm = r.picked.includes(4) ? 1 : 0; },
  after: (s, r) => r.g === 2 ? 'The room is ready and everybody knows their job.' : 'The doors open before the room is quite ready.',
  why: 'Tobin’s checklist has the room warm, the lines and infuser set up and blood available before the patient arrives. The first ten minutes go faster when the jobs are given out before anyone is busy.', src: ['tobin', 'lammers', 'lagrone'] },

{ id: 'rabt', st: 0, t: 1, sk: 'rec', type: 'num', unit: 'points', min: 3, max: 3,
  enter: s => { bp(s, 84, 52, 132, { perf: 0.45 }); },
  title: 'The patient is on the stretcher',
  scene: () => `<p>“What happened?” It is the third time the patient has asked. Skin is cold. Breath sounds are equal. The left side of the abdomen is tender, and the surgeon calls out a <b>positive FAST in the left upper quadrant</b>. The pelvis is an <b>open-book fracture</b> with a binder on. The mechanism is <b>blunt</b>.</p><p>Heart rate 132, blood pressure 84/52.</p>`,
  q: 'What is the RABT score?', help: 'One point each: shock index over 1.0, pelvic fracture, positive FAST, penetrating injury.',
  good: 'Three points. Shock index is 132 ÷ 84, or 1.6. The pelvis and the FAST add one each. Blunt injury adds none.',
  bad: 'The score is 3. Shock index is 132 ÷ 84, or 1.6, for one point. The pelvis and the FAST add one each. Blunt injury adds none.',
  why: 'A score of 2 or more is the cutoff. In the original study it picked up 84% of patients who needed massive transfusion, with a specificity of 77%. You had every piece of it before a single lab was drawn.', src: ['joseph', 'lagrone'] },

{ id: 'blood', st: 0, t: 2, sk: 'res', type: 'one',
  title: 'The surgeon looks at you',
  scene: () => `<p>“Pressure’s 84. I’m going upstairs as soon as you’re ready.” One 18 gauge is in the left hand with 700 mL of saline already in.</p>`,
  q: 'What do you do about blood?',
  opts: [
    ['Send a gas and a hemoglobin, then decide', 0, 'The labs take minutes the patient does not have. A normal early hemoglobin would not rule out hemorrhage.', s => { s.delay += 4; bp(s, 74, 44, 140, { perf: 0.35 }); }],
    ['Give 1 L of saline and see if the pressure responds', 0, 'The pressure comes up for a minute and then falls lower than before. The patient is colder and more dilute.', s => { s.delay += 3; s.fl.cryst = 1; bp(s, 76, 42, 138, { perf: 0.35 }); }],
    ['Activate the MTP now and start the quick pack through the warmer', 2, 'The first red cells and plasma are running in under two minutes.', s => { s.fl.mtp = 1; bp(s, 88, 55, 129); }],
    ['Start the quick pack and hold the MTP until you see how it goes', 1, 'The first units help, but the cooler will be late.', s => { s.delay += 2; bp(s, 84, 52, 132); }]],
  post: s => { s.b.r = 2; s.b.p = 2; if (!s.fl.mtp) s.log.push('The nurse asks, “Do you want me to call the blood bank?” and the MTP is activated.'); },
  why: 'Each minute of delay in MTP activation went with about 5% higher mortality in a PROPPR subanalysis. If you are wrong, the blood goes back in the cooler.', src: ['lagrone', 'lammers'] },

{ id: 'ecg1', st: 0, t: 3, sk: 'mon', type: 'one', ex: s => ['ecg'],
  title: 'Print a strip',
  scene: () => `<p>The junior resident says, “The rate is over 130. Do we need to treat that?” and hands you the strip.</p>`,
  q: 'What is the rhythm, and what do you do about it?',
  opts: [
    ['Supraventricular tachycardia. Adenosine 6 mg', 0, 'There is a P wave in front of every QRS and the rate drifts from beat to beat. Adenosine would drop a pressure that is already low.', s => bp(s, 70, 40, 128)],
    ['Sinus tachycardia. Leave the rate alone and replace blood', 2, 'The rate is holding up the cardiac output. It will come down when the volume is back.'],
    ['Atrial fibrillation with a fast ventricular rate. Amiodarone 150 mg', 0, 'The rhythm is regular with P waves. Amiodarone would lower the pressure further.', s => bp(s, 70, 40, 128)],
    ['Sinus tachycardia. Esmolol 20 mg to protect the heart', 0, 'The rhythm is right, but the rate is compensation. Taking it away takes the output with it.', s => bp(s, 60, 34, 108)]],
  why: 'P waves are upright before each narrow QRS. Remember this QT, about 270 ms. You will want it for comparison later.', src: ['simmons'] },

{ id: 'orders', st: 0, t: 3, sk: 'res', type: 'multi',
  title: 'Your first orders',
  scene: () => `<p>You have the room’s attention for one breath. Injury was about 40 minutes ago.</p>`,
  q: 'Choose everything you want done in the next two minutes.',
  opts: [
    ['TXA 2 g IV', 1, 'Published UAB practice is 2 g within 3 hours of injury. CRASH-2 used 1 g, then 1 g over 8 hours. The benefit is largest in the first hour. This dose is for the bleeding. In isolated severe head injury, CRASH-3 found no benefit.'],
    ['Sodium bicarbonate 100 mEq', 0, 'The acid is from poor perfusion. AAST finds no use for bicarbonate above pH 7.2, and questionable use below it.'],
    ['Calcium 1 to 2 g with the first two units', 1, 'Citrate comes with every unit. The military guideline is 1 g with the first unit, and published UAB practice is 2 g after the first two.'],
    ['Stop the saline', 1, 'It carries no oxygen and no clotting factors.'],
    ['A second large IV above the diaphragm, or an IO', 1, 'Blood given below an open pelvis or a torn cava may never reach the heart.'],
    ['A phenylephrine infusion to get the systolic over 100', 0, 'It raises the number and lowers the flow. Published UAB practice avoids early pressors.'],
    ['Wet clothes off, warmer on', 1, 'The patient is already cold. Temperature is part of clotting.'],
    ['Arterial or venous gas, rapid TEG, type and screen', 1, 'Treatment does not wait for these, but you will want a starting point.'],
    ['CT of the head before the OR', 0, 'A patient with a positive FAST and a systolic of 84 should go to the OR. The head is scanned afterward.']],
  fx: (s, r) => {
    const p = i => r.picked.includes(i);
    s.fl.txa = p(0); s.fl.noTxa = !p(0); s.fl.ca1 = p(2); s.fl.sent = p(7); if (p(6)) s.fl.warm = 1; s.fl.cold = !s.fl.warm; if (!p(3)) s.fl.cryst = 1;
    if (p(5)) { s.fl.pressor = 1; bp(s, 96, 66, 124, { perf: 0.3 }); } else bp(s, r.g ? 92 : 84, r.g ? 58 : 50, r.g ? 126 : 134, { perf: 0.5 });
    s.v.temp = s.fl.warm ? 35.6 : 35.3; s.v.qt = s.fl.ca1 ? 268 : 275;
  },
  after: (s, r) => s.fl.pressor ? 'The cuff reads better. The pulse is weaker and the hands are whiter.' : r.g ? 'Blood is running through the warmer and the pressure is coming up.' : 'Some of what the patient needs has not been started.',
  why: 'These orders go in together because each fixes a different part of the same problem: volume, clot, calcium and heat.', src: ['lagrone', 'lammers', 'crash2', 'crash3', 'wray'] },

{ id: 'loop', st: 0, t: 4, sk: 'com', type: 'one',
  title: 'Twenty seconds later',
  scene: () => `<p>You said, “Can somebody give the TXA?” The nurse, Sam, is still charting. Nothing has been given.</p>`,
  q: 'What do you say now?',
  opts: [
    ['“Did the TXA go in?”', 1, 'Sam looks up and says, “I didn’t know that was for me.” It goes in, late.'],
    ['“I need TXA. Come on, people, we have to move faster.”', 0, 'Three people look at each other. Nobody picks it up.'],
    ['“Sam, give TXA 2 g IV over ten minutes. Tell me when it’s in.”', 2, '“TXA 2 g over ten minutes, giving it now.” A minute later: “TXA is in.”'],
    ['Say nothing and draw it up yourself', 0, 'It gets done, and for two minutes nobody is leading.']],
  fx: s => { s.fl.txaSaid = 1; },
  why: 'A closed loop has a name, a dose, a read-back and a report when it is done. In 387 orders during pediatric trauma activations, closed-loop orders were completed 3.6 times sooner.', src: ['elshafy'] },

{ id: 'target', st: 0, t: 4, sk: 'rec', type: 'one',
  title: 'The surgeon asks for a number',
  scene: () => `<p>“I’m fine with 80 until I have control. You good with that?” The patient is 41, was thrown from a motorcycle and keeps repeating the same question. GCS is 14.</p>`,
  q: 'What systolic pressure do you aim for?',
  opts: [
    ['80 to 90, because the bleeding is not controlled', 0, 'That fits a bleeding patient with a clear head. This patient may have a brain injury.'],
    ['At least 110, because you cannot rule out a head injury', 2, '“I can’t clear the head, so I’m aiming for 110. I’ll get there with blood.” The surgeon nods.'],
    ['At least 90, which is safe for everybody', 1, 'Ninety is the old number for brain injury. Aim for at least 110.'],
    ['140, to be sure the brain is perfused', 0, 'Pushing past the goal before the bleeding is controlled can break new clot and dilute what is left.']],
  why: 'The Brain Trauma Foundation target at this age is a systolic of at least 110. It lists 100 for ages 50 to 69, but this module teaches 110 for every adult, so there is one number to remember. The permissive hypotension trials mostly left out head injury.', src: ['carney', 'simmons', 'lagrone'] },

{ id: 'gas1', st: 0, t: 5, sk: 'lab', type: 'one', ex: () => ['gas'],
  enter: s => {
    s.gases.push(gas(1, 'Arrival, mask', s.fl.cryst ? 7.24 : 7.26, 40, { po2: 84, bd: s.fl.cryst ? 10 : 9, lac: 5.8, hb: s.fl.cryst ? 9.4 : 10.2, na: 141, k: 4.1, ica: 1.02, glu: 172 }));
    s.tegs.push({ n: 'Arrival', act: 128, k: 2.3, ang: 63, ma: 56, ly: 3.4 });
    s.labs = { inr: 1.4, fib: 165, plt: 188 };
    if (!s.fl.sent) s.log.push('Nobody asked for a gas, so the ED team sent one.');
  },
  title: 'The first gas is back',
  scene: s => `<p>${s.fl.sent ? 'The gas you sent is back.' : 'You had not asked for a gas. The ED team sent one.'} The patient is breathing 28 times a minute on a mask.</p>`,
  q: 'What does this gas tell you?',
  opts: [
    ['Respiratory acidosis. The patient needs a bronchodilator', 0, 'PCO₂ is 40, which is normal. The bicarbonate is what is low.'],
    ['Metabolic acidosis with full compensation. The lungs are keeping up', 0, 'Full compensation would put the PCO₂ near 34. It is 40.'],
    ['Lactic acidosis, and the PCO₂ of 40 is too high for it. The patient is tiring', 2, 'Expected PCO₂ is 1.5 × bicarbonate + 8, or about 34. At 40, the patient has no reserve left for a long apnea.'],
    ['Mild acidosis. Hemoglobin near 10 means the bleeding is minor', 0, 'Hemoglobin falls late in acute bleeding. Lactate and base deficit have already told you.']],
  why: 'Base deficit of 6 or worse predicts massive transfusion. The calcium of 1.02 is already low before most of the blood has gone in, which happens in about half of trauma patients.', src: ['albert', 'simmons', 'wray'] },

/* ---------------- 2. INDUCTION ---------------- */
{ id: 'seq', st: 1, t: 6, sk: 'air', type: 'order',
  enter: s => bp(s, 92, 58, 126, { perf: 0.5 }),
  title: 'You are in the OR',
  scene: () => `<p>The patient is on the table. The surgeon is still scrubbing. The junior resident has the ketamine in hand and asks, “Ready?”</p>`,
  q: 'Tap the steps in the order you want them.',
  opts: [
    ['Give the sedative and the paralytic', 3], ['Prep and drape with the surgeon gowned at the table', 1], ['Confirm EtCO₂ and say, “Tube is in, go ahead”', 4],
    ['Blood running and calcium in', 0], ['Preoxygenate, collar front off, in-line stabilization', 2]],
  grade: (s, a) => {
    const at = k => a.indexOf(k), drug = at(0);
    s.fl.noBlood = at(3) > drug; const prep = at(1) < drug, o2 = at(4) < drug, end = at(2) === 4;
    const g = s.fl.noBlood || !end ? 0 : prep && o2 ? 2 : 1;
    return { g, say: g === 2 ? 'Blood, prep and oxygen all come before the drugs. The order among those three matters less.' : s.fl.noBlood ? 'You are about to induce an empty patient with no blood running.' : !end ? 'The surgeon should cut as soon as the tube is confirmed, and that has to be the last step.' : !prep ? 'You are inducing before the surgeon can cut. The surgeon says, “Can you wait until I’m gowned?”' : 'You are inducing without preoxygenation in a patient with no reserve.' };
  },
  why: 'Induction takes away the sympathetic tone and the muscle tone that are holding the pressure. Have blood in and the surgeon ready before you do that. The usual order is blood and calcium, prep, oxygen, drugs, then tube and incision.', src: ['tobin', 'brown', 'lagrone'] },

{ id: 'dose', st: 1, t: 7, sk: 'air', type: 'dose',
  title: 'Choose your drugs',
  scene: s => `<p>Weight 80 kg. Blood pressure 92/58${s.fl.noBlood ? ', and the infuser is not running yet' : ' with blood running'}. The patient ate lunch an hour before the crash.</p>`,
  q: 'Set one sedative and one paralytic.',
  grade: (s, a) => {
    const kg = a.mg / 80, ok = { ketamine: a.mg >= 40 && a.mg <= 80, etomidate: a.mg >= 8 && a.mg <= 14, propofol: false }[a.d];
    const low = { ketamine: a.mg < 40, etomidate: a.mg < 8, propofol: a.mg < 30 }[a.d];
    const par = a.p === 'rocuronium' ? a.pm >= 80 : a.pm >= 110;
    let g, say, crash = false;
    if (s.fl.noBlood || (a.d === 'propofol' && a.mg >= 80)) { g = 0; crash = true; bp(s, 48, 24, 142, { et: 9, perf: 0.12 }); say = s.fl.noBlood ? 'With no blood running, the pressure falls to 48/24 within a minute.' : `Propofol ${a.mg} mg takes the pressure to 48/24 within a minute.`; }
    else if (a.d === 'propofol') { g = a.mg <= 40 ? 1 : 0; bp(s, a.mg <= 40 ? 66 : 56, a.mg <= 40 ? 38 : 30, 140, { et: 18, perf: 0.25 }); say = `The pressure falls to ${s.v.sbp}/${s.v.dbp}. Propofol lowers tone and contractility, and a safer drug was on the cart.`; }
    else if (ok) { g = 2; bp(s, 74, 42, 138, { et: 22, perf: 0.35 }); say = 'The pressure dips to 74/42, then starts to recover as the blood goes in.'; }
    else if (low) { g = 1; bp(s, 78, 44, 142, { et: 22, perf: 0.35 }); say = 'The pressure holds, but this dose leaves a real chance of awareness. Give more when the pressure allows it.'; }
    else { g = 1; bp(s, 62, 34, 142, { et: 18, perf: 0.25 }); say = `At ${kg.toFixed(kg < 1 ? 2 : 1)} mg/kg the pressure falls to 62/34. That was a dose for a patient who is not in shock.`; }
    if (!par) { g = Math.max(0, g - 1); say += ` The paralytic was light at ${(a.pm / 80).toFixed(1)} mg/kg, so the cords were moving and it took a second attempt.`; s.v.spo2 = 90; }
    else { say += ' Full paralysis, and the tube goes in on the first pass.'; s.v.spo2 = 98; }
    s.v.vent = 16; s.fl.crash = crash; s.v.ppv = 24; s.v.temp = s.fl.warm ? 35.3 : 34.9;
    return { g, say };
  },
  why: 'Shock shrinks the volume the sedative goes into, so the same dose reaches a higher level. It also slows delivery to muscle. So cut the sedative and keep the paralytic full: rocuronium 1.2 mg/kg is 96 mg here, succinylcholine 1.5 mg/kg is 120 mg. AAST advises a lower sedative dose without giving a number, so this case uses a teaching rule of about half: ketamine 40 to 80 mg, or etomidate 8 to 14 mg, at 80 kg. KEEP PACE used similar doses in critically ill adults. Etomidate levels change least in shock. In 2,365 critically ill adults, cardiovascular collapse was 22.1% with ketamine and 17.0% with etomidate, with no clear difference in death. The dose matters more than which of the two you pick.', src: ['casey', 'lagrone', 'egan', 'keep', 'brown'] },

{ id: 'pea1', st: 1, t: 8, sk: 'res', type: 'one', skip: s => !s.fl.crash, arrest: 1, ref: 'pea' },

{ id: 'et', st: 1, t: 9, sk: 'mon', type: 'one',
  enter: s => { if (s.v.sbp < 70 || s.fl.crash) bp(s, 74, 42, 138); Object.assign(s.v, { et: 22, vent: 16, spo2: 98, perf: 0.38, pea: false }); },
  title: 'The tube is in',
  scene: () => `<p>You saw it go through the cords. The capnogram is square and repeats with every breath, but EtCO₂ is only 22. Breath sounds are equal. The surgeon has the knife in hand and is watching you.</p>`,
  q: 'What do you make of the EtCO₂ of 22?',
  opts: [
    ['The tube is in the esophagus. Pull it and mask', 0, 'An esophageal tube does not give a square trace breath after breath. You would be removing a good airway.'],
    ['The patient is overventilated. Cut the rate to 8', 0, 'In shock, low EtCO₂ is mostly low blood flow. A rate of 8 would let the pH fall.', s => { s.fl.hypov = 1; }],
    ['Not enough blood is reaching the lungs. “Tube is in, go ahead”', 2, 'The surgeon cuts. You keep the blood running.'],
    ['Bronchospasm. Give albuterol and wait for it to settle', 0, 'Bronchospasm slopes the plateau. This one is square, and waiting costs blood.', s => { s.delay += 2; }]],
  why: 'In experimental hemorrhage EtCO₂ falls along with cardiac output, and it falls fastest when flow is lowest. AAST lists EtCO₂ under about 26 to 28.5 mmHg as a sign of severe hemorrhage. Watch it as a cardiac output monitor for the rest of the case.', src: ['dubin', 'lagrone'] },

{ id: 'ppv', st: 1, t: 9, sk: 'mon', type: 'num', unit: '%', min: 25, max: 32, ex: () => ['art'],
  enter: s => bp(s, 86, 50, 136, { art: true, ppv: 28.6, perf: 0.42 }),
  title: 'The arterial line is in',
  scene: () => `<p>The junior resident placed a radial arterial line without holding up the incision. The trace swings with every breath from the ventilator.</p><p>At <b>A</b> the pressure is <b>90/50</b>. At <b>B</b> it is <b>80/50</b>.</p>`,
  q: 'What is the pulse pressure variation?', help: '(largest − smallest pulse pressure) ÷ their average × 100. Round to the nearest whole number.',
  good: 'Pulse pressure is 40 at A and 30 at B. The difference is 10, the average is 35, and 10 ÷ 35 is 29%.',
  bad: 'It is 29%. Pulse pressure is 40 at A and 30 at B. The difference is 10, the average is 35, and 10 ÷ 35 is 29%.',
  why: 'Over 13% the patient will probably respond to volume, and here the volume is blood. From 9% to 13% the number cannot tell you. It needs a regular rhythm, controlled ventilation and a reasonable tidal volume, and an open belly makes it less reliable.', src: ['cann'] },

/* ---------------- 3. HEMORRHAGE ---------------- */
{ id: 'drop', st: 2, t: 11, sk: 'com', type: 'one',
  enter: s => { bp(s, 58, 30, 146, { et: 15, spo2: 93, perf: 0.16, ppv: 34, qt: s.fl.ca1 ? 318 : 335, art: true, temp: s.fl.warm ? 34.8 : 34.4 }); s.b = { r: 8, p: 6, l: 1, c: 0 }; },
  title: 'The belly is open',
  scene: () => `<p>“Lots of blood. Spleen’s in pieces, and there’s a big pelvic hematoma.” The surgeon has not looked up. The infuser is running flat out and the arterial line reads <b>58/30</b>.</p>`,
  q: 'What is your first move?',
  opts: [
    ['Phenylephrine 200 mcg', 0, 'It reaches 72/50 for a minute, then falls to 56/30. EtCO₂ drops to 12. Afterload went up and there was no volume behind it.', s => { s.fl.pressor = 1; bp(s, 56, 30, 148, { et: 12 }); }],
    ['“Pressure is 58 over 30, MAP 39. I need you to pack and hold the aorta while I catch up.”', 2, 'The surgeon’s hand goes in. The pressure climbs to 70/40 and stays there.', s => { s.fl.pack = 1; bp(s, 70, 40, 144, { et: 17, spo2: 95, perf: 0.24 }); }],
    ['Turn up the infuser and tell the surgeon when things settle', 0, 'The infuser is already flat out. The surgeon thinks you are keeping up.'],
    ['A liter of saline wide open while the next cooler comes', 0, 'The pressure reads 66/36. The patient loses another 0.4 °C and the clot gets weaker.', s => { s.fl.cryst = 1; s.v.temp -= 0.4; bp(s, 66, 36, 146); }]],
  post: s => { s.fl.noPack = !s.fl.pack; },
  why: 'The surgeon can control the bleeding only if someone says what the pressure is. Give the number and one clear request. Published UAB practice avoids early pressors. In AVERT-Shock, low-dose vasopressin cut blood use without changing mortality, and that was a supplement to blood.', src: ['lammers', 'avert', 'lagrone'] },

{ id: 'count', st: 2, t: 12, sk: 'com', type: 'num', unit: 'units of plasma', min: 2, max: 2, ex: () => ['count'],
  title: 'Read the whiteboard',
  scene: () => `<p>The quick pack and the first cooler are in. At this hospital every cooler has the same mix: six red cells, four plasma, one apheresis platelet.</p>`,
  q: 'How many units of plasma are you behind, if you want 1:1 with red cells?',
  good: 'Eight red cells and six plasma leaves you two behind. You call the blood bank and ask for four extra plasma with the next cooler.',
  bad: 'Two. Eight red cells have gone in and six plasma. Each cooler puts you two further behind unless you ask for more.',
  fx: (s, r) => { s.fl.ratio = r.g < 2; },
  why: 'Pack contents differ from hospital to hospital, so learn yours. One apheresis platelet covers about six red cells. In PROPPR, 1:1:1 lowered death from bleeding at 24 hours, 9.2% against 14.6%. Death from any cause at 24 hours and 30 days was not clearly different. Somebody has to own the count and say it out loud.', src: ['proppr', 'lagrone', 'simmons'] },

{ id: 'ecg2', st: 2, t: 13, sk: 'mon', type: 'one', ex: () => ['ecg', 'ecgOld'],
  title: 'The rhythm strip looks different',
  scene: s => `<p>Eight red cells and six plasma have gone in fast. ${s.fl.pack ? 'The surgeon is packing, but the pressure has stuck at 70.' : 'The pressure is still in the fifties or sixties.'} The nurse says, “That strip looks stretched out.”</p>`,
  q: 'What changed, and what do you give?',
  opts: [
    ['Peaked T waves from potassium. Insulin and dextrose', 0, 'The T waves are not tall or narrow. Potassium is worth checking after fast red cells, but it is not what this strip shows.'],
    ['ST elevation. Call cardiology', 0, 'The ST segment is flat on the baseline. It is long, not raised.'],
    ['The QT is long for this rate. Magnesium 2 g', 0, 'You read the strip correctly. Magnesium treats torsades, and it would relax the vessels of a patient whose problem is low calcium.'],
    ['The QT is long for this rate. Calcium chloride 1 g now, repeat if needed', 2, null, s => { s.fl.ca2 = 1; if (s.fl.pack) bp(s, 80, 46, 138, { et: 20, spo2: 97, perf: 0.38, qt: 276 }); else bp(s, 70, 40, 140, { et: 17, qt: 276, perf: 0.28 }); }]],
  after: (s, r) => s.fl.ca2 ? (s.fl.pack ? 'Within 90 seconds the pressure is 80/46 and the QT is shorter.' : 'The QT shortens and the pressure reaches 70/40. It stays there until the surgeon packs.') : null,
  post: s => { s.fl.caLate = !s.fl.ca2; s.fl.crash = !s.fl.pack && !s.fl.ca2; if (s.fl.crash) bp(s, 40, 20, 128, { et: 9, perf: 0.05 }); },
  why: 'A faster heart should have a shorter QT. This one got longer, so you do not need a correction formula to see it. Low calcium stretches the ST segment, weakens the heart and relaxes the vessels. Give it on the strip and the story, without waiting for the gas. If all you have is gluconate, give about three times the dose.', src: ['wray', 'lammers', 'lagrone'] },

{ id: 'pea2', st: 2, t: 14, sk: 'res', type: 'one', skip: s => !s.fl.crash, arrest: 1, ref: 'pea' },

{ id: 'gas2', st: 2, t: 15, sk: 'lab', type: 'one', ex: () => ['gas'],
  enter: s => {
    if (s.fl.arrests && s.v.sbp < 76) bp(s, 76, 40, 136, { et: 19 }); s.v.pea = false;
    s.gases.push(gas(2, 'Pressure 58, FiO₂ 1.0', s.gas2ph = +mix(s.fl.cryst ? 7.12 : 7.15, 7.02, sev(s)).toFixed(2), 42, { po2: 238, bd: Math.max(14, bdOf(s.gas2ph, 42)), lac: +mix(9.4, 13, sev(s)).toFixed(1), hb: s.fl.cryst ? 6.6 : 7.1, na: 142, k: 5.6, ica: s.fl.ca1 ? 0.96 : 0.78, glu: 214 }));
  },
  title: 'The gas from the pressure drop',
  scene: s => `<p>When this was drawn, EtCO₂ was 15 and the pulse oximeter read 93% with a poor trace. The junior resident asks, “EtCO₂ was 15. Aren’t we blowing off too much CO₂?”</p>`,
  q: 'How do you answer?',
  opts: [
    ['“Yes. Cut the minute ventilation in half until EtCO₂ is 35.”', 0, 'Arterial PCO₂ is already 42. Halving ventilation would push it toward 80 and take the pH under 7.0.'],
    ['“No. The arterial CO₂ is 42. The gap is lung that is getting air and no blood.”', 2, 'The gap is 27. It is dead space from low cardiac output, and it closes as flow comes back.'],
    ['“The EtCO₂ is right and the gas was drawn from a vein.”', 0, 'PO₂ is 238. That is arterial blood.'],
    ['“The oxygen is the problem. Add PEEP of 12.”', 0, 'PO₂ is 238. The oximeter read low because the finger had no pulse to see. More PEEP would cut venous return.']],
  after: s => s.fl.ca2 ? 'The calcium on this gas was low, as you expected, and you have already treated it.' : 'The gas shows how low the calcium is. It goes in now, several minutes late.',
  post: s => { s.v.qt = 274; if (!s.fl.ca2) bp(s, 78, 44, 138, { et: 20, perf: 0.36 }); s.fl.ca2 = 1; },
  why: 'In 501 emergency trauma operations, survivors had an average arterial to end-tidal gap under 10 mmHg and patients who died had one over 10. The authors suggest using it when deciding on damage control. In this patient, set the ventilator from the gas.', src: ['tyb', 'dubin', 'wray'] },

/* ---------------- 4. COAGULOPATHY ---------------- */
{ id: 'teg', st: 3, t: 17, sk: 'lab', type: 'multi', ex: () => ['teg'],
  enter: s => {
    const k = sev(s), x = extra(s), c = s.fl.cryst ? 8 : 0, m = (a, b) => Math.round(mix(a, b, k));
    bp(s, m(78, 64), m(44, 34), m(134, 146), { et: m(24, 18), spo2: 97, perf: 0.4, ppv: m(19, 27), qt: 274, temp: +mix(s.fl.warm ? 34.8 : 34.4, 33.8, k).toFixed(1) }); s.b = { r: 13 + x, p: 11 + x - (s.fl.ratio ? 3 : 0), l: 2 + Math.floor(x / 6), c: 0 };
    s.tegs.push({ n: 'Spleen out', act: m(152, 176), k: +mix(c ? 4.4 : 3.4, 6, k).toFixed(1), ang: m(c ? 46 : 50, 38), ma: m(41 - c, 30), ly: s.fl.txa ? 1.2 : 8.0 });
    s.labs = { inr: +mix(1.9, 2.5, k).toFixed(1), fib: m(c ? 95 : 110, 70), plt: m(c ? 74 : 82, 52) };
  },
  title: 'The spleen is out and everything oozes',
  scene: s => `<p>There is no single vessel to tie. Temperature is ${s.v.temp.toFixed(1)} °C. The TEG is on the screen. ${s.fl.txa ? 'TXA went in when the patient arrived.' : 'You have not given TXA. Injury was about an hour ago.'}</p>`,
  q: 'Choose everything this TEG calls for.',
  opts: s => [
    ['Prothrombin complex concentrate, 25 units/kg', 0, 'There is no warfarin or Xa inhibitor to reverse. In PROCOAG it saved no blood during massive transfusion and more patients clotted.'],
    ['Plasma', 1, `ACT is ${s.tegs[1].act} seconds, over the cutoff of 128. The clot starts late because factors are low.`],
    ['Cryoprecipitate', 1, `The angle is ${s.tegs[1].ang}°, under 65, and fibrinogen is ${s.labs.fib} mg/dL. The clot builds slowly.`],
    s.fl.txa ? ['A second gram of TXA', 0, 'LY30 is 1.2%, under the cutoff of 3. The first dose is working.'] : ['TXA', 1, 'LY30 is 8.0%, over the cutoff of 3, and you are inside 3 hours. It should have gone in at arrival.'],
    ['Platelets', 1, `MA is ${s.tegs[1].ma} mm, under 55. The clot never gets strong.`],
    ['Recombinant factor VIIa', 0, 'It works poorly in a cold, acidotic patient and it causes clots.']],
  fx: (s, r) => { s.fl.txa = 1; s.fl.tegMiss = 2 - r.g; const k = sev(s), d = Math.round(14 * k); s.b = { r: s.b.r + 1, p: s.b.p + 2, l: s.b.l + 1, c: r.picked.includes(2) ? 16 : 0 }; bp(s, (r.g ? 90 : 82) - d, (r.g ? 54 : 46) - d, 126 + d, { et: 27 - Math.round(6 * k), perf: 0.5 }); },
  after: (s, r) => r.g === 2 ? 'The products are ordered by name and amount. The blood bank warns that cryoprecipitate has to thaw, about 30 minutes in real life.' : 'The oozing continues while the rest is sorted out.',
  why: 'Read it left to right: when it starts, how fast it builds, how strong it gets and whether it lasts. Treat what is abnormal, then repeat it. CRYOSTAT-2 gave cryoprecipitate to everyone early and found no benefit, 25.3% against 26.1% mortality. It still makes sense for a measured deficit.', src: ['brill', 'buzzard', 'cryo', 'procoag'] },

{ id: 'surg', st: 3, t: 18, sk: 'com', type: 'one', ex: () => ['trend'],
  title: '“Give me an hour for this pelvis”',
  scene: s => `<p>“I’ve got the spleen, but everything’s oozing. I want to plate this pelvis while we’re here.” The last pH was ${s.gases[1].ph.toFixed(2)} and the temperature is ${s.v.temp.toFixed(1)} °C.</p>`,
  q: 'What do you say?',
  opts: s => [
    ['“Okay. I’ll keep up as best I can.”', 0, 'The surgeon reaches for the drill. An hour is a long time at this temperature.'],
    ['“I’m a little worried about how things are going up here.”', 1, '“Aren’t we all,” says the surgeon, and keeps working. There was no number and no request.'],
    ['“You need to stop. This is not safe.”', 1, 'The surgeon stops and asks why. You are now arguing instead of planning.'],
    [`“pH ${s.gases[1].ph.toFixed(2)}, ${s.v.temp.toFixed(1)} degrees, MA ${s.tegs[1].ma}, ${s.b.r} red cells in. I recommend we pack, close temporarily and go to the ICU.”`, 2, 'The surgeon stops and looks at the field, then at the monitor.']],
  why: 'Ongoing bleeding, acidosis, cold and coagulopathy together are the reasons to stop at damage control. Four numbers and a recommendation take ten seconds to say, and they give the surgeon something to act on.', src: ['simmons', 'lagrone', 'tyb'] },

{ id: 'surg2', st: 3, t: 19, sk: 'com', type: 'one',
  title: 'The surgeon pushes back',
  scene: () => `<p>“Thirty minutes. The pelvis is half the problem.”</p>`,
  q: 'What now?',
  opts: [
    ['“All right, thirty minutes, and I’ll set a timer.”', 0, 'The timer goes off with the patient colder and still oozing.', s => { s.fl.late = 1; s.v.temp -= 0.3; }],
    ['“The binder and the packs can hold the pelvis. The patient is still cold and not clotting. I’m asking you to close now, and we come back tomorrow.”', 2, '“Okay. Pack, close, let’s go.”'],
    ['Say nothing more and write down that you raised it', 0, 'The chart will be complete. The patient will be colder.', s => { s.fl.late = 1; s.v.temp -= 0.3; }],
    ['Ask the nurse to call the chief of surgery', 1, 'That is a fair step if a direct second try fails. You have not made one yet.']],
  after: s => load(s) >= DEATH ? 'The oozing never stops. The clot is too weak, the patient is too cold, and the heart arrests on the table. This time the pulse does not come back.' : null,
  post: s => { if (load(s) >= DEATH) died(s); },
  why: 'Say it twice. The second time, answer the concern that was raised and make the request specific. If that fails, call for help.', src: ['lagrone', 'simmons'] },

/* ---------------- 5. RECOVERY ---------------- */
{ id: 'vent', st: 4, t: 22, sk: 'air', type: 'num', unit: 'mL', min: 435, max: 590, ex: () => ['gas', 'art2', 'teg'],
  enter: s => {
    const k = sev(s), x = extra(s), m = (a, b) => Math.round(mix(a, b, k)), ph = +mix(7.27, 7.1, k).toFixed(2);
    bp(s, m(112, 84), m(64, 46), m(108, 132), { et: m(33, 27), spo2: 99, perf: 0.85 - 0.3 * k, ppv: m(8, 15), qt: 300, temp: +(35.4 - (s.fl.late ? 0.5 : 0) - 1.1 * k).toFixed(1), vent: 18 });
    s.b = { r: 16 + x, p: 15 + x - (s.fl.ratio ? 2 : 0), l: 3 + Math.floor(x / 6), c: 16 + (x >= 12 ? 16 : 0) };
    s.gases.push(gas(3, 'Packed, FiO₂ 0.5', ph, 40, { po2: m(182, 96), bd: bdOf(ph, 40), lac: +mix(6, 11.5, k).toFixed(1), hb: 8.3, na: 143, k: +mix(4.7, 5.4, k).toFixed(1), ica: 1.14, glu: 186 }));
    s.tegs.push({ n: 'Packed', act: m(121, 146), k: +mix(1.9, 3.2, k).toFixed(1), ang: m(66, 52), ma: m(57, 44), ly: 1.0 }); s.labs = { inr: +mix(1.4, 1.9, k).toFixed(1), fib: m(205, 125), plt: m(118, 66) };
  },
  title: 'Packs in, belly covered',
  scene: s => `<p>${['The arterial line no longer swings and the pulse pressure has filled out.', 'The arterial line swings less than it did. The patient needed more blood than expected to get here.', 'The arterial line still swings. Blood is soaking through the packs, and the patient needs norepinephrine along with the blood to hold this pressure.'][outcome(s)]} The gap between arterial CO₂ and EtCO₂ is ${s.gases[2].pco2 - s.v.et}. The junior resident asks what tidal volume to give the ICU.</p><p>The patient is 178 cm. <b>Predicted body weight is 73 kg.</b> Actual weight is 80 kg.</p>`,
  q: 'What tidal volume do you set?',
  good: '6 to 8 mL/kg of predicted weight is 440 to 580 mL. Set the rate from the arterial CO₂.',
  bad: 'Aim for 440 to 580 mL. That is 6 to 8 mL/kg of the predicted weight, 73 kg.',
  why: s => 'Transfusion, shock and injury all set the lungs up for ARDS, and each extra unit adds to the risk. ' + (s.v.ppv < 10 ? 'Compare this arterial trace with the one after induction: the swing is gone because the ventricle is full.' : 'Compare this arterial trace with the one after induction. Some swing remains, so the patient may still need volume.'), src: ['kang', 'cann', 'lagrone'] },

{ id: 'leave', st: 4, t: 24, sk: 'com', type: 'multi',
  title: 'The ICU nurse is ready for you',
  scene: () => `<p>“What’s still packed? What’s my pressure goal? When was the TXA?”</p>`,
  q: 'Choose everything that belongs in the handoff or needs doing before you leave.',
  opts: s => [
    outcome(s) < 2 ? ['Call the blood bank, stop the MTP and send unused blood back', 1, 'Blood keeps coming until someone turns it off.'] : ['Tell the blood bank the bleeding has not stopped, and keep the MTP running', 1, 'The packs are soaking through. Say who will call to turn the MTP off.'],
    ['Say the coagulopathy is fixed, so labs can wait until morning', 0, `The patient is still cold with a lactate of ${s.gases[2].lac}. Repeat the gas, calcium and TEG within the hour.`],
    ['The head has not been scanned. Systolic at least 110 until it is', 1, 'This is the piece most likely to be lost, and the reason for your target.'],
    ['What is packed, and when the surgeon plans to come back', 1, 'The ICU needs to know what bleeding to expect and what stays covered.'],
    ['Products in, last gas and TEG, calcium total, TXA dose and time', 1, 'The next dose of each depends on these.'],
    ['Extubate before transport, since the numbers are better', 0, 'The belly is open, the patient is cold and the head is not cleared.'],
    ['Ask the ICU nurse to repeat the plan back', 1, 'The handoff is done when the listener can say it.'],
    ['Start heparin tonight for clot prevention', 0, 'The clotting risk is coming, but not with fresh packs and an unscanned head. Ask the team when prophylaxis starts.']],
  why: 'The patient who bled tonight may clot too much tomorrow. The handoff covers what was fixed, what was not and what to look for first.', src: ['lagrone', 'buzzard', 'tobin'] }
];

// Quiz questions that go with each decision. The debrief links to them.
const QUIZ = {
  prep: ['TEA-05'], rabt: ['INI-01', 'INI-03'], blood: ['INI-04', 'HEM-06'], orders: ['MED-02', 'MED-06', 'HEM-04'], loop: ['TEA-04', 'TEA-06'], target: ['HEM-01', 'HEM-02'],
  gas1: ['INI-05'], seq: ['AIR-01', 'TEA-02'], dose: ['AIR-04', 'AIR-08'], pea1: ['THO-01'], et: ['INI-07'], drop: ['MED-08', 'TEA-09'], count: ['HEM-03', 'TEA-10'], ecg2: ['MED-04', 'MED-05'],
  pea2: ['THO-01'], gas2: ['COA-12', 'HEM-20'], teg: ['VIS-02', 'VIS-03', 'HEM-09'], surg: ['HEM-18', 'TEA-07'], surg2: ['TEA-08'], vent: ['AIR-18'], leave: ['TEA-11', 'COA-08']
};

// The arrest branch is one decision reached from two places.
const PEA = {
  title: 'The alarm sounds',
  enter: s => { bp(s, 13, 10, 118, { pea: true, et: 8, perf: 0.02, spo2: null, art: s.v.art }); s.fl.arrests = (s.fl.arrests || 0) + 1; },
  scene: s => `<p>Look at the traces together before you answer. ${s.v.art ? 'The surgeon says, “The aorta feels empty.”' : 'There is no arterial line yet. The junior resident has two fingers on the neck and says, “I can’t feel a carotid.”'}</p>`,
  q: 'What is this, and what do you do first?',
  opts: [
    ['Sinus tachycardia with a dampened line. Flush it and recheck', 0, 'An EtCO₂ of 8 says otherwise, and a flush would not fix that. Thirty seconds are lost.'],
    ['PEA from an empty heart. Blood under pressure, calcium, and a hand on the aorta', 2, 'The pulse comes back in two minutes at 76/40.'],
    ['PEA. Epinephrine 1 mg and compressions, then look for a cause', 1, 'Compressions move little blood through an empty heart. The pulse returns only after the blood and calcium go in.'],
    ['Ventricular fibrillation. Shock at 200 J', 0, 'The rhythm is organized. A shock will not help it.']],
  after: (s, r) => r.g === 0 && s.fl.arrests > 1 ? 'This is the second arrest, and the cause was not treated. The pulse does not come back.' : r.g === 0 ? 'Then the blood and calcium go in, someone compresses the aorta, and the pulse comes back.' : null,
  post: (s, r) => { if (r.g === 0 && s.fl.arrests > 1) return died(s); s.fl.pack = s.st >= 2 ? 1 : s.fl.pack; s.fl.noBlood = 0; if (s.st >= 2) s.fl.ca2 = 1; bp(s, 76, 40, 136, { pea: false, et: 19, spo2: 95, perf: 0.3 }); },
  why: 'The monitor shows electricity and the arterial line and EtCO₂ show flow, so read them together. In traumatic arrest the reversible causes come first: hypovolemia, hypoxia, tension pneumothorax and tamponade.', src: ['carenzo', 'lagrone', 'wray']
};
NODES.forEach((n, i) => { if (n.ref === 'pea') NODES[i] = { ...PEA, ...n }; });

// ---- engine: replays the answers from the start, so any point in the case can be rebuilt ----
function grade(n, s, a) {
  const opts = typeof n.opts === 'function' ? n.opts(s) : n.opts;
  if (n.type === 'one') {
    const o = opts[a]; if (o[3]) o[3](s);
    return { g: o[1], say: o[2], picked: [a] };
  }
  if (n.type === 'num') { const g = a >= n.min && a <= n.max ? 2 : 0; return { g, say: g ? n.good : n.bad }; }
  if (n.type === 'multi') {
    const right = opts.filter(o => o[1]).length, hit = a.filter(i => opts[i][1]).length, bad = a.length - hit;
    return { g: hit === right && !bad ? 2 : hit >= right * 0.6 && bad <= 1 ? 1 : 0, picked: a, hit, right, bad };
  }
  return n.grade(s, a);
}
function run(answers) {
  const s = newState(), done = []; let k = 0;
  for (const n of NODES) {
    if (s.fl.dead) break;
    if (n.skip && n.skip(s)) continue;
    s.st = n.st; if (n.enter) n.enter(s);
    const before = JSON.parse(JSON.stringify(s));
    if (k >= answers.length) return { s, n, done, before };
    const r = grade(n, s, answers[k]);
    if (n.fx) n.fx(s, r); if (n.post) n.post(s, r);
    const extra = n.after && n.after(s, r); if (extra) r.say = r.say ? r.say + ' ' + extra : extra;
    s.min = n.t + s.delay; const mean = v => (v.sbp + 2 * v.dbp) / 3;
    s.curve.push({ t: s.min, sbp: s.v.sbp, map: mean(s.v), mlow: mean(before.v), g: r.g, low: before.v.sbp, title: n.title });
    done.push({ n, r, a: answers[k], before, after: JSON.parse(JSON.stringify(s)), opts: typeof n.opts === 'function' ? n.opts(before) : n.opts });
    k++;
  }
  return { s, n: null, done };
}
if (typeof module !== 'undefined') module.exports = { NODES, run, REFS, newState, load, outcome, costs, QUIZ };
