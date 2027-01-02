// The case: references, decision points and what each choice does to the patient.
// To update a dose, a number or a source, edit this file. Nothing clinical lives in app.js.
// REFS: [citation, DOI, PMID, short label if needed, web address if there is no DOI]
const REFS = {
  uab: ['UAB Trauma. Acute Management of Traumatic Brain Injury. Updated August 1, 2024.', '', '', 'UAB TBI guideline 2024', 'https://cdn.hs.uab.edu/trauma/Acute%20Management%20of%20Traumatic%20Brain%20Injury%20-%20Aug%202024.pdf'],
  carney: ['Carney N, et al. Guidelines for the management of severe traumatic brain injury, 4th edition. Neurosurgery 2017;80:6-15.', '10.1227/NEU.0000000000001432', '27654000', 'Brain Trauma Foundation 2017'],
  sibicc: ['Hawryluk GWJ, et al. A management algorithm for patients with intracranial pressure monitoring (SIBICC). Intensive Care Med 2019;45:1783-94.', '10.1007/s00134-019-05805-9', '31659383', 'SIBICC 2019'],
  wses: ['Picetti E, et al. WSES consensus: severe adult TBI with polytrauma in the first 24 hours. World J Emerg Surg 2019;14:53.', '10.1186/s13017-019-0270-1', '31798673', 'WSES 2019'],
  conti: ['Conti B, Villacin MK, Simmons JW. Trauma anesthesia for traumatic brain injury. Curr Anesthesiol Rep 2016;6:95-101.', '10.1007/s40140-016-0141-1', ''],
  ncs: ['Cook AM, et al. Guidelines for the acute treatment of cerebral edema in neurocritical care patients. Neurocrit Care 2020;32:647-66.', '10.1007/s12028-020-00959-7', '32227294'],
  bullock: ['Bullock MR, et al. Surgical management of acute subdural hematomas. Neurosurgery 2006;58(3 Suppl):S16-24.', '', '16710968', 'Bullock 2006', 'https://pubmed.ncbi.nlm.nih.gov/16710968/'],
  esicm: ['Robba C, et al. Mechanical ventilation in patients with acute brain injury: ESICM consensus. Intensive Care Med 2020;46:2397-410.', '10.1007/s00134-020-06283-0', '33175276'],
  prolabi: ['Mascia L, et al. Lung-protective ventilation in severe acute brain injury (PROLABI). Am J Respir Crit Care Med 2024;210:1123-31.', '10.1164/rccm.202402-0375OC', '39288368', 'PROLABI 2024'],
  taran: ['Taran S, et al. Dynamic driving pressure in acute brain injury (VENTIBRAIN). Intensive Care Med 2026;52:31-41.', '10.1007/s00134-025-08241-0', '41537840'],
  roberts: ['Roberts DJ, et al. Clinical presentation of patients with tension pneumothorax: a systematic review. Ann Surg 2015;261:1068-78.', '10.1097/SLA.0000000000001073', '25563887'],
  laan: ['Laan DV, et al. Chest wall thickness and decompression failure. Injury 2016;47:797-804.', '10.1016/j.injury.2015.11.045', '26724173'],
  eger: ['Eger EI, Saidman LJ. Hazards of nitrous oxide anesthesia in bowel obstruction and pneumothorax. Anesthesiology 1965;26:61-6.', '10.1097/00000542-196501000-00011', '14257336'],
  price: ['Price J, et al. End-tidal and arterial carbon dioxide gradient in serious TBI. Emerg Med J 2020;37:674-9.', '10.1136/emermed-2019-209077', '32928874'],
  sardesai: ['Sardesai N, et al. Agreement between arterial and end-tidal CO2 in serious TBI. PLoS One 2024;19:e0297113.', '10.1371/journal.pone.0297113', '38306331'],
  collar: ['Núñez-Patiño RA, et al. Impact of cervical collars on intracranial pressure values in TBI: meta-analysis. Neurocrit Care 2020;32:469-77.', '10.1007/s12028-019-00760-1', '31190321', 'Núñez-Patiño 2020'],
  ramos: ['Ramos MB, et al. Effects of head elevation on ICP, CPP and cerebral oxygenation: meta-analysis. Neurocrit Care 2024;41:950-62.', '10.1007/s12028-024-02020-3', '38886326'],
  dual: ['The dual transducer: a solution to the cerebral perfusion pressure transducer placement conundrum in neurointensive care? Neurocrit Care 2023.', '10.1007/s12028-023-01829-8', '37697130', 'Dual transducer paper 2023'],
  icp: ['Hawryluk GWJ, et al. Intracranial pressure: current perspectives on physiology and monitoring. Intensive Care Med 2022;48:1471-81.', '10.1007/s00134-022-06786-y', '35816237'],
  peng: ['Peng C, et al. Hypertonic saline and mannitol for elevated ICP in adults: meta-analysis. J Investig Med 2026.', '10.1177/10815589261507067', '42978144'],
  crash3: ['CRASH-3 collaborators. Tranexamic acid in acute traumatic brain injury. Lancet 2019;394:1713-23.', '10.1016/S0140-6736(19)32233-0', '31623894'],
  safe: ['SAFE Study Investigators. Saline or albumin for fluid resuscitation in TBI. N Engl J Med 2007;357:874-84.', '10.1056/NEJMoa067514', '17761591', 'SAFE-TBI 2007'],
  ket: ['Sciorilli JV, et al. Is ketamine safe for traumatic brain injury? Meta-analysis. J Crit Care 2026;91:155347.', '10.1016/j.jcrc.2025.155347', '41197253'],
  hemotion: ['Turgeon AF, et al. Liberal or restrictive transfusion strategy in TBI (HEMOTION). N Engl J Med 2024;391:722-35.', '10.1056/NEJMoa2404360', '38869931', 'HEMOTION 2024'],
  train: ['Taccone FS, et al. Restrictive vs liberal transfusion in acute brain injury (TRAIN). JAMA 2024;332:1623-33.', '10.1001/jama.2024.20424', '39382241', 'TRAIN 2024'],
  rossaint: ['Rossaint R, et al. The European guideline on management of major bleeding and coagulopathy following trauma: sixth edition. Crit Care 2023;27:80.', '10.1186/s13054-023-04327-7', '36859355', 'European guideline 2023'],
  rescue: ['Hutchinson PJ, et al. Craniectomy versus craniotomy for acute subdural hematoma. N Engl J Med 2023;388:2219-29.', '10.1056/NEJMoa2214172', '37092792']
};
const STAGES = ['Trauma bay', 'CT and monitors', 'Raised ICP', 'Craniotomy', 'Handoff'];
const SKILLS = { air: 'Chest and ventilator', cpp: 'Perfusion pressure', icp: 'Lowering ICP', mon: 'Reading monitors', lab: 'Gases and CO₂', com: 'Planning and handoff' };

// Set vital signs. QT follows heart rate unless it is given. A brain injury pattern lengthens it later in the case.
const set = (s, o) => { Object.assign(s.v, o); if (o.hr && !o.qt) s.v.qt = Math.round((s.fl.longQt ? 530 : 405) * Math.sqrt(60 / s.v.hr)); };
const mapOf = v => Math.round((v.sbp + 2 * v.dbp) / 3), cppOf = v => mapOf(v) - Math.round(v.icp);
const harm = (s, k = 1) => { s.fl.harm = (s.fl.harm || 0) + k; };
// Each choice that lowers the pressure or oxygen reaching the brain, or leaves ICP or CO₂ untreated, adds to harm.
// The total sets the ICP when the drain goes in, the swelling at the end of the case, the pupils and the outcome.
// The cutoffs are teaching rules for this case, not a validated model. The best path adds nothing.
const outcome = s => { const h = s.fl.harm || 0; return h < 2 ? 0 : h < 5 ? 1 : h < 10 ? 2 : 3; };
const END = [   // ICP, pressure at the ear, heart rate and pupils [right, left] when he leaves the OR
  { icp: 13, sbp: 116, dbp: 60, hr: 76, p2: 0.8, pup: [[3, 'brisk'], [3, 'brisk']] },
  { icp: 19, sbp: 118, dbp: 62, hr: 82, p2: 1.1, pup: [[4, 'slow'], [3, 'brisk']] },
  { icp: 27, sbp: 122, dbp: 66, hr: 94, p2: 1.35, pup: [[5, 'fixed'], [3, 'slow']] },
  { icp: 46, sbp: 104, dbp: 54, hr: 112, p2: 1.7, pup: [[6, 'fixed'], [6, 'fixed']] }];
const newState = () => ({
  fl: {}, delay: 0, gases: [], curve: [], given: [],
  v: { hr: 96, sbp: 148, dbp: 82, spo2: 95, vent: 20, et: 34, temp: 36.5, qt: 320, ta: 0.27, ppv: 8, perf: 0.8, art: false, icp: null, p2: 1.3, pip: null, plat: null, peep: 5, vts: 480, vte: null, fio2: 1, cough: 0 }
});
// Blood gases. Bicarbonate is calculated from pH and PCO2, so the numbers always agree.
const gas = (n, when, ph, pco2, o) => ({ n, when, ph, pco2, hco3: +(24 * pco2 / 10 ** (9 - ph)).toFixed(1), ...o });

const NODES = [
/* ---------------- 1. TRAUMA BAY ---------------- */
{ id: 'prep', st: 0, t: -3, sk: 'com', type: 'multi', pick: 4,
  title: 'Preparing for arrival',
  scene: () => `<p>The paramedic is on the radio. “Seventy-year-old man, hit on the head with a bat and stabbed once in the left chest. GCS was 7. We intubated with ketamine and rocuronium 20 minutes ago. Pressure 148/82, heart rate 96, sat 95% on 100%. He’s getting a little harder to bag.”</p>`,
  q: 'Pick the four jobs that matter most before he arrives.',
  opts: [
    ['Open the chest tube set and have a decompression needle and scalpel in reach', 1, 'A stab wound to the chest, positive pressure and a bag that is getting stiffer. He may need this before anything else.'],
    ['Set the ventilator from height, not weight, with capnography on', 1, 'Volume and CO₂ both reach the brain. You want them measured from the first minute.'],
    ['Draw up a sedative, an opioid and a vasopressor', 1, 'The field ketamine is wearing off. Coughing raises ICP, and the drugs that stop it lower the pressure.'],
    ['Have 3% saline, 250 mL, in the room', 1, 'It is the first hyperosmolar drug in the UAB guideline. You will need it quickly if a pupil dilates.'],
    ['Draw up dexamethasone 10 mg for brain swelling', 0, 'Steroids do not help in brain injury. High-dose methylprednisolone raised mortality.'],
    ['Plan to ventilate at 28 a minute from arrival to keep ICP down', 0, 'Early low CO₂ narrows the vessels when flow is already lowest. Hyperventilation is for herniation and only for a short time.'],
    ['Thaw plasma and platelets to give on arrival', 0, 'He takes no anticoagulant and nothing suggests a clotting problem. Send the tests and treat what they show.']],
  after: (s, r) => r.g === 2 ? 'The room is ready for the chest and the head.' : 'He arrives before everything you will need is out.',
  why: 'He has two injuries that make each other worse. Low oxygen and low pressure from the chest cause a second injury to the brain, so the chest comes first and you have to be ready for it.', src: ['uab', 'wses', 'carney'] },

{ id: 'pip', st: 0, t: 1, sk: 'air', type: 'one', ex: () => ['vent'],
  enter: s => set(s, { hr: 106, sbp: 138, dbp: 80, spo2: 93, et: 35, vent: 14, pip: 34, plat: 29, vts: 480, vte: 465 }),
  title: 'Airway pressures on arrival',
  scene: () => `<p>He is on your ventilator, volume control. The tube is at 23 cm at the teeth and the capnogram is square. Breath sounds are quieter on the left. There is a 2 cm wound in the left fifth intercostal space, anterior axillary line. You do an inspiratory hold.</p>`,
  q: 'Peak pressure is 34 and plateau is 29 cmH₂O. What does that tell you?',
  opts: [
    ['Airway resistance is high. Give albuterol and pass a suction catheter', 0, 'Peak minus plateau is only 5. With bronchospasm or a blocked tube the peak rises and the plateau stays low.'],
    ['The lung or chest is stiff. With this wound it is a pneumothorax until shown otherwise. Look with ultrasound now', 2, 'There is no lung sliding on the left. The surgeon opens the chest tube set.'],
    ['The tube is in the right main bronchus. Pull it back 4 cm', 0, 'That also raises both pressures, but the tube is at 23 cm. At 19 cm it could come out of the larynx.'],
    ['He is light. Give rocuronium and recheck after CT', 0, 'The chest needs an answer before the scanner. He was paralyzed 20 minutes ago and is not coughing.']],
  why: 'Peak pressure is resistance plus stiffness. Plateau is stiffness alone. Both high means the problem is in the lung, the pleura, the chest wall or the abdomen. Compliance here is 480 ÷ (29 − 5), or 20 mL/cmH₂O.', src: ['roberts', 'taran'] },

{ id: 'drop', st: 0, t: 3, sk: 'air', type: 'one', ex: () => ['vent'],
  enter: s => set(s, { hr: 128, sbp: 76, dbp: 46, spo2: 84, et: 22, pip: 48, plat: 43, vte: 290, ppv: 22, perf: 0.3 }),
  title: 'Sudden change in vital signs',
  scene: () => `<p>As he is moved onto the stretcher the high-pressure alarm sounds. The ventilator is cutting each breath short, so exhaled volume is 290 mL of the 480 you set. Pressure is 76/46 and SpO₂ is 84%. The left chest is not moving.</p>`,
  q: 'What happens first?',
  opts: [
    ['Get a portable chest film', 0, 'The film takes three minutes. At 54/30 and SpO₂ 71% the surgeon opens the chest without it.', s => { harm(s); s.delay += 3; set(s, { hr: 134, sbp: 54, dbp: 30, spo2: 71, et: 14, perf: 0.12 }); }],
    ['A liter of saline and phenylephrine 200 mcg', 0, 'The pressure touches 84/52 and falls again. The veins are already full and the heart cannot fill.', s => { harm(s); s.delay += 2; set(s, { hr: 132, sbp: 62, dbp: 38, spo2: 76, et: 16, perf: 0.18 }); }],
    ['Open the left chest now, with a finger or a long needle at the 5th space, anterior axillary line', 2, 'Air rushes out. The pressure, the saturation and the airway pressure all recover within a minute.', s => set(s, { hr: 106, sbp: 118, dbp: 66, spo2: 96, et: 36, pip: 25, plat: 20, vte: 440, ppv: 9, perf: 0.75 })],
    ['Raise PEEP to 12 and FiO₂ to 1.0', 0, 'FiO₂ is already 1.0. More pressure pushes more air into the pleura, and the pulse gets weaker.', s => { harm(s); s.delay += 2; set(s, { hr: 136, sbp: 52, dbp: 30, spo2: 72, et: 13, pip: 54, plat: 49, vte: 210, perf: 0.12 }); }],
    ['A 5 cm needle at the 2nd space, midclavicular line', 1, 'You hear nothing, and a second attempt at the side works. The idea was right. A 5 cm needle fails in about 38% of patients at that site and 13% at the anterior axillary line.', s => { s.delay += 1; set(s, { hr: 110, sbp: 108, dbp: 60, spo2: 94, et: 35, pip: 26, plat: 21, vte: 440, ppv: 10, perf: 0.65 }); }]],
  why: 'Tension pneumothorax is quicker and harsher on a ventilator. In a review of 183 cases the odds of hypotension were 12.6 times higher than in patients breathing on their own, and 7 in 10 of those who crashed did so within minutes. For his brain, each of those minutes is low pressure and low oxygen together.', src: ['roberts', 'laan', 'carney'] },

{ id: 'neuro', st: 0, t: 6, sk: 'mon', type: 'one', ex: () => ['pupils'],
  enter: s => set(s, { hr: 100, sbp: 122, dbp: 68, spo2: 97, et: 36, pip: 25, plat: 20, vte: 430, ppv: 9, perf: 0.8 }),
  title: 'Neurologic exam',
  scene: () => `<p>A chest tube is in and bubbling, with 200 mL of blood. The junior resident has rocuronium 50 mg ready. “I’ll give this so he’s still for the scan?” It is about 30 minutes since the field dose.</p>`,
  q: 'What do you want?',
  opts: [
    ['Yes, give it. He has to be still for CT', 0, 'You have just erased the exam for the next 40 minutes, before anyone recorded one.', s => { s.fl.noExam = 1; }],
    ['Pupils, train-of-four and the best motor response first. Then sedate and give an opioid', 2, 'Two twitches of four. Both pupils are 3 mm and brisk, and he withdraws from a pinch. It is written on the board with the time.'],
    ['Record GCS 3T and go', 0, 'That number describes the rocuronium. It could lead someone to give up on him or to operate on him.'],
    ['Stop all sedation until neurosurgery arrives', 1, 'You get a good exam, and he coughs on the tube for five minutes. A short window is enough.']],
  why: 'UAB guidance is to avoid paralytics until the first exam is done, to use short-acting drugs if they are needed for safety, and to write down the time. Pupils still work with a neuromuscular blocker on board. If the exam will decide an operation, sugammadex is an option with the attending and pharmacy.', src: ['uab', 'conti'] },

{ id: 'vt', st: 0, t: 8, sk: 'air', type: 'num', unit: 'mL', min: 425, max: 570, ex: () => ['vent'],
  title: 'Tidal volume',
  scene: () => `<p>He is 175 cm tall and weighs 80 kg. The ventilator now shows 480 mL going in and 430 coming back. The other 50 mL is leaving through the chest tube.</p>`,
  q: 'What tidal volume do you set?', help: 'Male predicted body weight = 50 + 0.91 × (height in cm − 152.4). Use 6 to 8 mL/kg.',
  good: 'Predicted weight is 71 kg, so 6 to 8 mL/kg is 425 to 570 mL.',
  bad: 'Predicted weight is 71 kg, so aim for 425 to 570 mL, which is 6 to 8 mL/kg.',
  why: 'There is no brain-specific tidal volume. ESICM advises the same lung protection as for anyone else while ICP is not a problem. PROLABI, a trial of 190 brain-injured patients without ARDS, tested lower volumes with higher PEEP and found more deaths, 28.9% against 15.1%. It stopped early, so read it with care. Stay in the range, keep plateau low and do not let CO₂ climb to get to 6. Report the leak each time you read the exhaled volume.', src: ['esicm', 'prolabi', 'taran'] },

{ id: 'target', st: 0, t: 9, sk: 'cpp', type: 'one',
  title: 'Blood pressure target before ICP is known',
  scene: () => `<p>“Stab wound to the chest,” says the emergency resident. “Shouldn’t we let him ride at 90?” Chest tube output is 200 mL and has slowed. Pressure is 122/68. He takes lisinopril for hypertension.</p>`,
  q: 'What do you aim for?',
  opts: [
    ['Systolic about 90 until the chest is sorted out', 0, 'That is for uncontrolled bleeding with a healthy brain. His bleeding has slowed and his brain is injured.', s => harm(s)],
    ['MAP at least 65, as for any anesthetic', 0, 'If his ICP is 20, a MAP of 65 leaves a perfusion pressure of 45.', s => harm(s)],
    ['Systolic at least 110 and MAP at least 80', 2, 'The nurse writes both numbers on the board.'],
    ['Systolic at least 100', 0, 'The Brain Trauma Foundation suggests 100 for ages 50 to 69 and 110 for ages 15 to 49 and over 70. At 70 he is on the line, so his floor is 110.'],
    ['Systolic under 140 to limit bleeding in the head', 0, 'That comes from spontaneous hemorrhage. In trauma, hypotension is the danger.', s => harm(s)]],
  why: 'Without a monitor, assume ICP is about 20. A MAP of 80 then gives a perfusion pressure of 60. The Brain Trauma Foundation suggests a systolic of at least 110 for ages 15 to 49 and over 70, and at least 100 for ages 50 to 69. The old single cutoff of 90 is out of date.', src: ['carney', 'conti'] },

{ id: 'orders', st: 0, t: 10, sk: 'icp', type: 'multi',
  title: 'Orders before CT',
  scene: () => `<p>He is flat on his back in a tight collar. Injury was about an hour ago. The scanner is ready in five minutes.</p>`,
  q: 'Choose everything you want done.',
  opts: [
    ['Propofol infusion and fentanyl', 1, 'UAB prefers this pair. An hour of pain with no exam to show it will raise ICP.'],
    ['Tilt the whole bed head up 30°, head in the midline', 1, 'Reverse Trendelenburg raises the head without bending a spine that is not cleared.'],
    ['Check that the collar is not pressing on the neck veins', 1, 'You should be able to slide a finger under it. Collars raised ICP by about 4 mmHg in five studies.'],
    ['Arterial line, as long as CT does not wait for it', 1, 'You need beat-to-beat pressure and gases. CT is still the priority.'],
    ['Gas, sodium, CBC, coagulation tests and TEG', 1, 'Send them to be sure. You also need a starting sodium before hypertonic saline.'],
    ['TXA 2 g IV over 20 minutes', 0, 'CRASH-3 showed no significant overall reduction in head injury death, 18.5% with TXA and 19.8% with placebo. The subgroup with mild to moderate injury did better. Severe injury did not benefit, and his is severe.'],
    ['Albumin 5%, 500 mL', 0, 'In the SAFE brain injury patients, two-year mortality was 33% with albumin and 20% with saline.'],
    ['Half-normal saline with dextrose at 100 mL an hour', 0, 'Free water moves into the injured brain, and extra glucose is harmful. Use normal saline. Lactated Ringer’s is slightly hypotonic, and the European guideline says to avoid it in severe head injury.']],
  fx: (s, r) => { const p = i => r.picked.includes(i); s.fl.seda = p(0); s.fl.up = p(1); s.v.art = p(3); set(s, { hr: p(0) ? 90 : 108, sbp: p(0) ? 120 : 146, dbp: p(0) ? 66 : 84 }); if (p(5)) s.given.push('TXA 2 g'); if (!r.g) harm(s); },
  after: (s, r) => s.fl.seda ? 'He settles on the ventilator.' : 'He has had nothing for pain and his heart rate is climbing.',
  why: 'These are the first steps for every severe brain injury, whether or not ICP is known: position, neck veins, comfort, oxygen, CO₂ and pressure. They cost little and can start before the scan.', src: ['uab', 'collar', 'ramos', 'safe', 'crash3', 'rossaint'] },

{ id: 'gas1', st: 0, t: 14, sk: 'lab', type: 'one', ex: () => ['gas', 'labs'],
  enter: s => { set(s, { hr: 92, sbp: 120, dbp: 66, spo2: 97, et: 36, vent: 14, art: true, fio2: 0.6, vte: 440 }); s.gases.push(gas(1, 'Trauma bay, FiO₂ 0.6', 7.28, 52, { po2: 96, bd: 2, lac: s.fl.harm ? 3.6 : 2.7, hb: 12.4, na: 139, k: 3.9, ica: 1.16, glu: 172, osm: 292 })); },
  title: 'First arterial blood gas',
  scene: () => `<p>The arterial line is in. The junior resident looks at the monitor: “EtCO₂ is 36, so his CO₂ is perfect.” The coagulation tests and TEG are normal.</p>`,
  q: 'What do you do with this gas?',
  opts: [
    ['Nothing. EtCO₂ is in the target range', 0, 'The brain sees the arterial CO₂, which is 52. It is opening his cerebral vessels and raising ICP.', s => harm(s)],
    ['Give bicarbonate for the acidosis', 0, 'Bicarbonate is 24. This is a respiratory acidosis, and bicarbonate turns into more CO₂.', s => harm(s)],
    ['Raise the tidal volume to 800 mL', 0, 'It would lower CO₂ through a lung that has just been re-expanded and has a hole in it. Use the rate.', s => harm(s)],
    ['Raise the rate to bring PaCO₂ to 35 to 40, and remember the gap of 16', 2, 'You write “PaCO₂ 52, EtCO₂ 36” next to each other on the board.']],
  why: 'The arterial to end-tidal gap averaged 13 mmHg on arrival in one study of serious brain injury, and 15 when the chest was injured too. The correlation was poor. Set the ventilator from a gas, then use EtCO₂ to follow changes. Repeat the gas when the chest changes. Clotting is normal and needs nothing more.', src: ['price', 'sardesai', 'uab'] },

{ id: 'rate', st: 0, t: 15, sk: 'lab', type: 'num', unit: 'breaths a minute', min: 18, max: 21,
  title: 'Respiratory rate',
  scene: () => `<p>PaCO₂ is 52 at a rate of 14 with the tidal volume unchanged. You want a PaCO₂ of 38.</p>`,
  q: 'What rate do you set?', help: 'At a steady tidal volume, new rate = old rate × current PaCO₂ ÷ target PaCO₂.',
  good: '14 × 52 ÷ 38 is 19.', bad: 'Set about 19. That is 14 × 52 ÷ 38.',
  fx: (s, r) => { if (!r.g) harm(s); },
  post: s => set(s, { vent: 19, et: 27 }),
  why: 'EtCO₂ falls to 27, and with this gap that is right. If someone sees 27 and turns the rate down, his arterial CO₂ goes back to 50. Watch that he has time to exhale as the rate goes up. The estimate assumes dead space stays the same, so confirm it with a gas in 15 minutes.', src: ['uab', 'price', 'esicm'] },

/* ---------------- 2. CT AND MONITORS ---------------- */
{ id: 'ct', st: 1, t: 21, sk: 'com', type: 'one', ex: () => ['ct1'],
  enter: s => set(s, { hr: 88, sbp: 122, dbp: 66, spo2: 98, et: 27, pip: 25, plat: 20, vte: 455 }),
  title: 'Head CT',
  scene: () => `<p>Right acute subdural hematoma, <b>8 mm</b> thick, with <b>4 mm</b> of midline shift and right temporal contusions. The left lung is up, the chest tube is in place and the heart and great vessels are clear. No cervical fracture is seen, but the spine is not cleared yet.</p>`,
  q: 'What do you plan with neurosurgery?',
  opts: [
    ['ICU, sedation off, neuro checks every hour', 0, 'He was GCS 7 with an abnormal scan. You cannot follow an exam that sedation and rocuronium have hidden.', s => harm(s, 2)],
    ['An ICP monitor now, levetiracetam, and a clear trigger for surgery', 2, '“I’ll put in a ventricular drain,” says the neurosurgeon. “If the ICP won’t stay under 20 or a pupil changes, we operate. My room is 30 minutes from being free.”'],
    ['Extubate him to get a proper exam', 0, 'He has a GCS of 7, a chest tube and a swelling brain. He needs his airway and his CO₂ controlled.', s => harm(s, 2)],
    ['Craniotomy immediately, before anything else', 1, 'It may come to that. This clot is under the usual limits of 10 mm thick or 5 mm of shift, so ICP and pupils decide.']],
  after: (s, r) => { s.given.push('Levetiracetam 500 mg'); },
  why: 'Surgical guidance is to evacuate a subdural over 10 mm thick or with over 5 mm of shift whatever the GCS. A smaller one in a comatose patient goes to surgery if GCS has dropped by 2, the pupils are asymmetric or fixed, or ICP is over 20. UAB places a monitor for GCS 8 or less with an abnormal scan and gives one dose of levetiracetam 500 mg.', src: ['bullock', 'uab', 'wses'] },

{ id: 'ekg', st: 1, t: 23, sk: 'mon', type: 'one', ex: () => ['ecg'],
  enter: s => { s.fl.longQt = 1; set(s, { hr: 84, ta: -0.38 }); },
  title: 'EKG after CT',
  scene: () => `<p>The nurse prints a strip because the monitor looks different. Pressure is 122/66 and steady.</p>`,
  q: 'What is the most likely cause, and what do you do?',
  opts: [
    ['Acute coronary occlusion. Aspirin and heparin', 0, 'Heparin with a fresh subdural could kill him. Get a 12-lead and troponin first.', s => harm(s, 4)],
    ['Changes from the brain injury. Get a 12-lead, troponin, potassium and magnesium, avoid drugs that prolong the QT, and keep going', 2, 'Troponin is slightly raised. The echo later shows normal function and no effusion.'],
    ['Tamponade from the stab wound. Go to the OR for a window', 1, 'It is right to think of it with this wound. The ultrasound showed no fluid, the pressure is steady and this is not the EKG of tamponade. Repeat the ultrasound if the pressure falls.'],
    ['Low potassium. Give 40 mEq quickly', 0, 'His potassium is 3.9. Check it again, since mannitol and hypertonic saline will lower it.']],
  why: 'Brain injury can cause deep inverted T waves, U waves, ST changes, a long QT and a stunned ventricle. The QT here is about 450 ms at a rate of 84, or roughly 530 corrected. Leave out ondansetron and haloperidol for now. A weak heart also changes which vasopressor you choose.', src: ['conti'] },

{ id: 'wave', st: 1, t: 32, sk: 'mon', type: 'one', ex: () => ['icp'], hideCpp: 1,
  enter: s => { set(s, { hr: 90, sbp: 120, dbp: 63, icp: [28, 30, 33, 36][outcome(s)], p2: 1.35, et: 28, spo2: 98 }); s.fl.icpOnly = 1; },
  title: 'ICP waveform',
  scene: s => `<p>The ventricular drain is in and leveled at the ear canal. ICP is ${s.v.icp}. The neurosurgeon asks you to look at the shape of the wave before the number.</p>`,
  q: 'What does the waveform show?',
  opts: [
    ['A normal waveform. The number is probably an error', 0, 'In a normal wave P1 is the tallest and the peaks step down.'],
    ['P2 is taller than P1. The brain has lost compliance and small changes will now raise ICP a lot', 2, 'The neurosurgeon nods. “So nobody lets him cough.”'],
    ['A damped line. Flush the drain toward the patient', 0, 'All three peaks are clear, so it is not damped. Never flush a ventricular drain unless neurosurgery tells you to.'],
    ['Plateau waves. He is having a seizure', 0, 'Plateau waves are rises that last 5 to 20 minutes. This is the shape of single beats.']],
  why: 'P1 is the arterial pulse, P2 reflects compliance and P3 follows aortic valve closure. When P2 passes P1, the skull has used up its reserve. From here a cough, a tight collar or a few mmHg of CO₂ matters.', src: ['icp', 'sibicc'] },

{ id: 'cpp', st: 1, t: 32, sk: 'cpp', type: 'num', unit: 'mmHg', min: s => cppOf(s.v) - 1, max: s => cppOf(s.v) + 1,
  title: 'Cerebral perfusion pressure',
  scene: s => `<p>Arterial pressure is 120/63 with the transducer at the heart. ICP is ${s.v.icp}. The bed is flat for the drain placement, so the heart and the ear are at the same level.</p>`,
  q: 'What is his cerebral perfusion pressure?', help: 'CPP = MAP − ICP',
  hideCpp: 1, post: s => { s.fl.icpOnly = 0; },
  good: s => `82 − ${s.v.icp} is ${cppOf(s.v)}. The goal is 60 to 70.`, bad: s => `It is ${cppOf(s.v)}. MAP is 82 and ICP is ${s.v.icp}. The goal is 60 to 70.`,
  why: 'Treat an ICP that stays over 22 and keep CPP between 60 and 70. You can raise MAP, lower ICP or do both. Start with the ICP, because most of the first steps are free.', src: ['carney', 'sibicc', 'uab'] },

/* ---------------- 3. RAISED ICP ---------------- */
{ id: 'look', st: 2, t: 33, sk: 'icp', type: 'multi', ex: () => ['bed'],
  title: 'Bedside check for causes of raised ICP',
  scene: s => `<p>ICP is ${s.v.icp}. The junior resident says, “Mannitol?” You look at the patient first.</p>`,
  q: 'Choose everything you do now.',
  opts: [
    ['Loosen the collar while someone holds the head in line', 1, 'ICP rose about 4 mmHg with a collar on and fell about 3 when it came off. Keep the spine protected and take the pressure off the veins.'],
    ['Turn the head back to the midline', 1, 'Turning the neck kinks a jugular vein.'],
    ['Replace the tie around the neck with tape', 1, 'A tube tie works like a tourniquet on the neck veins.'],
    ['Tilt the bed head up 30°', 1, 'In 25 studies, 30° lowered ICP by about 5 to 6 mmHg and CPP did not change significantly.'],
    ['Sit him up to 70°', 0, 'Going from 30° to 45° added nothing to ICP. Higher than that costs blood pressure, and it bends a spine that is not cleared.'],
    ['Put the head down to improve blood flow', 0, 'Venous drainage gets worse and ICP climbs.'],
    ['Mannitol 80 g now, before moving anything', 0, 'He still has four fixable reasons for a high ICP. Fix those in the next minute and look again.']],
  fx: (s, r) => { const p = i => r.picked.includes(i); let d = 0; if (p(0)) d += 2; if (p(1)) d += 1; if (p(2)) d += 1; if (p(3)) d += 3; if (p(5)) d -= 7; if (!r.g) harm(s); s.v.icp -= d; if (p(4)) set(s, { sbp: 98, dbp: 52, hr: 98 }); },
  after: (s, r) => r.g === 2 ? `ICP comes down to ${s.v.icp} in two minutes, with no drugs.` : `ICP is ${s.v.icp}. The nurse points out what is left, and you fix it together.`,
  why: 'The skull drains through the neck veins. Collar, head position, tube tie and bed angle all act on the same outflow. Also check for a full bladder, a tight chest and a ventilator he is fighting.', src: ['collar', 'ramos', 'uab', 'ncs'] },

{ id: 'level', st: 2, t: 35, sk: 'cpp', type: 'num', unit: 'mmHg', ex: () => ['level'],
  enter: s => set(s, { hr: 88, sbp: 122, dbp: 65, icp: [22, 23, 25, 26][outcome(s)], p2: 1.2, et: 28 }),
  min: s => cppOf(s.v) - 12, max: s => cppOf(s.v) - 10,
  title: 'Arterial transducer level',
  scene: s => `<p>The bed is now head up 30°. The monitor shows a MAP of 84, an ICP of ${s.v.icp} and a CPP of ${cppOf(s.v)}. The arterial transducer is still at the heart. The ear canal is <b>15 cm higher</b>.</p>`,
  q: 'What is the perfusion pressure at the brain?', help: 'Each 1.36 cm of height is 1 mmHg.',
  good: s => `15 cm is 11 mmHg. MAP at the ear is 73, so CPP is ${cppOf(s.v) - 11}. The monitor was hiding that.`,
  bad: s => `It is ${cppOf(s.v) - 11}. 15 cm ÷ 1.36 is 11 mmHg, so MAP at the ear is 73. Then take away the ICP of ${s.v.icp}.`,
  post: s => { s.fl.lev = 1; set(s, { sbp: 111, dbp: 54 }); },
  why: 'You move the transducer to the ear canal, and from here on the monitor shows pressure at the brain. Centers do this differently, and the national target of 60 to 70 was written with the transducer at the heart. Agree on one level with neurosurgery and say it at every handoff. The error with the head up is about 10 to 13 mmHg, which is as wide as the target.', src: ['dual', 'carney'] },

{ id: 'press', st: 2, t: 36, sk: 'cpp', type: 'one', ex: s => ['art'],
  title: 'Low cerebral perfusion pressure',
  scene: s => `<p>With the transducer at the ear, pressure is 111/54, ICP is ${s.v.icp} and CPP is ${cppOf(s.v)}. Pulse pressure variation is 9%. He has had 1 L of saline, and the chest drain has put out 30 mL in the last half hour.</p>`,
  q: 'How do you get CPP over 60?',
  opts: [
    ['Albumin 5%, 500 mL, wide open', 0, 'He is not short of volume, and albumin did worse than saline in brain injury.', s => { harm(s); set(s, { sbp: 114, dbp: 56 }); }],
    ['Start norepinephrine and titrate to a CPP of 60 to 70', 2, 'MAP comes up to 87 on a small dose. ICP does not move.', s => set(s, { sbp: 128, dbp: 66, hr: 84 })],
    ['Double the propofol to bring ICP down', 0, 'ICP falls by 2 and MAP falls by 13. CPP is now lower than when you started.', s => { harm(s); set(s, { sbp: 90, dbp: 45, hr: 82 }); s.v.icp -= 2; }],
    ['Push norepinephrine until CPP is over 90 for safety', 0, 'ICP climbs with the pressure. Driving CPP over 70 with fluid and pressors has been linked to lung failure.', s => { harm(s); set(s, { sbp: 170, dbp: 92, hr: 72 }); s.v.icp += 6; }]],
  post: s => s.given.push('Norepinephrine'),
  why: 'Check volume, then treat tone. The propofol he needs for his ICP is part of why the pressure is low. If ICP rises when you raise MAP, autoregulation is not working, so go back to the lower pressure. Phenylephrine is a reasonable alternative if the heart rate and function are good.', src: ['carney', 'sibicc', 'dual'] },

{ id: 'cough', st: 2, t: 39, sk: 'icp', type: 'one', ex: () => ['vent'],
  enter: s => set(s, { hr: 118, sbp: 172, dbp: 94, icp: 40, p2: 1.6, pip: 50, plat: 22, vte: 300, vent: 27, spo2: 95, et: 31, cough: 1, qt: 330 }),
  title: 'High-pressure alarm in holding',
  scene: () => `<p>The respiratory therapist suctions the tube. Peak pressure jumps to 50, exhaled volume drops to 300 mL and ICP goes to 40. Breath sounds are equal, the chest drain is swinging and both pupils are 3 mm.</p>`,
  q: 'What do you do?',
  opts: [
    ['Labetalol 20 mg for the blood pressure', 0, 'MAP falls to 76 with an ICP of 40. CPP is 36.', s => { harm(s); set(s, { hr: 84, sbp: 112, dbp: 58, cough: 1 }); }],
    ['Fentanyl 100 mcg and propofol 40 mg, then raise both infusions', 2, 'He stops coughing. ICP is 24 within two minutes and the ventilator goes quiet.', s => set(s, { hr: 86, sbp: 126, dbp: 64, icp: 24, p2: 1.25, pip: 26, plat: 20, vte: 460, vent: 19, spo2: 98, et: 28, cough: 0 })],
    ['Rocuronium 80 mg', 1, 'The coughing stops and ICP falls to 28. Heart rate is still 116, because he is paralyzed and in pain. Treat that first and paralyze second.', s => set(s, { hr: 116, sbp: 160, dbp: 90, icp: 28, p2: 1.35, pip: 26, plat: 20, vte: 460, vent: 19, spo2: 98, et: 28, cough: 0 })],
    ['Decompress the left chest again', 0, 'The drain is swinging and the breath sounds are equal. A needle in a light patient sends ICP to 44.', s => { s.v.icp = 44; }]],
  post: s => s.given.push('Fentanyl, propofol'),
  why: 'Peak is 50 and plateau is 22. The lung is as easy to inflate as before, and the pressure comes from coughing against the ventilator. Coughing raises chest pressure, blocks venous drainage and doubles his ICP. Plan ahead for suctioning, moving, pins and incision, and give fentanyl before each one. Ketamine is not banned here: a 2026 meta-analysis found no clear rise in ICP, though hypotension was more common.', src: ['uab', 'sibicc', 'ket'] },

{ id: 'tiers', st: 2, t: 41, sk: 'icp', type: 'order',
  enter: s => set(s, { hr: 84, sbp: 126, dbp: 64, icp: 24, p2: 1.25, pip: 26, plat: 20, vte: 460, vent: 19, spo2: 98, et: 28, cough: 0 }),
  title: 'Order of treatments for raised ICP',
  scene: () => `<p>The junior resident asks, “If this isn’t enough, what comes next?” Each step carries more risk than the one before it.</p>`,
  q: 'Tap the steps from first to last.',
  opts: [
    ['Trial of paralysis, or PaCO₂ 32 to 35', 2], ['Head up, neck free, normal CO₂, sedated and comfortable', 0], ['Decompressive craniectomy, barbiturates', 3], ['Drain CSF, deepen sedation, 3% saline or mannitol', 1]],
  grade: (s, a) => { const ok = a.join() === '1,3,0,2', g = ok ? 2 : a[0] === 1 && a[3] === 2 ? 1 : 0; return { g, say: ok ? 'That is the order.' : g ? 'You have the ends right. Drainage and hyperosmolar drugs come before paralysis and lower CO₂.' : 'Start with position and comfort. Keep craniectomy and barbiturates for last.' }; },
  why: 'This is the SIBICC consensus. Steps within a tier are equal, so choose by patient. It is expert opinion and not trial evidence. Skip ahead when there is something to remove: a growing subdural is treated by taking it out.', src: ['sibicc', 'bullock'] },

{ id: 'osm', st: 2, t: 43, sk: 'icp', type: 'dose', ex: () => ['gas'],
  enter: s => { set(s, { icp: 27, sbp: 126, dbp: 65, hr: 84, p2: 1.35, fio2: 0.5 }); s.gases.push(gas(2, 'Holding, FiO₂ 0.5', 7.38, 39, { po2: 108, bd: 2, lac: 2.2, hb: 11.6, na: 140, k: 3.8, ica: 1.14, glu: 164, osm: 294 })); },
  title: 'First hyperosmolar dose',
  scene: () => `<p>ICP is back to 27 after draining 8 mL of CSF. He is well sedated and the CO₂ is right. He has two good peripheral IVs and no central line. He is on a small dose of norepinephrine. Weight is 80 kg.</p>`,
  q: 'Choose a drug and set the dose.',
  agents: { '3% saline': [500, 25, 'mL'], 'Mannitol 20%': [120, 5, 'g'], '23.4% saline': [60, 5, 'mL'] },
  grade: (s, a) => {
    const x = a.mg; let g, say;
    s.given.push(`${a.d} ${x} ${a.u}`);
    if (a.d === '3% saline') {
      if (x >= 200 && x <= 350) { g = 2; say = 'ICP falls to 19 over ten minutes, and MAP comes up a little with it.'; set(s, { icp: 19, sbp: 130, dbp: 66 }); }
      else if (x < 200) { g = 1; say = 'The right drug, and a small dose. ICP reaches 24. The UAB bolus is 250 mL.'; set(s, { icp: 24 }); }
      else { g = 1; say = 'ICP falls to 18. This is more than one bolus. Give 250 mL, recheck the sodium and repeat if you need to.'; set(s, { icp: 18, sbp: 134, dbp: 68 }); }
    } else if (a.d[0] === 'M') {
      if (x >= 20 && x <= 80) { g = 1; say = `ICP falls to 20. An hour later he has made 900 mL of urine and needs more norepinephrine. That is ${(x / 80).toFixed(2)} g/kg, a correct dose, but he has a chest injury and is on a pressor. Saline was the better first choice.`; set(s, { icp: 20, sbp: 114, dbp: 56, hr: 92 }); }
      else { g = 0; say = x < 20 ? 'Too little to do anything. The range is 0.25 to 1 g/kg, or 20 to 80 g.' : 'Over 1 g/kg. He loses volume quickly and the pressure follows. The range is 0.25 to 1 g/kg, or 20 to 80 g.'; harm(s); set(s, x < 20 ? { icp: 26 } : { icp: 19, sbp: 94, dbp: 46, hr: 104 }); }
    } else { g = x >= 25 && x <= 35 ? 1 : 0; say = g ? 'ICP falls to 18. Thirty milliliters is a usual dose, but it should go through a central line and he has none.' : 'The usual dose is 30 mL, through a central line. He has none.'; set(s, { icp: g ? 18 : 23 }); }
    return { g, say };
  },
  why: 'UAB gives 3% saline 250 mL first and keeps mannitol, 1 g/kg over 15 minutes, for active herniation and only if the patient is not hypovolemic. The 2020 Neurocritical Care guideline also suggests hypertonic saline first. A 2026 meta-analysis of 16 studies found a slightly larger fall in ICP with saline and no difference in mortality or recovery. Stop and think when sodium passes 155 to 160.', src: ['uab', 'ncs', 'peng', 'sibicc'] },

{ id: 'nmb', st: 2, t: 48, sk: 'icp', type: 'one',
  enter: s => set(s, { icp: 23, sbp: 126, dbp: 65, hr: 82, vent: 22, p2: 1.3, cough: 0 }),
  title: 'Neuromuscular blockade',
  scene: () => `<p>ICP drifts up to 23 and jumps each time he triggers a breath over the set rate of 19. Propofol and fentanyl are running, the processed EEG is 40 and he does not respond to a pinch. The OR needs ten more minutes.</p>`,
  q: 'Do you paralyze him?',
  opts: [
    ['Yes. Rocuronium 50 mg as a trial, keep the sedation running, follow the train-of-four and check the pupils every few minutes', 2, 'He stops triggering. ICP settles at 18.', s => set(s, { icp: 18, vent: 19 })],
    ['Yes, and turn the propofol down to help the pressure', 0, 'He is now awake and cannot move. Heart rate is 122 and ICP is 29.', s => { harm(s); set(s, { icp: 29, hr: 122, sbp: 166, dbp: 92, vent: 19 }); }],
    ['No. Neuromuscular blockers raise ICP', 0, 'Rocuronium does not. The worry is about succinylcholine, where the rise is small and brief.'],
    ['Yes. A cisatracurium infusion for the next 48 hours', 1, 'It works tonight. Routine long-term paralysis brings weakness and pneumonia and hides seizures. Try one dose and continue only if ICP falls.', s => set(s, { icp: 18, vent: 19 })]],
  post: s => s.given.push('Rocuronium'),
  why: 'Paralysis is a second-tier step. It works when muscle activity is the cause: coughing, shivering or fighting the ventilator. You lose the motor exam and any sign of a seizure, so the pupils and the ICP are all you have left. Consider EEG if it goes on.', src: ['sibicc', 'uab'] },

/* ---------------- 4. CRANIOTOMY ---------------- */
{ id: 'pupil', st: 3, t: 54, sk: 'icp', type: 'one', ex: () => ['pupils', 'ecg'],
  enter: s => { s.fl.blown = 1; set(s, { hr: 46, sbp: 198, dbp: 96, icp: 44, p2: 1.7, vent: 19, et: 29, ta: -0.3 }); },
  title: 'Change in pupils and vital signs',
  scene: () => `<p>The nurse checks the eyes. The right pupil is 6 mm and does not react. In the last minute the pressure has gone to 198/96, the heart rate to 46 and the ICP to 44.</p>`,
  q: 'What do you do?',
  opts: [
    ['Atropine 0.5 mg for the heart rate', 0, 'The rate goes to 98 and nothing else improves. The slow rate is a reflex from the brainstem.', s => { harm(s); set(s, { hr: 98, sbp: 204, dbp: 104, icp: 47 }); }],
    ['Nicardipine to bring the systolic under 140', 0, 'MAP falls to 79 with an ICP of 46. CPP is 33. That pressure was keeping the brainstem alive.', s => { harm(s); set(s, { hr: 52, sbp: 118, dbp: 60, icp: 46 }); }],
    ['“He’s herniating.” Call neurosurgery and go to the OR. Hyperventilate to PaCO₂ 30 to 35 for no more than 30 minutes, and give a second hyperosmolar dose', 2, '“Right pupil is blown, ICP 44. I’m hyperventilating and we’re coming now.” The neurosurgeon meets you at the door.', s => set(s, { hr: 58, sbp: 176, dbp: 86, icp: 34, vent: 24, et: 23, p2: 1.5 })],
    ['Hyperventilate to PaCO₂ 25 until the skull is open', 1, 'You recognized it. ICP falls to 32, but at 25 the vessels are tight enough to cause a stroke. Aim for 30 to 35.', s => { set(s, { hr: 58, sbp: 176, dbp: 86, icp: 32, vent: 30, et: 17 }); }],
    ['The rocuronium did this. Wait for it to wear off', 0, 'Rocuronium does not affect the pupil. It is smooth muscle. Four minutes are lost.', s => { harm(s); s.delay += 4; set(s, { icp: 50, hr: 42 }); }]],
  why: 'High pressure, slow heart and a dilated pupil mean herniation. Treat the ICP and leave the blood pressure alone. Low CO₂ works in seconds, a hyperosmolar dose in minutes, and surgery is the treatment. A rise in PaCO₂ from a ventilator problem can look like this, so glance at the ventilator while you call.', src: ['uab', 'carney', 'esicm', 'wses'] },

{ id: 'osm2', st: 3, t: 57, sk: 'icp', type: 'dose', ex: () => ['ct2'],
  enter: s => set(s, { hr: 60, sbp: 172, dbp: 84, icp: 35, vent: 24, et: 23, p2: 1.5 }),
  title: 'Second hyperosmolar dose',
  scene: () => `<p>The scanner is on the way and takes three minutes. The subdural is now 15 mm with 11 mm of shift. Sodium is 146. He has a urinary catheter and pulse pressure variation is 8%.</p>`,
  q: 'Choose a drug and set the dose.',
  agents: { '3% saline': [500, 25, 'mL'], 'Mannitol 20%': [120, 5, 'g'], '23.4% saline': [60, 5, 'mL'] },
  grade: (s, a) => {
    const x = a.mg; let g, say; s.given.push(`${a.d} ${x} ${a.u}`);
    const good = { hr: 74, sbp: 142, dbp: 72, icp: 25, p2: 1.35 };
    if (a.d[0] === 'M') { g = x >= 60 && x <= 80 ? 2 : x >= 20 && x < 60 ? 1 : 0; say = g === 2 ? `${x} g is ${(x / 80).toFixed(2)} g/kg. ICP falls to 25 and the right pupil is 5 mm and sluggish. Run it over 15 minutes and replace what he loses in urine.` : g ? `It helps. In herniation UAB gives the full 1 g/kg, which is 80 g.` : x > 80 ? 'More than 1 g/kg. The diuresis takes his pressure with it.' : 'Too little to help.'; set(s, g ? { ...good, icp: g === 2 ? 25 : 29 } : { icp: 33 }); if (g) s.fl.man = 1; if (x > 80) { harm(s); set(s, { sbp: 104, dbp: 50, hr: 96, icp: 26 }); } }
    else if (a.d[0] === '3') { g = x >= 200 && x <= 350 ? 2 : 1; say = g === 2 ? 'ICP falls to 26 and the right pupil is 5 mm and sluggish. A second bolus is fine at a sodium of 146. Mannitol 80 g would also have been right.' : 'The right idea. A bolus is 250 mL.'; set(s, { ...good, icp: g === 2 ? 26 : 30 }); }
    else { g = 1; say = '30 mL can rescue a herniating patient. He still has no central line, so 3% saline or mannitol is quicker.'; set(s, { ...good, icp: 27 }); }
    if (!g && x <= 80) harm(s); s.fl.sluggish = g > 0; return { g, say };
  },
  why: 'Active herniation is where the UAB guideline uses mannitol: 1 g/kg over 15 minutes, not in a hypovolemic patient. He has had volume, his PPV is low and he has a catheter. Avoid it if sodium is over 155 or osmolality over 320.', src: ['uab', 'sibicc', 'ncs', 'bullock'] },

{ id: 'anes', st: 3, t: 63, sk: 'icp', type: 'multi',
  enter: s => { s.fl.sluggish = 1; set(s, { hr: 74, sbp: 134, dbp: 70, icp: 25, vent: 24, et: 24, p2: 1.35, pip: 26, plat: 20, vte: 465 }); },
  title: 'Anesthetic plan for craniotomy',
  scene: () => `<p>He is on the OR table, with the right shoulder raised and the head about to go in pins.</p>`,
  q: 'Choose everything that belongs in your plan.',
  opts: [
    ['Propofol infusion with an opioid', 1, 'It lowers cerebral blood volume and leaves coupling intact. A volatile at under 1 MAC is a common alternative if the brain is not tight.'],
    ['60% nitrous oxide to save propofol', 0, 'It moves into a closed air space faster than nitrogen leaves, so a pneumothorax grows. It also raises cerebral blood flow.'],
    ['Fentanyl and a propofol bolus before the pins go in', 1, 'Pins are one of the strongest stimuli of the case.'],
    ['Full relaxation, checked with a twitch monitor', 1, 'A cough in pins can tear the scalp, injure the neck and push the brain out.'],
    ['Follow the chest drain from skin to box after positioning', 1, 'Once the drapes are on you cannot see it. Keep it unclamped, on suction and below the chest.'],
    ['Transducer at the ear, CPP at least 60, pressor on a pump', 1, 'The same target as before, measured at the same level.'],
    ['PEEP of 15 to protect the lungs', 0, 'He is oxygenating well. High PEEP can lower MAP and raise ICP with no gain. Leave it at 5 to 8.'],
    ['Sevoflurane at 1.5 MAC to control the pressure', 0, 'At that dose it dilates cerebral vessels and lowers MAP. Both work against him.']],
  fx: (s, r) => { const p = i => r.picked.includes(i); s.fl.n2o = p(1); s.fl.drain = p(4); if (!r.g) harm(s); if (p(7)) set(s, { icp: 31, sbp: 104, dbp: 50 }); if (p(6)) { s.v.peep = 15; set(s, { pip: 36, plat: 30, icp: 28 }); } },
  post: s => { s.v.peep = 5; },
  why: 'The aim is a slack brain, steady pressure and no movement. The outcome evidence does not clearly favor one agent. Every item here either lowers brain volume or prevents a spike.', src: ['eger', 'carney', 'esicm', 'conti'] },

{ id: 'pip2', st: 3, t: 74, sk: 'air', type: 'one', ex: () => ['vent', 'art'],
  enter: s => set(s, { hr: 114, sbp: 84, dbp: 50, icp: 32, p2: 1.5, spo2: 90, et: 20, pip: s.fl.n2o ? 52 : 46, plat: s.fl.n2o ? 47 : 41, vte: 330, ppv: 24, perf: 0.4 }),
  title: 'High airway pressure during craniotomy',
  scene: s => `<p>The table has just been tilted. “The brain’s coming up at me,” says the neurosurgeon. Peak pressure was 26 and is now ${s.v.pip}. ${s.fl.n2o ? 'You are using nitrous oxide. ' : ''}You are on volume control.</p>`,
  q: 'What do you do first?',
  opts: [
    ['Mannitol 80 g for the swelling', 0, 'The brain is swelling because the chest is tight. Another dose of mannitol takes volume from a heart that cannot fill.', s => { harm(s); set(s, { sbp: 72, dbp: 42, hr: 122 }); }],
    ['Say it out loud, then follow the chest drain by hand to the box and look for a kink or clamp', 2, '“Chest problem. Hold for one minute.” The tubing is trapped under the table wheel. You free it, air bubbles through and the brain drops back.', s => set(s, { hr: 88, sbp: 122, dbp: 64, icp: 21, p2: 1.2, spo2: 97, et: 25, pip: 25, plat: 20, vte: 460, ppv: 9, perf: 0.8 })],
    ['Change to pressure control at 20 to stop the alarm', 0, 'The alarm stops. Tidal volume is now 210 mL, his PaCO₂ is rising and the brain swells more.', s => { harm(s); set(s, { pip: 25, plat: 25, vte: 210, spo2: 86, icp: 40, sbp: 80, dbp: 46 }); }],
    ['A recruitment breath at 40 cmH₂O for 30 seconds', 0, 'The pressure falls to 56/32. You have pushed more air into the pleura and blocked venous return.', s => { harm(s); set(s, { sbp: 56, dbp: 32, icp: 41, hr: 126, et: 13 }); }],
    ['Suction the tube and give albuterol', 1, 'Checking the tube is reasonable, but look at the plateau. It rose with the peak, so this is stiffness. One minute is lost.', s => { s.delay += 1; }]],
  post: s => { s.fl.n2o = 0; },
  why: 'Peak and plateau rose together, pulse pressure variation went to 24%, and SpO₂ and EtCO₂ fell. It is the same picture as in the trauma bay. If freeing the drain does not fix it within seconds, disconnect the ventilator and put a finger through the tube site. On volume control the clue is pressure. On pressure control it is a falling volume, so set the volume alarm.', src: ['roberts', 'eger', 'esicm'] },

{ id: 'drive', st: 3, t: 78, sk: 'air', type: 'num', unit: 'cmH₂O', min: 14, max: 16, ex: () => ['vent'],
  enter: s => set(s, { hr: 86, sbp: 122, dbp: 64, icp: 20, p2: 1.2, spo2: 98, et: 25, pip: 25, plat: 20, vte: 462, ppv: 9, perf: 0.8 }),
  title: 'Driving pressure',
  scene: () => `<p>The drain is clear. Peak is 25, plateau is 20 and PEEP is 5. Tidal volume is 480 mL.</p>`,
  q: 'What is the driving pressure?', help: 'Driving pressure = plateau − PEEP',
  good: '20 − 5 is 15. Compliance is 480 ÷ 15, or 32. It was 20 on arrival.', bad: 'It is 15. Plateau 20 minus PEEP 5. Compliance is 480 ÷ 15, or 32. It was 20 on arrival.',
  why: 'Among 1,555 ventilated patients with acute brain injury, each extra 1 cmH₂O of peak minus PEEP went with about 6% higher ICU mortality, and plateau minus PEEP behaved the same. That shows an association and not a cause. Chart plateau and compliance along with the peak, so the next person can see a pneumothorax coming.', src: ['taran', 'esicm'] },

{ id: 'decomp', st: 3, t: 86, sk: 'cpp', type: 'one',
  enter: s => set(s, { hr: 96, sbp: 82, dbp: 42, icp: 4, p2: 0.7, et: 23, ppv: 13, perf: 0.6, spo2: 98 }),
  title: 'Pressure after the dura is opened',
  scene: () => `<p>The bone is off, the dura is open and the clot comes out. Within a minute the arterial line reads 82/42. Airway pressures have not changed and the drain is bubbling a little.</p>`,
  q: 'What do you do?',
  opts: [
    ['Phenylephrine 100 mcg, raise the norepinephrine, give volume, and ask about bleeding in the field', 2, '“Some oozing, nothing big.” MAP is back to 78 in a minute.', s => set(s, { sbp: 114, dbp: 60, hr: 84, perf: 0.8 })],
    ['Nothing. ICP is 4, so perfusion is fine', 0, 'MAP is 55 at the brain and the ICP number means little with the skull open. The injured brain next to the clot is at most risk now.', s => { harm(s); set(s, { sbp: 74, dbp: 38, hr: 104 }); }],
    ['Epinephrine 1 mg', 0, 'That is an arrest dose. The pressure goes to 240/130 with the brain exposed.', s => { harm(s); set(s, { sbp: 240, dbp: 130, hr: 150 }); }],
    ['Open the left chest again', 1, 'It is worth a look at the ventilator. Peak and plateau are unchanged, so the chest is not the cause this time.']],
  why: 'High ICP was driving his sympathetic tone. When the pressure comes off, the tone goes with it, and mannitol has cost him volume. Expect it and have the pressor in line before the dura is opened. With the skull open, use MAP at the ear, at least 80 if you can, and stop using CPP.', src: ['conti', 'wses', 'carney'] },

{ id: 'gas2', st: 3, t: 96, sk: 'lab', type: 'one', ex: () => ['gas'],
  enter: s => { set(s, { hr: 80, sbp: 118, dbp: 62, icp: 7, p2: 0.75, vent: 24, et: 21, ppv: 8, perf: 0.8, spo2: 99 }); s.gases.push(gas(3, 'After clot removal, FiO₂ 0.5', 7.48, 28, { po2: 148, bd: 2, lac: 2.1, hb: 10.1, na: 148, k: 3.3, ica: 1.12, glu: 208, osm: s.fl.man ? 317 : 309 })); },
  title: 'Arterial blood gas after decompression',
  scene: () => `<p>“Brain looks nice and slack,” says the neurosurgeon. The rate is still 24 from when he herniated 40 minutes ago.</p>`,
  q: 'What do you change?',
  opts: [
    ['Nothing. Low CO₂ is keeping the brain slack', 0, 'The clot is out, so he no longer needs it. At 28 you are cutting flow to injured brain, and it has been over 30 minutes.', s => { harm(s); }],
    ['Bring the rate down in steps to a PaCO₂ of 35 to 40, treat the glucose and potassium, and watch the brain as you go', 2, 'You go to 21, then 19. The brain stays slack.', s => set(s, { vent: 20, et: 28 })],
    ['Cut the rate to 10', 0, 'PaCO₂ would jump past 60 in a few minutes and the brain would swell into the opening.', s => { harm(s); set(s, { vent: 10, et: 44, icp: 16 }); }],
    ['Transfuse two red cells for a hemoglobin of 10.1', 0, 'UAB transfuses under 7. TRAIN found better recovery with a trigger of 9 and HEMOTION, with a trigger of 10, was not conclusive. At 10.1 nobody transfuses.']],
  why: 'Low CO₂ borrows time and has to be paid back slowly. EtCO₂ read 21 with a PaCO₂ of 28, so the gap has closed to 7 as the lung recovers. That is why you needed a new gas. UAB glucose range is 80 to 180. Sodium is 148, so there is room, but recheck it in four hours.', src: ['uab', 'sibicc', 'train', 'hemotion'] },

/* ---------------- 5. HANDOFF ---------------- */
{ id: 'leave', st: 4, t: 135, sk: 'com', type: 'multi', ex: () => ['pupils', 'trend'],
  enter: s => { s.fl.blown = 0; s.fl.end = 1; const e = s.fl.end4 = END[outcome(s)]; set(s, { hr: e.hr, sbp: e.sbp, dbp: e.dbp, icp: e.icp, p2: e.p2, vent: 19, et: 32, pip: 24, plat: 19, vte: 470, spo2: 99, ta: -0.2, fio2: 0.4 }); s.gases.push(gas(4, 'End of case, FiO₂ 0.4', 7.40, 37, { po2: 118, bd: 2, lac: [1.7, 2.1, 3.0, 5.2][outcome(s)], hb: 9.9, na: 147, k: 3.8, ica: 1.13, glu: 152, osm: s.fl.man ? 311 : 305 })); },
  title: 'Transport and handoff to the ICU',
  scene: s => `<p>${['The bone flap is back on and the dressing is done.', 'The bone flap is back on, but it was a tight fit. ICP is 19 and the right pupil is slow.', 'The brain swelled during closure, so the bone flap has been left off. ICP is 27 and the right pupil is fixed.', 'The brain swelled out of the opening and could not be closed under bone. ICP is 46 after every step you have, and both pupils are fixed. Neurosurgery has gone to speak with his family.'][outcome(s)]} The ICU nurse calls: “What do I need to know, and what am I watching for?”</p>`,
  q: 'Choose everything that belongs in the transport and the handoff.',
  opts: [
    ['CPP 60 to 70 with the arterial transducer at the ear, ICP under 22', 1, 'Without the level, the next person may move it and be off by 11 mmHg.'],
    ['Clamp the chest tube for the trip so it does not spill', 0, 'He is on positive pressure with a lung leak. A clamp could bring the tension pneumothorax back in the elevator.'],
    ['Last PaCO₂ 37 with an EtCO₂ of 32, and the ventilator settings that gave it', 1, 'Now the ICU can read its own capnogram and match the settings.'],
    ['Peak and plateau at the end of the case, and that the drain has kinked once', 1, 'If both rise again, they will look at the drain first.'],
    ['Each hyperosmolar dose with its time, sodium 147, and when to recheck', 1, 'The next dose depends on all of it.'],
    ['Reverse and extubate so the ICU has an exam', 0, 'He was GCS 7 before surgery and has a swollen brain and a chest tube. Plan the exam with neurosurgery and keep the tube in.'],
    ['Collar still on, spine not cleared, tilt the bed and do not bend him', 1, 'This keeps the neck veins open and the spine safe until someone clears it.'],
    ['Cool to 33 °C overnight to protect the brain', 0, 'Early cooling has not improved outcome. Keep him between 36 and 38 °C and treat fever.'],
    ['Travel head up 30° with ICP, arterial line and capnogram on, and propofol running', 1, 'Transport is when he will cough, lie flat and be bagged too fast.']],
  fx: (s, r) => { const p = i => r.picked.includes(i), w = [1, 5, 7].filter(p).length; if (w) { harm(s, w); const e = s.fl.end4 = END[outcome(s)]; set(s, { hr: e.hr, sbp: e.sbp, dbp: e.dbp, icp: e.icp, p2: e.p2 }); } },
  why: 'The handoff has the targets, how they were measured, what has gone wrong once already and what to check first. Ask the nurse to say it back. In RESCUE-ASDH, putting the bone back gave results similar to leaving it off, so ask the surgeon which was done and what ICP should prompt a call.', src: ['uab', 'sibicc', 'rescue', 'dual'] }
];

// ---- engine: replays the answers from the start, so any point in the case can be rebuilt ----
const val = (x, s) => typeof x === 'function' ? x(s) : x;
function grade(n, s, a) {
  const opts = val(n.opts, s);
  if (n.type === 'one') { const o = opts[a]; if (o[3]) o[3](s); return { g: o[1], say: o[2], picked: [a] }; }
  if (n.type === 'num') { const g = a >= val(n.min, s) && a <= val(n.max, s) ? 2 : 0; return { g, say: val(g ? n.good : n.bad, s) }; }
  if (n.type === 'multi') {
    const right = opts.filter(o => o[1]).length, hit = a.filter(i => opts[i][1]).length, bad = a.length - hit;
    return { g: hit === right && !bad ? 2 : hit >= right * 0.6 && bad <= 1 ? 1 : 0, picked: a, hit, right, bad };
  }
  return n.grade(s, a);
}
function run(answers) {
  const s = newState(), done = []; let k = 0; const copy = o => JSON.parse(JSON.stringify(o));
  for (const n of NODES) {
    s.st = n.st; if (n.enter) n.enter(s);
    const before = copy(s);
    if (k >= answers.length) return { s, n, done, before };
    const r = grade(n, s, answers[k]);
    if (n.fx) n.fx(s, r); if (n.post) n.post(s);
    const extra = n.after && n.after(s, r); if (extra) r.say = r.say ? r.say + ' ' + extra : extra;
    s.min = n.t + s.delay;
    const pt = v => ({ map: mapOf(v), icp: v.icp, spo2: v.spo2 });
    s.curve.push({ t: s.min, a: pt(before.v), b: pt(s.v) });
    done.push({ n, r, a: answers[k], before, after: copy(s), opts: val(n.opts, before) });
    k++;
  }
  return { s, n: null, done };
}
// Quiz questions that go with each decision. The debrief links to them.
const QUIZ = {
  pip: ['THO-11'], drop: ['AIR-15', 'THO-02'], vt: ['AIR-18'], target: ['TBI-01', 'TBI-08'], orders: ['HEM-05', 'TBI-09', 'TBI-07'], gas1: ['TBI-05', 'INI-07'], rate: ['TBI-05'],
  cpp: ['TBI-03', 'TBI-02'], level: ['TBI-03'], press: ['TBI-04', 'TBI-11'], tiers: ['TBI-12', 'TBI-13'], osm: ['TBI-12'], pupil: ['TBI-06'], osm2: ['TBI-06'], pip2: ['THO-11', 'AIR-15'],
  gas2: ['TBI-05', 'TBI-10'], leave: ['TEA-11', 'TEA-12']
};
if (typeof module !== 'undefined') module.exports = { NODES, run, REFS, newState, mapOf, cppOf, outcome, QUIZ };
