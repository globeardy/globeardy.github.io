# Globeardy

Global trivia against the world. Everyone gets the same categories and the same final question, once a day.

There are five rounds, each with five new categories. Pick one, then how much it's worth to you: $200, $400, $600, $800 or $1,000. Each amount works once a game. A wrong answer costs nothing, but the amount is gone. Then you bet up to $1,000 on the final question, the only money you can lose.

You start at the South Pole and fly north as you win. The grey plane is the world: the middle score of everyone who played.

| Finish with | You reach | Badge |
| --- | --- | --- |
| $200 | Argentina | Common |
| $800 | Rio de Janeiro | Uncommon |
| $1,400 | The Pyramids | Rare |
| $2,000 | Mount Everest | Epic |
| $2,600 | Tokyo | Legendary |
| $3,000 (all five right) | The North Pole | Mythic |
| $4,000 (all five, then everything on the final) | The galaxy | Perfect game |

A badge counts once you reach it, even if you lose the bet after. Badges are `TIERS` in `game.js`. The stops are `STOPS` in `game.js` and `ROUTE` in `world.js`, in the same order.

Until 100 other people have finished that day (`FEW` in `game.js`), the grey plane and the result screen use every real game ever played ("Today you beat 69% of real players"). Then they switch to that day's players ("Better than 69% of real players today"). Your own games are left out of the result. "% of the world got this right" shows once 10 people have tried that question.

## Going back to the old version

The first version (five categories a round, two games a day) is kept in the `version-1` branch, with its own questions and database functions, which still work. To go back, copy that branch over `main`.

The version where the same five categories stayed for the whole game is kept in the `version-2` branch.

## Changing things

Any file can be edited right on GitHub: open it, press the pencil, commit. The site updates in a minute or two.

| To change | Edit |
| --- | --- |
| A day's questions | `questions/` (one file per day, see below) |
| Database keys, site address | `config.js` |
| Colours, sizes, layout | `style.css` |
| Rules, timer, sounds, money, wording | `game.js` |
| Earth, planes, rocket ending | `world.js` |

There is no build step. To run it locally: `python3 -m http.server`, then open http://localhost:8000.

## Questions

Every day has its own file, like `questions/2026-12-26.txt`. Players get the file for the date where they are.

- 25 categories, a blank line between them. The first five are round 1, the next five round 2, and so on. Each is a name, then five questions from $200 to $1,000: `question|answer|another answer to accept`
- `=== FINAL QUESTION ===`, then one: `category|question|answer`
- `=== WRONG GUESSES ===`, then wrong answers people are likely to type, so autocorrect doesn't turn them into the right one

`questions/finals.txt` holds final questions that are written but not used yet, one per line.

If a day's file is missing, the date picks a board from `questions/backup.txt`, the same one for everyone.

After changing questions, run `node tools/check.mjs`. How to write them is in `QUESTIONS_GUIDE.md`.

## Streaks

A streak counts days played in a row and is kept in the player's browser, along with their stats. It doesn't follow them to another device.

## Testing

Tap Tester password at the bottom of the home screen and enter it: unlimited games on random boards, nothing saved. `#ending` plays the perfect ending.

## Setting up

1. Run `setup.sql` once in a Supabase project's SQL editor.
2. Put the project URL and publishable key in `config.js`. Never put the secret key there.
3. In this repo's settings, turn on Pages for the `main` branch.

Scores are worked out in the database from what the player picked, so nobody can submit an impossible score. The answers do ship with the game, so someone determined can still look them up.
