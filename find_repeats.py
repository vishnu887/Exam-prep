# Finds questions that PSC or UPSC asked again in another paper and writes papers/repeats.json. Run it after adding papers.
import collections, difflib, json, math, re, sys
from pathlib import Path

PAPERS = Path(__file__).parent / 'papers'
STOP = set('which one of the following is are was were in a an and who what for to by on that correct statement statements select answer find '
           'choose from given below with has not does it as at its be called known name word sentence'.split())
# These wordings are used with different content every time, so the same words do not mean the same question.
FORMAT = re.compile(r'odd (one|man)|spel[lt]|misspelt|(correct|wrong|incorrect) (sentence|statement|pair|match)|match the|ഒറ്റയാ|പെടാത്ത|ചേരാത്ത|പ്രസ്താവന|ജോഡി|ചേരുംപടി|grammatically|fill in|error|question tag|_{3,}|—{3,}|–{3,}|ending of the sentence', re.I)
# The two questions must both ask for what is true, or both for what is not. The same for a chairman and a vice chairman.
NOT = re.compile(r'\bnot\b|\bvice\b|വൈസ്|അല്ലാത്ത|ഇല്ലാത്ത|മല്ലാത്ത', re.I)
# The answer to these changes with time, so an old paper's answer may be wrong now.
NOW = re.compile(r'\bcurrent(ly)? (chair|president|minister|governor|chief)|\bpresent (chair|president|minister|governor|chief)|ഇപ്പോഴത്തെ|നിലവിലെ', re.I)
# Read by eye: alike in words, but two different questions. The first id of the group.
SKIP = {'upsc-cds-2023-1-41', 'upsc-capf-2019-45', 'upsc-nda-2018-1-96', 'psc-109-2026-84', 'psc-50-2025-5', 'psc-83-2025-98'}


def norm(s):
    return re.sub(r'[^\w\u0d00-\u0d7f]+', ' ', s.lower()).strip()


def words(s):  # Malayalam endings change, so compare only the start of a Malayalam word
    return {w[:6] if '\u0d00' <= w[0] <= '\u0d7f' else w for w in norm(s).split() if w not in STOP and len(w) > 1}


def same_answer(a, b):
    a, b = norm(a), norm(b)
    if re.search(r'\d', a + b):
        return a == b or re.findall(r'\d+', a) == re.findall(r'\d+', b) != [] and not re.search('shift|alt', a + b)
    return difflib.SequenceMatcher(None, a.replace(' ', ''), b.replace(' ', '')).ratio() >= .72 or min(len(a), len(b)) > 3 and (a in b or b in a)


def groups(questions):
    questions = [q for q in questions if not (FORMAT if q['id'][0] == 'p' else re.compile('match|pair', re.I)).search(q['question']) and q['subject'] not in ('Quantitative Aptitude', 'Reasoning')]
    why = [q['explanation'] if q['id'][0] == 'p' else '' for q in questions]
    texts = [words(q['question']) for q in questions], [words(w) for w in why]
    links = []
    limits = (.62, .5) if questions and questions[0]['id'][0] == 'p' else (.4, 9)  # UPSC words the same point in a new way
    for part, limit in zip(texts, limits):
        count = collections.Counter(w for t in part for w in t)
        weight = lambda t: sum(math.log(len(part) / count[w]) for w in t)
        index = collections.defaultdict(list)
        for i, t in enumerate(part):
            for w in t:
                if count[w] <= 80:
                    index[w].append(i)
        for near in index.values():
            links += [(i, j) for n, i in enumerate(near) for j in near[:n] if questions[i]['paper'] != questions[j]['paper'] and bool(NOT.search(questions[i]['question'])) == bool(NOT.search(questions[j]['question']))
                      and (questions[i]['id'][0] == 'u' or same_answer(*(q['options'][q['answer']] for q in (questions[i], questions[j]))))
                      and weight(part[i] & part[j]) >= limit * weight(part[i] | part[j])]
    parent = list(range(len(questions)))
    def top(i):
        while parent[i] != i:
            i = parent[i]
        return i
    for i, j in links:
        parent[top(i)] = top(j)
    found = collections.defaultdict(list)
    for i, q in enumerate(questions):
        found[top(i)].append(q)
    papers = lambda g: len({q['paper'] for q in g})
    return sorted(([q for q in sorted(g, key=lambda q: -q['year'])] for g in found.values() if papers(g) > 1 and not any(NOW.search(q['question']) for q in g)), key=lambda g: (-papers(g), -g[0]['year'], g[0]['id']))


def main():
    index = json.loads((PAPERS / 'index.json').read_text(encoding='utf8'))
    load = lambda ps: [dict(q, paper=p['id']) for p in ps for q in json.loads((PAPERS / f"{p['id']}.json").read_text(encoding='utf8'))]
    out = {'state': groups(load([p for p in index if p['id'][0] == 'p' and not p.get('job')])), 'central': groups(load([p for p in index if p['id'][0] == 'u'])), 'jobs': {}}
    for exam in dict.fromkeys(p['exam'] for p in index if p.get('job')):
        out['jobs'][exam] = groups(load([p for p in index if p.get('job') and p['exam'] == exam]))
    if '-v' in sys.argv:
        for name, gs in [('state', out['state']), ('central', out['central']), *out['jobs'].items()]:
            print('###', name, len(gs))
            for g in gs:
                print(len(g), g[0]['id'], '|', ' || '.join(q['question'].replace('\n', ' ')[:95] + ' => ' + q['options'][q['answer']][:28] for q in g[:3]))
    ids = lambda gs: [[q['id'] for q in g] for g in gs if g[0]['id'] not in SKIP]
    out = {'state': ids(out['state']), 'central': ids(out['central']), 'jobs': {k: ids(v) for k, v in out['jobs'].items()}}
    (PAPERS / 'repeats.json').write_text(json.dumps(out, separators=(',', ':')), encoding='utf8')
    print(len(out['state']), len(out['central']), {k: len(v) for k, v in out['jobs'].items()})


if __name__ == '__main__':
    main()
