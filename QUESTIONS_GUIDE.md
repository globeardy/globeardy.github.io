# Writing a day of questions

Everyone in the world gets the same board, once a day. Players are regular people on their phones. They get 20 seconds and type the answer. They should think "ohh, I know this" or "how would anyone know that", never "what is this even asking".

**The file:** `questions/YYYY-MM-DD.txt`. Copy the shape of `questions/2026-12-26.txt` exactly: 25 categories, one final question, then wrong guesses. The first five categories are round 1, the next five are round 2, and so on.

**How a game goes:** there are five rounds. Each round shows five new category names. The player picks one, then an amount: $200, $400, $600, $800 or $1,000. Each amount can only be used once in the game. So any question in any category can get played, and a $1,000 question has to be as hard in one category as in another.

**Categories (25, in five rounds of five):** every round needs something for everyone, so mix it up. Each round has one about screens (movies, TV), one about food or everyday life, one about places, history or art, one about science, nature or words, and one about games, sports or music. Never two that are close, like Tea and Coffee. **Name them plainly.** The name says exactly what the questions are about: "Music", "Hockey", "Ancient Egypt", "Horror movies", "Bread". Never a joke, pun, slang or phrase. Narrow subjects are good, clever names are not. Worldwide, with a little Canada. Within a day, all 25 are different subjects. Don't bring a category back within five days.

**Difficulty within each category**
- $200: nearly everyone gets it. It should feel a bit embarrassing to miss.
- $400: most people.
- $600: about two in three.
- $800: about three in five.
- $1,000: a bit under half. A dig, but one people have heard of once they see the answer.

**The difficulty ladder.** Every day has to feel exactly as hard as the days before it. This comes from the first eight sets (December 26 to January 2, 1,000 questions). Hold every new question up against it.

| Amount | What it is | Questions that are right for it |
| --- | --- | --- |
| $200 | The first thing anyone would say about the subject. A kid could get it. | He cut off part of his ear (Van Gogh). The yellow part of an egg (Yolk). |
| $400 | Still a household name, one step past the obvious. | The English city the Beatles came from (Liverpool). The Windy City (Chicago). |
| $600 | Everyone has heard of it, but you have to pull up the exact name. | The big island the boot of Italy looks like it's kicking (Sicily). The sacred river in India (Ganges). |
| $800 | You'd know it if you have any interest in the subject. | The tiny potted tree people trim in Japan (Bonsai). The mountains down the west side of South America (Andes). |
| $1,000 | You've heard the word, but it's a real dig. | The king with three daughters (King Lear). The shiny black glass made by lava (Obsidian). |

- **Too hard, even for $1,000:** Garum, Lapsang souchong, Somnambulism, BackRub, PaRappa, Aku, Barbary macaque, Sazerac, Interrobang, Yggdrasil, Theremin. If most people wouldn't recognise the answer after seeing it, it's out.
- **Too easy for $800:** how many years a golden anniversary is, or how many sides a stop sign has. If most people would answer right away, it's a $400.
- **The amount measures how many people know it, not how tricky the wording is.** Clues stay just as plain at $1,000. They average about 36 characters at $200, 39 at $400 to $600, 40 at $800 and 45 at $1,000, because a harder answer earns a slightly more helpful clue.
- **Judge it for a regular person anywhere, not a fan.** A $200 in Star Trek has to be as easy as a $200 in Fruit. If a subject can't give you a real $200 and $400, drop the subject. Open world games, Video game villains, Electronic music and Canadian TV were dropped for this.
- **Check across, not just down.** When a day is written, read all 25 of the $200 questions in a row, then all the $400s, and so on. Any that stands out as harder or easier than the rest gets moved or replaced. Then do the same against the last two days.
- **Between two amounts, give it the higher one.** In the first 14 real games people got 57% of the $200s, 71% of the $400s, 29% of the $600s, 7% of the $800s and none of the $1,000s, so nothing may drift harder.

**The final question (1):** use the first line of `questions/finals.txt` that doesn't repeat a question in any day file or `backup.txt`. Delete that line, and any repeats you skipped, from the file. When it's empty, write a new one. Players see the category, bet up to $1,000, then get the question. About two in three people should get it, the same as a $600, and never fewer than half. Players have found the finals too hard, so when in doubt go easier. The best ones are things everyone learned once and can pull back up in 20 seconds: how many sides a stop sign has, the biggest planet, who painted the ceiling of the Sistine Chapel. The capital of Australia, the last tsar and the general who crossed the Alps with elephants were too hard. Never something a regular person hasn't heard of.

**Every question**
- Is new. No question from any earlier file or `backup.txt` ever comes back, even reworded. No answer from the last 5 days either.
- Has exactly one right answer. If a smart person could argue for another, rewrite it.
- Is true today and will still be true next year. No prices, current office holders, "latest", or anything recent that could change.
- Is one plain line under 95 characters, with no em dashes and no quotes from songs, books or scripts.
- Doesn't contain its own answer or give it away.
- Has an answer that's quick to type: one to three words, 24 characters at most.
- Lists every other answer that should count: last names, nicknames, other spellings. Singular and plural already count the same.
- Isn't about politics today, religion, sex, drugs, tragedies people are still grieving, or a private person.

**Fact checking:** look up anything you aren't completely sure of, and every $1,000 and final question. If you can't confirm it, replace it.

**Wrong guesses (300 or more):** wrong answers people will actually type, all lower case, separated by commas. Autocorrect uses this list so a real wrong answer isn't turned into the right one. Always include real words or names spelled close to an answer. Never list something that should count as right. Starting from the list in an earlier file and adding to it is fine.

**Look for repeats** with `node tools/check.mjs --repeats YYYY-MM-DD`. It lists every earlier question with the same answer as one of that day's. The same fact asked again, in any words, has to be replaced. The same answer from a different angle is fine if it wasn't used in the last 5 days.

**Finish with** `node tools/check.mjs`. It must pass before anything is pushed.
