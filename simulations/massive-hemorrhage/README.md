# Massive hemorrhage simulation

A 41-year-old motorcyclist with a pelvic fracture, a positive FAST and a possible head injury, from the trauma bay to the ICU. Learners make 21 decisions, plus one more each time the patient arrests. The monitor, EKG, arterial line, blood gases and TEG change with each choice.

| File | Use |
|---|---|
| `index.html` | The computer simulation. Open it in any browser. Keep it in the same folder as the three `.js` files |
| `facilitator-guide.md` | The same case written for a mannequin session, with run sheet, result cards, debriefing plan and assessment tool |
| `case.js` | All clinical content, doses, answers and references. Edit this file to update the case |
| `waves.js`, `app.js` | Drawing of the tracings, and the page itself |

If you change a number in `case.js`, change it in the guide too.

## Sources and limits

- The patient is fictional and the tracings are drawn by the program.
- The contents of the blood coolers were made up for the case. Match them to your own massive transfusion protocol.
- The reduced induction doses are a teaching rule. The guideline cited advises a lower sedative dose but gives no number.
- Errors are carried forward as extra blood loss, in red cell units. The weights and cutoffs are in `load` and `outcome` in `case.js`. They are teaching rules, not a physiologic model.
- The scoring has not been validated. Use it for teaching, not for grading.
- The page keeps the learner's place in their own browser. It sends no answers anywhere. It loads one font from Google.
- Literature checked December 31, 2026.

For education only. Not medical advice, not a clinical protocol, and not an official publication of UAB or UAB Medicine. Follow your institution's protocols.
