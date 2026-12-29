// Run: node test_english.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { LESSONS, ENGLISH_CARDS, lessonOf, makeEnglish } =
  new Function(readFileSync(new URL('english.js', import.meta.url), 'utf8') + 'return { LESSONS, ENGLISH_CARDS, lessonOf, makeEnglish };')();

assert.equal(new Set(ENGLISH_CARDS.map(c => c.id)).size, ENGLISH_CARDS.length);
for (const c of ENGLISH_CARDS) assert.ok(c.front && c.back && !c.back.includes('|'), c.id);
// Two cards of one deck with the same answer would make a question with two right options.
const seen = new Set();
for (const c of ENGLISH_CARDS) { const k = c.type + c.back.toLowerCase(); assert.ok(!seen.has(k), k); seen.add(k); }
const decks = new Set(ENGLISH_CARDS.map(c => c.type));
for (const l of LESSONS) {
  assert.ok(l.rules.length >= 3, l.topic);
  for (const p of l.pairs) { const [w, r, extra] = p.split(' | '); assert.ok(w && r && w !== r && !extra, p); }
  for (const d of [l.deck, l.deck2]) assert.ok(!d || decks.has(d), d);
  const made = makeEnglish(l.topic, 99, ENGLISH_CARDS);
  assert.ok(made.length >= 4, l.topic);
  for (const q of made) { assert.equal(new Set(q.options).size, 4, q.id); assert.ok(q.options[q.answer]); }
}
assert.equal(new Set(makeEnglish('', 999, ENGLISH_CARDS).map(q => q.id)).size, makeEnglish('', 999, ENGLISH_CARDS).length);
const is = question => lessonOf({ subject: 'English', question });
assert.deepEqual([is('Change into passive voice: He reads.'), is('She sings well, ______ ?'), is('Choose the correctly spelt word.'), is('If I ____ a bird'), lessonOf({ subject: 'Computer', question: 'passive voice' })],
  ['Active and passive voice', 'Question tags', 'Spelling', 'If sentences', undefined]);
console.log('ok');
