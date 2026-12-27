# Writing a day of questions

Everyone in the world gets the same board, once a day. Players are regular people on their phones. They get 15 seconds and type the answer. They should think "ohh, I know this" or "how would anyone know that", never "what is this even asking".

**The file:** `questions/YYYY-MM-DD.txt`. Copy the shape of `questions/2026-12-26.txt` exactly: 25 categories, one final question, then wrong guesses. The first five categories are round 1, the next five are round 2, and so on.

**How a game goes:** there are five rounds. Each round shows five new category names. The player picks one, then an amount: $200, $400, $600, $800 or $1,000. Each amount can only be used once in the game. So any question in any category can get played, and a $1,000 question has to be as hard in one category as in another.

**Categories (25, in five rounds of five):** every round needs something for everyone, so mix it up. Each round has one about screens (movies, TV), one about food or everyday life, one about places, history or art, one about science, nature or words, and one about games, sports or music. Never two that are close, like Tea and Coffee. **Name them plainly.** The name says exactly what the questions are about: "Music", "Hockey", "Ancient Egypt", "Horror movies", "Bread". Never a joke, pun, slang or phrase. Narrow subjects are good, clever names are not. Worldwide, with a little Canada. Within a day, all 25 are different subjects. Don't bring a category back within five days.

**Difficulty within each category**
- $200: nearly everyone gets it. It should feel a bit embarrassing to miss.
- $400: most people.
- $600: about two in three.
- $800: about half.
- $1,000: about one in three. A real deep cut, but one people have heard of once they see the answer.

**The final question (1):** use the first line of `questions/finals.txt` and delete that line from the file. When it's empty, write a new one. Players see the category, bet up to $1,000, then get the question. One in three to one in two people should get it, so the bet is worth making. The best ones are things everyone has heard of but has to dig for: the capital of Australia, the hottest planet, the last tsar. Everyone should have a guess. Never obscure for its own sake.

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

**Finish with** `node tools/check.mjs`. It must pass before anything is pushed.
