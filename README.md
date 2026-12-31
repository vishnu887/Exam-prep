# Exam Prep

A study app with a State Govt module (official Kerala PSC papers) and a Central Govt module (SSC, RRB, Bank, UPSC), plus an Alerts tab that shows new jobs from Kerala PSC, SSC and UPSC.

[FEATURES.md](FEATURES.md) lists every feature and how many questions each part has.

## Setup

1. On GitHub, create a new **public** repository, for example `exam-prep`. Leave it empty. (GitHub Pages needs a public repository on the free plan.)
2. In this folder, run these one at a time, with your own username in the address:

   ```powershell
   git init -b main
   git add .
   git commit -m "Exam prep app"
   git remote add origin https://github.com/YOUR-USERNAME/exam-prep.git
   ```

3. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Do this before you push.
4. Push:

   ```powershell
   git push -u origin main
   ```

5. Open the **Actions** tab, choose **Alerts and site**, and press **Run workflow**. After it finishes, the app is at `https://YOUR-USERNAME.github.io/exam-prep/`.
6. Open that address in Chrome on your phone, then **⋮ → Add to Home screen → Install**.

The workflow then runs every 6 hours, updates `alerts.json` and republishes the site. No bot, token or secret is needed.

The workflow commits to the repository, so run `git pull` before you push your own changes.

## If alerts stop updating

The Alerts tab shows when each site was last checked. If one is old, open the latest run in the **Actions** tab. The reason is under "Annotations". Each site is tried three times.
Some Indian government sites refuse visitors from abroad, and GitHub's servers are abroad. If that happens, run the script on your own computer and push the result:

```powershell
pip install requests beautifulsoup4
```

```powershell
python check_alerts.py
```

## Adding Kerala PSC papers

`papers/sources.json` lists each paper with the links to its official PDF and answer key. Both come from the
[answer key page](https://www.keralapsc.gov.in/answerkey_omrexams). Copy an entry, change every field, then run:

```powershell
pip install requests beautifulsoup4 pymupdf
```

```powershell
python build_papers.py
```

- Use the **Alpha Code A** question paper. The script reads the answers for booklet A.
- Give each paper its own `id`, such as `psc-102-2026`.
- Set `keyType` to `Final` or `Provisional`. Prefer the final key, because answers can change.
- The script prints how many questions it kept and why it dropped the others. It drops anything with a figure, a special symbol, a power or fraction, or text it cannot read.
- For a paper printed in Malayalam, add `"language": "Malayalam"`. This works only for papers set in the SHREE-MAL-0501 or SHREE-MAL7-0501 fonts, which `malayalam.py` can decode. Questions in other Malayalam fonts are dropped.

- Add `"job": true` to a paper that is mostly about one job. The app lists it under "Papers for a particular job" and keeps it out of mixed tests.

- The `explanation` texts in the general PSC papers and the UPSC papers were written with AI help, not by PSC or UPSC. The script keeps them when it rebuilds a paper, unless the question or its answer changed. One that starts with `! ` is a warning that the official answer looks wrong.

## UPSC papers

The `papers/upsc-*.json` files were read once from UPSC's scanned papers with text recognition, and matched to UPSC's official answer keys (from the Internet Archive, because UPSC has removed the older ones). `build_papers.py` keeps them but cannot rebuild them. If you find a misread word, correct it in the file.

`gkTopic` in `index.html` sorts general knowledge into history, current affairs and so on from the wording, so a few questions land in the wrong subject.

## Maths and reasoning question types

`english.js` holds the English lessons and flashcards. After changing it, run `node test_english.mjs`.

`patterns.js` holds the topics on the "Most asked" screens, and `find_repeats.py` finds questions that were asked again and writes `papers/repeats.json`. Run `python find_repeats.py` after adding papers (about two minutes). With `-v` it also prints the questions, so you can read them; put a wrong group in `SKIP`.

Update `FEATURES.md` with every change. `node test_app.mjs` fails if its main numbers do not match the app.

`quant.js` holds the maths, reasoning and physics topics on the Central screen: their formulas and methods, the pattern that finds real questions of each type, and the makers for practice questions. After changing it, run `node test_quant.mjs`, which checks every maker's answer 3,000 times. The `higher` value of an exam in `CENTRAL_EXAMS` sets how much of its maths is algebra, geometry and trigonometry.

## Adding your own questions

The exams in the Central Govt module, their patterns and the rule that picks PSC questions for them are in `CENTRAL_EXAMS` and `suitsCentral` in `index.html`.

Questions with the exam name `SSC`, `RRB`, `Bank` or `UPSC` appear in the Central Govt module.

Open **Data** in the app and upload or paste JSON. `answer` counts from 0, so `1` is the second option.

```json
[
  {
    "id": "psc-2024-001",
    "exam": "Kerala PSC",
    "year": 2024,
    "subject": "General Knowledge",
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": 1,
    "explanation": "Short explanation here."
  }
]
```

Use these subject names so the filters match: `General Knowledge`, `Quantitative Aptitude`, `English`, `Reasoning`, `Current Affairs`, `Computer`.

Formulas, grammar rules and flashcards can go in one file. Every field is required:

```json
{
  "formulas": [{ "id": "f100", "topic": "Percentages", "title": "Name", "formula": "…", "trick": "…", "example": "…" }],
  "grammar": [{ "id": "g100", "topic": "Articles", "rule": "…", "wrong": "…", "right": "…" }],
  "flashcards": [{ "id": "c100", "type": "Idioms & Phrases", "front": "…", "back": "…" }]
}
```

Progress is stored only in the phone's browser. Clearing Chrome's site data deletes it, so use **Export Progress** now and then. Importing that file restores it.

## Tests

`node test_app.mjs`, `node test_quant.mjs`, `node test_english.mjs`, `python test_check_alerts.py` and `python test_build_papers.py`
