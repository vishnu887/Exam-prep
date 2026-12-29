"""Turn official Kerala PSC question papers and answer keys into papers/*.json for the app.

Reads papers/sources.json. Any question that may not have converted cleanly is dropped, never guessed.
Needs: pip install requests pymupdf
"""
import json
import re
import statistics
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pymupdf
import requests

import malayalam
from check_alerts import HEADERS

OUT = Path(__file__).with_name("papers")
OTHER_SCRIPT = re.compile(r"SHREE|NUDI|ML-|ML_|FML|THOOLIKA|REVATHI|RACHANA|MEERA|MANJARI", re.I)  # fonts that hold Malayalam, Tamil or Kannada as Latin letters
UNREAD = "\ufffd"  # not in ALLOWED, so it drops the question
LABEL = re.compile(r"^\(?([A-D])\)$")
ITEM = re.compile(r"^(\(?([ivx]{1,4}|[a-hP-S1-9]|[IVX]{1,4})[.)](\s|$)|Statement|Assertion|Reason|List|Column|Conclusion)", re.I)
UNSAFE = re.compile(r"passage|paragraph|വായിച്ച് ഉത്തര|ഖണ്ഡിക|അടിവരയിട്ട|ചിത്രത്തിൽ|ചിത്രം (നോക്കി|നിരീക്ഷി)|underlined|figure|diagram|picture|image|graph|shown below|given map|√|∫|π", re.I)
FOOTER = re.compile(r"^(A|[-–]|-?\d{1,3}-?|\d{1,3}/(20)?\d\d(\s*[-–]?\s*[MTK])?|[MTK]|\W?P\.?T\.?O\.?\W?)$")
INTRO = re.compile(r"^(Read the .*passage|Directions?\b)", re.I)
# The first part refuses an ordinal ending (10-ാം) that has lost its number.
ALLOWED = re.compile(r"^(?![\s\S]*(?:^|[^0-9IVXLC\u0d00-\u0d7f-])-?\u0d3e)[A-Za-z0-9\u0d00-\u0d7f\s.,;:?!'\"“”‘’()\[\]{}/&%+\-–—_=<>*#@°₹$|×÷…•→\\^~]*$")


def malayalam_words(page, scale):
    """Decoded words. A word can cross spans, so letters are collected along the whole line."""
    out = []
    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            word = []
            for s in line["spans"] + [{"font": "", "size": 0, "chars": []}]:
                for ch in s["chars"] if malayalam.FONT.search(s["font"]) else [None]:
                    if ch and ch["c"] == "-" and ch["bbox"][2] - ch["bbox"][0] < 1:
                        continue  # a hyphenation mark with no width, not printed
                    if ch and not ch["c"].isspace():
                        word.append((ch, s["size"]))
                    elif word:
                        t = malayalam.decode("".join(c["c"] for c, _ in word))
                        out.append({"t": t or UNREAD, "x": word[0][0]["bbox"][0], "x1": word[-1][0]["bbox"][2],
                                    "y": word[0][0]["origin"][1], "size": word[0][1] * scale, "font": "Malayalam"})
                        word = []
    return out


def words_of(page, scale=None):
    """Words with position, size and font. Glued labels such as "A)Only" are split.

    With a scale, Malayalam is decoded and its size is matched to the English text.
    """
    out = malayalam_words(page, scale) if scale else []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            if abs(line["dir"][1]) > 0.1:
                continue
            for s in line["spans"]:
                if scale and malayalam.FONT.search(s["font"]):
                    continue
                x0, y0, x1, y1 = s["bbox"]
                step = (x1 - x0) / max(1, len(s["text"]))
                for m in re.finditer(r"\(?[A-D]\)|\S+?(?=\s|$)", s["text"]):
                    out.append({"t": m[0].replace("`", "₹") if "Rupee" in s["font"] else m[0], "x": x0 + m.start() * step, "x1": x0 + m.end() * step, "y": s["origin"][1],
                                "size": s["size"], "font": s["font"]})
    return out


def rows_of(words, body_size):
    rows, small = [], []
    for w in sorted(words, key=lambda w: w["y"]):
        if w["size"] < body_size * 0.85:
            small.append(w)
        elif rows and w["y"] - rows[-1][0]["y"] < 3:
            rows[-1].append(w)
        else:
            rows.append([w])
    for w in small:  # powers and ordinals belong to the nearest full-size row
        near = min(rows, key=lambda r: abs(r[0]["y"] - w["y"]), default=None)
        if near and abs(near[0]["y"] - w["y"]) < body_size:
            near.append(w)
        else:
            rows.append([w])
    rows = [sorted(r, key=lambda w: w["x"]) for r in rows]
    for row in rows:  # "13" + small "th" is one word; other small text stays and drops the question
        for a, b in zip(row, row[1:]):
            if b["size"] < body_size * 0.85 and b["t"].strip(".,") in ("st", "nd", "rd", "th") and a["t"][-1:].isdigit():
                a["t"], a["x1"], b["t"] = a["t"] + b["t"], b["x1"], ""
    return sorted([[w for w in r if w["t"]] for r in rows], key=lambda r: r[0]["y"])


def is_footer(row, height):
    return row[0]["y"] > height * 0.85 and all(FOOTER.match(w["t"]) for w in row)


def join(row):
    """Row text, with a bar where a wide gap separates table columns."""
    s = row[0]["t"]
    for a, b in zip(row, row[1:]):
        gap = b["x"] - a["x1"]
        s += (" | " if gap > 40 else "" if gap < 0.8 and a["font"] == b["font"] else " ") + b["t"]
    return s


def blocks_of(doc, body_size, scale=None):
    """Question blocks: a number in the left margin starts one and the next number ends it."""
    blocks, passage = [], range(0)
    for page in list(doc)[1:]:
        h, wide = page.rect.height, page.rect.width
        words = [w for w in words_of(page, scale) if 45 < w["y"] < h - 45]
        if not words:
            continue
        marks = [pymupdf.Rect(i["bbox"]) for i in page.get_image_info()] + [d["rect"] for d in page.get_drawings()]
        # Ignore the footer rule and the booklet tabs printed on the page edges.
        marks = [m for m in marks if m.width < wide * 0.7 and m.x1 > wide * 0.1 and m.x0 < wide * 0.9 and 60 < m.y0 < h - 45]
        left, block, first = min(w["x"] for w in words), None, True
        for row in rows_of(words, body_size):
            if is_footer(row, h):
                continue
            m = re.match(r"^(\d{1,3})\.$", row[0]["t"])
            line = join(row)
            if INTRO.match(line) and row[0]["x"] < left + 16:  # instructions for the questions that follow
                block, first = None, False
                if "passage" in line.lower():
                    span, last = re.search(r"(\d+)\s*(?:to|-|–)\s*(\d+)", line), blocks[-1]["n"] if blocks else 0
                    passage = range(int(span[1]), int(span[2]) + 1) if span else range(last + 1, last + 6)
                continue
            if m and row[0]["x"] < left + 16 and len(row) > 1:
                block = {"n": int(m[1]), "rows": [row[1:]], "top": row[0]["y"] - 12, "marks": 0, "loose": False,
                         "passage": int(m[1]) in passage}
                blocks.append(block)
                first = False
            elif block:
                block["rows"].append(row)
            elif first and blocks and len(row) > 3:
                blocks[-1]["loose"] = True  # text runs on from the previous page
            if block:
                block["bottom"] = row[0]["y"] + 6
        for b in blocks:
            if "page" not in b:
                b["page"] = page.number
                b["marks"] = sum(1 for m in marks if m.y1 > b["top"] and m.y0 < b["bottom"])
    return blocks


def tidy(s):
    """Undo joined letters: "Identi\ufb01 cation" becomes "Identification"."""
    s = re.sub("(\ufb01|\ufb02) (?=[a-z])", r"\1", s)
    for joined, plain in {"\ufb00": "ff", "\ufb01": "fi", "\ufb02": "fl", "\ufb03": "ffi", "\ufb04": "ffl"}.items():
        s = s.replace(joined, plain)
    s = re.sub(r"(?<=[0-9IVXLC]) (?=-[\u0d00-\u0d7f])|(?<=[0-9]-) (?=[\u0d00-\u0d7f])", "", s)  # "1916 -ൽ" is "1916-ൽ"
    return s.strip()


def parse(block, body_size):
    """(question, options) or a reason for dropping the block."""
    words = [w for r in block["rows"] for w in r]
    if any(OTHER_SCRIPT.search(w["font"]) for w in words):
        return "other language"
    if block["passage"]:
        return "needs its passage"
    if block["loose"]:
        return "split over pages"
    if block["marks"]:
        return "drawing"
    if any("Symbol" in w["font"] or "MT-Extra" in w["font"] for w in words):
        return "symbol font"
    if any(w["size"] < body_size * 0.85 for w in words):
        return "small text (fraction or power)"
    stem, options, columns = [], {}, []
    for row in block["rows"]:
        if any(re.match(r"\(?C\)$", w["t"]) for w in row):  # some papers print D) in capitals but store "d)"
            row = [{**w, "t": w["t"].replace("d", "D")} if re.match(r"\(?d\)$", w["t"]) else w for w in row]
        labels = [w for w in row if LABEL.match(w["t"])]
        if labels and (options or row[0] is labels[0]):
            columns = [(w["x"], LABEL.match(w["t"])[1]) for w in labels]
            if any(c in options for _, c in columns):
                return "repeated option"
            options.update({c: [] for _, c in columns})
            row = [w for w in row if w not in labels]
        if not options:
            stem.append(row)
        else:
            for x, c in columns:
                nxt = min([cx for cx, _ in columns if cx > x], default=1e9)
                part = [w for w in row if x - 2 <= w["x"] < nxt - 2]
                if part:
                    options[c].append(join(part))
            if any(w["x"] < columns[0][0] - 2 for w in row):
                return "text outside options"
    gaps = [b[0]["y"] - a[0]["y"] for a, b in zip(block["rows"], block["rows"][1:])]
    if gaps and min(gaps) < body_size * 0.8:
        return "stacked text"
    if list(options) != list("ABCD"):
        return "options"
    opts = [" ".join(options[c]).strip() for c in "ABCD"]
    text, indent = "", 0
    for row in stem:  # a new line for list items, table rows and text that returns to the margin after a list
        line = join(row)
        text += ("\n" if ITEM.match(line) or " | " in line or row[0]["x"] < indent - 8 else " ") + line
        indent = row[0]["x"]
    text, opts = tidy(text), [tidy(o) for o in opts]
    if len(text) < 10 or not all(opts) or len({o.lower() for o in opts}) < 4 or any(" | " in o for o in opts):
        return "empty or equal options"
    if UNSAFE.search(text):
        return "needs a figure, passage or underline"
    if not ALLOWED.match(text + " ".join(opts)):
        return "odd characters"
    return text, opts


def read_key(doc):
    """{question number: answer letter} for booklet A. Cancelled questions are left out."""
    tokens = "\n".join(p.get_text() for p in doc).split()
    answers, i = {}, 0
    while i < len(tokens):
        if re.fullmatch(r"\d{1,3}", tokens[i]):
            j = i + 1
            while j < len(tokens) and re.fullmatch(r"[A-D]|X|\*|DEL\w*|Deleted|CANCEL\w*", tokens[j], re.I):
                j += 1
            if j > i + 1:
                answers[int(tokens[i])] = tokens[i + 1:j]
            i = j
        else:
            i += 1
    widths = {len(v) for v in answers.values()}
    if sorted(answers) != list(range(1, 101)) or widths not in ({4}, {1}):
        raise ValueError(f"answer key not understood: {len(answers)} rows, widths {widths}")
    return {n: v[0] for n, v in answers.items() if v[0] in "ABCD"}


COMPUTER = re.compile(r"computer|software|\b(MS|Excel|PowerPoint)\b|Microsoft|spreadsheet|HTML|SQL|browser|internet|keyboard|operating system|"
                      r"shortcut|\bRAM\b|\bROM\b|\bCPU\b|printer|\bfile\b|LibreOffice|malware|phishing|cyber|website|e-?mail|database|programming|Python|Java", re.I)
def booklet(doc):
    """The booklet letter printed in the page footers, or None."""
    found = [w["t"] for page in list(doc)[1:] for w in words_of(page)
             if w["y"] > page.rect.height * 0.85 and w["t"] in list("ABCD") and "SHREE" not in w["font"].upper()]
    letter = statistics.mode(found) if found else None
    return letter if found.count(letter) >= len(doc) / 2 else None  # fewer are option letters near the page end


ENGLISH = re.compile(r"synonym|antonym|one.word|idiom|passive voice|active voice|preposition|question tag|suitable article|appropriate article|correct article|"
                     r"plural|\btense\b|spelt|spelling|phrasal|indirect speech|reported speech|correct sentence|correctly|the sentence|meaning of the|"
                     r"opposite of|suitable word|appropriate word|fill in|feminine|collective noun|grammatical|prefix|suffix|adverb|adjective|participle|punctuated", re.I)
REASON = re.compile(r"next (number|term)|the series|odd (one|man)|\bcoded\b|code language|mirror image|angle between .*clock|facing (north|south|east|west)|"
                    r"walks|day of the week|: ?:|how is .* related|\brow of|missing (number|term)", re.I)
MATHS = re.compile(r"average|per ?cent|%|ratio|simple interest|compound interest|profit|km/h|speed|how many days|perimeter|area of|sum of|product of|"
                   r"L\.?C\.?M|H\.?C\.?F|value of|square root|divisible|digit|find the", re.I)
BLANK = re.compile(r"_{3,}|\.{5,}|[–—]{3,}")


# The same guesses for Malayalam questions, in the order they are tried.
MALAYALAM_SUBJECTS = [
    ("Malayalam", re.compile("പര്യായ|വിപരീത|സമാസ|ഒറ്റപ്പദ|പിരിച്ചെഴുത|ചേർത്തെഴുത|ശരിയായ (പദം|വാക്യം|രൂപം)|പദം ഏത്|പഴഞ്ചൊല്ല|(?<!ജീവിത)ശൈലി|സ്ത്രീലിംഗ|പുല്ലിംഗ|ബഹുവചന|നാമവിശേഷ|ക്രിയാവിശേഷ|സന്ധിയ്?ക്ക് ഉദാഹരണ|ഏത് സന്ധി|തദ്ധിത|അർത്ഥം വരുന്ന")),
    ("Reasoning", re.compile("ശ്രേണി|ഒറ്റയാ|കൂട്ടത്തിൽ ?പെടാത്ത|കോഡ് (ഭാഷ|ചെയ്)|എന്നെഴുതിയാൽ|എന്ന് എഴുതിയാൽ|ക്ലോക്ക|കണ്ണാടി|അടുത്ത (പദം|സംഖ്യ)|വിട്ടുപോയ|സമാന ?ബന്ധം|: ?:")),
    ("Computer", re.compile("കമ്പ്യൂട്ടർ|സോഫ്റ്റ്|ഇന്റർനെറ്റ്|സൈബർ")),
]
MALAYALAM_MATHS = re.compile("ശതമാന|ശരാശരി|അനുപാത|അംശബന്ധ|പലിശ|ലാഭ|നഷ്ട|സംഖ്യ|തുക|വില |വിലയ|വേഗ|വിസ്തീർണ|പരപ്പളവ|ചുറ്റളവ|ലസാഗു|ഉസാഘ|ല\\. ?സാ|ഉ\\. ?സാ|വർഗ്ഗ?മൂല|എത്ര ദിവസം|വയസ്സ|ഗുണ|കൂട്ടി|%|[+×÷=]")


LIST_OPTION = re.compile(r"ഉം|മാത്രം|എന്നിവ|&|\(\d\)")  # "1 ഉം 2 ഉം" picks statements, it is not a number


def malayalam_subject(text, opts):
    for name, words in MALAYALAM_SUBJECTS:
        if words.search(text):
            return name
    if MALAYALAM_MATHS.search(text) and "പ്രസ്താവന" not in text and sum(bool(re.search(r"\d", o)) and not LIST_OPTION.search(o) for o in opts) >= 3 and not re.search(r"\b(19|20)\d\d\b", text):
        return "Quantitative Aptitude"
    return "General Knowledge"


def subject(text, opts):
    """shortcut: keyword guess at the subject, replace if topic-wise practice needs to be exact."""
    if len(re.findall("[\u0d00-\u0d7f]", text)) > 10:
        return malayalam_subject(text, opts)
    if COMPUTER.search(text):
        return "Computer"
    if ENGLISH.search(text):
        return "English"
    if REASON.search(text):
        return "Reasoning"
    if MATHS.search(text) and sum(bool(re.search(r"\d", o)) for o in opts) >= 3 and not re.search(r"\b(19|20)\d\d\b", text):
        return "Quantitative Aptitude"
    return "General Knowledge"


def fetch(url):
    r = requests.get(url, headers=HEADERS, timeout=40)
    r.raise_for_status()
    return pymupdf.open(stream=r.content, filetype="pdf")


def build(src):
    doc, key = fetch(src["paper"]), read_key(fetch(src["key"]))
    letter = booklet(doc)
    if letter not in ("A", None):
        raise ValueError(f"this is booklet {letter}, but the answers are read for booklet A")
    scale = None
    size = statistics.median(w["size"] for p in list(doc)[1:] for w in words_of(p) if not malayalam.FONT.search(w["font"]))
    if src.get("language") == "Malayalam":
        scale = size / statistics.median(w["size"] for p in list(doc)[1:] for w in malayalam_words(p, 1))
    good, dropped = {}, {}
    for b in blocks_of(doc, size, scale):
        r = parse(b, size)
        if isinstance(r, str):
            dropped[r] = dropped.get(r, 0) + 1
        elif b["n"] in good:
            good[b["n"]] = None  # the number appears twice, so the answer may not belong to it
        else:
            good[b["n"]] = r
    year = int(src["date"][:4])
    questions = [{"id": f"{src['id']}-{n}", "exam": "Kerala PSC", "year": year, "subject": subject(*r), "question": r[0],
                  "options": r[1], "answer": "ABCD".index(key[n]), "explanation": ""}
                 for n, r in sorted(good.items()) if r and n in key]
    # English questions are printed together, so a fill-in-the-blank among them is English too.
    for i, q in enumerate(questions):
        near = questions[max(0, i - 4):i + 5]
        if q["subject"] == "General Knowledge" and BLANK.search(q["question"]) and sum(ENGLISH.search(x["question"]) is not None for x in near) >= 2:
            q["subject"] = "English"
    return questions, dropped


def keep_explanations(questions, old):
    """Explanations are written by hand, so carry them over while the question and answer stay the same."""
    known = {(q["question"], str(q["options"]), q["answer"]): q["explanation"] for q in old}
    for q in questions:
        q["explanation"] = known.get((q["question"], str(q["options"]), q["answer"]), "")


def main():
    sources = json.loads((OUT / "sources.json").read_text(encoding="utf-8"))
    index = [p for p in json.loads((OUT / "index.json").read_text(encoding="utf-8")) if p["id"].startswith("upsc-")]  # imported from scans, not built here
    with ThreadPoolExecutor(4) as pool:
        for src, job in [(s, pool.submit(build, s)) for s in sources]:
            try:
                questions, dropped = job.result()
            except Exception as e:
                print(f"{src['id']} FAILED: {e}", file=sys.stderr)
                continue
            print(src["id"], len(questions), dropped)
            if src.get("job"):  # the subject guesses only suit general papers
                for q in questions:
                    q["subject"] = "English" if q["subject"] == "English" else "Job knowledge"
            file = OUT / f"{src['id']}.json"
            keep_explanations(questions, json.loads(file.read_text(encoding="utf-8")) if file.exists() else [])
            file.write_text(json.dumps(questions, ensure_ascii=False, indent=0), encoding="utf-8")
            index.append({**src, "count": len(questions)})
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
