/* Maths and reasoning question types that repeat in exams: formulas, a pattern that finds the real questions,
   and makers for practice questions. Loaded by index.html, tested by test_quant.mjs. */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const oneOf = list => list[rnd(0, list.length - 1)];
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const num = n => (Math.round(n * 100) / 100).toLocaleString('en-IN');
const rs = n => 'Rs. ' + num(n), unit = u => n => num(n) + ' ' + u, percent = n => num(n) + '%';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', place = c => ALPHABET.indexOf(c) + 1, letter = n => ALPHABET[((n - 1) % 26 + 26) % 26];
const recode = (word, f) => [...word].map((c, i) => letter(f(place(c), i))).join('');
const WORDS = ['BOOK', 'CHAIR', 'TRAIN', 'WATER', 'RIVER', 'LION', 'TIGER', 'HOUSE', 'GOLD', 'PLANT', 'MONEY', 'STONE', 'FISH', 'BREAD', 'CLOCK', 'SUGAR', 'PAPER', 'LIGHT', 'NORTH', 'GREEN', 'MANGO', 'DELHI', 'KERALA', 'POLICE', 'GARDEN', 'POCKET', 'MARKET', 'SILVER'];
const twoWords = () => { const a = oneOf(WORDS), b = oneOf(WORDS.filter(w => w !== a && w.length === a.length)); return [a, b]; };
const time = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const isPower = (n, p) => Math.round(n ** (1 / p)) ** p === n;
const isPrime = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
const TRAITS = [n => n % 2 === 0, n => isPower(n, 2), n => isPower(n, 3), isPrime];
// True if a number other than x could also be called the odd one.
function anotherOdd(four, x) {
  const alone = (f, both) => { const yes = four.filter(f), no = four.filter(n => !f(n)); return no.length === 1 && no[0] !== x || both && yes.length === 1 && yes[0] !== x; };
  if (TRAITS.some(f => alone(f, true))) return true;
  for (let k = 3; k < 60; k++) if (alone(n => n % k === 0, false)) return true;
  return false;
}
// Three numbers that follow a rule and a stranger that does not.
function oddOne(member, stranger) {
  for (;;) {
    const set = new Set(); while (set.size < 3) set.add(member());
    const same = [...set], x = stranger(same), four = [...same, x];
    if (set.has(x) || x < 2 || anotherOdd(four, x)) continue;
    return [x, same, four.map(n => [Math.random(), n]).sort((a, b) => a[0] - b[0]).map(p => p[1])];
  }
}

const NAMES = ['Anu', 'Rahul', 'Meera', 'Vivek', 'Divya', 'Joseph', 'Fathima', 'Kiran'];
const shuffle = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
// A walk with two turns. Returns its text, how far ahead and sideways it ends, and the direction from the start.
function walk() {
  const [side, gone, far] = oneOf([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]]);
  const start = rnd(0, 3), right = rnd(0, 1), ahead = rnd(0, 1), extra = rnd(1, 9), first = ahead ? gone + extra : extra, last = ahead ? extra : gone + extra;
  const turn = right ? 'right' : 'left', sideways = (start + (right ? 1 : 3)) % 4, along = ahead ? start : (start + 2) % 4;
  const where = COMPASS.find(d => d.includes('-') && d.includes(COMPASS[sideways * 2]) && d.includes(COMPASS[along * 2])), name = oneOf(NAMES);
  return { name, first, side, last, gone, far, where, along: COMPASS[along * 2], sideways: COMPASS[sideways * 2],
    text: `${name} walks ${first} km ${COMPASS[start * 2]}, turns ${turn} and walks ${side} km, then turns ${turn} again and walks ${last} km.` };
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayOf = (y, m, d) => new Date(Date.UTC(y, m, d)).getUTCDay();
const leap = y => y % 4 === 0 && y % 100 !== 0 || y % 400 === 0;
const otherDays = i => [1, 6, 2, 5].map(n => DAYS[(i + n) % 7]);

// Family links as [kind, male word, female word]. LINKS gives what X is to Z when X is k1 of Y and Y is k2 of Z.
const KIN = { parent: ['father', 'mother'], child: ['son', 'daughter'], sibling: ['brother', 'sister'], spouse: ['husband', 'wife'], grandparent: ['grandfather', 'grandmother'], grandchild: ['grandson', 'granddaughter'],
  auncle: ['uncle', 'aunt'], nibling: ['nephew', 'niece'], parentInLaw: ['father-in-law', 'mother-in-law'], childInLaw: ['son-in-law', 'daughter-in-law'], siblingInLaw: ['brother-in-law', 'sister-in-law'] };
const LINKS = {
  parent: { parent: 'grandparent', child: 'spouse', sibling: 'parent', spouse: 'parentInLaw' },
  child: { parent: 'sibling', child: 'grandchild', sibling: 'nibling', spouse: 'child' },
  sibling: { parent: 'auncle', child: 'child', sibling: 'sibling', spouse: 'siblingInLaw' },
  spouse: { parent: 'parent', child: 'childInLaw', sibling: 'siblingInLaw' }
};
const capital = s => s[0].toUpperCase() + s.slice(1);
const otherKin = (word, sex) => shuffle(Object.values(KIN).map(k => k[sex])).filter(w => w !== word).slice(0, 3).map(capital);
function family() {
  const k1 = oneOf(Object.keys(LINKS)), k2 = oneOf(Object.keys(LINKS[k1])), sex = rnd(0, 1), middle = k1 === 'spouse' ? 1 - sex : rnd(0, 1);
  const word = KIN[LINKS[k1][k2]][sex];
  return { r1: KIN[k1][sex], r2: KIN[k2][middle], word, wrong: otherKin(word, sex), people: oneOf(['PQR', 'ABC', 'XYZ', 'KLM', 'DEF']) };
}
// [in the photo, what the speaker says, answer if a man speaks, answer if a woman speaks]
const PHOTOS = [
  ['man', "the son of my mother's brother", 'cousin', 'cousin'], ['woman', "the daughter of my father's sister", 'cousin', 'cousin'], ['man', "the only son of my father's father", 'father', 'father'],
  ['woman', "the only daughter of my mother's mother", 'mother', 'mother'], ['man', "the son of my father's only son", 'son', 'nephew'], ['woman', "the daughter of my father's only son", 'daughter', 'niece'],
  ['woman', "the wife of my father's only son", 'wife', 'sister-in-law'], ['man', "the brother of my mother", 'uncle', 'uncle'], ['woman', "the sister of my father", 'aunt', 'aunt'],
  ['man', "the husband of my mother's only daughter", 'brother-in-law', 'husband'], ['man', "the son of my mother's only daughter", 'nephew', 'son'], ['man', "the father of my mother", 'grandfather', 'grandfather'],
  ['woman', "the daughter of my son", 'granddaughter', 'granddaughter'], ['man', "the brother of my daughter", 'son', 'son'], ['woman', "the wife of my son", 'daughter-in-law', 'daughter-in-law']
];

const PAIRS = [
  ['a state and its capital', { Rajasthan: 'Jaipur', Meghalaya: 'Shillong', Assam: 'Dispur', Mizoram: 'Aizawl', Manipur: 'Imphal', Tripura: 'Agartala', Nagaland: 'Kohima', Bihar: 'Patna', Odisha: 'Bhubaneswar', Sikkim: 'Gangtok', Goa: 'Panaji', Jharkhand: 'Ranchi' }],
  ['a country and its currency', { Japan: 'Yen', China: 'Yuan', Russia: 'Ruble', Bangladesh: 'Taka', Thailand: 'Baht', 'South Korea': 'Won', Vietnam: 'Dong', Malaysia: 'Ringgit', 'South Africa': 'Rand' }],
  ['an animal and its young', { Cow: 'Calf', Dog: 'Puppy', Cat: 'Kitten', Lion: 'Cub', Horse: 'Foal', Sheep: 'Lamb', Goat: 'Kid', Duck: 'Duckling', Frog: 'Tadpole' }],
  ['an instrument and what it measures', { Thermometer: 'Temperature', Barometer: 'Air pressure', Hygrometer: 'Humidity', Ammeter: 'Electric current', Odometer: 'Distance travelled', Seismograph: 'Earthquakes', Anemometer: 'Wind speed' }],
  ['a disease and the organ it affects', { Pneumonia: 'Lungs', Glaucoma: 'Eyes', Hepatitis: 'Liver', Encephalitis: 'Brain', Nephritis: 'Kidneys', Arthritis: 'Joints' }],
  ['a science and what it studies', { Botany: 'Plants', Ornithology: 'Birds', Entomology: 'Insects', Cardiology: 'Heart', Ichthyology: 'Fish', Seismology: 'Earthquakes' }]
];
// Wrong options for a : b :: c : x. Leaves out what "add the same" or "multiply the same" would give, since those rules also fit one pair.
const analogyWrong = (a, b, c, x) => shuffle([x + 1, x - 1, x + 2, x - 2, x + 5, x - 5, x + 10]).filter(n => n > 0 && n !== c + b - a && n * a !== c * b).slice(0, 3);

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
const frac = (a, b) => { const g = gcd(a, b); return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`; };
const root3 = n => (n === 1 ? '' : n) + '√3 m';
const degrees = n => n + '°', cm = n => n + ' cm';

// Each maker returns [question, answer, likely wrong answers, working, how to print a value].
const MAKERS = {
  avgJoin() {
    const n = rnd(9, 39), a = rnd(11, 40), up = rnd(1, 3), x = a + up * (n + 1);
    return [`The average age of ${n} people is ${a} years. When one more person joins, the average rises by ${up}. What is the age of the new person?`,
      x, [a + up * n, a + up, a + n], `New age = old average + rise × new number of people = ${a} + ${up} × ${n + 1} = ${x}.`, unit('years')];
  },
  avgLeave() {
    const n = rnd(8, 25), a = rnd(30, 60), d = rnd(1, 2), x = a + d * (n - 1);
    return [`The average weight of ${n} people is ${a} kg. When one person leaves, the average falls by ${d} kg. What is the weight of the person who left?`,
      x, [a + d * n, a - d, a + d], `Weight = old average + fall × people left = ${a} + ${d} × ${n - 1} = ${x}.`, unit('kg')];
  },
  avgMissing() {
    const a = rnd(20, 60), p = a + rnd(-9, 9), q = a + rnd(-9, 9), x = 3 * a - p - q;
    return [`The average of three numbers is ${a}. Two of them are ${p} and ${q}. What is the third number?`,
      x, [a, Math.abs(p - q) + a, 3 * a - p], `Total = 3 × ${a} = ${3 * a}. Third = ${3 * a} − ${p} − ${q} = ${x}.`, num];
  },
  pctWhole() {
    const p = oneOf([12, 15, 20, 24, 35, 40, 45, 65, 80]), w = rnd(2, 30) * 100, part = w * p / 100;
    return [`${p}% of a number is ${num(part)}. What is the number?`, w, [part * p / 100, part + p, w + part],
      `Number = ${num(part)} × 100/${p} = ${num(w)}.`, num];
  },
  pctSuccessive() {
    const a = rnd(2, 8) * 5, b = rnd(2, 8) * 5, net = a - b - a * b / 100;
    return [`The price of an item is raised by ${a}% and then cut by ${b}%. What is the net change?`,
      net, [a - b, a - b + a * b / 100, -net, a + b], `Net = a + b + ab/100 = ${a} − ${b} − ${a} × ${b}/100 = ${num(net)}%.`,
      n => n === 0 ? 'No change' : `${num(Math.abs(n))}% ${n > 0 ? 'increase' : 'decrease'}`];
  },
  pctPass() {
    const total = rnd(4, 16) * 50, p = oneOf([33, 36, 40, 44]), pass = total * p / 100, got = p - rnd(4, 12), short = pass - total * got / 100;
    return [`A student needs ${p}% to pass. The student scores ${got}% and fails by ${num(short)} marks. What are the maximum marks?`,
      total, [pass, total + 50, total - 50], `${p}% − ${got}% = ${p - got}% of the maximum = ${num(short)}. Maximum = ${num(short)} × 100/${p - got} = ${num(total)}.`, num];
  },
  profitPct() {
    const cp = rnd(4, 40) * 50, p = oneOf([5, 8, 10, 12, 15, 20, 25, 30]), sp = cp * (100 + p) / 100;
    return [`An article bought for ${rs(cp)} is sold for ${rs(sp)}. What is the profit percentage?`,
      p, [100 * (sp - cp) / sp, p + 5, p + 2], `Profit = ${rs(sp - cp)}. Profit % = ${num(sp - cp)}/${num(cp)} × 100 = ${p}%.`, percent];
  },
  profitNewPrice() {
    const cp = rnd(4, 60) * 100, l = oneOf([5, 10, 15, 20, 30]), g = oneOf([5, 10, 15, 20, 25]), sp = cp * (100 - l) / 100, x = cp * (100 + g) / 100;
    return [`By selling an article for ${rs(sp)}, a trader loses ${l}%. At what price should it be sold to gain ${g}%?`,
      x, [sp * (100 + g) / 100, sp * (100 + l + g) / 100, cp], `Cost = ${num(sp)} × 100/${100 - l} = ${rs(cp)}. New price = ${num(cp)} × ${100 + g}/100 = ${rs(x)}.`, rs];
  },
  profitDiscount() {
    const mp = rnd(4, 60) * 100, d = oneOf([5, 10, 12, 15, 20, 25]), sp = mp * (100 - d) / 100;
    return [`After a discount of ${d}%, an article costs ${rs(sp)}. What is its marked price?`,
      mp, [sp * (100 + d) / 100, sp + d, mp + 100], `Marked price = ${num(sp)} × 100/${100 - d} = ${rs(mp)}.`, rs];
  },
  siAmount() {
    const p = rnd(4, 60) * 500, r = rnd(4, 12), t = rnd(2, 5), si = p * r * t / 100;
    return [`Find the simple interest on ${rs(p)} at ${r}% per annum for ${t} years.`,
      si, [p * r / 100, p + si, p * r * (t + 1) / 100], `SI = PRT/100 = ${num(p)} × ${r} × ${t}/100 = ${rs(si)}.`, rs];
  },
  siTimes() {
    const n = oneOf([2, 3, 4]), t = oneOf([5, 8, 10, 16, 20, 25]), r = 100 * (n - 1) / t;
    return [`A sum of money becomes ${n} times itself in ${t} years at simple interest. What is the rate per annum?`,
      r, [100 * n / t, 100 / (t + n), r + 2], `Interest = ${n - 1} × P. Rate = 100 × (${n} − 1)/${t} = ${num(r)}%.`, percent];
  },
  ciMinusSi() {
    const p = rnd(2, 40) * 1000, r = oneOf([4, 5, 6, 8, 10, 12]), d = p * r * r / 10000;
    return [`The difference between the compound and simple interest on a sum for 2 years at ${r}% per annum is ${rs(d)}. What is the sum?`,
      p, [d * 100 / r, p + 1000, p / 2], `CI − SI = P(R/100)². P = ${num(d)} × (100/${r})² = ${rs(p)}.`, rs];
  },
  ciAmount() {
    const p = rnd(1, 20) * 4000, r = oneOf([5, 10, 15, 20]), ci = p * ((1 + r / 100) ** 2 - 1);
    return [`Find the compound interest on ${rs(p)} at ${r}% per annum for 2 years, compounded yearly.`,
      Math.round(ci), [2 * p * r / 100, p + ci, p * r / 100], `Amount = ${num(p)} × (1 + ${r}/100)² = ${rs(p + ci)}. CI = ${rs(ci)}.`, rs];
  },
  trainPole() {
    const k = rnd(2, 6), v = 18 * k, t = rnd(6, 24), len = 5 * k * t;
    return [`A train running at ${v} km/h crosses a pole in ${t} seconds. What is the length of the train?`,
      len, [v * t, len + 5 * k, len / 2], `${v} km/h = ${v} × 5/18 = ${5 * k} m/s. Length = ${5 * k} × ${t} = ${len} m.`, unit('m')];
  },
  trainPlatform() {
    const k = rnd(2, 6), v = 18 * k, t = rnd(12, 36), total = 5 * k * t, train = Math.round(total * oneOf([0.3, 0.4, 0.6]) / 10) * 10, platform = total - train;
    return [`A train ${train} m long runs at ${v} km/h. How long does it take to cross a platform ${platform} m long?`,
      t, [train / (5 * k), platform / (5 * k), t + 4], `Distance = ${train} + ${platform} = ${total} m. Speed = ${5 * k} m/s. Time = ${total}/${5 * k} = ${t} s.`, unit('seconds')];
  },
  speedReturn() {
    const [x, y] = oneOf([[30, 60], [40, 60], [60, 90], [30, 45], [20, 30], [36, 45], [40, 120], [45, 90]]), v = 2 * x * y / (x + y);
    return [`A car goes from A to B at ${x} km/h and returns by the same road at ${y} km/h. What is its average speed?`,
      v, [(x + y) / 2, v + 4, y - x], `Average speed = 2xy/(x + y) = 2 × ${x} × ${y}/${x + y} = ${num(v)} km/h.`, unit('km/h')];
  },
  speedMeet() {
    const x = rnd(6, 14) * 5, y = rnd(6, 14) * 5, t = rnd(2, 6), d = (x + y) * t;
    return [`Two cars start together from towns ${d} km apart and drive towards each other at ${x} km/h and ${y} km/h. After how many hours do they meet?`,
      t, [t + 1, t + 2, t / 2], `Closing speed = ${x} + ${y} = ${x + y} km/h. Time = ${d}/${x + y} = ${t} hours.`, unit('hours')];
  },
  workTogether() {
    const [a, b] = oneOf([[10, 15], [12, 24], [20, 30], [6, 12], [12, 36], [15, 30], [18, 36], [20, 60], [30, 45], [24, 48], [28, 21], [40, 60]]), t = a * b / (a + b);
    return [`A can finish a job in ${a} days and B in ${b} days. Working together, how many days do they take?`,
      t, [(a + b) / 2, t + 2, Math.abs(a - b)], `Together = ab/(a + b) = ${a} × ${b}/${a + b} = ${num(t)} days.`, unit('days')];
  },
  workMen() {
    const d1 = rnd(3, 12) * 2, m2 = rnd(2, 9) * 5, f = oneOf([2, 3, 4]), m1 = m2 * f, d2 = d1 * f;
    return [`${m1} workers can finish a job in ${d1} days. In how many days will ${m2} workers finish it?`,
      d2, [d1 / f, d2 + d1, d1 + f], `M1 × D1 = M2 × D2. Days = ${m1} × ${d1}/${m2} = ${d2}.`, unit('days')];
  },
  hcfLcmOther() {
    const h = rnd(3, 15), [p, q] = oneOf([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7], [4, 9], [2, 7]]), a = h * p, b = h * q, l = h * p * q;
    return [`The HCF of two numbers is ${h} and their LCM is ${l}. One number is ${a}. What is the other?`,
      b, [l / h, b + h, a + h], `Product of the numbers = HCF × LCM. Other = ${h} × ${l}/${a} = ${b}.`, num];
  },
  lcmBells() {
    const [a, b, c] = oneOf([[12, 15, 20], [8, 12, 18], [10, 15, 25], [6, 8, 12], [9, 12, 15], [16, 24, 36], [12, 16, 18]]), l2 = a * b / gcd(a, b), l = l2 * c / gcd(l2, c);
    return [`Three bells ring every ${a}, ${b} and ${c} minutes. They ring together now. After how many minutes will they next ring together?`,
      l, [2 * l, l / 2, a + b + c], `LCM of ${a}, ${b} and ${c} = ${l}.`, unit('minutes')];
  },
  ageRatio() {
    const [p, q] = oneOf([[4, 1], [5, 2], [7, 3], [7, 2], [3, 1]]), k = rnd(5, 9), y = rnd(3, 10), s = (p + q) * k + 2 * y;
    return [`The ages of a father and son are in the ratio ${p} : ${q}. After ${y} years the sum of their ages will be ${s}. What is the father's present age?`,
      p * k, [q * k, p * k + y, p * k + k], `Present sum = ${s} − 2 × ${y} = ${s - 2 * y}. Father = ${s - 2 * y} × ${p}/${p + q} = ${p * k}.`, unit('years')];
  },
  ageTimes() {
    const n = oneOf([3, 4, 5]), m = n - 1, y = rnd(1, 5) * m, son = m * y - y > 0 ? (m * y - y) / (n - m) : y;
    return [`A father is ${n} times as old as his son. After ${y} years he will be ${m} times as old as his son. How old is the son now?`,
      son, [son + y, n * son, son + 2], `${n}s + ${y} = ${m}(s + ${y}), so s = ${m} × ${y} − ${y} = ${son}.`, unit('years')];
  },
  ratioShare() {
    const [a, b, c] = oneOf([[2, 3, 5], [3, 4, 5], [1, 2, 3], [2, 5, 7], [4, 5, 6]]), k = rnd(3, 40) * 10, t = (a + b + c) * k;
    return [`${rs(t)} is divided among A, B and C in the ratio ${a} : ${b} : ${c}. How much does C get?`,
      c * k, [b * k, a * k, t / 3], `C = ${num(t)} × ${c}/${a + b + c} = ${rs(c * k)}.`, rs];
  },
  ratioAdd() {
    const [a, b] = oneOf([[3, 5], [2, 3], [3, 7], [5, 8], [4, 7]]), k = rnd(3, 12), x = rnd(2, 12), g = gcd(a * k + x, b * k + x);
    return [`Two numbers are in the ratio ${a} : ${b}. When ${x} is added to each, the ratio becomes ${(a * k + x) / g} : ${(b * k + x) / g}. What is the larger number?`,
      b * k, [a * k, b * k + x, (a + b) * k], `Let them be ${a}k and ${b}k. (${a}k + ${x})/(${b}k + ${x}) = ${(a * k + x) / g}/${(b * k + x) / g} gives k = ${k}. Larger = ${b * k}.`, num];
  },
  apSum() {
    const a = rnd(2, 12), d = rnd(2, 7), n = rnd(4, 15) * 2, s = n / 2 * (2 * a + (n - 1) * d);
    return [`Find the sum of the first ${n} terms of the series ${a}, ${a + d}, ${a + 2 * d}, ...`,
      s, [n / 2 * (2 * a + n * d), n * (a + d), a + (n - 1) * d], `Sum = n/2 × [2a + (n − 1)d] = ${n / 2} × [${2 * a} + ${n - 1} × ${d}] = ${num(s)}.`, num];
  },
  apCount() {
    const d = rnd(3, 9), lo = rnd(1, 3) * 10, hi = rnd(9, 30) * 10, first = Math.ceil(lo / d) * d, last = Math.floor(hi / d) * d, n = (last - first) / d + 1;
    return [`How many numbers from ${lo} to ${hi} are divisible by ${d}?`,
      n, [n + 1, n - 1, n + 3], `First = ${first}, last = ${last}. Count = (${last} − ${first})/${d} + 1 = ${n}.`, num];
  },
  areaChange() {
    const x = rnd(1, 6) * 10;
    return [`The length of a rectangle is increased by ${x}% and its breadth is decreased by ${x}%. What happens to its area?`,
      -x * x / 100, [0, x * x / 100, -x / 10 - x], `Net = x − x − x²/100 = −${x * x / 100}%.`,
      n => n === 0 ? 'No change' : `${num(Math.abs(n))}% ${n > 0 ? 'increase' : 'decrease'}`];
  },
  rectangle() {
    const [p, q] = oneOf([[3, 2], [5, 3], [4, 3], [7, 4], [5, 2]]), k = rnd(2, 12), per = 2 * (p + q) * k;
    return [`The sides of a rectangle are in the ratio ${p} : ${q} and its perimeter is ${per} cm. What is its area?`,
      p * q * k * k, [p * q * k, (p + q) * k * k, p * p * k * k], `Length + breadth = ${per / 2}. Sides are ${p * k} and ${q * k} cm. Area = ${num(p * q * k * k)} sq. cm.`, unit('sq. cm')];
  },
  mixPrice() {
    const a = rnd(20, 40), b = a + rnd(6, 20), x = rnd(1, 9), y = rnd(1, 9), m = (a * x + b * y) / (x + y);
    return [`${x * 10} kg of rice at Rs. ${a} per kg is mixed with ${y * 10} kg at Rs. ${b} per kg. What is the cost price of the mixture per kg?`,
      Math.round(m * 100) / 100, x === y ? [m + 1, a + 1, b - 1] : [(a + b) / 2, m + 1.5, b - 1], `Total cost = ${num(a * x * 10)} + ${num(b * y * 10)}. Divide by ${(x + y) * 10} kg = ${rs(m)}.`, rs];
  },
  mixRatio() {
    const a = rnd(20, 40), u = rnd(1, 7), v = u + rnd(1, 5), g = gcd(u, v), m = a + u, b = m + v;
    return [`In what ratio must rice at Rs. ${a} per kg be mixed with rice at Rs. ${b} per kg so that the mixture is worth Rs. ${m} per kg?`,
      `${v / g} : ${u / g}`, [`${u / g} : ${v / g}`, `${v / g + 1} : ${u / g}`, `${v / g} : ${u / g + 1}`, `${v / g + 2} : ${u / g}`], `Cheaper : dearer = (${b} − ${m}) : (${m} − ${a}) = ${v} : ${u} = ${v / g} : ${u / g}.`, String];
  },

  seriesGaps() {
    const a = rnd(1, 20), d = rnd(1, 6), s = rnd(1, 4), t = [a];
    for (let i = 0; i < 5; i++) t.push(t[i] + d + i * s);
    return [`Find the next number: ${t.slice(0, 5).join(', ')}, ?`, t[5], [t[5] - s, t[5] + s, t[5] + 2 * s + 1],
      `The gaps are ${[0, 1, 2, 3].map(i => d + i * s).join(', ')}. The next gap is ${d + 4 * s}, so ${t[4]} + ${d + 4 * s} = ${t[5]}.`, String];
  },
  seriesTimes() {
    const m = rnd(2, 3), c = rnd(-1, 4), t = [rnd(2, 7)];
    for (let i = 0; i < 5; i++) t.push(t[i] * m + c);
    const plus = c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : '';
    return [`Find the next number: ${t.slice(0, 5).join(', ')}, ?`, t[5], [t[4] * m + c + 2, t[4] * m - c - 1, t[4] + (t[4] - t[3])],
      `Each number is the one before × ${m}${plus}. ${t[4]} × ${m}${plus} = ${t[5]}.`, String];
  },
  seriesPowers() {
    const p = rnd(2, 3), n = rnd(1, p === 2 ? 9 : 4), c = rnd(-1, 2), t = [0, 1, 2, 3, 4, 5].map(i => (n + i) ** p + c), plus = c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : '';
    return [`Find the next number: ${t.slice(0, 5).join(', ')}, ?`, t[5], [(n + 5) ** p + c + 3, (n + 5) ** p - c - 4, 2 * t[4] - t[3]],
      `These are ${p === 2 ? 'squares' : 'cubes'}${plus}: ${n}${p === 2 ? '²' : '³'}${plus}, ${n + 1}${p === 2 ? '²' : '³'}${plus} and so on. Next: ${n + 5}${p === 2 ? '²' : '³'}${plus} = ${t[5]}.`, String];
  },
  seriesTwo() {
    const a = rnd(2, 20), d = rnd(2, 6), b = rnd(40, 70), e = rnd(2, 6), x = a + 3 * d;
    return [`Find the next number: ${a}, ${b}, ${a + d}, ${b - e}, ${a + 2 * d}, ${b - 2 * e}, ?`, x, [b - 3 * e, x + d, x - 1],
      `Two series take turns. ${a}, ${a + d}, ${a + 2 * d} goes up by ${d}, so the next is ${x}.`, String];
  },
  seriesLetters() {
    const s = rnd(2, 4), g = rnd(1, 4), h = rnd(1, 4), a = rnd(1, 26 - 3 * s - g - h), at = i => letter(a + i * s) + letter(a + g + i * s) + letter(a + g + h + i * s), v = at(3);
    return [`Find the next group: ${at(0)}, ${at(1)}, ${at(2)}, ?`, v, [recode(v, n => n + 1), recode(v, n => n - 1), recode(v, (n, i) => n + (i === 2)), recode(v, (n, i) => n + (i === 0))],
      `Each letter moves ${s} places forward: ${at(2)} → ${v}.`, String];
  },
  codeShift() {
    const [a, b] = twoWords(), k = oneOf([-3, -2, -1, 1, 2, 3, 4]), f = n => n + k, v = recode(b, f);
    return [`If ${a} is coded as ${recode(a, f)}, how is ${b} coded?`, v, [recode(b, n => n + k + 1), recode(b, n => n - k), recode(b, (n, i) => n + k + (i === 1)), recode(b, (n, i) => n + k - (i === 2))],
      `Each letter moves ${Math.abs(k)} place${Math.abs(k) === 1 ? '' : 's'} ${k > 0 ? 'forward' : 'back'}. ${b} → ${v}.`, String];
  },
  codeStep() {
    const [a, b] = twoWords(), f = (n, i) => n + i + 1, v = recode(b, f);
    return [`If ${a} is coded as ${recode(a, f)}, how is ${b} coded?`, v, [recode(b, n => n + 1), recode(b, (n, i) => n + i), recode(b, (n, i) => n + i + 2), recode(b, (n, i) => n - i - 1)],
      `The letters move +1, +2, +3 and so on. ${b} → ${v}.`, String];
  },
  codeOpposite() {
    const [a, b] = twoWords(), f = n => 27 - n, v = recode(b, f);
    return [`If ${a} is coded as ${recode(a, f)}, how is ${b} coded?`, v, [recode(b, n => 26 - n), recode(b, n => 28 - n), recode(b, (n, i) => 27 - n + (i === 1)), recode(b, (n, i) => 27 - n - (i === 2))],
      `Each letter becomes its opposite (A↔Z, B↔Y), so the two places add up to 27. ${b} → ${v}.`, String];
  },
  codeNumbers() {
    const [a, b] = twoWords(), v = [...b].map(place).join('-'), change = (i, d) => [...b].map((c, j) => place(c) + (i === j ? d : 0)).join('-');
    return [`If ${a} is coded as ${[...a].map(place).join('-')}, how is ${b} coded?`, v, [change(0, 1), change(1, 1), change(2, -1), change(3, 1), change(3, -1)],
      `Each letter is written as its place in the alphabet (A = 1, Z = 26). ${b} → ${v}.`, String];
  },
  codeSum() {
    const [a, b] = twoWords(), sum = w => [...w].reduce((s, c) => s + place(c), 0), v = sum(b);
    return [`In a code, ${a} = ${sum(a)}. What is ${b}?`, v, [v + 1, v - 2, v + b.length],
      `Add the places of the letters: ${[...b].map(place).join(' + ')} = ${v}.`, String];
  },
  clockAngle() {
    const h = rnd(1, 12), m = rnd(0, 11) * 5, raw = Math.abs(30 * (h % 12) - 5.5 * m), v = Math.min(raw, 360 - raw);
    if (v === 0) return MAKERS.clockAngle();
    return [`What is the angle between the hour hand and the minute hand of a clock at ${time(h, m)}?`, v, [Math.abs(v - 10) || 25, v + 7.5, v + 15],
      `Angle = |30 × hours − 5.5 × minutes| = |${30 * (h % 12)} − ${5.5 * m}| = ${raw}°${raw > 180 ? `. More than 180°, so 360 − ${raw} = ${v}°` : ''}.`, n => n + '°'];
  },
  clockMirror() {
    const h = rnd(1, 12), m = rnd(1, 11) * 5, total = 720 - ((h % 12) * 60 + m), H = Math.floor(total / 60) || 12, M = total % 60;
    const next = H % 12 + 1, before = (H + 10) % 12 + 1;
    return [`A clock shows ${time(h, m)}. What time does it show in a mirror?`, time(H, M), [time(next, M), time(before, M), time(H, (M + 10) % 60), time(H, (M + 5) % 60)],
      `Mirror time = 11:60 − time${h === 12 ? ' (count 12 as 0)' : ''}. 11:60 − ${time(h % 12, m)} = ${time(H % 12, M)}${H === 12 ? ', which is ' + time(12, M) : ''}.`, String];
  },
  clockMeet() {
    const h = rnd(1, 10), show = n => `${Math.floor(n / 11)}${n % 11 ? ` ${n % 11}/11` : ''} minutes past ${h}`;
    return [`At what time between ${h} and ${h + 1} o'clock are the two hands of a clock together?`, show(60 * h), [show(60 * h + 11), show(60 * h - 12), show(55 * h)],
      `Minutes = 60 × hour/11 = 60 × ${h}/11 = ${show(60 * h)}.`, String];
  },
  oddPower() {
    const p = rnd(2, 3), [x, same, four] = oddOne(() => p === 2 ? rnd(4, 25) ** 2 : oneOf([2, 3, 5, 6, 7, 8, 10, 11]) ** 3, s => oneOf(s) + oneOf([-6, -4, -3, 3, 5, 6]));
    if (isPower(x, p)) return MAKERS.oddPower();
    return [`Find the odd one out: ${four.join(', ')}`, x, same, `${same.join(', ')} are perfect ${p === 2 ? 'squares' : 'cubes'} (${same.map(n => Math.round(n ** (1 / p)) + (p === 2 ? '²' : '³')).join(', ')}). ${x} is not.`, String];
  },
  oddPrime() {
    const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], f = oneOf([[3, 17], [7, 13], [3, 19], [3, 29], [7, 11], [3, 13], [3, 23], [3, 11], [3, 31]]);
    const [x, same, four] = oddOne(() => oneOf(primes), () => f[0] * f[1]);
    return [`Find the odd one out: ${four.join(', ')}`, x, same, `${x} = ${f[0]} × ${f[1]}. The others are prime numbers.`, String];
  },
  oddMultiple() {
    const k = oneOf([7, 9, 11, 13, 17]), [x, same, four] = oddOne(() => k * rnd(3, 14), s => oneOf(s) + oneOf([-4, -2, 2, 4, 5]));
    if (same.reduce(gcd) !== k) return MAKERS.oddMultiple();
    return [`Find the odd one out: ${four.join(', ')}`, x, same, `${same.join(', ')} can be divided by ${k}. ${x} cannot.`, String];
  },
  oddLetters() {
    const g = rnd(1, 4), h = rnd(1, 4), group = (a, u, v) => letter(a) + letter(a + u) + letter(a + u + v), starts = new Set();
    while (starts.size < 4) starts.add(rnd(1, 17));
    const [p, ...rest] = starts, x = group(p, g, h + oneOf([-1, 1]) || 2), same = rest.map(a => group(a, g, h)), four = [...same, x].sort(), vowels = four.filter(w => /[AEIOU]/.test(w)).length;
    if (vowels === 1 || vowels === 3) return MAKERS.oddLetters();   // one group must not stand out by its vowels
    return [`Find the odd one out: ${four.join(', ')}`, x, same, `In the others the letters move +${g} then +${h}. ${x} does not.`, String];
  },

  dirDistance() {
    const w = walk();
    return [`${w.text} How far is ${w.name} from the starting point?`, w.far, [w.gone + w.side, w.first + w.side + w.last, w.far + 1, w.far - 1],
      `The first and last parts run opposite ways: ${Math.max(w.first, w.last)} − ${Math.min(w.first, w.last)} = ${w.gone} km ${w.along}. The middle part is ${w.side} km ${w.sideways}. √(${w.gone}² + ${w.side}²) = ${w.far} km.`, n => n + ' km'];
  },
  dirWhere() {
    const w = walk();
    return [`${w.text} In which direction is ${w.name} from the starting point?`, capital(w.where), COMPASS.filter(d => d.includes('-') && d !== w.where).map(capital),
      `${w.name} ends ${w.gone} km ${w.along} and ${w.side} km ${w.sideways} of the start, so the direction is ${w.where}.`, String];
  },
  dirFacing() {
    const start = rnd(0, 3) * 2, turns = [0, 0, 0].map(() => [oneOf([45, 90, 135, 180]), rnd(0, 1)]), net = turns.reduce((s, [d, cw]) => s + (cw ? d : -d), 0), end = ((start + net / 45) % 8 + 8) % 8;
    const say = ([d, cw]) => `${d}° ${cw ? 'clockwise' : 'anticlockwise'}`, name = oneOf(NAMES);
    return [`${name} faces ${COMPASS[start]}, then turns ${say(turns[0])}, ${say(turns[1])} and ${say(turns[2])}. Which direction is ${name} facing now?`, capital(COMPASS[end]), [4, 2, 6, 1].map(n => capital(COMPASS[(end + n) % 8])),
      `Count clockwise as + and anticlockwise as −: ${turns.map(([d, cw]) => (cw ? '+' : '−') + d).join(' ')} = ${net < 0 ? '−' : ''}${Math.abs(net)}°. From ${COMPASS[start]} that gives ${COMPASS[end]}.`, String];
  },

  calAfter() {
    const d = rnd(0, 6), n = rnd(20, 200), r = n % 7, v = (d + r) % 7;
    return [`Today is ${DAYS[d]}. What day will it be after ${n} days?`, DAYS[v], otherDays(v), `${n} = 7 × ${(n - r) / 7} + ${r}. ${r ? `Count ${r} day${r > 1 ? 's' : ''} on from ${DAYS[d]}: ${DAYS[v]}` : 'Nothing is left over, so the day is the same'}.`, String];
  },
  calYears() {
    const y = rnd(1990, 2030), n = rnd(2, 10), m = rnd(0, 11), d = rnd(1, 28), from = dayOf(y, m, d), v = dayOf(y + n, m, d);
    let leaps = 0; for (let i = y; i <= y + n; i++) if (leap(i) && (i > y || m < 2) && (i < y + n || m > 1)) leaps++;
    return [`If ${d} ${MONTHS[m]} ${y} is a ${DAYS[from]}, what day is ${d} ${MONTHS[m]} ${y + n}?`, DAYS[v], otherDays(v),
      `${n} years give ${n} odd days, and 29 February comes ${leaps} time${leaps === 1 ? '' : 's'} in between: ${n} + ${leaps} = ${n + leaps}. ${n + leaps} ÷ 7 leaves ${(n + leaps) % 7}, so ${DAYS[from]} + ${(n + leaps) % 7} = ${DAYS[v]}.`, String];
  },
  calDates() {
    const y = rnd(2010, 2035), m = rnd(0, 9), k = rnd(m + 2, 11), d = rnd(1, 28), e = rnd(1, 28), from = dayOf(y, m, d), v = dayOf(y, k, e);
    const size = i => new Date(Date.UTC(y, i + 1, 0)).getUTCDate(), parts = [size(m) - d]; for (let i = m + 1; i < k; i++) parts.push(size(i)); parts.push(e);
    const total = parts.reduce((a, b) => a + b);
    return [`If ${d} ${MONTHS[m]} ${y} is a ${DAYS[from]}, what day is ${e} ${MONTHS[k]} ${y}?`, DAYS[v], otherDays(v),
      `Days in between, from ${MONTHS[m]} to ${MONTHS[k]}: ${parts.join(' + ')} = ${total}. ${total} ÷ 7 leaves ${total % 7}, so ${DAYS[from]} + ${total % 7} = ${DAYS[v]}.`, String];
  },
  calSame() {
    const y = rnd(1990, 2060); let v = y + 1; while (dayOf(v, 0, 1) !== dayOf(y, 0, 1) || leap(v) !== leap(y)) v++;
    return [`The calendar of ${y} can next be used again in which year?`, v, [y + 6, y + 11, y + 28, y + 5, y + 7],
      `Add the odd days year by year (1 for a normal year, 2 for a leap year) until the total is a multiple of 7 and the year is again ${leap(y) ? 'a leap year' : 'not a leap year'}. That takes ${v - y} years: ${v}.`, String];
  },

  famChain() {
    const { r1, r2, word, wrong, people: [a, b, c] } = family();
    return [`${a} is the ${r1} of ${b}. ${b} is the ${r2} of ${c}. How is ${a} related to ${c}?`, capital(word), wrong, `${b} is ${c}'s ${r2}, and ${a} is ${b}'s ${r1}. So ${a} is ${c}'s ${word}.`, String];
  },
  famCode() {
    const { r1, r2, word, wrong, people: [a, b, c] } = family();
    if (r1 === r2 || a === 'A') return MAKERS.famCode();
    const [s, t] = shuffle(['+', '−', '×', '÷']);
    return [`‘A ${s} B’ means A is the ${r1} of B. ‘A ${t} B’ means A is the ${r2} of B. In ‘${a} ${s} ${b} ${t} ${c}’, how is ${a} related to ${c}?`, capital(word), wrong,
      `${a} is the ${r1} of ${b}, and ${b} is the ${r2} of ${c}. So ${a} is ${c}'s ${word}.`, String];
  },
  famPhoto() {
    const p = oneOf(PHOTOS), speaker = rnd(0, 1), word = p[2 + speaker], female = +(p[0] === 'woman');
    return [`Pointing to a photo of a ${p[0]}, a ${speaker ? 'woman' : 'man'} says, "${female ? 'She' : 'He'} is ${p[1]}." How is the ${p[0]} in the photo related to the speaker?`, capital(word), otherKin(word, female),
      `Read it from the end, starting at "my". ${capital(p[1])} is the speaker's ${word}.`, String];
  },

  rankTotal() {
    const a = rnd(4, 40), b = rnd(4, 40), name = oneOf(NAMES);
    return [`In a row, ${name} is ${ord(a)} from the front and ${ord(b)} from the back. How many people are in the row?`, a + b - 1, [a + b, a + b + 1, a + b - 2], `Total = ${a} + ${b} − 1 = ${a + b - 1}, because ${name} is counted twice.`, String];
  },
  rankOther() {
    const n = rnd(25, 60), a = rnd(3, n - 3), name = oneOf(NAMES);
    return [`In a class of ${n}, ${name}'s rank is ${ord(a)} from the top. What is the rank from the bottom?`, n - a + 1, [n - a, n - a + 2, n - a - 1], `Rank from the bottom = ${n} − ${a} + 1 = ${n - a + 1}.`, ord];
  },
  rankBetween() {
    const n = rnd(35, 60), p = rnd(3, n - 2), q = rnd(3, n - 2), v = Math.abs(p - q) - 1, b = n - q + 1, [x, y] = shuffle(NAMES);
    if (v < 3) return MAKERS.rankBetween();
    return [`${n} people stand in a row. ${x} is ${ord(p)} from the front and ${y} is ${ord(b)} from the back. How many people are between them?`, v, [v + 1, v - 1, v + 2],
      `${y} is ${n} − ${b} + 1 = ${ord(q)} from the front. Between them: ${Math.max(p, q)} − ${Math.min(p, q)} − 1 = ${v}.`, String];
  },
  rankSwap() {
    const a = rnd(4, 15), b = rnd(4, 15), c = a + rnd(3, 12), [x, y] = shuffle(NAMES), v = c + b - 1;
    return [`In a row, ${x} is ${ord(a)} from the left and ${y} is ${ord(b)} from the right. They change places, and ${x} is now ${ord(c)} from the left. How many people are in the row?`, v, [v + 1, v + 2, v - 1],
      `${x} now stands in ${y}'s old place: ${ord(c)} from the left and ${ord(b)} from the right. Total = ${c} + ${b} − 1 = ${v}.`, String];
  },

  anaPower() {
    const p = rnd(2, 3), c = rnd(-1, 1), top = p === 2 ? 15 : 9, [a, b] = shuffle(Array.from({ length: top - 2 }, (_, i) => i + 3)), f = n => n ** p + c, rule = `n${p === 2 ? '²' : '³'}${c ? ` ${c > 0 ? '+' : '−'} 1` : ''}`;
    return [`${a} : ${f(a)} :: ${b} : ?`, f(b), analogyWrong(a, f(a), b, f(b)), `The rule is n : ${rule}. ${a} gives ${f(a)}, so ${b} gives ${f(b)}.`, String];
  },
  anaNext() {
    const p = rnd(2, 3), c = rnd(-1, 1), top = p === 2 ? 14 : 8, a = rnd(2, top - 3), b = rnd(a + 2, top), f = n => n ** p + c, tail = `${p === 2 ? '²' : '³'}${c ? ` ${c > 0 ? '+' : '−'} 1` : ''}`;
    return [`${f(a)} : ${f(a + 1)} :: ${f(b)} : ?`, f(b + 1), analogyWrong(f(a), f(a + 1), f(b), f(b + 1)), `${f(a)} = ${a}${tail} and ${f(a + 1)} = ${a + 1}${tail}. ${f(b)} = ${b}${tail}, so the next is ${b + 1}${tail} = ${f(b + 1)}.`, String];
  },
  anaDigits() {
    const a = rnd(123, 989), b = rnd(123, 989), sum = n => [...String(n)].reduce((s, d) => s + +d, 0), v = sum(b);
    if (sum(a) === v) return MAKERS.anaDigits();
    return [`${a} : ${sum(a)} :: ${b} : ?`, v, [v + 1, v + 2, Math.max(1, v - 1), v + 3], `Add the digits: ${[...String(a)].join(' + ')} = ${sum(a)}, so ${[...String(b)].join(' + ')} = ${v}.`, String];
  },
  anaLetters() {
    const k = oneOf([-3, -2, -1, 1, 2, 3, 4]), group = () => { const n = rnd(1, 20), g = rnd(1, 3); return letter(n) + letter(n + g) + letter(n + g + rnd(1, 3)); }, a = group(), b = group(), f = n => n + k, v = recode(b, f);
    if (a === b) return MAKERS.anaLetters();
    return [`${a} : ${recode(a, f)} :: ${b} : ?`, v, [recode(b, n => n + k + 1), recode(b, n => n - k), recode(b, (n, i) => n + k + (i === 1)), recode(b, (n, i) => n + k + (i === 2))],
      `Each letter moves ${Math.abs(k)} place${Math.abs(k) === 1 ? '' : 's'} ${k > 0 ? 'forward' : 'back'}. ${b} → ${v}.`, String];
  },
  anaWords() {
    const [link, pairs] = oneOf(PAIRS), [a, b, ...rest] = shuffle(Object.keys(pairs));
    return [`${a} : ${pairs[a]} :: ${b} : ?`, pairs[b], rest.slice(0, 3).map(k => pairs[k]), `The link is ${link}. ${b} → ${pairs[b]}.`, String];
  },

  algRecip() {
    const n = rnd(3, 12), cube = rnd(0, 1), v = cube ? n ** 3 - 3 * n : n * n - 2, p = cube ? '³' : '²';
    return [`If x + 1/x = ${n}, what is x${p} + 1/x${p}?`, v, cube ? [n ** 3, n ** 3 + 3 * n, n ** 3 - n] : [n * n, n * n + 2, n * n - 1],
      cube ? `x³ + 1/x³ = n³ − 3n = ${n ** 3} − ${3 * n} = ${v}.` : `x² + 1/x² = n² − 2 = ${n * n} − 2 = ${v}.`, String];
  },
  algSumProduct() {
    const a = rnd(2, 12), b = rnd(2, 12), s = a + b, p = a * b, cube = rnd(0, 1), v = cube ? s ** 3 - 3 * p * s : s * s - 2 * p;
    return [`If a + b = ${s} and ab = ${p}, what is ${cube ? 'a³ + b³' : 'a² + b²'}?`, v, cube ? [s ** 3 - p * s, s ** 3 + 3 * p * s, s ** 3] : [s * s - p, s * s + 2 * p, s * s],
      cube ? `(a + b)³ − 3ab(a + b) = ${s ** 3} − ${3 * p * s} = ${v}.` : `(a + b)² − 2ab = ${s * s} − ${2 * p} = ${v}.`, String];
  },
  algRemainder() {
    const [a, b, c, k] = [rnd(2, 6), rnd(2, 9), rnd(2, 9), rnd(2, 5)], v = k ** 3 + a * k * k + b * k + c;
    return [`What is the remainder when x³ + ${a}x² + ${b}x + ${c} is divided by x − ${k}?`, v, [Math.abs(-(k ** 3) + a * k * k - b * k + c), c, v - c, v + k],
      `Put x = ${k}: ${k ** 3} + ${a * k * k} + ${b * k} + ${c} = ${v}.`, String];
  },
  algPair() {
    const x = rnd(2, 12), y = rnd(2, 12), [a, b, c, d] = [0, 0, 0, 0].map(() => rnd(2, 7)), det = a * d - b * c;
    if (det === 0) return MAKERS.algPair();
    const p = a * x + b * y, q = c * x + d * y;
    return [`If ${a}x + ${b}y = ${p} and ${c}x + ${d}y = ${q}, what is x?`, x, [y, x + y, x + 1, x + 2],
      `x = (${p} × ${d} − ${q} × ${b}) ÷ (${a} × ${d} − ${b} × ${c}) = ${p * d - q * b} ÷ ${det} = ${x}.`.replace(/-(?=\d)/g, '−'), String];
  },
  algRoot() {
    const r = rnd(2, 9), s = rnd(2, 12);
    return [`One root of x² − kx + ${r * s} = 0 is ${r}. What is k?`, r + s, [s, r * s, r + s + 1, r + s - 1], `Product of the roots = ${r * s}, so the other root is ${r * s} ÷ ${r} = ${s}. k = sum of the roots = ${r} + ${s} = ${r + s}.`, String];
  },

  geoAngles() {
    const [sum, max] = oneOf([[6, 4], [9, 6], [10, 6], [12, 8], [15, 9], [18, 11]]), p = rnd(1, max - 1), q = rnd(1, max - 1), r = sum - p - q, top = Math.max(p, q, r);
    if (r < 1) return MAKERS.geoAngles();
    return [`The angles of a triangle are in the ratio ${p} : ${q} : ${r}. What is the largest angle?`, 180 / sum * top, [180 / sum * Math.min(p, q, r), 180 - 180 / sum * top, 180 / sum * top + 10, 180 / sum * top - 5],
      `The angles add up to 180°. One part = 180 ÷ ${sum} = ${180 / sum}°, so the largest is ${top} × ${180 / sum} = ${180 / sum * top}°.`, degrees];
  },
  geoPolygon() {
    const n = oneOf([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), out = 360 / n;
    return [`Each interior angle of a regular polygon is ${180 - out}°. How many sides does it have?`, n, [n + 1, n - 1, n + 2, n - 2], `Exterior angle = 180 − ${180 - out} = ${out}°. Sides = 360 ÷ ${out} = ${n}.`, String];
  },
  geoChord() {
    const t = oneOf(TRIPLES), k = rnd(1, 3), [d, h] = shuffle([t[0] * k, t[1] * k]), r = t[2] * k;
    return [`A chord is ${d} cm from the centre of a circle of radius ${r} cm. How long is the chord?`, 2 * h, [h, 2 * h + 2, 2 * h - 2, r + d], `Half the chord = √(${r}² − ${d}²) = ${h} cm. The chord is 2 × ${h} = ${2 * h} cm.`, cm];
  },
  geoTangent() {
    const t = oneOf(TRIPLES), k = rnd(1, 3), [r, h] = shuffle([t[0] * k, t[1] * k]), d = t[2] * k;
    return [`A point is ${d} cm from the centre of a circle of radius ${r} cm. How long is the tangent from the point to the circle?`, h, [d - r, h + 1, h + 2, h - 1], `The tangent meets the radius at 90°. Length = √(${d}² − ${r}²) = ${h} cm.`, cm];
  },
  geoCircle() {
    if (rnd(0, 1)) {
      const a = rnd(25, 80);
      return [`An arc makes an angle of ${2 * a}° at the centre of a circle. What angle does it make at a point on the rest of the circle?`, a, [2 * a, 180 - 2 * a > 0 ? 180 - 2 * a : 180 - a, a + 10, a - 5], `The angle at the circle is half the angle at the centre: ${2 * a} ÷ 2 = ${a}°.`, degrees];
    }
    const a = rnd(50, 130);
    return [`ABCD is a cyclic quadrilateral and angle A is ${a}°. What is angle C?`, 180 - a, [a, 360 - a, 190 - a, 175 - a], `Opposite angles add up to 180°: 180 − ${a} = ${180 - a}°.`, degrees];
  },
  geoSimilar() {
    const a = rnd(2, 6), b = rnd(a + 1, 9), k = rnd(2, 9);
    if (gcd(a, b) > 1) return MAKERS.geoSimilar();
    return [`Two similar triangles have sides in the ratio ${a} : ${b}. The smaller has an area of ${a * a * k} cm². What is the area of the larger?`, b * b * k, [a * b * k, b * b * k + k, b * b * k - k, (a * a + b * b) * k],
      `Areas are in the ratio of the squares of the sides: ${a * a} : ${b * b}. ${a * a * k} × ${b * b}/${a * a} = ${b * b * k} cm².`, n => n + ' cm²'];
  },

  trigRatio() {
    const t = oneOf(TRIPLES), [o, a] = shuffle([t[0], t[1]]), h = t[2], all = { sin: [o, h], cos: [a, h], tan: [o, a] }, [given, want] = shuffle(Object.keys(all));
    return [`A is an acute angle and ${given} A = ${frac(...all[given])}. What is ${want} A?`, frac(...all[want]), shuffle([[o, h], [a, h], [o, a], [a, o], [h, o], [h, a]].map(f => frac(...f)).filter(f => f !== frac(...all[want]))).slice(0, 3),
      `Draw a right triangle with sides ${o} (opposite), ${a} (adjacent) and ${h} (hypotenuse). ${want} A = ${frac(...all[want])}.`, String];
  },
  trigValue() {
    const [p, q] = [rnd(1, 4) * 4, rnd(1, 4) * 4], [a, b, c] = [oneOf([30, 45, 60]), oneOf([30, 45, 60]), oneOf([30, 45, 60])], r = rnd(1, 4) * 3;
    const s = { 30: 1, 45: 2, 60: 3 }, u = p / 4 * s[a], v = q / 4 * (4 - s[b]), w = c === 30 ? r / 3 : c === 45 ? r : r * 3, x = u + v + w;
    return [`What is ${p} sin² ${a}° + ${q} cos² ${b}° + ${r} tan² ${c}°?`, x, [x + 1, x - 1, x + 3, x + 2],
      `sin² ${a}° = ${frac(s[a], 4)}, cos² ${b}° = ${frac(4 - s[b], 4)}, tan² ${c}° = ${{ 30: '1/3', 45: '1', 60: '3' }[c]}. ${u} + ${v} + ${w} = ${x}.`, String];
  },
  trigNinety() {
    const x = rnd(5, 20), m = rnd(2, 4), b = rnd(3, 30), a = 90 - b - m * x, [f, g] = oneOf([['sin', 'cos'], ['tan', 'cot'], ['cos', 'sin']]);
    if (a < 1) return MAKERS.trigNinety();
    return [`If ${f} (${m}x + ${a})° = ${g} ${b}° and both angles are acute, what is x?`, x, [x + 1, x + 2, x - 1, x + 5], `${f} and ${g} are equal when the angles add up to 90°: ${m}x + ${a} + ${b} = 90, so x = ${90 - a - b} ÷ ${m} = ${x}.`, String];
  },
  trigHeight() {
    const e = oneOf([30, 60]), k = rnd(3, 40), d = e === 30 ? 3 * k : k, v = e === 30 ? k : d;
    return [`From a point ${d} m from the foot of a tower, the angle of elevation of the top is ${e}°. How high is the tower?`, root3(v), [root3(e === 30 ? 3 * k : 3 * d), `${d} m`, root3(v + 1), root3(v + 2)],
      `Height = distance × tan ${e}° = ${d} × ${e === 30 ? '1/√3' : '√3'} = ${root3(v)}.`, String];
  },
  trigWalk() {
    const k = rnd(5, 50), d = 2 * k;
    return [`The angle of elevation of a tower's top is 30°. After walking ${d} m straight towards the tower it is 60°. How high is the tower?`, root3(k), [root3(d), `${d} m`, `${k} m`, root3(k + 1)],
      `If the height is h, the distances are h√3 and h/√3. The difference is 2h/√3 = ${d}, so h = ${k}√3 m.`, String];
  }
};

// The first topic whose pattern fits wins, so narrow topics come before broad ones.
const QUANT = [
  { topic: 'HCF & LCM', re: /H\.? ?C\.? ?F|L\.? ?C\.? ?M|ഉ\.? ?സാ\.? ?ഘ|ല\.? ?സാ\.? ?ഗു/, makers: ['hcfLcmOther', 'lcmBells'] },
  { topic: 'SI & CI', re: /(simple|compound) interest|പലിശ|(sum|amount) of money (is |becomes)|sum becomes/i, makers: ['siAmount', 'siTimes', 'ciMinusSi', 'ciAmount'] },
  { topic: 'Speed & Distance', re: /km ?\/ ?h|m\/s|\bspeed\b|വേഗ|ട്രെയിൻ|തീവണ്ടി/i, makers: ['trainPole', 'trainPlatform', 'speedReturn', 'speedMeet'] },
  { topic: 'Averages', re: /average|ശരാശരി|മാധ്യം/i, makers: ['avgJoin', 'avgLeave', 'avgMissing'] },
  { topic: 'Time & Work', re: /(complete|finish|repair|construct|work).*\bdays\b|(ജോലി|പണി).*ദിവസ/is, makers: ['workTogether', 'workMen'] },
  { topic: 'Mixtures', re: /\bmix|മിശ്രിത/i, makers: ['mixPrice', 'mixRatio'] },
  { topic: 'Profit & Loss', re: /profit|\bloss\b|cost price|selling price|discount|ലാഭ|നഷ്ട(ം|ത്തിൽ| ?ശതമാന)|കിഴിവ്|വിറ്റ|വിൽക്ക/i, makers: ['profitPct', 'profitNewPrice', 'profitDiscount'] },
  { topic: 'Ages', re: /\bages?\b|years? older|വയസ|പ്രായ/i, makers: ['ageRatio', 'ageTimes'] },
  { topic: 'Mensuration', re: /\barea\b|perimeter|radius|വിസ്തീർണ|പരപ്പളവ|ചുറ്റളവ|സമചതുര/i, makers: ['areaChange', 'rectangle'] },
  { topic: 'Progressions', re: /\bAP\b|arithmetic (progression|series)|geometric progression|sum of (all|the first)|സമാന്തര ?ശ്രേണി|ഗുണിതങ്ങ/i, makers: ['apSum', 'apCount'] },
  { topic: 'Ratio & Proportion', re: /\bratio\b|\d ?: ?\d|അനുപാത|അംശബന്ധ/i, makers: ['ratioShare', 'ratioAdd'] },
  { topic: 'Percentages', re: /%|percent|ശതമാന/i, makers: ['pctWhole', 'pctSuccessive', 'pctPass'] }
];
const REASONING = [
  { topic: 'Clocks', re: /\bclock\b|hour (hand|needle)|ക്ലോക്ക|(മണിക്കൂർ|മിനി(റ്റ്|ട്ട്|ട്ടു)) ?സൂചി/i, makers: ['clockAngle', 'clockMirror', 'clockMeet'] },
  { topic: 'Coding', re: /^(?![^]*വിവരങ്ങ)(?=[^]*\b[A-Z]{3,}\b)[^]*(\b[Cc]oded\b|[Cc]ode language|കോഡ|എഴുതിയാൽ|എന്നെഴുതി)/, makers: ['codeShift', 'codeStep', 'codeOpposite', 'codeNumbers', 'codeSum'] },
  { topic: 'Odd one out', re: /^(?![^]*(\(?ii\)|\bii\.))[^]*(odd one|ഒറ്റയാ|കൂട്ടത്തിൽ ?പെടാത്ത)/i, makers: ['oddPower', 'oddPrime', 'oddMultiple', 'oddLetters'] },
  { topic: 'Series', re: /^(?![^]*(സമാന്തര|arithmetic|geometric|(sum|average) of))(?=[^]*([A-Z\d]+ ?, ?){2})[^]*(next (number|term|item)|missing (number|term)|sequence|series|ശ്രേണി|അടുത്ത (പദം|സംഖ്യ)|വിട്ടുപോയ|ചോദ്യചിഹ്നം)/i, makers: ['seriesGaps', 'seriesTimes', 'seriesPowers', 'seriesTwo', 'seriesLetters'] },
  { topic: 'Rank in a row', re: /\bqueue\b|\branks? .*from the (top|bottom|last)|(വരിയിൽ|നിരയിൽ|ക്യൂവിൽ|റാങ്ക്)[^]*(മുന്നിൽ|പിന്നിൽ|ഇടത|വലത)/i, makers: ['rankTotal', 'rankOther', 'rankBetween', 'rankSwap'] },
  { topic: 'Directions', re: /^(?![^]*\bii[.)])[^]*(\b(walk|mov|went|turn|facing|travel)[^]*\b(north|south|east|west)\b|(കിഴക്ക|പടിഞ്ഞാ|വടക്ക|തെക്ക|ഇടത്തോട്ട|വലത്തോട്ട)[^]*(നടന്ന|നടക്ക|സഞ്ചരിച്ച))/i, makers: ['dirDistance', 'dirWhere', 'dirFacing'] },
  { topic: 'Calendar', re: /\b(sun|mon|tues|wednes|thurs|fri|satur)day\b[^]*\bday\b|\bday\b[^]*\b(sun|mon|tues|wednes|thurs|fri|satur)day\b|(sun|mon|tues|wednes|thurs|fri|satur)day,? then which|(ഞായ|തിങ്ക|ചൊവ്വ|ബുധന|വ്യാഴ|വെള്ളി|ശനി)[^]*(ഏത്|ഏതു) ?(ദിവസ|ആഴ്ച)|(ഞായ|തിങ്ക|ചൊവ്വ|ബുധന|വ്യാഴ|വെള്ളി|ശനി)[^]*ആഴ്ചയിലെ ഏത്|കലണ്ടർ വീണ്ടും/i, makers: ['calAfter', 'calYears', 'calDates', 'calSame'] },
  { topic: 'Family relations', re: /[Hh]ow (is|are) [^?]*\brelated\b|is the (brother|sister|father|mother|son|daughter|husband|wife) (of )?[A-Z]\b|(സഹോദര|അച്ഛ|മകളാ|മകനാ|അമ്മ|ഭാര്യ|ഭർത്താ)[^]*(ബന്ധം|എന്നതിനെ സംബന്ധിച്ച്)|കുടുംബത്തിൽ[^]*ആണുങ്ങ/, makers: ['famChain', 'famCode', 'famPhoto'] },
  { topic: 'Analogies', re: / ?: ?: ?/, makers: ['anaPower', 'anaNext', 'anaDigits', 'anaLetters', 'anaWords'] }
];
// These go by the wording alone, because the papers' questions on them are often sorted under GK.
const HIGHER = [
  { topic: 'Algebra', re: /x ?\+ ?1\/x|[xz] ?= ?x ?\+ ?y|\broots? of (the|x)|വ്യുൽക്രമ/, makers: ['algRecip', 'algSumProduct', 'algRemainder', 'algPair', 'algRoot'] },
  { topic: 'Trigonometry', re: /\b(sin|cos|tan|cot|cosec) ?[²\dxAθ]|angle of (elevation|depression)/, makers: ['trigRatio', 'trigValue', 'trigNinety', 'trigHeight', 'trigWalk'] },
  { topic: 'Geometry', re: /\bchord\b|tangent to a circle|centroid|(equilateral|right|similar) triangles?|regular polygon|cyclic quad|ത്രികോണത്തിലെ കോണ/i, makers: ['geoAngles', 'geoPolygon', 'geoChord', 'geoTangent', 'geoCircle', 'geoSimilar'] }
];
const GROUPS = { Maths: QUANT, 'Higher maths': HIGHER, Reasoning: REASONING };
// Law, accounts and science questions also contain numbers and percentages.
const NOT_MATHS = /\bLtd|\bunits?\b|\bAct\b|statement|account|contract|insur|partner|debenture|software|നിയമ|ഭരണഘടന|സംവരണ|പെർമിറ്റ|വായു|മന്ത്രി|പ്രസ്താവന|സാന്ദ്രത|ഗുരുത്വ|ദുരന്ത|മലയാള|കൂട്ടത്തിൽ|P\/V|Economic Order|വ്യക്തിഗത|പ്രവേഗ|ഡ്രൈവിംഗ്|ഹൈവേ|ദേശീയ|ക്ലോക്ക|ബന്ധം കണ്ടെത്തി|: ?:/i;
const quantTopic = q => ['Quantitative Aptitude', 'Reasoning'].includes(q.subject) && !NOT_MATHS.test(q.question) && q.options.some(o => /\d/.test(o))
  ? QUANT.find(t => t.re.test(q.question))?.topic : undefined;

// Reasoning questions are often sorted under GK, so these go by the wording alone.
const topicOf = q => ['Computer', 'English'].includes(q.subject) ? undefined : [...REASONING, ...HIGHER].find(t => t.re.test(q.question))?.topic ?? quantTopic(q);

function makeQuestion(maker, topic) {
  const [question, answer, wrong, explanation, print] = MAKERS[maker]();
  const group = REASONING.some(t => t.topic === topic) ? 'Reasoning' : 'Maths';
  const right = print(answer), options = new Set([right]);
  for (const w of wrong) if (options.size < 4 && (typeof w !== 'number' || Number.isFinite(w) && (w > 0 || answer <= 0))) options.add(print(w));
  for (let i = 1; options.size < 4; i++) options.add(print(answer + (answer < 0 ? -i : i) * (Math.abs(answer) >= 200 ? 50 : 3)));
  const shuffled = [...options].map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return { id: `drill-${maker}-${question.toLowerCase().replace(/[^a-z0-9²³+−×÷?]+/g, '-')}`, exam: group + ' drill', year: topic, subject: group === 'Maths' ? 'Quantitative Aptitude' : 'Reasoning', question,
    options: shuffled, answer: shuffled.indexOf(right), explanation };
}
// n different questions, from one topic or from a whole group.
function makeDrill(name, n) {
  const list = (GROUPS[name] || Object.values(GROUPS).flat().filter(t => t.topic === name)).flatMap(t => t.makers.map(m => [m, t.topic]));
  const out = new Map();
  for (let i = rnd(0, list.length - 1), tries = 0; out.size < n && tries < n * 50; i++, tries++) {
    const q = makeQuestion(...list[i % list.length]);
    out.set(q.id, q);
  }
  return [...out.values()];
}

const QUANT_FORMULAS = [
  { id: 'h1', topic: 'Algebra', title: 'Identities', formula: '(a + b)² = a² + 2ab + b²\na² + b² = (a + b)² − 2ab\na² − b² = (a + b)(a − b)\na³ + b³ = (a + b)³ − 3ab(a + b)\na³ − b³ = (a − b)³ + 3ab(a − b)', trick: 'If a + b + c = 0, then a³ + b³ + c³ = 3abc.', example: 'a + b = 7, ab = 12: a² + b² = 49 − 24 = 25.' },
  { id: 'h2', topic: 'Algebra', title: 'x + 1/x questions', formula: 'If x + 1/x = n:\nx² + 1/x² = n² − 2\nx³ + 1/x³ = n³ − 3n', trick: 'If x − 1/x = n, use n² + 2 and n³ + 3n.', example: 'x + 1/x = 4: x² + 1/x² = 14 and x³ + 1/x³ = 52.' },
  { id: 'h3', topic: 'Algebra', title: 'Roots and remainders', formula: 'ax² + bx + c = 0\nx = (−b ± √(b² − 4ac)) / 2a\nSum of roots = −b/a\nProduct of roots = c/a\nRemainder of f(x) ÷ (x − k) = f(k)', trick: 'b² − 4ac more than 0: two real roots. Equal to 0: equal roots. Less than 0: no real roots.', example: 'x² − 7x + 12 = 0: sum 7, product 12, so the roots are 3 and 4.' },
  { id: 'h4', topic: 'Geometry', title: 'Triangles', formula: 'Angles add up to 180°\nExterior angle = sum of the two far angles\nRight triangle: a² + b² = c²\nEquilateral: area = (√3/4) × side²\nSimilar: areas = (ratio of sides)²', trick: 'The centroid divides each median 2 : 1 from the corner.', example: 'Angles 2 : 3 : 4: one part = 20°, so 40°, 60° and 80°.' },
  { id: 'h5', topic: 'Geometry', title: 'Circles', formula: 'Half chord = √(r² − d²)\nTangent from a point = √(d² − r²)\nAngle at centre = 2 × angle at circle\nAngle in a semicircle = 90°\nCyclic quadrilateral: opposite angles add to 180°', trick: 'The line from the centre at 90° to a chord cuts the chord in half.', example: 'Radius 13, chord 5 from the centre: half = √(169 − 25) = 12, chord = 24.' },
  { id: 'h6', topic: 'Geometry', title: 'Polygons', formula: 'Sum of interior angles = (n − 2) × 180°\nEach exterior angle (regular) = 360°/n\nInterior + exterior = 180°\nDiagonals = n(n − 3)/2', trick: 'Go through the exterior angle. It is quicker than the interior sum.', example: 'Interior 150°: exterior 30°, so 360/30 = 12 sides.' },
  { id: 'h7', topic: 'Trigonometry', title: 'Ratios and values', formula: 'sin = opposite/hypotenuse\ncos = adjacent/hypotenuse\ntan = opposite/adjacent\n\n      30°    45°    60°\nsin   1/2    1/√2   √3/2\ncos   √3/2   1/√2   1/2\ntan   1/√3   1      √3', trick: 'Learn 3-4-5, 5-12-13, 8-15-17 and 7-24-25. Most ratio questions use them.', example: 'sin A = 3/5: the sides are 3, 4, 5, so cos A = 4/5 and tan A = 3/4.' },
  { id: 'h8', topic: 'Trigonometry', title: 'Identities', formula: 'sin²θ + cos²θ = 1\n1 + tan²θ = sec²θ\n1 + cot²θ = cosec²θ\nsin(90° − θ) = cos θ\ntan(90° − θ) = cot θ', trick: 'The largest value of a sin θ + b cos θ is √(a² + b²).', example: 'sin 3x = cos 30° (acute): 3x + 30 = 90, so x = 20°.' },
  { id: 'h9', topic: 'Trigonometry', title: 'Heights and distances', formula: 'Height = distance × tan(angle)\n30°: distance/√3\n45°: same as the distance\n60°: distance × √3', trick: '30° changes to 60° after walking d: height = d√3/2.', example: '30 m away, angle 30°: height = 30/√3 = 10√3 m.' },
  { id: 'f9', topic: 'Averages', title: 'Someone joins or leaves', formula: 'Average = Total / Number\nJoins: new value = old average + rise × new number\nLeaves: value = old average + fall × number left', trick: 'If the average falls when someone joins, subtract instead of adding.', example: '24 people average 14. One joins and it becomes 15: 14 + 1 × 25 = 39.' },
  { id: 'f10', topic: 'Averages', title: 'Averages of series', formula: '1 to n: (n + 1)/2\nFirst n even numbers: n + 1\nFirst n odd numbers: n\nEvenly spaced numbers: (first + last)/2', trick: 'Add the same number to every value and the average goes up by that number.', example: 'Average of 1 to 100 = 101/2 = 50.5.' },
  { id: 'f11', topic: 'Percentages', title: 'Finding the whole', formula: 'Whole = Part × 100 / Percent\nPass-mark questions: Maximum = Marks short × 100 / (Pass % − Scored %)', trick: 'x% of y = y% of x. So 16% of 25 = 25% of 16 = 4.', example: '455 marks is 91%: total = 455 × 100/91 = 500.' },
  { id: 'f12', topic: 'Percentages', title: 'Failed in both subjects', formula: 'Failed in at least one = A + B − Both\nPassed in both = 100 − (A + B − Both)', trick: 'Work in % and change to numbers only at the end.', example: 'Fail English 40%, Maths 30%, both 15%: passed both = 100 − 55 = 45%.' },
  { id: 'f13', topic: 'Profit & Loss', title: 'New selling price', formula: 'CP = SP × 100/(100 + Profit %)\nCP = SP × 100/(100 − Loss %)\nNew SP = Old SP × (100 ± new %)/(100 ± old %)', trick: 'Always go back to the cost price. Never add the percentages to the old selling price.', example: 'Sold at 1,540 with 30% loss. For 30% gain: 1540 × 130/70 = 2,860.' },
  { id: 'f14', topic: 'Profit & Loss', title: 'Discount', formula: 'SP = Marked price × (100 − Discount %)/100\nTwo discounts a, b = a + b − ab/100 %', trick: 'Discount is on the marked price. Profit is on the cost price.', example: '20% then 10% off = 30 − 2 = 28% off.' },
  { id: 'f15', topic: 'SI & CI', title: 'Money becomes n times', formula: 'Simple interest: R × T = 100 × (n − 1)\nCompound: n times in T years → nᵏ times in k × T years', trick: 'Doubles in 10 years at SI → 3 times in 20 years, 4 times in 30.', example: '3 times in 8 years at CI: 27 = 3³ times in 24 years.' },
  { id: 'f16', topic: 'SI & CI', title: 'Sum from CI − SI', formula: '2 years: P = Difference × (100/R)²\n3 years: CI − SI = P(R/100)² × (3 + R/100)\nRate from CI amounts of two years in a row: R = (A₂ − A₁)/A₁ × 100', trick: 'For 1 year CI and SI are equal, so the difference is 0.', example: 'Difference Rs. 50 at 5% for 2 years: 50 × 400 = Rs. 20,000.' },
  { id: 'f17', topic: 'Speed & Distance', title: 'Trains', formula: 'Pole or person: Time = Train length / Speed\nPlatform or bridge: Time = (Train + Platform) / Speed\nOpposite directions: add the speeds\nSame direction: subtract the speeds', trick: 'Change km/h to m/s first: × 5/18. Learn 36 = 10, 54 = 15, 72 = 20, 90 = 25 m/s.', example: '150 m train at 54 km/h (15 m/s) crosses a pole in 10 s.' },
  { id: 'f18', topic: 'Time & Work', title: 'Workers, days and hours', formula: 'M₁ × D₁ × H₁ / W₁ = M₂ × D₂ × H₂ / W₂', trick: 'Leave out anything that does not change. Fewer workers always need more days.', example: '40 people, 15 days, 8 h. For 30 people at 10 h: 40 × 15 × 8/(30 × 10) = 16 days.' },
  { id: 'f19', topic: 'Time & Work', title: 'Three people, or one leaves', formula: 'A, B, C together = 1/(1/a + 1/b + 1/c)\nWork done = Days worked × (1/a)', trick: 'Take the LCM as total work. A leaves early: give the others the work that is left.', example: '20, 30 and 60 days: LCM 60, units 3 + 2 + 1 = 6 a day, so 10 days.' },
  { id: 'f20', topic: 'HCF & LCM', title: 'HCF and LCM', formula: 'First × Second = HCF × LCM\nOther number = HCF × LCM / Given number\nHCF of fractions = HCF of tops / LCM of bottoms', trick: 'Bells or lights together again → LCM. Biggest equal piece or group → HCF.', example: 'HCF 11, LCM 693, one number 77: other = 11 × 693/77 = 99.' },
  { id: 'f21', topic: 'Ages', title: 'Ages', formula: 'Ratio a : b → ages ak and bk\nAfter t years: ak + t and bk + t\nSum after t years = sum now + 2t', trick: 'The age difference never changes. Use it to find k quickly.', example: 'Father is 5 times the son. In 6 years, 3 times: 5s + 6 = 3(s + 6), s = 6.' },
  { id: 'f22', topic: 'Ratio & Proportion', title: 'Adding to both parts', formula: 'Numbers ak and bk with x added:\n(ak + x)/(bk + x) = c/d\nk = x(c − d)/(ad − bc)', trick: 'a : b = c : d means a × d = b × c.', example: '3 : 5 becomes 2 : 3 on adding 10: k = 10 × (−1)/(9 − 10) = 10. Numbers 30, 50.' },
  { id: 'f23', topic: 'Progressions', title: 'Arithmetic progression', formula: 'nth term = a + (n − 1)d\nSum = n/2 × [2a + (n − 1)d] = n/2 × (first + last)\nCount = (last − first)/d + 1', trick: 'With an odd number of terms, sum = n × middle term.', example: '6th term is 12: sum of the first 11 terms = 11 × 12 = 132.' },
  { id: 'f24', topic: 'Progressions', title: 'Useful sums', formula: '1 + 2 + … + n = n(n + 1)/2\n1² + 2² + … + n² = n(n + 1)(2n + 1)/6\n1³ + 2³ + … + n³ = [n(n + 1)/2]²\nHandshakes = n(n − 1)/2', trick: 'Sum of the first n odd numbers = n².', example: '40 friends shake hands once: 40 × 39/2 = 780.' },
  { id: 'f25', topic: 'Mensuration', title: 'Rectangle, square and triangle', formula: 'Rectangle: area = l × b, perimeter = 2(l + b)\nSquare: area = s², diagonal = s√2\nTriangle: area = ½ × base × height\nEquilateral triangle: area = (√3/4)s²', trick: 'Sides × k → perimeter × k, area × k², volume × k³.', example: 'Length up 30%, breadth down 30%: area falls 30²/100 = 9%.' },
  { id: 'f26', topic: 'Mixtures', title: 'Rule of alligation', formula: 'Cheaper : Dearer = (Dearer − Mean) : (Mean − Cheaper)\nMean price = Total cost / Total quantity', trick: 'It also works for averages, percentages and speeds of two groups.', example: 'Rs. 20 and Rs. 36 mixed to give Rs. 30: 6 : 10 = 3 : 5.' },
  { id: 'r1', topic: 'Series', title: 'How to find the rule', formula: '1. Write the gaps between the numbers\n2. Gaps not equal? Write the gaps of the gaps\n3. Growing fast? Try ×2, ×3, ×2 + 1\n4. Close to 1, 4, 9, 16 or 1, 8, 27, 64? Try squares or cubes ± 1\n5. Going up and down? Read every second number', trick: 'Know the squares up to 30 and the cubes up to 15.', example: '0, 7, 26, 63: these are 1³ − 1, 2³ − 1, 3³ − 1, 4³ − 1. Next 5³ − 1 = 124.' },
  { id: 'r2', topic: 'Series', title: 'Letter series', formula: 'A = 1 … Z = 26\nE J O T Y = 5, 10, 15, 20, 25', trick: 'Follow the first letters alone, then the second letters, then the third.', example: 'BEG, JMO, RUW: every letter moves +8, so the next is ZCE.' },
  { id: 'r3', topic: 'Coding', title: 'Letter codes', formula: '1. Write the place number under each letter\n2. Same shift for all: +k or −k\n3. Growing shift: +1, +2, +3\n4. Opposite letters: the places add up to 27', trick: 'After Z start again from A: Y + 3 = B.', example: 'BOOK → CPPL: every letter moves +1, so LAMP → MBNQ.' },
  { id: 'r4', topic: 'Coding', title: 'Number codes', formula: 'Places written side by side: CAT = 3, 1, 20 → 3120\nPlaces added: CAT = 3 + 1 + 20 = 24', trick: 'A short number is usually the sum. A long one is usually the places side by side.', example: 'DOG = 4, 15, 7 → 4157. Its sum is 26.' },
  { id: 'r5', topic: 'Clocks', title: 'Angle between the hands', formula: 'Angle = |30 × H − 5.5 × M|\nIf it is more than 180°, take 360 − angle', trick: 'The hour hand moves ½° a minute and the minute hand moves 6°.', example: 'At 4:20: |120 − 110| = 10°.' },
  { id: 'r6', topic: 'Clocks', title: 'Mirror time', formula: 'Mirror time = 11:60 − time\nFor 12:01 to 12:59 use 23:60 − time', trick: 'The time and its mirror time always add up to 12 hours.', example: '5:10 in a mirror: 11:60 − 5:10 = 6:50.' },
  { id: 'r7', topic: 'Clocks', title: 'Hands together, and striking', formula: 'Together after H o’clock: 60 × H/11 minutes\nn strikes have n − 1 gaps', trick: 'The hands meet 11 times in 12 hours, not 12.', example: '5 strikes take 8 s: 4 gaps of 2 s. 10 strikes take 9 × 2 = 18 s.' },
  { id: 'r8', topic: 'Odd one out', title: 'What to check, in order', formula: '1. Squares or cubes\n2. Prime numbers\n3. All divisible by the same number\n4. Odd or even\n5. Digits: their sum or order\nLetters: compare the gaps between them', trick: '51, 57, 87 and 91 look prime but are not: 3 × 17, 3 × 19, 3 × 29, 7 × 13.', example: '27, 64, 125, 144: the first three are cubes, so 144 is the odd one.' },
  { id: 'r9', topic: 'Directions', title: 'Distance and direction', formula: 'Turn right: N → E → S → W → N\nTurn left: N → W → S → E → N\nOpposite walks subtract\nDistance = √(ahead² + side²)', trick: 'Learn 3-4-5, 6-8-10, 5-12-13, 8-15-17. Clockwise is +, anticlockwise is −.', example: '7 km north, right 3 km, right 3 km: 4 km north and 3 km east, so 5 km north-east.' },
  { id: 'r10', topic: 'Calendar', title: 'Odd days', formula: 'Odd days = days ÷ 7, take the remainder\nNormal year = 1 odd day\nLeap year = 2 odd days\n100 years = 5 odd days', trick: 'Count one extra for every 29 February that falls between the two dates.', example: 'Tuesday + 68 days: 68 = 63 + 5, so Tuesday + 5 = Sunday.' },
  { id: 'r11', topic: 'Calendar', title: 'Days left in the months', formula: 'Odd days in a month\n31 days: 3\n30 days: 2\nFebruary: 0, or 1 in a leap year', trick: 'A normal year starts and ends on the same day of the week.', example: '5 Sep 2013 is Thursday. To 25 Dec: 25 + 31 + 30 + 25 = 111 days, 6 left over: Wednesday.' },
  { id: 'r12', topic: 'Calendar', title: 'Same calendar again', formula: 'Leap year: + 28\nYear after a leap year: + 6\nOther years: + 11', trick: 'This changes around a year like 2100, which is not a leap year.', example: '2024 is a leap year: next in 2052.' },
  { id: 'r13', topic: 'Family relations', title: 'Draw the family', formula: '1. Older people above, younger below\n2. Husband = wife on one line\n3. Brothers and sisters side by side\n4. Read "my father’s only son" from "my"', trick: 'Never guess man or woman from a name. Use only what the question says.', example: 'His son is the brother of my daughter’s mother. My daughter’s mother is me, so his son is my brother and I am his daughter.' },
  { id: 'r14', topic: 'Rank in a row', title: 'Rank and total', formula: 'Total = front + back − 1\nBack = Total − front + 1\nBetween = difference of places − 1', trick: 'After two people change places, use the new place of one with the old place of the other.', example: '17th from the front and 14th from the back: 17 + 14 − 1 = 30.' },
  { id: 'r15', topic: 'Analogies', title: 'What to try, in order', formula: '1. Squares or cubes, ± 1\n2. Next square or next cube\n3. Multiply or divide\n4. Sum of the digits\nLetters: count the shift\nWords: say the link in a sentence', trick: 'Test the rule on the complete pair first, then use it on the other pair.', example: '26 : 63 is 3³ − 1 : 4³ − 1. So 124 = 5³ − 1 goes with 6³ − 1 = 215.' }
];
