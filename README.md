# Globeardy

Trivia against the world. Five rounds, then one last question you bet on. You start at the South Pole and fly north as you win.

| Finish with | You reach | Badge |
| --- | --- | --- |
| $200 | Argentina | Common |
| $1,000 | Rio de Janeiro | Uncommon |
| $2,000 | The Pyramids | Rare |
| $3,000 | Mount Everest | Epic |
| $4,000 | Tokyo | Legendary |
| $5,000 | The North Pole | Mythic |
| Every $1,000 question and the last one | The galaxy | Perfect game |

A wrong answer pays nothing and costs nothing. Only the bet on the last question can be lost.

A right $1,000 answer pays a $200 bonus, the tailwind (`BONUS` in `game.js`, and the same number in `setup.sql`). Badges are `TIERS` in `game.js`. The stops are `STOPS` in `game.js` and `ROUTE` in `world.js`, in the same order.

## Changing things

Any file can be edited right on GitHub: open it, press the pencil, commit. The site updates in a minute or two.

| To change | Edit |
| --- | --- |
| A day's questions | `questions/` (one file per day, see below) |
| Database keys, site address | `config.js` |
| Colours, sizes, layout | `style.css` |
| Rules, timer, sounds, money, wording | `game.js` |
| Earth, plane, rocket ending | `world.js` |

There is no build step. To run it locally: `python3 -m http.server`, then open http://localhost:8000.

## Questions

Every day has its own file, like `questions/2026-12-26.txt`. Players get the file for the date where they are.

- 50 categories, a blank line between them. Each is a name, then five questions from $200 to $1,000: `question|answer|another answer to accept`
- `=== ONE IN 8 BILLION ===`, then at least two last questions: `category|question|answer`
- `=== WRONG GUESSES ===`, then wrong answers people are likely to type, so autocorrect doesn't turn them into the right one

Players get two games a day, with 25 different categories in each. Everything starts over at midnight where they are: questions, games, best score and world ranking. If a day's file is missing or short, the game fills in from `questions/backup.txt`. Only add to the end of its category list, never reorder it.

To try things out, use the tester password on the home screen, or open the site with `#test` on the end of the address: unlimited games, and scores aren't saved.

After changing questions, run `node tools/check.mjs`.

## Setting up

1. Run `setup.sql` once in a Supabase project's SQL editor.
2. Put the project URL and publishable key in `config.js`. Never put the secret key there.
3. In this repo's settings, turn on Pages for the `main` branch.

Scores are worked out in the database from what the player picked, so nobody can submit an impossible score. The answers do ship with the game, so someone determined can still look them up.

To preview the perfect ending, add `#ending` to the address.
