# Globeardy

Trivia against the world. Five rounds, then one last question you bet on. Right answers fly a plane around the Earth. A perfect game leaves it.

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

- 25 categories, a blank line between them. Each is a name, then five questions from $200 to $1,000: `question|answer|another answer to accept`
- `=== ONE IN 8 BILLION ===`, then five last questions: `category|question|answer`
- `=== WRONG GUESSES ===`, then wrong answers people are likely to type, so autocorrect doesn't turn them into the right one

Players get five games a day. The first is that day's brand new file. The rest are dealt from `questions/backup.txt` and the past week's files, always with categories they haven't had that day, and a question someone has been asked never comes back. Only add to the end of the category list in `backup.txt`, never reorder it, so the game remembers what people have played.

To try things out, open the site with `#test` on the end of the address: unlimited games, and scores aren't saved.

After changing questions, run `node tools/check.mjs`.

## Setting up

1. Run `setup.sql` once in a Supabase project's SQL editor.
2. Put the project URL and publishable key in `config.js`. Never put the secret key there.
3. In this repo's settings, turn on Pages for the `main` branch.

Scores are worked out in the database from what the player picked, so nobody can submit an impossible score. The answers do ship with the game, so someone determined can still look them up.

To preview the perfect ending, add `#ending` to the address.
