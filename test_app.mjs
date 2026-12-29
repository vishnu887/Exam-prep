// Run: node test_app.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/\/\/ <pure>([\s\S]*?)\/\/ <\/pure>/)[1];
const { esc, nextStreak, liveStreak, scoreTest, parseContent, mergeById, inLanguage, CENTRAL_EXAMS, suitsCentral, gkTopic } =
  new Function(src + 'return { esc, nextStreak, liveStreak, scoreTest, parseContent, mergeById, inLanguage, CENTRAL_EXAMS, suitsCentral, gkTopic };')();

assert.equal(esc(`<a b="'">&`), '&#60;a b=&#34;&#39;&#34;&#62;&#38;');

const d = (m, day) => new Date(2026, m - 1, day, 23, 30);
let s = nextStreak({ count: 0, last: '' }, d(2, 28));
s = nextStreak(nextStreak(s, d(2, 28)), d(3, 1));
assert.deepEqual(s, { count: 2, last: '2026-03-01' });
assert.equal(liveStreak(s, d(3, 2)), 2);
assert.equal(liveStreak(s, d(3, 3)), 0);
assert.equal(nextStreak(s, d(3, 3)).count, 1);

const qs = [0, 1, 2, 3, 0].map(answer => ({ answer }));
const r = scoreTest(qs, [0, 1, 0, 0, null], 1 / 3);
assert.deepEqual([r.right, r.wrong, r.skipped, r.accuracy, r.score.toFixed(2)], [2, 2, 1, 50, '1.33']);
assert.equal(scoreTest(qs, [null, null, null, null, null], 0.25).accuracy, 0);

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
const bank = index.filter(p => !p.job).flatMap(read).filter(suitsCentral);
for (const e of CENTRAL_EXAMS) for (const [name, , parts] of e.tests) for (const [subject, n] of parts)
  if (['General Knowledge', 'English'].includes(subject)) assert.ok(bank.filter(q => q.subject === subject).length >= n, `${e.name} ${name} ${subject}`);
console.log('ok');
