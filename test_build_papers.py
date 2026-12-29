"""Run: python test_build_papers.py"""
from build_papers import keep_explanations, malayalam_subject, parse, read_key, rows_of, tidy
from malayalam import decode


class Page:
    def __init__(self, text):
        self.text = text

    def get_text(self):
        return self.text


def w(t, x, y, size=11, font="Arial"):
    return {"t": t, "x": x, "x1": x + 6 * len(t), "y": y, "size": size, "font": font}


def block(words, **over):
    return {"n": 1, "rows": rows_of(words, 11), "marks": 0, "loose": False, "passage": False, **over}


opts = [w("(A)", 80, 40), w("Two", 100, 40), w("(B)", 300, 40), w("Four", 320, 40), w("(C)", 80, 60), w("Six", 100, 60), w("(D)", 300, 60), w("Ten", 320, 60)]
stem = [w("Which", 60, 20), w("13", 100, 20), w("th", 112, 16, 6), w("plan?", 130, 20)]
assert parse(block(stem + opts), 11) == ("Which 13th plan?", ["Two", "Four", "Six", "Ten"])
wrapped = opts + [w("more", 100, 70), w("words", 320, 70)]
assert parse(block(stem + wrapped), 11)[1][2:] == ["Six more", "Ten words"]

assert parse(block(stem + [{**w0, "t": w0["t"].replace("(D)", "(d)")} for w0 in opts]), 11)[1][3] == "Ten"

# Anything doubtful is refused.
assert parse(block([w("Find", 60, 20), w("x", 90, 20), w("2", 97, 16, 6)] + opts), 11).startswith("small text")
assert parse(block(stem + opts[:-2]), 11) == "options"
assert parse(block(stem + opts, marks=1), 11) == "drawing"
assert parse(block(stem + opts, passage=True), 11) == "needs its passage"
assert parse(block(stem + [w("yUn", 60, 30, font="SHREE-MAL-0501")] + opts), 11) == "other language"
assert parse(block([w("Read the passage above", 60, 20)] + opts), 11).startswith("needs")

assert tidy("Identi\ufb01 cation of sta\ufb00 and wi\ufb01") == "Identification of staff and wifi"

# Malayalam: each pair was read from a printed PSC page.
for coded, printed in {
    "Nm]Ÿ}xOWL¡": "ബ്രിട്ടീഷുകാർ", "k]a]R\\ÿaO¾fV": "പിടിച്ചെടുത്തത്", "SNhLevsæ]": "ദ്രോണവല്ലി", "RRv¨U": "വൈക്കം", "CT": "ഈ",
    "KSW›Lm¡": "ഒക്ടോബർ", "v]h|Ln|Ly¾]jOç": "വിദ്യാഭ്യാസത്തിനുള്ള", "oTs]WLvWLw°t]¤": "മൗലികാവകാശങ്ങളിൽ", "Kt]Ò]WõV": "ഒളിമ്പിക്സ്",
    "wmÉU": "ശബ്ദം", "&LU": "-ാം", "&¤": "-ൽ",
}.items():
    assert decode(coded) == printed, (coded, decode(coded))
assert decode("pO…¤") is None and decode("]W") is None  # unknown letter, sign with no letter
assert tidy("1916 -ൽ") == "1916-ൽ" and tidy("19- ന്") == "19-ന്" and tidy("ഡാം – കൃഷ്ണ") == "ഡാം – കൃഷ്ണ"
ml = lambda t: [w(t, 60, 30, font="Malayalam")]
assert parse(block(ml("കേരളത്തിന്റെ തലസ്ഥാനം") + opts), 11)[0] == "കേരളത്തിന്റെ തലസ്ഥാനം"
assert parse(block([w("10", 45, 30)] + ml("-ാം നൂറ്റാണ്ട്") + opts), 11)[0] == "10-ാം നൂറ്റാണ്ട്"
assert parse(block(ml("-ാം നൂറ്റാണ്ട്") + opts), 11) == parse(block(ml("\ufffd നൂറ്റാണ്ട്") + opts), 11) == "odd characters"
assert malayalam_subject("20 ന്റെ 15 ശതമാനം എത്ര ?", ["3", "4", "5", "6"]) == "Quantitative Aptitude"
assert malayalam_subject("വിലയിരുത്തുക", ["1 ഉം 2 ഉം", "2 മാത്രം", "1, 3 എന്നിവ", "3 മാത്രം"]) == "General Knowledge"

rows = "\n".join(f"{n}\n{'X' if n == 5 else 'B'}\nA\nC\nD" for n in range(1, 101))
key = read_key([Page("Code: 48/2026 A B C D\n" + rows)])
assert key[1] == "B" and 5 not in key and len(key) == 99
try:
    read_key([Page("1 A 2 B")])
    raise SystemExit("a short key must be refused")
except ValueError:
    pass
old = {"question": "Q", "options": ["a", "b"], "answer": 1, "explanation": "why"}
new = [{**old, "explanation": ""}, {**old, "answer": 0, "explanation": ""}]
keep_explanations(new, [old])
assert [q["explanation"] for q in new] == ["why", ""]  # a changed answer drops its explanation
print("ok")
