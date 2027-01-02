#!/usr/bin/env python3
"""Rebuild reading-list.md, quiz-bank.md and data/data.js from the two JSON files.

Edit data/questions.json or data/reading-list.json, then run:  python3 tools/build.py
Uses only the Python standard library.
"""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sections = json.loads((ROOT / "data/reading-list.json").read_text(encoding="utf-8"))
questions = json.loads((ROOT / "data/questions.json").read_text(encoding="utf-8"))
articles = {a["pmid"]: a for s in sections for a in s["articles"]}

# Checks
assert len({q["id"] for q in questions}) == len(questions), "duplicate question id"
for q in questions:
    assert q["answer"] in "ABCD"[: len(q["options"])], q["id"]
    assert len(set(q["options"])) == len(q["options"]), q["id"]
    assert q["topic"] in {s["key"] for s in sections}, q["id"]
    assert not q.get("figure") or (ROOT / q["figure"]["src"]).exists(), q["id"]
    assert q["references"] and all(p in articles for p in q["references"]), q["id"]

pubmed = "https://pubmed.ncbi.nlm.nih.gov/{}/"
pmc = "https://pmc.ncbi.nlm.nih.gov/articles/{}/"


def anchor(title):
    keep = "".join(c for c in title.lower() if c.isalnum() or c in " -")
    return keep.replace(" ", "-")


def cite(a):
    return f"{a['authors']}. {a['title']}. *{a['journal']}* {a['year']}{'; ' if a['citation'].startswith('pub') else ';'}{a['citation']}."


def links(a):
    out = [f"[DOI](https://doi.org/{a['doi']})", f"[PubMed]({pubmed.format(a['pmid'])})"]
    if a.get("pmc"):
        out.append(f"[Free full text]({pmc.format(a['pmc'])})")
    if a.get("correction_pmid"):
        out.append(f"[Published correction]({pubmed.format(a['correction_pmid'])})")
    return " · ".join(out)


# Reading list
total, core = len(articles), sum(a["core"] for a in articles.values())
r = ["# Trauma anesthesia reading list", "",
     f"{total} articles in {len(sections)} sections: mostly reviews and society guidelines from 2016 to 2026, "
     "plus the randomized trials that changed or tested practice.", "",
     f"**★ marks the {core} core articles.** Read those first. Use the rest for depth, teaching or a specific case.", "",
     "Citations come from PubMed. Full papers are linked, not included, because most are under copyright.", "", "## Sections", ""]
r += [f"- [{s['title']}](#{anchor(s['title'])}) ({len(s['articles'])})" for s in sections]
for s in sections:
    r += ["", f"## {s['title']}", ""]
    if s["intro"]:
        r += [s["intro"], ""]
    for a in s["articles"]:
        r += [f"- {'★ ' if a['core'] else ''}**{a['type']}.** {cite(a)}  ", f"  {a['note']}  ", f"  {links(a)}"]
    for x in s["links"]:
        t = f"[{x['title']}]({x['url']})" if x.get("url") else x["title"]
        r += [f"- **Also read.** {t}.  ", f"  {x['note']}"]
(ROOT / "reading-list.md").write_text("\n".join(r) + "\n", encoding="utf-8")

# Question bank
n = Counter(q["topic"] for q in questions)
m = ["# Trauma anesthesia question bank", "",
     f"{len(questions)} single-best-answer questions in {len(sections)} topics. Topics match the reading list. "
     "Open each answer to see the explanation and sources.", "", "## Topics", ""]
m += [f"- [{s['title']}](#{anchor(s['title'])}) ({n[s['key']]})" for s in sections]
for s in sections:
    m += ["", f"## {s['title']}", ""]
    for q in (q for q in questions if q["topic"] == s["key"]):
        m += [f"### {q['id']} ({q['level']})", "", q["stem"], ""]
        if q.get("figure"):
            m += [f"![{q['figure']['alt']}]({q['figure']['src']})", ""]
        m += [f"- **{'ABCD'[i]}.** {o}" for i, o in enumerate(q["options"])]
        src = [f"{articles[p]['authors']}. *{articles[p]['journal']}* {articles[p]['year']}. [DOI](https://doi.org/{articles[p]['doi']})" for p in q["references"]]
        src += [f"[{x['title']}]({x['url']})" if x.get("url") else x["title"] for x in q.get("other_sources", [])]
        m += ["", "<details><summary>Answer</summary>", "", f"**{q['answer']}.** {q['explanation']}", "", "Sources (PubMed):", ""]
        m += [f"- {x}" for x in src] + ["", "</details>", ""]
(ROOT / "quiz-bank.md").write_text("\n".join(m) + "\n", encoding="utf-8")

data = json.dumps({"sections": sections, "questions": questions}, ensure_ascii=False, indent=0)
(ROOT / "data/data.js").write_text("// Built by tools/build.py. Edit the JSON files instead.\nwindow.MODULE_DATA = " + data + ";\n", encoding="utf-8")
print(f"{total} articles, {len(questions)} questions")
