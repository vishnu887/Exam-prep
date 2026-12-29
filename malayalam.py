"""Decode Malayalam stored in the old SHREE-MAL-0501 fonts, where each Latin character is a printed shape."""
import re

# Fonts that share this table. SHREE-MALX and Shree-Mal-001 use different codes.
FONT = re.compile(r"SHREE-MAL7?-0501", re.I)

BASE = {
    "W": "ക", "X": "ഖ", "Y": "ഗ", "Z": "ഘ", "‚": "ങ", "\\": "ച", "Þ": "ച", "M": "ഛ", "^": "ജ", "_": "ഝ", "í": "ഝ", "Ý": "ഞ",
    "a": "ട", "b": "ഠ", "c": "ഡ", "d": "ഢ", "e": "ണ", "f": "ത", "g": "ഥ", "h": "ദ", "i": "ധ", "j": "ന", "k": "പ", "l": "ഫ", "m": "ബ",
    "n": "ഭ", "o": "മ", "p": "യ", "q": "ര", "r": "റ", "s": "ല", "t": "ള", "u": "ഴ", "v": "വ", "w": "ശ", "x": "ഷ", "y": "സ", "z": "ഹ",
    "¨": "ക്ക", "©": "ക്ത", "û": "ക്ട", "ƒ": "ക്ഷ", "„": "ക്ല", "«": "ഗ്ഗ", "®": "ഗ്ന", "¯": "ഗ്മ", "Ë": "ങ്ക", "°": "ങ്ങ", "ˆ": "ച്ച",
    "±": "ച്ഛ", "²": "ജ്ജ", "³": "ജ്ഞ", "µ": "ഞ്ച", "μ": "ഞ്ച", "Æ": "ഞ്ജ", "´": "ഞ്ഞ", "î": "ഞ്ഞ", "Ÿ": "ട്ട", "º": "ണ്ട",
    "¼": "ണ്ഡ", "¹": "ണ്ണ", "½": "ണ്മ", "¾": "ത്ത", "À": "ത്ഥ", "Â": "ത്ഭ", "Ä": "ത്മ", "Ã": "ത്സ", "Ç": "ദ്ദ", "È": "ദ്ധ", "Í": "ന്ത",
    "Ï": "ന്ഥ", "Î": "ന്ദ", "Ì": "ന്ധ", "Ð": "ന്ന", "Ó": "ന്മ", "£": "ന്റ", "Õ": "പ്പ", 
    "Ò": "മ്പ", "Ú": "മ്മ", "à": "യ്ക്ക", "ß": "യ്ക", "á": "യ്യ", "ä": "ല്ക", "Š": "ല്ല", "‹": "വ്വ", "é": "ശ്ച", "è": "ശ്ര", "ê": "ശ്ശ",
    "ë": "ഷ്ക", "ì": "ഷ്ട", "Ø": "സ്ക", "ñ": "സ്ത", "ð": "സ്റ്റ", "ò": "സ്ഥ", "ó": "സ്ഫ", "ô": "സ്സ", "ø": "ഹ്ന", "ù": "ഹ്മ", "ã": "റ്റ", "ç": "ള്ള",
}
# Shapes joined under or after a letter. "ÿ" doubles the letter it follows.
JOINED = {"›": "്ട", "×": "്പ", "Å": "്ത", "Ü": "്മ", "Ô": "്ന", "æ": "്ല", "É": "്ദ", "õ": "്സ", "ÿ": None}
GLIDE = {"|": "്യ", "~": "്വ"}
SIGN = {"L": "ാ", "]": "ി", "}": "ീ", "O": "ു", "P": "ൂ", "Q": "ൃ", "T": "ൗ", "": ""}
BEFORE = {"R": "െ", "S": "േ", "RR": "ൈ"}  # printed before the letter, typed after it
TWO_PART = {("R", "L"): "ൊ", ("S", "L"): "ോ"}
VOWEL = {"A": "അ", "B": "ആ", "C": "ഇ", "D": "ഉ", "E": "ഋ", "I": "എ", "J": "ഏ", "K": "ഒ", "CT": "ഈ", "DT": "ഊ", "KL": "ഓ", "KT": "ഔ", "RI": "ഐ"}
PLAIN = {"¢": "ൻ", "¤": "ൽ", "¡": "ർ", "¥": "ൾ", "¦": "ൺ", '"': "‘", "'": "’", "&": "-"} | {c: c for c in "0123456789.,()-–—/:;?!%+=*‘’“”"}


ORDINAL = re.compile("[-&]*L(U?)")  # the ending of 10-ാം, printed apart from its number


def _any(table):
    return "[" + re.escape("".join(k for k in table if len(k) == 1)) + "]"


LETTER = re.compile(f"(RR|R|S)?(N)?({_any(BASE)})({_any(JOINED)}*)({_any(GLIDE)}*)({_any(SIGN)}?)(V?)(U?)(@?)")
ALONE = re.compile("(RI|CT|DT|KL|KT|[ABCDEIJK])(U?)")


def decode(word):
    """The word in Unicode, or None if any part of it is not understood."""
    out, i = "", 0
    while i < len(word):
        if not out and (m := ORDINAL.match(word, i)):
            out = "-ാ" + ("ം" if m[1] else "")
        elif m := LETTER.match(word, i):
            before, ra, base, joined, glide, sign, virama, anusvara, visarga = m.groups()
            s = BASE[base]
            for j in joined:
                s += JOINED[j] or "്" + s[-1]
            s += ("്ര" if ra else "") + "".join(GLIDE[g] for g in glide)
            if before and sign:
                if (before, sign) not in TWO_PART:
                    return None
                s += TWO_PART[before, sign]
            else:
                s += BEFORE.get(before, "") + SIGN[sign]
            out += s + ("്" if virama else "") + ("ം" if anusvara else "") + ("ഃ" if visarga else "")
        elif m := ALONE.match(word, i):
            out += VOWEL[m[1]] + ("ം" if m[2] else "")
        elif word[i] in PLAIN:
            out += PLAIN[word[i]]
            i += 1
            continue
        else:
            return None
        i = m.end()
    return out
