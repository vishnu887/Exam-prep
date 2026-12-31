// Run: node test_quant.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { PAIRS, MAKERS, GROUPS, QUANT_FORMULAS, makeQuestion, makeDrill, topicOf } =
  new Function(readFileSync(new URL('quant.js', import.meta.url), 'utf8') + 'return { PAIRS, MAKERS, GROUPS, QUANT_FORMULAS, makeQuestion, makeDrill, topicOf };')();
const near = (a, b) => Math.abs(a - b) < 0.006;

const QUANT = Object.values(GROUPS).flat();
const gaps = l => l.slice(1).map((n, i) => n - l[i]), same = l => l.every(n => n === l[0]);
const abc = w => [...w].map(c => c.charCodeAt(0) - 64), caps = s => s.match(/\b[A-Z]{3,}\b/g);
const shifts = (a, b) => abc(a).map((n, i) => ((abc(b)[i] - n) % 26 + 26) % 26);
const prime = n => { for (let i = 2; i < n; i++) if (n % i === 0) return false; return n > 1; };
const power = (n, p) => { for (let i = 1; i ** p <= n; i++) if (i ** p === n) return true; return false; };
// Another number is the only one that a common divisor leaves out.
const rival = (l, x) => { for (let k = 2; k < 99; k++) { const out = l.filter(n => n % k); if (out.length === 1 && out[0] !== x) return true; } return false; };
const DIRS = { north: [0, 1], 'north-east': [1, 1], east: [1, 0], 'south-east': [1, -1], south: [0, -1], 'south-west': [-1, -1], west: [-1, 0], 'north-west': [-1, 1] };
// Follows a walk on a grid, from the words of the question.
function endOf(s) {
  let [dx, dy] = DIRS[s.match(/km (\w+),/)[1]], x = 0, y = 0;
  for (const m of s.matchAll(/(right|left)|(\d+) km/g)) m[1] ? [dx, dy] = m[1] === 'right' ? [dy, -dx] : [-dy, dx] : (x += dx * m[2], y += dy * m[2]);
  return [x, y];
}
// The day after counting one day at a time.
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const count = (s, n) => dayNames[(dayNames.indexOf(s.match(/\w+day/g).find(d => dayNames.includes(d))) + n) % 7];
const datesIn = s => s.match(/\d+ [A-Z][a-z]+ \d{4}/g).map(d => Date.parse(d + ' UTC') / 864e5);
// A row of people. True if a row of n fits both places.
const inRow = (n, front, back) => { const row = Array.from({ length: n }, (_, i) => i); return row[front - 1] !== undefined && row[front - 1] === [...row].reverse()[back - 1]; };
// Three families joined by marriage. Relations are looked up in this tree, not calculated.
const folk = [], couple = (m, f, kids) => { m.spouse = f; f.spouse = m; return kids.map(k => person(k, m, f)); };
function person(sex, dad, mum) { const p = { sex, dad, mum }; folk.push(p); return p; }
const [a1, a2, a3, a4] = couple(person('m'), person('f'), ['m', 'f', 'm', 'f']), [b1, b2, b3] = couple(person('m'), person('f'), ['f', 'm', 'f']), [c1, c2] = couple(person('m'), person('f'), ['m', 'f']);
const [d1, d2, d3, d4] = couple(a1, b1, ['m', 'f', 'm', 'f']), [e1, e2] = couple(c1, a2, ['f', 'm']), [g1, g2, g3] = couple(b2, c2, ['m', 'f', 'f']); couple(a3, person('f'), ['f']); couple(person('m'), b3, ['m', 'm']);
couple(d1, person('f'), ['m', 'f']); couple(person('m'), d2, ['m', 'f']); couple(e2, person('f'), ['m', 'f']); couple(person('m'), e1, ['f', 'm']); couple(g1, person('f'), ['f', 'm']); couple(person('m'), g2, ['m', 'f']);
const kid = (x, y) => x.dad === y || x.mum === y && !!y, sib = (x, y) => x !== y && !!x.dad && x.dad === y.dad, via = (f, g) => (x, y) => folk.some(p => f(x, p) && g(p, y)), flip = f => (x, y) => f(y, x);
const wed = (x, y) => x.spouse === y, up = flip(kid), either = (f, g) => (x, y) => f(x, y) || g(x, y);
const KIND = { 'father mother': up, 'son daughter': kid, 'brother sister': sib, 'husband wife': wed, 'grandfather grandmother': via(up, up), 'grandson granddaughter': via(kid, kid), 'uncle aunt': via(sib, up), 'nephew niece': via(kid, sib),
  'father-in-law mother-in-law': via(up, wed), 'son-in-law daughter-in-law': via(wed, kid), 'brother-in-law sister-in-law': either(via(sib, wed), via(wed, sib)), 'cousin cousin': via(kid, via(sib, up)) };
const isKin = (word, x, y) => { const [k, f] = Object.entries(KIND).find(([k]) => k.split(' ').includes(word)); return (k === 'cousin cousin' || x.sex === (k.split(' ')[0] === word ? 'm' : 'f')) && f(x, y); };
// Every pair in the tree that fits the question must have the relation, and there must be such a pair.
const known = new Map(), allKin = (pairs, o) => { assert.ok(pairs.length); if (!known.has(pairs)) known.set(pairs, {}); return known.get(pairs)[o] ??= pairs.every(([x, y]) => isKin(o.toLowerCase(), x, y)); };
const links = {}, linked = word => links[word] ??= folk.flatMap(x => folk.filter(y => isKin(word, x, y)).map(y => [x, y]));
const chain = {}, chainPairs = (r1, r2) => chain[r1 + r2] ??= linked(r1).flatMap(([x, y]) => linked(r2).filter(([p, z]) => p === y && z !== x).map(([, z]) => [x, z]));
const photo = {}, photoPairs = (sex, words) => photo[sex + words] ??= folk.filter(p => p.sex === sex).flatMap(me => {
  let at = [me]; for (const w of words) { const one = w.startsWith('only '), next = folk.filter(x => at.some(y => isKin(w.replace('only ', ''), x, y))); at = one && next.length !== 1 ? [] : next; }
  return at.map(x => [x, me]);
});
// Puts the printed answer x back into the question, using only the numbers in its text.
const CHECK = {
  avgJoin: ([n, a, up], x) => near((n * a + x) / (n + 1), a + up),
  avgLeave: ([n, a, d], x) => near((n * a - x) / (n - 1), a - d),
  avgMissing: ([a, p, q], x) => near((p + q + x) / 3, a),
  pctWhole: ([p, part], x) => near(x * p / 100, part),
  pctSuccessive: ([a, b], x) => near(1000 * (1 + a / 100) * (1 - b / 100), 1000 * (1 + x / 100)),
  pctPass: ([p, got, short], x) => near(x * p / 100, x * got / 100 + short),
  profitPct: ([cp, sp], x) => near(cp + cp * x / 100, sp),
  profitNewPrice: ([sp, l, g], x) => near(x / (1 + g / 100) * (1 - l / 100), sp),
  profitDiscount: ([d, sp], x) => near(x - x * d / 100, sp),
  siAmount: ([p, r, t], x) => { let s = 0; for (let i = 0; i < t; i++) s += p * r / 100; return near(s, x); },
  siTimes: ([n, t], x) => near(100 + x * t, 100 * n),
  ciMinusSi: ([, r, d], x) => near(x * (1 + r / 100) * (1 + r / 100) - x - 2 * x * r / 100, d),
  ciAmount: ([p, r], x) => { const y1 = p * r / 100, y2 = (p + y1) * r / 100; return near(y1 + y2, x); },
  trainPole: ([v, t], x) => near(x / t * 3.6, v),
  trainPlatform: ([l, v, p], x) => near((l + p) / x * 3.6, v),
  speedReturn: ([x1, y1], x) => near(720 / x1 + 720 / y1, 1440 / x) || Math.abs(1440 / (720 / x1 + 720 / y1) - x) < 0.006,
  speedMeet: ([d, a, b], x) => near(a * x + b * x, d),
  workTogether: ([a, b], x) => Math.abs(x / a + x / b - 1) < 0.001,
  workMen: ([m1, d1, m2], x) => near(m1 * d1, m2 * x),
  hcfLcmOther: ([h, l, a], x) => { let g = Math.min(a, x); while (a % g || x % g) g--; let m = a; while (m % x) m += a; return g === h && m === l; },
  lcmBells: ([a, b, c], x) => { let t = 1; while (t % a || t % b || t % c) t++; return t === x; },
  ageRatio: ([p, q, y, s], x) => near(x + y + x * q / p + y, s),
  ageTimes: ([n, y, m], x) => near(n * x + y, m * (x + y)) && x > 0,
  ratioShare: ([t, a, b, c], x) => near(x * (a + b + c) / c, t),
  ratioAdd: ([a, b, x0, c, d], x) => near((x * a / b + x0) * d, (x + x0) * c),
  apSum: ([n, a, b], x) => { let s = 0; for (let i = 0; i < n; i++) s += a + i * (b - a); return s === x; },
  apCount: ([lo, hi, d], x) => { let c = 0; for (let i = lo; i <= hi; i++) c += i % d === 0; return c === x; },
  areaChange: ([a, b], x) => near(100 * (1 + a / 100) * (1 - b / 100), 100 + x),
  rectangle: ([p, q, per], x) => { for (let k = 1; k < 99; k++) if (2 * (p * k + q * k) === per) return p * k * q * k === x; },
  mixPrice: ([x1, a, y1, b], x) => Math.abs((x1 * a + y1 * b) / (x1 + y1) - x) < 0.006,
  mixRatio: ([a, b, m], x, [u, v]) => near((a * u + b * v) / (u + v), m),
  seriesGaps: (t, x) => same(gaps(gaps([...t, x]))),
  seriesTimes: (t, x) => { const m = (t[2] - t[1]) / (t[1] - t[0]), c = t[1] - m * t[0]; return [...t, x].slice(1).every((n, i) => n === t[i] * m + c); },
  seriesPowers: (t, x) => { const two = gaps(gaps([...t, x])); return same(two) && two[0] === 2 || same(gaps(two)) && gaps(two)[0] === 6; },
  seriesTwo: (t, x) => same(gaps([t[0], t[2], t[4], x])) && same(gaps([t[1], t[3], t[5]])),
  seriesLetters: (_, __, ___, o, s) => [0, 1, 2].every(i => same(gaps([...caps(s), o].map(w => abc(w)[i])))),
  codeShift: (_, __, ___, o, s) => { const [a, c, b] = caps(s); return same([...shifts(a, c), ...shifts(b, o)]); },
  codeStep: (_, __, ___, o, s) => { const [a, c, b] = caps(s); return shifts(a, c).join() === shifts(b, o).join() && same(gaps(shifts(b, o))) && !same(shifts(b, o)); },
  codeOpposite: (_, __, ___, o, s) => { const [a, c, b] = caps(s); return [[a, c], [b, o]].every(([u, v]) => abc(u).every((n, i) => n + abc(v)[i] === 27)); },
  codeNumbers: (_, __, ___, o, s) => o.split('-').map(n => String.fromCharCode(64 + +n)).join('') === caps(s)[1],
  codeSum: ([total], x, ___, o, s) => { const add = w => abc(w).reduce((a, b) => a + b); return add(caps(s)[0]) === total && add(caps(s)[1]) === x; },
  clockAngle: ([h, m], x) => { let hour = 0, minute = 0; for (let i = 0; i < h * 60 + m; i++) { hour = (hour + 0.5) % 360; minute = (minute + 6) % 360; } const a = Math.abs(hour - minute); return x === Math.min(a, 360 - a); },
  clockMirror: ([h, m], _, [H, M]) => (h * 60 + m + H * 60 + M) % 720 === 0 && H >= 1 && H <= 12,
  clockMeet: ([h], _, o) => { const x = o[0] + (o.length === 4 ? o[1] / o[2] : 0); return Math.abs(6 * x - (30 * h + x / 2)) < 0.001; },
  oddPower: (l, x) => { if (rival(l, x)) return false; const p = l.filter(n => power(n, 2)).length === 3 ? 2 : 3; return l.every(n => power(n, p) === (n !== x)); },
  oddPrime: (l, x) => !rival(l, x) && l.every(n => prime(n) === (n !== x)),
  oddMultiple: (l, x) => { for (let k = 5; k < 50; k++) if (l.every(n => (n % k === 0) === (n !== x))) return true; return false; },
  oddLetters: (_, __, ___, o, s) => { const g = w => gaps(abc(w)).join(), rest = caps(s).filter(w => w !== o).map(g); return rest.length === 3 && same(rest) && g(o) !== rest[0]; },
  dirDistance: (_, x, __, o, s) => near(Math.hypot(...endOf(s)), x),
  dirWhere: (_, __, ___, o, s) => endOf(s).map(Math.sign).join() === DIRS[o.toLowerCase()].join(),
  dirFacing: (_, __, ___, o, s) => { const l = Object.keys(DIRS); let i = l.indexOf(s.match(/faces (\w+)/)[1]); for (const [, d, anti] of s.matchAll(/(\d+)° (anti)?/g)) for (let n = 0; n < d; n += 45) i = (i + (anti ? 7 : 1)) % 8; return l[i] === o.toLowerCase(); },
  calAfter: ([n], _, __, o, s) => count(s, n) === o,
  calYears: (_, __, ___, o, s) => { const [a, b] = datesIn(s); return count(s, b - a) === o; },
  calDates: (_, __, ___, o, s) => { const [a, b] = datesIn(s); return count(s, b - a) === o; },
  calSame: ([y], x) => { const list = n => [n, n].map((_, i) => new Date(i ? `${n}-12-31` : `${n}-01-01`).getUTCDay()).join(); let v = y + 1; while (list(v) !== list(y)) v++; return v === x; },
  famChain: (_, __, ___, o, s) => allKin(chainPairs(...[...s.matchAll(/is the (\w+) of/g)].map(m => m[1])), o),
  famCode: (_, __, ___, o, s) => allKin(chainPairs(...[...s.matchAll(/is the (\w+) of/g)].map(m => m[1])), o),
  famPhoto: (_, __, ___, o, s) => { const [, only, first, rest] = s.match(/is the (only )?(\w+) of my (.+?)\./); return allKin(photoPairs(s.includes('a woman says') ? 'f' : 'm', [...rest.split("'s "), (only || '') + first]), o); },
  rankTotal: ([a, b], x) => inRow(x, a, b),
  rankOther: ([n, a], x) => inRow(n, a, x),
  rankBetween: ([n, a, b], x) => { let c = 0; for (let i = 1; i <= n; i++) c += (i > a) !== (i > n - b + 1) && i !== a && i !== n - b + 1; return c === x; },
  rankSwap: ([, b, c], x) => inRow(x, c, b),
  anaPower: ([a, b, c], x) => [2, 3].some(p => [-1, 0, 1].some(k => a ** p + k === b && c ** p + k === x)) || x - c === b - a || x * a === c * b,
  anaNext: ([a, b, c], x) => [2, 3].some(p => [-1, 0, 1].some(k => [[a, b], [c, x]].every(([m, n]) => { for (let i = 1; i < 20; i++) if (i ** p + k === m) return (i + 1) ** p + k === n; }))) || x - c === b - a || x * a === c * b,
  anaDigits: ([, , b], x) => { let s = 0; for (; b; b = Math.floor(b / 10)) s += b % 10; return s === x; },
  anaLetters: (_, __, ___, o, s) => { const [a, c, b] = caps(s); return same([...shifts(a, c), ...shifts(b, o)]); },
  anaWords: (_, __, ___, o, s) => { const [a, b, c] = s.split(/ ::? /); return PAIRS.some(([, p]) => p[a] === b && p[c] === o); },
  // Algebra: find x or the pair first, then put it in. Geometry and trigonometry: measure on coordinates.
  algRecip: ([, n], x, _, o, s) => { const r = (n + Math.sqrt(n * n - 4)) / 2, p = s.includes('x³') ? 3 : 2; return near(r ** p + r ** -p, x); },
  algSumProduct: ([s, p], x, _, o, q) => { for (let a = 1; a < s; a++) if (a * (s - a) === p) { const n = q.includes('a³') ? 3 : 2; return a ** n + (s - a) ** n === x; } },
  algRemainder: ([a, b, c, k], x) => { let [r3, r2, r1] = [1, a, b]; r2 += k * r3; r1 += k * r2; return c + k * r1 === x; },   // long division
  algPair: ([a, b, p, c, d, q], x) => { const y = (p - a * x) / b; return near(c * x + d * y, q); },
  algRoot: ([c, , r], k) => r * r - k * r + c === 0,
  geoAngles: ([a, b, c], x) => { for (let k = 1; k <= 180; k++) if ((a + b + c) * k === 180) return Math.max(a, b, c) * k === x; },
  geoPolygon: ([a], n) => near((n - 2) * 180 / n, a),
  geoChord: ([d, r], x) => near(Math.hypot(d, x / 2), r),
  geoTangent: ([d, r], x) => near(Math.hypot(r, x), d),
  geoCircle: ([a], x, _, o, s) => {   // measured between points on a circle
    const at = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)], angle = (p, q, r) => { const [u, v] = [p, r].map(t => [t[0] - q[0], t[1] - q[1]]); return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; };
    return s.includes('centre') ? near(angle(at(0), at(a + 40), at(a)), x) : near(angle(at(0), at(2 * a * 0.4), at(2 * a)), x);
  },
  geoSimilar: ([a, b, area], x) => near(Math.sqrt(x / area), b / a),
  trigRatio: (_, __, ___, o, s) => { const [, f, p, , q = 1, g] = s.match(/(\w+) A = (\d+)(\/(\d+))?\. What is (\w+)/), A = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[f](p / q), [u, v = 1] = o.split('/'); return Math.abs(Math[g](A) - u / v) < 1e-9; },
  trigValue: ([p, a, q, b, r, c], x) => { const R = Math.PI / 180; return near(p * Math.sin(a * R) ** 2 + q * Math.cos(b * R) ** 2 + r * Math.tan(c * R) ** 2, x); },
  trigNinety: ([m, a, b], x, _, o, s) => { const R = Math.PI / 180, f = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: t => 1 / Math.tan(t) }, [, g, h] = s.match(/If (\w+) .*= (\w+) \d/); return m * x + a < 90 && Math.abs(f[g]((m * x + a) * R) - f[h](b * R)) < 1e-9; },
  trigHeight: ([d, e], x, _, o) => near(Math.atan(x * (o.includes('√3') ? Math.sqrt(3) : 1) / d) * 180 / Math.PI, e),
  trigWalk: ([, d], x, _, o) => { const h = x * (o.includes('√3') ? Math.sqrt(3) : 1), R = Math.PI / 180; return near(h / Math.tan(30 * R) - h / Math.tan(60 * R), d); },
  // Kinds added from real questions that had no practice.
  avgGroups: ([n1, a, n2, b], x) => near((n1 * a + n2 * b) / (n1 + n2), x),
  avgWrong: ([n, a, w, r], x) => near((n * a - w + r) / n, x),
  avgReplace: ([n, old, d], x) => near((x - old) / n, d),
  avgFirst: ([n, k = 1], x) => { let s = 0; for (let i = 1; i <= n; i++) s += i * k; return near(s / n, x); },
  pctElection: ([p, m], x) => near(x - 2 * x * p / 100, m),
  pctBoth: ([a, b, c], x) => near(x + (a - c) + (b - c) + c, 100),
  pctEqual: ([p, q], _, [u, v]) => p * u === q * v,
  pctLeft: ([a, b, left], x) => { const rest = x - x * a / 100; return near(rest - rest * b / 100, left); },
  profitCount: ([m, n], x) => near(n / m, 1 + x / 100),
  profitPair: ([s, x0], x) => { const cost = s / (1 + x0 / 100) + s / (1 - x0 / 100); return near((2 * s - cost) / cost * 100, x); },
  profitGap: ([l, d, g], x) => near(x * (1 - l / 100) + d, x * (1 + g / 100)),
  siExtra: ([t, d, e], x) => near(x * d / 100 * t, e),
  ciTimes: ([n, t, m], x) => near(n ** (x / t), m),
  ciRate: ([, ci, si], x) => { const p = si / 2 / x * 100; return near(p * (1 + x / 100) ** 2 - p, ci); },
  ciNext: ([a, , b], x) => near(a + a * x / 100, b),
  ciHalf: ([p, r], x) => { const half = p * r / 200; return near(half + (p + half) * r / 200, x); },
  speedRound: ([a, b, h], x) => near(x / a + x / b, h),
  speedConvert: ([v], x) => near(x * 3600 / 1000, v),
  trainsCross: ([l1, l2, a, b], x) => near((l1 + l2) / x * 3.6, a + b),
  workOther: ([t, a], x) => Math.abs(t / a + t / x - 1) < 1e-9,
  workLeave: ([a, b, k], x) => Math.abs(k / a + x / b - 1) < 1e-9,
  workMore: ([m, d, k, e], x) => near(m * k + (m + e) * x, m * d),
  workHours: ([m1, h1, d1, m2, h2], x) => near(m1 * h1 * d1, m2 * h2 * x),
  hcfOf: (l, x) => { let h = 1; for (let i = 1; i <= l[0]; i++) if (l.every(n => n % i === 0)) h = i; return h === x; },
  lcmOf: (l, x) => { let t = 1; while (l.some(n => t % n)) t++; return t === x; },
  lcmRemainder: ([c0, r, ...l], x) => { let t = c0 + 1; while (l.some(n => t % n !== r)) t++; return t === x; },
  ageBefore: ([n, y, m], x) => near(n * x - y, m * (x - y)),
  ageGap: ([p, q, d], x) => near(x / q * p - x, d),
  ageLater: ([p, q, y, r, s], x) => near((x + y) * s, (x / p * q + y) * r),
  ratioJoin: ([t, a, b, c, d], x) => near(x / b * a + x + x / c * d, t),
  ratioProduct: ([a, b, p], x) => near(x * x / a * b, p),
  ratioCoins: ([, , , a, b, c, v], x) => near(x / b * (2 * a + 5 * b + 10 * c), v),
  ratioFourth: ([a, b, d], x) => near(a * d, b * x),
  apDiff: ([m, A, n, B], x) => A + (n - m) * x === B,
  apMiddle: ([k, t, n], x) => [1, 3].every(d => { let s = 0; for (let i = 1; i <= n; i++) s += t + (i - k) * d; return s === x; }),
  gpTerm: ([n, a, b], x) => { let v = a; for (let i = 1; i < n; i++) v = v * b / a; return v === x; },
  mensMelt: (l, x) => l.reduce((s, r) => s + r ** 3, 0) === x ** 3,
  mensRatio: ([p, q], _, [u, v], o, s) => { const e = s.includes('volumes') ? 3 : 2; return u ** e * q === v ** e * p; },
  mensSquare: ([l, b], x) => l + b + l + b === x + x + x + x,
  mensTriangle: ([b, h], x) => near(x + x, b * h),
  mensCircle: ([c], x) => near(x, 22 / 7 * (c * 7 / 44) ** 2),
  mixProfit: ([a, p, b, q, s], x) => near((a * p + b * q) * (1 + x / 100), s * (a + b)),
  numSquareAdd: ([n], x) => { let i = 0; while (!power(n + i, 2)) i++; return i === x; },
  numSquareTimes: ([n], x) => { let i = 1; while (!power(n * i, 2)) i++; return i === x; },
  numOddSum: ([n], x, _, o, s) => { let t = 0; for (let i = 0; i < n; i++) t += 2 * i + (s.includes('odd') ? 1 : 2); return t === x; },
  numConsecutive: ([k, t], x) => { let s = 0; for (let i = 0; i < k; i++) s += x - i; return s === t; },
  numUnit: (l, x) => Number(l.reduce((a, b) => a * BigInt(b), 1n) % 10n) === x,
  numPower: ([b, n], x) => Number(BigInt(b) ** BigInt(n) % 10n) === x,
  numFactors: ([n], x, _, o, s) => { const l = []; for (let i = 1; i <= n; i++) if (n % i === 0) l.push(i); return x === (s.includes('sum') ? l.reduce((a, b) => a + b) : l.length); },
  numPrimes: ([a, b], x) => { let c = 0; for (let i = a; i <= b; i++) c += prime(i); return c === x; },
  numReverse: ([up], x) => { for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) if (10 * b + a - 10 * a - b === up) return b - a === x; },
  numDecimal: ([a, b], x) => near(a + x, b),
  numShake: ([n], x) => { let c = 0; for (let i = 1; i < n; i++) c += i; return c === x; },
  eqTimes: ([k, t], x) => near(x + x / k, t),
  eqTables: ([a, b, t, k, m], x) => near((a * k + b) * x / m, t),
  eqSumDiff: ([s, d], x) => x - (s - x) === d,
  signSwap: (_, x, __, o, s) => { const m = Object.fromEntries([...s.matchAll(/(\S) means (\S?)/g)].map(a => [a[1], a[2]])), js = { '+': '+', '−': '-', '×': '*', '÷': '/' };
    return near(new Function('return ' + s.match(/what is (.*)\?/)[1].split(' ').map(t => js[m[t]] || t).join(' '))(), x); },
  seriesStep: (t, x) => [1, 2, 3].some(m => { const c = t[1] - t[0] * m; return [...t, x].slice(1).every((n, i) => n === t[i] * (m + i) + c); }),
  seriesFib: (t, x) => [...t, x].slice(2).every((n, i) => n === t[i] + t[i + 1]),
  algTimesRecip: ([n], x) => near(x, n * (1 / x)),
  trigMax: ([a, b], x) => { const t = Math.atan2(a, b); return near(a * Math.sin(t) + b * Math.cos(t), x); },
  geoCentroid: ([a, b, c, d, e, f], _, [x, y]) => a + c + e === 3 * x && b + d + f === 3 * y,
  phyForce: ([m, a], x) => near(x / m, a),
  phyMomentum: ([m, v], x) => near(x / v, m),
  phyEnergy: ([m, v], x) => { const f = m * 2, a = 2; return near(f * v * v / (2 * a), x); },   // force × distance needed to reach v
  phyOhm: ([r, v], x) => near(r * x, v),
  phyResist: ([a, b], x, _, o, s) => s.includes('series') ? x === a + b : near(1 / x * 1000, 1000 / a + 1000 / b),
  phyUnits: ([w, h, d], x) => near(x * 1000 / w / h, d),
  phyMirror: ([n], x, _, o, s) => s.startsWith('The focal') ? x === n + n : x + x === n,
  phyBoyle: ([v, p, q], x) => near(v * p, q * x),
  phyGravity: ([, n], x) => near(1 / (1 / n) ** 2, x),
  phyWave: ([v, f], x) => near(x * f, v)
};
const numbers = s => (s.replace(/,(?=\d)/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
const valueOf = s => /^No /.test(s) ? 0 : numbers(s.replace('Rs. ', ''))[0] * (/decrease|loss$/.test(s) ? -1 : 1);

assert.deepEqual(Object.keys(CHECK).sort(), Object.keys(MAKERS).sort());
assert.deepEqual(QUANT.flatMap(t => t.makers).sort(), Object.keys(MAKERS).sort());
for (const { topic, makers } of QUANT) for (const maker of makers) for (let i = 0; i < 3000; i++) {
  const q = makeQuestion(maker, topic), given = numbers(q.question), ok = o => CHECK[maker](given, valueOf(o), numbers(o), o, q.question);
  const text = JSON.stringify(q);
  assert.equal(new Set(q.options).size, 4);
  assert.ok(!/NaN|undefined|Infinity|\de[+-]\d/.test(text), text);
  assert.ok(ok(q.options[q.answer]), 'wrong answer: ' + text);
  assert.ok(q.options.every((o, j) => j === q.answer || !ok(o)), 'two right answers: ' + text);
}
for (const t of QUANT) {
  assert.equal(makeDrill(t.topic, 10).length, 10, t.topic);
  assert.ok(QUANT_FORMULAS.some(f => f.topic === t.topic), t.topic);
}
assert.equal(new Set(makeDrill('Higher maths', 60).map(q => q.id)).size, 60);
assert.equal(new Set(makeDrill('Maths', 20).map(q => q.id)).size, 20);
// Test again: none of the same questions while there are others, and still a full set when there are not.
const before = new Set(makeDrill('Maths', 100).map(q => q.id));
assert.ok(makeDrill('Maths', 100, before).every(q => !before.has(q.id)));
assert.equal(makeDrill('Maths', 10, { has: () => true }).length, 10);
const [square, cube] = ['²', '³'].map(p => { for (;;) { const q = makeQuestion('algRecip', 'Algebra'); if (q.question.includes('x' + p) && q.question.includes('= 5,')) return q; } });
assert.notEqual(square.id, cube.id);
assert.ok(makeDrill('Higher maths', 30).every(q => q.subject === 'Quantitative Aptitude' && q.exam === 'Maths drill'));
const real = question => topicOf({ subject: 'Quantitative Aptitude', question, options: ['1', '2', '3', '4'] });
assert.equal(real('The average age of 9 people is 64.'), 'Averages');
assert.equal(real('2, 4, 6 എന്നീ സംഖ്യകളുടെ ഉ.സാ.ഘ. ഏത്?'), 'HCF & LCM');
assert.equal(real('പ്രായപൂർത്തിയാകാത്ത വ്യക്തിക്ക് ഡ്രൈവിംഗ് ലൈസൻസ്'), undefined);
assert.equal(real('X Ltd. has 10,000 shares at 5%'), undefined);
assert.equal(real('At 3.45 AM what is the angle between hour needle and minute needle ?'), 'Clocks');
assert.equal(real('If LION is coded as PNKQ, what will be the code of TIGER?'), 'Coding');
assert.equal(real('1, 3, 7, 13, 21, .... എന്ന സംഖ്യാശ്രേണിയിലെ അടുത്ത പദം ഏത്?'), 'Series');
assert.equal(real('ഒറ്റയാനെ കണ്ടെത്തുക.'), 'Odd one out');
assert.equal(real('If today is Tuesday, what will be the day after 68 days?'), 'Calendar');
assert.equal(real('D is the brother A, D is the son of C, B is C’s father. What is A of B?'), 'Family relations');
assert.equal(real('ഒരു വരിയിൽ അരുൺ മുന്നിൽ നിന്ന് നാലാമതും പിന്നിൽ നിന്ന് ഇരുപതാമതും'), 'Rank in a row');
assert.equal(real('A person walks 5 km towards north, then turns right'), 'Directions');
assert.equal(real('Book : Knowledge : : Food : ?'), 'Analogies');
assert.equal(real('From a point P, the length of the tangent to a circle is 15 cm'), 'Geometry');
assert.equal(real('The minimum and maximum values of 6 sin x cos x + 4 cos 2x are'), 'Trigonometry');
assert.equal(real('750 നോട് ഏത് സംഖ്യ കൂട്ടിയാലാണ് ഒരു പൂർണ്ണവർഗ്ഗമാകുന്നത്?'), 'Numbers');
assert.equal(real('The cost of 2 tables and 4 chairs is Rs. 16,000 while the cost of one table is equal to the cost of 6 chairs.'), 'Simple equations');
assert.equal(real('‘+’ എന്നാൽ ‘×’, ‘–’ എന്നാൽ ‘÷’ ആയാൽ 10 + 18 – 6 എത്ര ?'), 'Changed signs');
assert.equal(real('ഒരു ഗോളീയ ദർപ്പണത്തിന്റെ വക്രതാ ആരം 30 cm ആണ്. ഈ ദർപ്പണത്തിന്റെ ഫോക്കസ് ദൂരം എത്ര ?'), 'Physics sums');
assert.ok(makeDrill('Science', 20).every(q => q.subject === 'General Knowledge' && q.exam === 'Science drill'));
console.log('ok');
