# Trauma Anesthesia Teaching Hub

A reading list, question bank, two lectures and two computer simulations on trauma anesthesia, for anesthesia residents.

**Open the hub: https://jeffromd-cell.github.io/trauma-anesthesia/**

| Part | File |
|---|---|
| Home page | `index.html` |
| Lecture: trauma anesthesia and damage control resuscitation | [`slides/`](slides/) (open `index.html` to present, or use the [PDF](slides/trauma-anesthesia-slides.pdf)) |
| Lecture: traumatic brain injury with chest trauma | [`slides/brain-injury-chest/`](slides/brain-injury-chest/) (open `index.html`, or use the [PDF](slides/brain-injury-chest/brain-injury-chest-slides.pdf)) |
| Questions and reading list | [`questions/`](questions/) (open `index.html` in any browser). The same content to read on GitHub: [`quiz-bank.md`](quiz-bank.md) and [`reading-list.md`](reading-list.md) |
| Massive hemorrhage simulation | [`simulations/massive-hemorrhage/`](simulations/massive-hemorrhage/) (open `index.html` in any browser), with a [facilitator guide](simulations/massive-hemorrhage/facilitator-guide.md) for mannequin sessions |
| Brain injury and chest stab simulation | [`simulations/brain-injury-chest-stab/`](simulations/brain-injury-chest-stab/) (open `index.html` in any browser) |

## How the parts fit together

The reading list and the questions use the same 14 topics. Every question links to the article behind its answer. The quiz has a study mode (answer shown at once) and a test mode (answers at the end), scores by topic, and remembers missed questions in the browser. It collects no data and has no login.

The before and after test is one fixed set of 20 questions, listed as `TEST` in `questions/index.html`. The first sitting shows a score by topic and holds the answers back. The second shows the answers and the change. It has not been validated, and the same questions appear in the bank, so use it for learning and not for grading.

The first lecture is 33 slides, about 50 minutes. The second is 19 slides, about 35 minutes. Both have speaker notes, and both reflow into readable text on a phone held upright. Their cases differ from the simulation patients, so residents can hear them before either simulation.

Each simulation runs from the trauma bay to the ICU. A live monitor, blood gases and other results respond to each choice, and a scored debrief gives the sources. Errors add up: delays, missed treatments and wrong drugs make later numbers worse and change how the patient leaves the OR. The debrief lists the choices that mattered and links to matching questions. Massive hemorrhage has 21 decisions and covers transfusion, calcium and TEG. Brain injury and chest stab has 28 and covers perfusion pressure, raised ICP and ventilation. The patients are fictional, and progress stays in the browser.

## Website

GitHub Pages serves the `main` branch, and the site rebuilds about a minute after each merge. Anyone can see the questions, the simulations and the answers. Use them for learning, not for graded exams.

## Change a question or article

Edit `data/questions.json` or `data/reading-list.json`, then run `python3 tools/build.py`. It checks the data and rebuilds the two Markdown files and `data/data.js`. No other software is needed. To change a TEG or ROTEM drawing, edit `tools/figures.js` and run `node tools/figures.js` first.

For a simulation, edit the `case.js` file in its folder. It holds every dose, number, answer and reference. If you change the massive hemorrhage case, change its facilitator guide too.

## Sources and limits

- Reading list citations come from PubMed. Papers are linked by DOI and are not included, because most are under copyright.
- Literature search date: 31 December 2026. Teamwork and chest trauma articles were added 2 January 2027.
- The questions, slides and simulations were drafted with Claude (AI) from the cited sources and need faculty review before residents use them. The simulation scoring and the rules that link choices to outcome are teaching rules and have not been validated.
- American College of Surgeons Best Practices Guidelines are linked only. ACS does not allow their content in AI tools without written permission, so no question was drawn from them.
- PROPPR (2015) and the tension pneumothorax review (Roberts, 2015) are the reading list articles outside the 10-year window.
- Statements about UAB practice come from published articles and, in the brain injury lecture and simulation, from the [UAB Trauma brain injury guideline (August 2024)](https://cdn.hs.uab.edu/trauma/Acute%20Management%20of%20Traumatic%20Brain%20Injury%20-%20Aug%202024.pdf), which UAB hosts online. It is paraphrased and linked, not copied. No UAB logo, patient information or journal figure is included.
- Questions and explanations are written in original wording. Short factual results, such as trial percentages, are cited to their source.

## Disclaimer

For education only. This is not medical advice, not a clinical protocol, and not an official publication or policy of UAB or UAB Medicine. Societies and journals cited here did not review or endorse it. Follow your institution's protocols for patient care.

## License

Copyright 2026 Jeff Simmons. Licensed under [Creative Commons Attribution-NonCommercial 4.0 International](https://creativecommons.org/licenses/by-nc/4.0/) (CC BY-NC 4.0). You may share and adapt this module with credit, but not for commercial use. The full text is in [`LICENSE`](LICENSE). The linked papers and guidelines belong to their publishers and are not covered.
