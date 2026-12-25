# Writing a day of questions

Players are regular people on their phones. They get 15 seconds and type the answer. They should think "ohh, I know this" or "how would anyone know that", never "what is this even asking".

**The file:** `questions/YYYY-MM-DD.txt`. Copy the shape of `questions/2026-12-26.txt` exactly.

**Categories (50):** players get two games a day, 25 categories each, so all 50 need different names and subjects. mix it up every day. About a third pop culture and internet, a third everyday life and food, a third school stuff like places, history and science. **Name categories plainly.** The name says exactly what the questions are about: "Music", "Hockey", "Ancient Egypt", "Horror movies", "Bread". Never a joke, pun, slang or phrase like "Headphones on" or "Taco Tuesday". Narrow subjects are good, clever names are not. Worldwide, with a little Canada. Avoid any category name from the last 3 days.

**Difficulty within each category**
- $200: nearly everyone gets it. It should feel a bit embarrassing to miss.
- $400: most people.
- $600: about half.
- $800: fans of the subject.
- $1,000: a real deep cut, but one people have heard of once they see the answer.

**One in 8 Billion (2):** one per game. Hard, but you feel smart for knowing it. Never obscure for its own sake.

**Every question**
- Is new. No question from any earlier file or `backup.txt` ever comes back, even reworded. No answer from the last 5 days either.
- Has exactly one right answer. If a smart person could argue for another, rewrite it.
- Is true today and will still be true next year. No records, prices, current office holders, "latest", or anything recent that could change.
- Is one plain line under 95 characters, with no em dashes and no quotes from songs, books or scripts.
- Doesn't contain its own answer or give it away.
- Has an answer that's quick to type: one to three words, 24 characters at most.
- Lists every other answer that should count: last names, nicknames, plurals, other spellings.
- Isn't about politics today, religion, sex, drugs, tragedies people are still grieving, or a private person.

**Fact checking:** look up anything you aren't completely sure of, and all of the $1,000 and One in 8 Billion questions. If you can't confirm it, replace it.

**Wrong guesses (150 or more):** the wrong answers people will actually type, all lower case, separated by commas. Autocorrect uses this list so a real wrong answer isn't turned into the right one. Always include real words or names spelled close to an answer. Never list something that should count as right.

**Finish with** `node tools/check.mjs`. It must pass before anything is pushed.
