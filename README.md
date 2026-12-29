# EnglishUpp

A web app for **learning English from A1 to C2**, made for Portuguese speakers and played like a game. It runs in the browser, with nothing to install. The interface is in Portuguese.

## Open it

Double-click `index.html`. Your progress is saved in that browser, so make a backup now and then (**Passaporte → Cópia**).

## Every day

1. **Viagem do dia**: a review, a short game and a conversation, in about 10 minutes.
2. **Daily goal**: spin the wheel to get 2 to 10 exercises. Reaching the goal keeps your streak going.
3. **Calendar**: shows the days you trained, your days in a row and your weeks in a row (3 or more days of training).

If you miss one day, do 5 exercises the next day to save the streak. Two missed days in a row end it.

## What is inside

| | |
|---|---|
| Lessons | 187 (A1: 31, A2: 22, B1: 36, B2: 40, C1: 30, C2: 28) with 4093 words |
| Dictionary | 6526 words with pronunciation and translation |
| Grammar | 60 lessons, 537 exercises |
| Practical texts | 94 (dialogues, emails, news, reviews...) with questions |
| Useful phrases | 558, in 59 situations |
| Verbs | 118, with past, participle and conjugation |
| Games | 13, including story mode (36 chapters), an escape room, crosswords and Último metro |

Each lesson has its words, a reading text with 15 questions, exercises and sentences to translate.

## Bosses

- **Mini-boss**, every 5 lessons: 15 questions on the words of those lessons.
- **Final boss**, one per level: the level exam, with about 60 questions. It opens when 80% of the level's lessons are done.

Correct answers take life from the boss and mistakes take life from you. You need 70% to win.

## How words come back

Words from a lesson enter the test on the next day. Each correct answer in the test sends the word further away (2, 4, 7, 15, then 30 days). A mistake brings it back the next day.

## Styles

The **Estilo** button switches between four looks: travel (default), kids, young people and adults. It does not affect your progress.

## For developers

Plain JavaScript classes and CSS, with no framework and no build step. Scripts load in the order given in `index.html`.

```
css/            style.css (base), metro.css (base look), skins.css (styles), viagem.css (travel look and page headers)
js/data/        content: lessons, glossary, grammar, texts, phrases, games
js/models/      rules: progress, quizzes, exams, daily trip
js/views/       one file per screen
js/ui/          navigation, map, calendar, drawings, effects
js/services/    saving the progress
tools/          checks and builds (run with Node)
```

| Command | What it does |
|---|---|
| `node tools/check-options.js` | Checks that multiple-choice questions have only one right answer |
| `node tools/check-quiz-sentences.js` | Checks that exercise sentences have translation and pronunciation |
| `node tools/check-cloze.js` | Checks the "complete the text" exercises |
| `node tools/check-words.js` | Lists words that are missing from the dictionary |
| `node tools/build-phrase-ipa.js` | Generates the pronunciation of new phrases |
| `node tools/build-single.js` | Packs the whole site into one HTML file |

`progresso-recuperado.js` is an optional personal backup. Git ignores it, and the site works without it.

## Sources

A1 and A2 follow the [Cambridge A2 Key list](https://www.cambridgeenglish.org/Images/506886-a2-key-2020-vocabulary-list.pdf) and B1 uses the [B1 Preliminary list](https://www.cambridgeenglish.org/pl/Images/506887-b1-preliminary-vocabulary-list.pdf). There is no official public list for B2 to C2, so those levels are approximate.
