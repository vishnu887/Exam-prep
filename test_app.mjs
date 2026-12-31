// Run: node test_app.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/\/\/ <pure>([\s\S]*?)\/\/ <\/pure>/)[1];
const { esc, nextStreak, liveStreak, scoreTest, parseContent, mergeById, inLanguage, CENTRAL_EXAMS, suitsCentral, fitsExam, gkTopic, isOpenJob, addTopics, weakTopics, searchQuestions, isDue, afterAnswer, daysTo, lowest, marksOf, mockSeries, timetable, dayAfter } =
  new Function(src + 'return { esc, nextStreak, liveStreak, scoreTest, parseContent, mergeById, inLanguage, CENTRAL_EXAMS, suitsCentral, fitsExam, gkTopic, isOpenJob, addTopics, weakTopics, searchQuestions, isDue, afterAnswer, daysTo, lowest, marksOf, mockSeries, timetable, dayAfter };')();

assert.equal(esc(`<a b="'">&`), '&#60;a b=&#34;&#39;&#34;&#62;&#38;');

const d = (m, day) => new Date(2026, m - 1, day, 23, 30);
let s = nextStreak({ count: 0, last: '' }, d(2, 28));
s = nextStreak(nextStreak(s, d(2, 28)), d(3, 1));
assert.deepEqual(s, { count: 2, last: '2026-03-01' });
assert.equal(liveStreak(s, d(3, 2)), 2);
assert.equal(liveStreak(s, d(3, 3)), 0);
assert.equal(nextStreak(s, d(3, 3)).count, 1);

const job = x => isOpenJob({ hiring: true, date: '2026-12-01T00:00:00+05:30', ...x }, d(12, 30));
assert.deepEqual([job({ last: '2026-12-30' }), job({ last: '2026-12-29' }), job({}), job({ date: '2026-11-01' }), job({ hiring: undefined })], [true, false, true, false, false]);

const qs = [0, 1, 2, 3, 0].map(answer => ({ answer }));
const r = scoreTest(qs, [0, 1, 0, 0, null], 1 / 3);
assert.deepEqual([r.right, r.wrong, r.skipped, r.accuracy, r.score.toFixed(2)], [2, 2, 1, 50, '1.33']);
assert.equal(scoreTest(qs, [null, null, null, null, null], 0.25).accuracy, 0);

// A wrong answer comes back after 1, 3, 7 and 15 days, then leaves. Answering it early changes nothing.
let m = afterAnswer(undefined, false, d(12, 30));
assert.deepEqual([m.due, isDue(m, d(12, 30)), isDue(m, d(12, 31)), afterAnswer(m, true, d(12, 30)) === m], ['2026-12-31', false, true, true]);
const dues = [];
for (let at = d(12, 31); m.wrong; at = new Date(m.due + 'T09:00')) { m = afterAnswer(m, true, at); dues.push(m.due); if (dues.length > 9) break; }
assert.deepEqual(dues, ['2027-01-03', '2027-01-10', '2027-01-25', '2027-01-25']);
assert.ok(isDue({ wrong: true }, d(12, 30)) && !isDue({ bookmarked: true }, d(12, 30)));
assert.equal(afterAnswer(undefined, true, d(12, 30)), undefined);
assert.deepEqual([daysTo('2027-03-15', d(12, 31)), daysTo('2026-12-31', d(12, 31)), daysTo('2026-12-30', d(12, 31))], [74, 0, -1]);
assert.deepEqual(lowest([5, 1, 4, 2], 3, x => x > 3 ? 1 : 0), [1, 2, 5]);

// Marks lost to wrong answers, for all answers and for the guesses only.
assert.deepEqual(marksOf(qs, [0, 1, 0, 0, null], 0.25), { right: 2, wrong: 2, cost: 0.5, net: 1.5 });
assert.deepEqual(marksOf(qs, [0, 1, 0, 0, null], 0.25, i => i > 1), { right: 0, wrong: 2, cost: 0.5, net: -0.5 });
// Timetable: every topic has a day before the exam, in order, and the last days are for revision.
for (const [n, days] of [[15, 74], [15, 5], [24, 1], [1, 200], [0, 30]]) {
  const plan = timetable(Array.from({ length: n }, (_, i) => i), days, d(12, 31)), last = dayAfter(d(12, 31), days - 1);
  assert.ok(plan.study.length === n && plan.study.every((x, i) => x.from <= x.to && x.to <= last && (!i || x.from >= plan.study[i - 1].from)), `${n} topics, ${days} days`);
  assert.ok(!plan.revise || plan.revise.to === last && plan.study.every(x => x.to < plan.revise.from));
}

const topics = addTopics({ A: { right: 1, wrong: 3 } }, [...'AABC'].map(n => ({ n, answer: 0 })), [0, 1, 0, null], x => x.n);
assert.deepEqual(topics, { A: { right: 2, wrong: 4 }, B: { right: 1, wrong: 0 } });
assert.deepEqual(weakTopics({ ...topics, D: { right: 1, wrong: 9 }, E: { right: 7, wrong: 3 }, F: { right: 0, wrong: 4 } }).map(t => t[0]), ['D', 'A']);
const find = typed => searchQuestions([{ question: 'Who led the Vaikom Satyagraha?', options: ['T.K. Madhavan'] }, { question: 'വൈക്കം സത്യാഗ്രഹം', options: ['1924'] }], typed).length;
assert.deepEqual([find('madhavan  VAIKOM'), find('വൈക്കം'), find('vaikom 1924'), find('v'), find(' ')], [1, 1, 0, 0, 0]);

const q = { id: 7, exam: 'SSC', year: 2024, subject: 'English', question: 'Q', options: ['a', 'b'], answer: 1, explanation: '' };
const p = parseContent([q, { ...q, answer: 2 }, { ...q, options: 'ab' }, null, { id: 'c', type: 't', front: 'f', back: 'b' }]);
assert.deepEqual([p.questions.length, p.questions[0].id, p.flashcards.length, p.skipped], [1, '7', 1, 3]);
assert.equal(parseContent({ questions: [q] }).questions.length, 1);
assert.equal(parseContent(null).questions.length, 0);
assert.deepEqual(mergeById([{ id: 'a', v: 1 }], [{ id: 'a', v: 2 }]), [{ id: 'a', v: 2 }]);

const ml = { question: 'കേരളം?', options: ['1', '2'] }, en = { question: 'Kerala?', options: ['1', '2'] };
const kept = language => [ml, en, { ...en, language: 'Malayalam' }].map(x => inLanguage(x, language));
assert.deepEqual([kept(''), kept('Malayalam'), kept('English')], [[true, true, true], [true, false, true], [false, true, false]]);
const psc = (id, subject, question) => suitsCentral({ id, subject, question, options: ['a', 'b'] });
assert.ok(psc('psc-56-2025-39', 'General Knowledge', 'The term Libero is associated with which game?'));
assert.ok(!psc('psc-56-2025-39', 'General Knowledge', 'Which is the longest river in Kerala?'));
assert.ok(!psc('psc-56-2025-80', 'General Knowledge', 'Past the general part'));
assert.ok(!psc('psc-41-2026-20', 'General Knowledge', 'Financial leverage refers to'));
const topic = (question, year = 2024, subject = 'General Knowledge') => gkTopic({ question, year, subject, options: ['a', 'b'] });
assert.deepEqual([topic('Who won the Nobel Prize in Physics in 2023?'), topic('Which Mughal emperor built Fatehpur Sikri?'), topic('Which Article of the Constitution deals with equality?'),
  topic('The repo rate is fixed by'), topic('Which river flows through Srinagar?'), topic('Which vitamin is made in the skin?'), topic('Q', 2024, 'English')],
  ['Current affairs', 'History', 'Polity', 'Economy', 'Geography', 'Science', undefined]);
// Every paper file matches its index entry.
const index = JSON.parse(readFileSync(new URL('papers/index.json', import.meta.url), 'utf8')), read = p => JSON.parse(readFileSync(new URL(`papers/${p.id}.json`, import.meta.url), 'utf8'));
const every = index.flatMap(p => { const list = read(p); assert.equal(parseContent(list).questions.length, p.count, p.id); return list; });
assert.equal(new Set(every.map(x => x.id)).size, every.length);
// Every mock can be filled from the papers. Maths and reasoning are made, so only GK and English can run short.
const bank = index.filter(p => !p.job).flatMap(read);
for (const e of CENTRAL_EXAMS) for (const [name, , parts] of e.tests) for (const [subject, n] of parts)
  if (['General Knowledge', 'English'].includes(subject)) assert.ok(bank.filter(q => q.subject === subject && fitsExam(q, e)).length >= n, `${e.name} ${name} ${subject}`);
// Numbered mocks: 100 questions each, none in two mocks, the same subjects in each, and the same tests whatever the order of the papers.
const clerk = index.filter(p => p.exam === 'Last Grade Servants').flatMap(read), series = mockSeries(clerk), maths = series.map(m => m.filter(x => x.subject === 'Quantitative Aptitude').length);
assert.ok(series.length >= 9 && series.every(m => m.length === 100) && new Set(series.flat().map(x => x.id)).size === series.length * 100);
assert.ok(Math.max(...maths) - Math.min(...maths) <= 2, maths.join());
assert.deepEqual(mockSeries([...clerk].reverse()).map(m => new Set(m.map(x => x.question)).size), series.map(m => new Set(m.map(x => x.question)).size));
// Repeated questions: every id is real, and each group is from two or more papers.
const paperOf = id => id.replace(/-\d+$/, ''), repeats = JSON.parse(readFileSync(new URL('papers/repeats.json', import.meta.url), 'utf8')), ids = new Set(every.map(x => x.id));
for (const g of [...repeats.state, ...repeats.central, ...Object.values(repeats.jobs).flat()]) assert.ok(g.every(id => ids.has(id)) && new Set(g.map(paperOf)).size > 1, g[0]);
// Topics asked most.
const load = (file, names) => new Function(readFileSync(new URL(file, import.meta.url), 'utf8') + `return { ${names} };`)();
const { STATE_PATTERNS, CENTRAL_PATTERNS, patternOf, countPatterns } = load('patterns.js', 'STATE_PATTERNS, CENTRAL_PATTERNS, patternOf, countPatterns');
const about = (patterns, question) => patternOf(patterns, { id: 'upsc-x-1', question, options: ['a', 'b'], answer: 0 });
assert.deepEqual([about(STATE_PATTERNS, 'Who founded the Atmavidya Sangham?'), about(CENTRAL_PATTERNS, 'Who can introduce a Money Bill in the Lok Sabha?'), about(STATE_PATTERNS, 'He has written a letter.'), about(STATE_PATTERNS, 'വൈക്കം സത്യാഗ്രഹം നടന്ന വർഷം'), about(STATE_PATTERNS, 'ഏറ്റവും വലിയ ഗ്രഹം')],
  ['Kerala reformers', 'Parliament and law-making', '', 'Kerala struggles', 'Space']);
for (const [patterns, prefix] of [[STATE_PATTERNS, 'psc-'], [CENTRAL_PATTERNS, 'upsc-']]) for (const t of countPatterns(patterns, bank.filter(x => x.id.startsWith(prefix)))) assert.ok(t.questions.length, t.name);
// FEATURES.md must be updated together with the app.
const { LESSONS, ENGLISH_CARDS } = load('english.js', 'LESSONS, ENGLISH_CARDS'), { QUANT_FORMULAS, GROUPS, MAKERS, topicOf } = load('quant.js', 'QUANT_FORMULAS, GROUPS, MAKERS, topicOf');
const app = readFileSync(new URL('index.html', import.meta.url), 'utf8'), n = x => x.toLocaleString('en-US'), doc = readFileSync(new URL('FEATURES.md', import.meta.url), 'utf8');
const row = (name, list) => `| ${name} | ${list.length} | ${n(list.reduce((sum, x) => sum + x.count, 0))} |`;
const samples = kind => [...app.match(new RegExp(`  ${kind}: \\[\\n([\\s\\S]*?)\\n  \\]`))[1].matchAll(/^    \{ id:/gm)].length;
const types = Object.values(GROUPS).flat();
const again = new Set(repeats.state.flatMap(g => g.slice(1))), general = index.filter(x => x.id.startsWith('psc-') && !x.job), mocks = [...new Set(general.map(x => x.exam))].map(e => ['English', 'Malayalam'].reduce((sum, language) =>
  sum + mockSeries(general.filter(x => x.exam === e && (x.language || 'English') === language).flatMap(read).filter(x => !again.has(x.id))).length, 0)).filter(Boolean);
for (const say of [`${mocks.reduce((a, b) => a + b)} numbered tests for ${mocks.length} Kerala PSC exams`, row('Kerala PSC, general papers', index.filter(x => x.id.startsWith('psc-') && !x.job)), row('Kerala PSC, papers for one job', index.filter(x => x.job)), row('UPSC', index.filter(x => x.id.startsWith('upsc-'))),
  `| **Total** | **${index.length}** | **${n(every.length)}** |`, ...[...new Set(index.map(x => x.exam))].map(e => row(e.replace('UPSC ', ''), index.filter(x => x.exam === e))),
  `${LESSONS.length} lessons`, `${ENGLISH_CARDS.length + samples('flashcards')} flashcards`, `${QUANT_FORMULAS.length + samples('formulas')} formula and method cards`,
  `${types.length} types and ${Object.keys(MAKERS).length} kinds of question`, ...types.map(t => `| ${t.topic} | ${bank.filter(x => topicOf(x) === t.topic).length} |`),
  `${repeats.state.length} questions asked again`, `${repeats.central.length} points asked again`, `${Object.values(repeats.jobs).flat().length} questions asked again in job papers`, `${STATE_PATTERNS.length} topics`, `${CENTRAL_PATTERNS.length} topics`])
  assert.ok(doc.includes(say), `FEATURES.md is out of date. It should say: ${say}`);
// The scripts share one global scope in the browser, so a name used twice stops the app.
new Function(['quant.js', 'english.js', 'patterns.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n') + app.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('ok');
