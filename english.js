'use strict';
/* English lessons and flashcards. Tested by test_english.mjs.
   re: finds real paper questions on the lesson (the first match wins). pairs: 'wrong sentence | right sentence'. deck: its flashcards. */
const LESSONS = [
  { topic: 'Reported speech', re: /^(?!.*passive).*(indirect|reported speech|said to|“where is the bus stand|asked raji|“call the police)/is, rules: [
    'Move the verb one step back: am/is → was, are → were, will → would, can → could, have/has → had, did → had done.',
    'Change the time words: now → then, today → that day, tomorrow → the next day, yesterday → the day before, ago → before, here → there, this → that.',
    'Question with yes or no: asked + if/whether. Question with who, what, where: asked + the same word. Then use normal order: subject before verb, and no question mark.',
    'Order or request: told, asked, ordered or requested + person + to + verb. Negative: not to + verb.',
    'If the reporting verb is present (says), or it is a fact that is always true, the tense stays the same.'],
    pairs: ['He said that he is busy then. | He said that he was busy then.', 'She asked me where was the station. | She asked me where the station was.', 'He asked that if I was ready. | He asked if I was ready.', 'She told that she was tired. | She said that she was tired.', 'The teacher told us to not talk. | The teacher told us not to talk.', 'Rani said that she visited Mumbai last week before. | Rani said that she had visited Mumbai the week before.'] },
  { topic: 'Active and passive voice', re: /passive|active voice/i, rules: [
    'Passive = form of "be" + third form (V3). The object comes first.',
    'writes → is written · is writing → is being written · wrote → was written · was writing → was being written · has written → has been written · will write → will be written · can write → can be written.',
    'Order: "Close the window" → "Let the window be closed." With "please": "You are requested to…"',
    'Question: "Did she hide it?" → "Was it hidden by her?" · "Who wrote it?" → "By whom was it written?"',
    'After see, hear and make, the passive takes "to": "They made him wait" → "He was made to wait."',
    'Verbs with no object (sleep, arrive, happen, die) have no passive.'],
    pairs: ['The letter was wrote by her. | The letter was written by her.', 'The bridge is building now. | The bridge is being built now.', 'He was made wait for an hour. | He was made to wait for an hour.', 'The accident was happened at night. | The accident happened at night.', 'The work has completed by them. | The work has been completed by them.', 'By who was the window broken? | By whom was the window broken?'] },
  { topic: 'Question tags', re: /question tag|suitable tag|appropriate tag|[,.] ?[_–—]{3,} ?\?|\btag\b/i, rules: [
    'Positive sentence → negative tag. Negative sentence → positive tag. "She sings well, doesn’t she?" · "You don’t live here, do you?"',
    'Repeat the helping verb. If there is none, use do, does or did.',
    'Never, hardly, rarely, seldom, few and little are negative: "He hardly speaks, does he?" But "a few" and "a little" are positive.',
    'I am → aren’t I? · Let us → shall we? · Orders → will you? (after "Don’t", always "will you?")',
    'Everyone, somebody, nobody → they. Nothing, everything, this, that → it. There is → isn’t there?'],
    pairs: ['I am late, amn’t I? | I am late, aren’t I?', 'Let us go home, will we? | Let us go home, shall we?', 'She never tells lies, doesn’t she? | She never tells lies, does she?', 'He broke the glass, hasn’t he? | He broke the glass, didn’t he?', 'Nobody called, did he? | Nobody called, did they?', 'Few people knew it, didn’t they? | Few people knew it, did they?'] },
  { topic: 'If sentences', re: /^(?!.*(phrasal|idiom|proverb|figurative)).*(\bif (i|you|it|he|she|they|we|a person) (had|were|did|knew|rained|come|came|_|–|—)|had she|had he|conditional|if i had|if i ?[_–—]|if i ___)/is, rules: [
    'Possible: If + present, will + verb. "If it rains, we will stay."',
    'Imaginary now: If + past, would + verb. Use "were" with every subject. "If I were you, I would go."',
    'Past, too late: If + had + V3, would have + V3. "If you had studied, you would have passed."',
    '"Had she studied" means "If she had studied". Do not add "if" as well.',
    'Never put will or would in the "if" part. "Unless" already means "if not".'],
    pairs: ['If I was a bird, I would fly. | If I were a bird, I would fly.', 'If you will work hard, you will pass. | If you work hard, you will pass.', 'If he had come, I would help him. | If he had come, I would have helped him.', 'Unless you do not hurry, you will miss the bus. | Unless you hurry, you will miss the bus.', 'If she would have asked, I would have told her. | If she had asked, I would have told her.'] },
  { topic: 'Articles', re: /article|\bplay(s|ing)? _+ (chess|cricket|football|the)|_+ sugar to bake|uses “the”|[_—]+ european man|__ chess/i, rules: [
    'Go by the sound, not the letter: an hour, an MLA, an honest man; a university, a European, a one-rupee coin, a ewe.',
    'Use "the" for the only one (the sun), a second mention, superlatives (the best), rivers, seas, mountain ranges, newspapers and musical instruments.',
    'No article before games, meals, languages, most countries, or things spoken of in general: "play chess", "speak English".',
    'No article for hospital, school or prison when used for its purpose: "He is in hospital" (as a patient).',
    '"A little" and "a few" mean some. "Little" and "few" mean almost none.'],
    pairs: ['He waited for a hour. | He waited for an hour.', 'She is an university student. | She is a university student.', 'He plays the chess well. | He plays chess well.', 'Ganga is a sacred river. | The Ganga is a sacred river.', 'He is best player in the team. | He is the best player in the team.', 'My father is a MLA. | My father is an MLA.'] },
  { topic: 'Subject and verb agreement', re: /agree(s|ment)?\b|each of|neither .* nor|either .* or|as well as|(drugs and liquor|honour and glory|every man|seventy kilograms|seven hundred|every member|furniture|spectacles|knowledge)|correct form of “be”/i, rules: [
    'Each, every, either, neither, everyone, nobody, one of → singular verb. "Each of the boys has a book."',
    'Either…or, neither…nor, not only…but also: the verb agrees with the nearer subject. "Neither he nor his friends are here."',
    'As well as, along with, together with: the verb agrees with the first subject. "The teacher, as well as the students, is here."',
    'Money, distance, weight and time as one amount → singular. "Seventy kilograms is too much."',
    'News, furniture, luggage, advice, information, mathematics → singular. Scissors, spectacles, trousers, police, cattle → plural.',
    '"A number of" → plural. "The number of" → singular.'],
    pairs: ['Each of the boys have a pen. | Each of the boys has a pen.', 'Neither of the answers are correct. | Neither of the answers is correct.', 'One of my friend are a teacher. | One of my friends is a teacher.', 'The furniture were brought from Italy. | The furniture was brought from Italy.', 'Ten kilometres are a long walk. | Ten kilometres is a long walk.', 'My spectacles is broken. | My spectacles are broken.', 'The captain, as well as the players, were happy. | The captain, as well as the players, was happy.', 'The number of accidents are rising. | The number of accidents is rising.'] },
  { topic: 'Phrasal verbs', deck: 'Phrasal Verbs', re: /phrasal verb|put off|combine a word from|could not _+ beating|called at|_+ the position of a manager|thieves _+|brave fight|collector _+ the strike/i, rules: [
    'A phrasal verb is a verb with a small word (up, off, out) that gives it a new meaning: put + off = postpone.',
    'Learn them by the verb. Put: put off (postpone), put out (a fire), put up with (tolerate), put forward (suggest).',
    'Call: call off (cancel), call on (visit a person), call at (visit a place), call for (need).',
    'Look: look after (take care of), look into (investigate), look down on (despise), look forward to (wait with pleasure).',
    'After "look forward to" use the -ing form: "I look forward to meeting you."'],
    pairs: ['I look forward to meet you. | I look forward to meeting you.', 'I cannot put up his behaviour. | I cannot put up with his behaviour.', 'The meeting was called of. | The meeting was called off.', 'The plane took of on time. | The plane took off on time.', 'The police are looking onto the matter. | The police are looking into the matter.'] },
  { topic: 'Prepositions', re: /preposition|\bfond _|\bcoming _+ an aeroplane|commended|prevented _|good at|count _+ your|elder _|delhi _+ 2015|he sat _/i, rules: [
    'Time: at 5 o’clock, on Monday, on 15 August, in July, in 2024, at night, in the morning.',
    'Place: at a point, on a surface, in a closed space or a big city.',
    'Since + starting point (since 2015). For + length of time (for ten years).',
    'Fixed pairs: good at, fond of, afraid of, interested in, married to, different from, prevent from, insist on, depend on, consist of, accused of, congratulate on.',
    'Senior, junior, elder, superior, inferior, prefer take "to", not "than".',
    'By bus, by train, by air; but on foot. Beside = next to. Besides = in addition to. Between two, among many.',
    'Discuss, enter, reach, resemble, order and marry take no preposition.'],
    pairs: ['I have lived here since ten years. | I have lived here for ten years.', 'He is senior than me. | He is senior to me.', 'We discussed about the plan. | We discussed the plan.', 'She is good in maths. | She is good at maths.', 'He insisted to pay the bill. | He insisted on paying the bill.', 'She is married with a doctor. | She is married to a doctor.', 'I prefer tea than coffee. | I prefer tea to coffee.', 'He goes to office by foot. | He goes to office on foot.'] },
  { topic: 'Comparing: better and best', re: /comparison|comparative|superlative|tallest|elder|_+ boy in his class|no other|\bas _|crept along|martin ate/i, rules: [
    'Two things: -er or more + than. Three or more: the + -est or most.',
    'Same level: as + plain word + as. "This watch is not as good as that."',
    'Good, better, best · bad, worse, worst · little, less, least · much/many, more, most · far, farther, farthest.',
    'Never use two at once: not "more better", not "most tallest".',
    'Elder and eldest are for family members. Older and oldest are for all people and things.',
    'Three ways to say it: "She is the tallest girl" = "She is taller than any other girl" = "No other girl is as tall as she is."'],
    pairs: ['This road is more better than that one. | This road is better than that one.', 'He is taller than any boy in his class. | He is taller than any other boy in his class.', 'She is the more intelligent of all. | She is the most intelligent of all.', 'Which is the best, tea or coffee? | Which is better, tea or coffee?', 'No other boy in the class is so taller as Ravi. | No other boy in the class is as tall as Ravi.', 'Iron is the more useful of all metals. | Iron is the most useful of all metals.'] },
  { topic: 'Joining words in pairs', re: /no sooner|hardly had|scarcely|both…and|kayaking|neither smart|rewrite the sentence using hardly|conjunction|identify the correct sentence :$/i, rules: [
    'No sooner … than. Hardly or scarcely … when. "No sooner did I sit than the bell rang."',
    'After no sooner, hardly and scarcely at the start, the helping verb comes before the subject: "Hardly had he sat…"',
    'Both … and, either … or, neither … nor, not only … but also, whether … or, so … that, such … that.',
    'Although and though do not take "but". Because does not take "so".',
    '"Lest" is already negative. Follow it with "should", never "not".'],
    pairs: ['No sooner did he arrive when it rained. | No sooner did he arrive than it rained.', 'Hardly had I slept than the phone rang. | Hardly had I slept when the phone rang.', 'Although he is poor, but he is honest. | Although he is poor, he is honest.', 'Run fast lest you should not miss the bus. | Run fast lest you should miss the bus.', 'He is neither rich or famous. | He is neither rich nor famous.', 'Both Ravi as well as Anu came. | Both Ravi and Anu came.'] },
  { topic: 'Gerunds, infinitives and modals', re: /gerund|infinitive|would rather|modal|avoided|yielding/i, rules: [
    'Verb + ing after: enjoy, avoid, finish, mind, stop, suggest, practise, keep, deny, risk, and after every preposition.',
    'To + verb after: want, hope, decide, agree, refuse, promise, plan, learn, offer.',
    'Plain verb after: can, must, should, let, make, had better, would rather.',
    '"Would rather" + another person takes the past: "I would rather you did not smoke."',
    '"It is time" also takes the past: "It is time we left."'],
    pairs: ['She enjoys to swim. | She enjoys swimming.', 'He avoided to answer me. | He avoided answering me.', 'You had better to go now. | You had better go now.', 'I would rather you do not smoke here. | I would rather you did not smoke here.', 'He must to finish the work. | He must finish the work.', 'He made me to cry. | He made me cry.'] },
  { topic: 'Pronouns', re: /pronoun|passenger _+ travelled|each of the boys must/i, rules: [
    'After a preposition or a verb use me, him, her, us, them: "between you and me".',
    'Who is for a person doing the action, whom for the person receiving it, whose for owning, which for things.',
    'Each, everyone and anybody go with his or her in exam answers: "Each of the boys must bring his own lunch."',
    'Its = belonging to it. It’s = it is.',
    '"One" goes with "one’s": "One should do one’s duty."',
    'Use -self words only when the same person is meant: "He hurt himself."'],
    pairs: ['This is between you and I. | This is between you and me.', 'The man which called you is here. | The man who called you is here.', 'The dog wagged it’s tail. | The dog wagged its tail.', 'One should love his country. | One should love one’s country.', 'He absented from class. | He absented himself from class.', 'The boy who’s bag was lost is crying. | The boy whose bag was lost is crying.'] },
  { topic: 'Few, little, much and many', re: /no less than|fewer|a little|\blittle patience|a few/i, rules: [
    'Things you count: many, few, a few, fewer, a number of. Things you cannot count: much, little, a little, less, a great deal of.',
    '"No fewer than fifty packets" (count), but "no less than five kilometres" (amount).',
    'Few = almost none. A few = some. The few = the small number that there are.',
    'Some is for positive sentences, any for negatives and questions.'],
    pairs: ['There are less students today. | There are fewer students today.', 'He has much friends. | He has many friends.', 'There are no less than fifty packets in the box. | There are no fewer than fifty packets in the box.', 'I do not have some money. | I do not have any money.', 'She drank few water. | She drank a little water.'] },
  { topic: 'Tenses', re: /tense|form of the verb|correct verb form|by the time|speaking for ten minutes|since 10|for twenty years|letter a week ago|participle|_+ his own piano|guests arrive|had been|where _+ we going|\(attend\)|proper use of the verb|_+ to a movie/i, rules: [
    'Habit or fact: present simple (he goes). Now: is going.',
    'Finished time (yesterday, last week, ago, in 2020): past simple (went), never has or have.',
    'Past linked to now (just, already, yet, ever): has or have + V3.',
    'Started before and still going on, with since or for: has been + -ing. "He has been writing for two hours."',
    'Two past actions: the earlier one takes had + V3. "The train had left before we reached."',
    'By a future time: will have + V3. "By the time the guests arrive, we will have decorated the hall."',
    'Know, love, own, belong, understand do not take -ing.'],
    pairs: ['I have seen him yesterday. | I saw him yesterday.', 'He is working here since 2015. | He has been working here since 2015.', 'I am knowing the answer. | I know the answer.', 'The train has left before we reached. | The train had left before we reached.', 'She did not went to school. | She did not go to school.', 'When it will rain, we will go in. | When it rains, we will go in.'] },
  { topic: 'Collective nouns', deck: 'Collective Nouns', re: /collective noun|a _+ of (dogs|lions|m)|_+ of paper/i, rules: [
    'One word for a group: a pride of lions, a pack of dogs, a troop of monkeys, a flock of sheep or birds, a swarm of bees.',
    'Things: a bunch of keys, a quiver of arrows, a ream of paper, a fleet of ships, a bouquet of flowers.',
    'The verb is singular when the group acts as one: "The team is ready."'],
    pairs: ['A herd of bees attacked us. | A swarm of bees attacked us.', 'A flock of lions is resting. | A pride of lions is resting.', 'She gave me a fleet of flowers. | She gave me a bouquet of flowers.', 'A bunch of ships left the port. | A fleet of ships left the port.'] },
  { topic: 'Plurals and gender', deck: 'Plurals', re: /plural|gender|gander/i, rules: [
    'Greek and Latin words: crisis → crises, stimulus → stimuli, phenomenon → phenomena, datum → data, appendix → appendices.',
    'Compound words: change the main word. Daughters-in-law, passers-by, commanders-in-chief.',
    'Same in both: sheep, deer, series, species, aircraft.',
    'Animal pairs (male, female): boar–sow, gander–goose, stallion–mare, ram–ewe, buck–doe, drake–duck, fox–vixen, bull–cow.'],
    pairs: ['I have two brother-in-laws. | I have two brothers-in-law.', 'These crisis are serious. | These crises are serious.', 'This phenomena is rare. | This phenomenon is rare.', 'We saw many sheeps. | We saw many sheep.', 'The scenery here are beautiful. | The scenery here is beautiful.'] },
  { topic: 'Spelling', deck: 'Spelling', re: /spel[lt]|misspelt|wrongly/i, rules: [
    'Double letters are the usual trap: accommodate (cc, mm), occasion (cc, one s), committee (mm, tt, ee), necessary (one c, ss), embarrass (rr, ss).',
    'i before e, except after c: believe, receive. Exceptions: seize, weird, neighbour.',
    'Often asked: entrepreneur, manoeuvre, haemorrhage, acquaintance, discrepancy, souvenir, memento, twelfth, phoenix.',
    'British spelling in PSC papers: colour, centre, omelette, programme, travelled.'],
    pairs: ['The hotel can accomodate fifty guests. | The hotel can accommodate fifty guests.', 'It was a special ocassion. | It was a special occasion.', 'She is a famous entreprenuer. | She is a famous entrepreneur.', 'I did not recieve your letter. | I did not receive your letter.', 'It is not neccessary to wait. | It is not necessary to wait.'] },
  { topic: 'Idioms', deck: 'Idioms & Phrases', re: /idiom|figurative|magazine has been|proverb|cloud nine|coining|bandwagon/i, rules: [
    'The meaning is not the meaning of the words. Do not choose the option that explains the words one by one.',
    'Animals and body parts are common: bell the cat, let the cat out of the bag, a wild goose chase, cold feet.',
    'Learn 5 a day from the cards. The same ones come back: spill the beans, on cloud nine, burn the midnight oil.'],
    pairs: ['It was raining cats and cows. | It was raining cats and dogs.', 'He let the dog out of the bag. | He let the cat out of the bag.', 'She was on cloud ten after the result. | She was on cloud nine after the result.'] },
  { topic: 'Synonyms and antonyms', deck: 'Synonyms', deck2: 'Antonyms', re: /synonym|antonym|opposite|not a synonym/i, rules: [
    'Synonym = same meaning. Antonym = opposite. Underline which one is asked; both are usually in the options.',
    'Use the beginning: bene- good, mal- bad, in-/im-/un-/dis- not, ante- before, anti- against.',
    'Not sure? Put each option into a sentence in place of the word.'], pairs: [] },
  { topic: 'One word for many', deck: 'One-Word Substitution', re: /one.word|give one word|cannot be defeated|both hands|word for the/i, rules: [
    '-cide = killing (homicide, genocide). -phobia = fear (claustrophobia). -logy = study (geology). -cracy = rule (democracy).',
    'omni- = all (omnipotent, omniscient). -vorous = eating (carnivorous, omnivorous).',
    'in-/im-/il- = cannot be: invincible (defeated), illegible (read), inaudible (heard), incorrigible (corrected).'], pairs: [] },
  { topic: 'Confusing words', deck: 'Confusing Words', re: /_+ all citizens|time to _+ to new|showered _|complement/i, rules: [
    'Affect is the action, effect is the result: "Rain affects crops. The effect was bad."',
    'Adapt = change to suit. Adopt = take as your own. Adept = skilled.',
    'Complement = complete. Compliment = praise. Principal = head. Principle = rule.',
    'Loose = not tight. Lose = fail to keep. Advice is the noun, advise the verb.'],
    pairs: ['The new law will effect everyone. | The new law will affect everyone.', 'He gave me a good advise. | He gave me good advice.', 'I do not want to loose my job. | I do not want to lose my job.', 'She paid me a nice complement. | She paid me a nice compliment.', 'It took time to adopt to the weather. | It took time to adapt to the weather.'] },
  { topic: 'Foreign words', deck: 'Foreign Words', re: /foreign|sine die|alma mater|vous pla|apartheid/i, rules: [
    'These come from Latin and French and are used in offices and courts.',
    'Sine die = with no date fixed. Ad hoc = for this purpose only. Prima facie = at first sight. Status quo = as things are now.',
    'RSVP is short for "Répondez s’il vous plaît", which means "please reply".'], pairs: [] },
  { topic: 'Prefixes, parts of speech and corrections', re: /prefix|suffix|adverb|adjective|compound word|capital|jumbled|correct (the )?sentence|grammatically|is wrong|correct sentence|sentence with|noun/i, rules: [
    'Prefix = before the word: extra- (beyond), mis- (wrongly), re- (again), pre- (before), en- (make): enable, enlarge.',
    'Adjective describes a noun (a clever boy). Adverb describes a verb, an adjective or another adverb (runs fast, very tall).',
    'Adverbs of frequency (always, never, often) come before the main verb and after "be".',
    'Order of describing words: opinion, size, age, shape, colour, origin, material: "a beautiful old Indian wooden box".',
    'In correction questions check in this order: verb with subject, tense, preposition, article, spelling.'],
    pairs: ['He speaks English good. | He speaks English well.', 'She sings very sweet. | She sings very sweetly.', 'Never I have seen it. | I have never seen it.', 'He gave me many advices. | He gave me a lot of advice.', 'She returned back yesterday. | She returned yesterday.', 'He is a coward man. | He is a cowardly man.'] }
];
const lessonOf = q => q.subject === 'English' ? LESSONS.find(l => l.re.test(q.question))?.topic : undefined;

// type: 'front | back' lines
const DECKS = {
  'One-Word Substitution': `One who can use both hands equally well | Ambidextrous
One who cannot be defeated | Invincible
One who looks at the bright side of things | Optimist
One who looks at the dark side of things | Pessimist
One who loves and helps mankind | Philanthropist
One who hates mankind | Misanthrope
One who eats human flesh | Cannibal
One who collects stamps | Philatelist
One who collects coins | Numismatist
One who knows everything | Omniscient
One who is all-powerful | Omnipotent
One who is present everywhere | Omnipresent
One who speaks many languages | Polyglot
One who is new to a job or trade | Novice
One who leaves his country to settle in another | Emigrant
One who does not drink alcohol | Teetotaller
One who cannot pay his debts | Insolvent
One who talks in sleep | Somniloquist
A speech made without preparation | Extempore
A life story written by the person himself | Autobiography
A life story written by another person | Biography
A disease that spreads by touch | Contagious
A disease that ends in death | Fatal
A child whose parents are dead | Orphan
A woman whose husband is dead | Widow
A man whose wife is dead | Widower
A place where birds are kept | Aviary
A place where bees are kept | Apiary
A place where coins are made | Mint
A place where dead bodies are kept | Mortuary
A place for the care of orphans | Orphanage
Handwriting that cannot be read | Illegible
A sound that cannot be heard | Inaudible
Something that catches fire easily | Inflammable
Something no longer in use | Obsolete
A person who cannot be corrected | Incorrigible
Killing of a human being | Homicide
Killing of a whole race or people | Genocide
Killing of oneself | Suicide
Government by one person with full power | Autocracy
Government by officials | Bureaucracy
Government by a few rich people | Plutocracy
Fear of closed spaces | Claustrophobia
Fear of water | Hydrophobia
Fear of heights | Acrophobia
Extreme fear of ghosts | Phasmophobia
Animals that live on land and in water | Amphibians
A plant-eating animal | Herbivore
A first public appearance | Debut
The study of ancient remains | Archaeology
A list of books or writings on a subject | Bibliography
A remedy for all diseases | Panacea`,
  'Idioms & Phrases': `To spill the beans | To reveal a secret
To be on cloud nine | To be very happy
To bell the cat | To take on a risky task for others
A red-letter day | A very important day
To break the ice | To start a conversation and make people relaxed
To beat around the bush | To avoid the main point
To hit the nail on the head | To say or do exactly the right thing
To hit the roof | To become very angry
At sixes and sevens | In confusion
A blessing in disguise | Something bad that turns out good
To bite the bullet | To face something unpleasant with courage
To jump on the bandwagon | To join others in doing something popular
In a nutshell | In very few words
At one’s fingers’ ends | Known thoroughly
Bark up the wrong tree | To blame or follow the wrong person or idea
To coin money | To earn a lot quickly
Once in a blue moon | Very rarely
A piece of cake | A very easy task
To turn over a new leaf | To change for the better
To pull one’s leg | To joke with or tease someone
To leave no stone unturned | To try every possible way
A wild goose chase | A useless search
To burn one’s fingers | To suffer from one’s own rash act
To cry over spilt milk | To regret what cannot be changed
To add fuel to the fire | To make a bad situation worse
A bolt from the blue | A sudden, unexpected event
To bury the hatchet | To make peace
By hook or by crook | By any means, fair or unfair
To face the music | To accept the results of one’s mistakes
To get cold feet | To become too afraid to act
To give someone the cold shoulder | To ignore someone
A hard nut to crack | A difficult problem
To have an axe to grind | To have a selfish reason
To kill two birds with one stone | To get two results with one action
To make both ends meet | To live within one’s income
To read between the lines | To find the hidden meaning
To smell a rat | To suspect something is wrong
The lion’s share | The biggest part
A black sheep | A person who brings shame to the family
Crocodile tears | False sorrow
To throw in the towel | To give up
Under the weather | Slightly ill
With a high hand | In a proud and unfair way
The apple of one’s eye | A person loved very much`,
  'Synonyms': `Synonym of "Loquacious" | Talkative
Synonym of "Betray" | Deceive
Synonym of "Eloquent" | Fluent
Synonym of "Perseverance" | Persistence
Synonym of "Ebullient" | Enthusiastic
Synonym of "Mundane" | Ordinary
Synonym of "Isolated" | Secluded
Synonym of "Succumb" | Yield
Synonym of "Damp" | Moist
Synonym of "Immobilize" | Paralyse
Synonym of "Abandon" | Forsake
Synonym of "Brief" | Short
Synonym of "Commence" | Begin
Synonym of "Conceal" | Hide
Synonym of "Courageous" | Brave
Synonym of "Enormous" | Huge
Synonym of "Feeble" | Weak
Synonym of "Genuine" | Real
Synonym of "Hazard" | Danger
Synonym of "Imitate" | Copy
Synonym of "Lucid" | Clear
Synonym of "Obstinate" | Stubborn
Synonym of "Prudent" | Wise
Synonym of "Rapid" | Quick
Synonym of "Scarce" | Rare
Synonym of "Sorrow" | Grief
Synonym of "Tranquil" | Peaceful
Synonym of "Vacant" | Empty
Synonym of "Wrath" | Anger
Synonym of "Zeal" | Eagerness
Synonym of "Adequate" | Sufficient
Synonym of "Annual" | Yearly
Synonym of "Barren" | Infertile
Synonym of "Diminish" | Lessen
Synonym of "Fatigue" | Tiredness
Synonym of "Novel" | New
Synonym of "Reluctant" | Unwilling
Synonym of "Vigilant" | Watchful`,
  'Antonyms': `Antonym of "Ancient" | Modern
Antonym of "Taciturn" | Talkative
Antonym of "Thrifty" | Extravagant
Antonym of "Repudiate" | Accept
Antonym of "Contaminate" | Purify
Antonym of "Obfuscate" | Clarify
Antonym of "Dusk" | Dawn
Antonym of "Stubborn" | Flexible
Antonym of "Kindle" | Extinguish
Antonym of "Abundant" | Scarce
Antonym of "Artificial" | Natural
Antonym of "Ascend" | Descend
Antonym of "Bold" | Timid
Antonym of "Captivity" | Freedom
Antonym of "Condemn" | Praise
Antonym of "Expand" | Contract
Antonym of "Export" | Import
Antonym of "Guilty" | Innocent
Antonym of "Hostile" | Friendly
Antonym of "Humble" | Proud
Antonym of "Knowledge" | Ignorance
Antonym of "Liability" | Asset
Antonym of "Maximum" | Minimum
Antonym of "Merciful" | Cruel
Antonym of "Permanent" | Temporary
Antonym of "Prosperity" | Adversity
Antonym of "Rural" | Urban
Antonym of "Shallow" | Deep
Antonym of "Superior" | Inferior
Antonym of "Vague" | Definite
Antonym of "Victory" | Defeat
Antonym of "Voluntary" | Compulsory
Antonym of "Zenith" | Nadir`,
  'Phrasal Verbs': `Put off | Postpone
Put out | Extinguish
Put up with | Tolerate
Put forward | Suggest an idea
Call off | Cancel
Call on | Visit a person
Look after | Take care of
Look into | Investigate
Look down on | Despise
Look up to | Respect
Give up | Stop trying
Give in | Surrender
Break into | Enter a building by force
Break down | Stop working
Break out | Start suddenly, as a war or a fire does
Blow over | Pass away without harm
Bring up | Raise a child
Bring about | Cause to happen
Carry on | Continue
Carry out | Do or complete a task
Come across | Find by chance
Get over | Recover from
Get along with | Have a friendly relationship with
Hand in | Submit
Keep from | Stop oneself or another from doing
Make out | Understand with difficulty
Make up for | Compensate
Run out of | Have none left
Set out | Begin a journey
Set up | Establish
Take after | Resemble a parent
Take off | Leave the ground
Take up | Begin a new job or hobby
Turn down | Refuse
Turn up | Arrive`,
  'Collective Nouns': `A ___ of lions | Pride
A ___ of wolves | Pack
A ___ of monkeys | Troop
A ___ of sheep | Flock
A ___ of bees | Swarm
A ___ of cattle | Herd
A ___ of fish | Shoal
A ___ of puppies | Litter
A ___ of arrows | Quiver
A ___ of paper | Ream
A ___ of ships | Fleet
A ___ of flowers | Bouquet
A ___ of stars | Galaxy
A ___ of sailors | Crew
A ___ of thieves | Gang
A ___ of judges | Bench
A ___ of players | Team
A ___ of singers in a church | Choir
A ___ of mountains | Range
A ___ of stairs | Flight`,
  'Plurals': `Plural of "crisis" | Crises
Plural of "stimulus" | Stimuli
Plural of "appendix" (in a book) | Appendices
Plural of "goose" | Geese
Plural of "phenomenon" | Phenomena
Plural of "criterion" | Criteria
Plural of "daughter-in-law" | Daughters-in-law
Plural of "passer-by" | Passers-by
Plural of "ox" | Oxen
Plural of "louse" | Lice
Plural of "datum" | Data
Plural of "radius" | Radii
Plural of "thesis" | Theses
Plural of "sheep" | Sheep
Plural of "thief" | Thieves
Plural of "medium" (of news) | Media
Plural of "bacterium" | Bacteria
Plural of "roof" | Roofs`,
  'Confusing Words': `To influence or change something | Affect
A result | Effect
To change so as to suit something | Adapt
To take as one’s own | Adopt
Praise | Compliment
Something that completes | Complement
A rule or belief | Principle
The head of a college | Principal
Opinion given to help (noun) | Advice
To give an opinion to help (verb) | Advise
Not tight | Loose
To fail to keep | Lose
Next to | Beside
In addition to | Besides
Paper, pens and envelopes | Stationery
Not moving | Stationary
The place of a building | Site
Something seen | Sight
To say something is not true | Deny
To steal by force from a person | Rob
Lawful | Legal
Trustworthy and faithful | Loyal
Clever at inventing | Ingenious
Simple and honest | Ingenuous`,
  'Foreign Words': `Sine die | With no date fixed
Alma mater | The school or college where one studied
Ad hoc | For this purpose only
Prima facie | At first sight
Status quo | The present state of things
Bona fide | Genuine, in good faith
De facto | In fact, though not by law
De jure | By law
Ex officio | Because of the post held
In camera | In private, not in open court
Modus operandi | Way of working
Per capita | For each person
Pro rata | In proportion
Quid pro quo | Something given in return
Vice versa | The other way round
Viva voce | An oral examination
Mala fide | In bad faith
Inter alia | Among other things
Coup d’état | Sudden seizure of power
Faux pas | An embarrassing social mistake
Tête-à-tête | A private talk between two people
Vis-à-vis | In relation to
Apartheid | Racial separation once enforced in South Africa
Répondez s’il vous plaît (RSVP) | Please reply`,
  'Spelling': `ac…date: to have room for | Accommodate
ac…tance: a person you know a little | Acquaintance
al…te: to change by turns | Alternate
be…ing: the start | Beginning
cal…ar: a chart of dates | Calendar
com…ee: a group chosen for a task | Committee
con…ous: awake and aware | Conscious
dis…cy: a difference between two things | Discrepancy
em…ss: to make someone feel ashamed | Embarrass
ent…eur: a person who starts a business | Entrepreneur
go…ment: the people who rule a country | Government
gu…tee: a promise about quality | Guarantee
hae…age: heavy bleeding | Haemorrhage
lie…ant: an army officer | Lieutenant
mai…nce: keeping in good condition | Maintenance
man…re: a skilful movement | Manoeuvre
mem…o: an object kept to remember | Memento
mis…ous: playful and naughty | Mischievous
nec…ry: needed | Necessary
oc…on: a special time or event | Occasion
om…te: a dish of beaten eggs | Omelette
ph…ix: a bird that rises from its ashes | Phoenix
priv…ge: a special right | Privilege
pro…ation: way of saying a word | Pronunciation
que…aire: a list of questions | Questionnaire
re…mend: to suggest as good | Recommend
rh…hm: a regular beat | Rhythm
sep…te: apart | Separate
sou…ir: a thing kept from a trip | Souvenir
tw…th: number 12 in order | Twelfth`
};
const ENGLISH_CARDS = Object.entries(DECKS).flatMap(([type, text]) => text.split('\n').map(line => {
  const [front, back] = line.split(' | ');
  return { id: `e-${type}-${front}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), type, front, back };
}));

const shuffleWords = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const englishQuestion = (topic, question, right, wrong, explanation) => {
  const options = shuffleWords([right, ...wrong]);
  return { id: `drill-en-${topic}-${question}-${right}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), exam: 'English drill', year: topic, subject: 'English', question, options, answer: options.indexOf(right), explanation };
};
const PAIRS_OF = l => l.pairs.map(p => p.split(' | '));
const WRONG = LESSONS.flatMap(l => PAIRS_OF(l).map(p => p[0]));
// Every wrong sentence of any lesson is wrong, so any three of them can sit beside a right one.
const sentenceQuestion = (l, [wrong, right]) => englishQuestion(l.topic, 'Choose the correct sentence.', right, [wrong, ...shuffleWords(WRONG.filter(w => w !== wrong)).slice(0, 2)], `Not "${wrong}"`);
// Common slips: one letter of a pair missing, a single letter doubled, one of two vowels missing, a and e mixed up, or two vowels changed over.
const misspell = w => {
  const slips = [/([a-z])\1/g, m => m[0], /(?<=[aeiou])[cmnlrst](?=[aeiou])/g, m => m + m, /[aeiou](?=[aeiou])/g, () => '', /(?<=[^aeiou])[ae](?=[^aeiou])/g, m => m === 'a' ? 'e' : 'a', /([aeiou])(?!\1)[aeiou]/g, m => m[1] + m[0], /(?<=[^aeiou])[iy](?=[^aeiou])/g, m => m === 'i' ? 'e' : 'i', /(?<=[a-z])h(?=[^aeiou])|s(?=ci)|c(?=io)|f(?=th)|n(?=m)|l(?=f)/g, () => ''];
  const made = new Set();
  for (let i = 0; i < slips.length; i += 2) for (const m of w.toLowerCase().matchAll(slips[i])) if (m.index) made.add(w.slice(0, m.index) + slips[i + 1](m[0]) + w.slice(m.index + m[0].length));
  for (const x of [w, 'Hemorrhage', 'Phenix']) made.delete(x);   // the last two are right in American English
  return shuffleWords([...made]);
};
const cardQuestion = (cards, c) => {
  if (c.type === 'Spelling') return englishQuestion(c.type, `Choose the correct spelling.\n${c.front.split(': ')[1] || c.front}`, c.back, misspell(c.back).slice(0, 3), c.back);
  const others = [...new Set(cards.filter(x => x.type === c.type && !x.back.includes(c.back) && !c.back.includes(x.back)).map(x => x.back))];
  return others.length < 3 ? null : englishQuestion(c.type, `${c.type}\n${c.front}`, c.back, shuffleWords(others).slice(0, 3), `${c.front}: ${c.back}`);
};
// n new questions for one lesson, or for all of them. cards: the flashcards to use.
function makeEnglish(topic, n, cards, avoid = new Set()) {
  const lessons = LESSONS.filter(l => !topic || l.topic === topic), decks = lessons.flatMap(l => [l.deck, l.deck2]).filter(Boolean);
  return shuffleWords([...lessons.flatMap(l => PAIRS_OF(l).map(p => sentenceQuestion(l, p))), ...cards.filter(c => decks.includes(c.type)).map(c => cardQuestion(cards, c)).filter(Boolean)]).sort((a, b) => avoid.has(a.id) - avoid.has(b.id)).slice(0, n);
}
