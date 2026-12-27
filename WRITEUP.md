# The Waiting League: fantasy football for shelter animals
What if the animal nobody picks was worth more?

**[Watch the video](https://youtu.be/0CdmOB6h9Xs) · [Play it](https://kyisaiah47.dev/hackathons/waiting-league/) · [Notebook](https://www.kaggle.com/code/kyisaiah47/the-waiting-league) · [Code](https://github.com/kyisaiah47/waiting-league)**

You and up to five friends each keep a squad of 11 animals that are waiting for a home. When a rescuer confirms that one has found a family, its player scores. The longer an animal was likely to wait, the more it is worth. So an old dog is nearly as good a pick as a puppy.

**Real:** the points, their tests, and a live league. **Made up:** the animals, shelters, sponsor and every payment.

## Why a league
People already pay attention for months to athletes they will never meet, because a friend picked a different one. Charity leagues raise money that way: £3,400 in [one](https://justgiving.com/fundraising/fplcalm), £720 from 18 people in [another](https://www.justgiving.com/campaign/hfcfpl2526). Ours has no prizes and no entry fee, so we expect less.

No weekly chore. Empty places refill overnight, and in 1,000 replayed seasons doing nothing did as well as choosing at random. Always picking the biggest numbers cost 8% of points. Every choice is optional.

**From liking to meeting.** Every waiting animal's card asks "Could Bruno be yours?" One tap tells the rescuer that somebody wants to meet. It changes no points.

**One true line.** Once a week you can write one sentence for a waiting animal, helped by what is slowing its home. The rescuer checks that it is true. Then it goes on the animal's page, friends can cheer it, and the sponsor adds RM2 (our guess, test money) from the same limit. In our data, 32% of animals with under 20 words had no home by day 100, against 25% with 100 or more. That does not prove a line helps.

## The points
A point is one week of waiting, at the pace similar animals found homes. The model learned from 14,993 past PetFinder.my listings: age, size, breed, health, photos, write-up, fee. It is small: 220 decision trees in one 81 KB file inside the game. Our server sets every animal's points with it, and the page explains them with it. No AI service is called. One script retrains it.

It asks three plain questions. Will this animal go home in the first week? If not, by day 30? If not, by day 90? Each answer gives its own number, so an animal still waiting on day 8 or day 31 becomes worth more or less from then on. Points stop at 40. Our data stops near 100 days, so bigger numbers assume the same pace. The reasons on a card are exact shares, so they always add up to the number.

![An animal goes home, a card with its reasons, and the shared pot in test money](https://raw.githubusercontent.com/kyisaiah47/waiting-league/main/media/three.jpg)

## Are the points fair?
Fair means every kind of animal earns the same per place in a squad. We checked 12 groups: youngest, oldest, cats, dogs, few photos and so on. Each was scored by a model that never saw it.

| Way to set points | Worst group off by | Average group off by | What a cheater gains |
|---|---|---|---|
| Same for all | 49% | 23% | 83% |
| General AI's formula | 24% | 13% | 83% |
| Age and type | 25% | 11% | 71% |
| Simple rule from the data | 27% | 11% | 50% |
| Straight-line model | 8.2% | 2.6% | 42% (35 to 49) |
| **Ours** | **8.0%** (4.7 to 15) | **2.6%** (2.1 to 5.7) | **23%** (18 to 28) |

**On fairness, ours ties with a plain straight-line model.** It was better in only 60% of 400 redraws.

**Ours is harder to cheat.** An attacker with a stronger model takes only the animals we underpay. We split the data ten ways, and ours won all ten: 23% on average against 42%. (Other rows show one split.) Ours also predicts homes by day 30 slightly better (AUC 0.692 against 0.677).

**What is still wrong:** animals a general AI calls hard are 8% underpaid. The oldest, and those with few photos, are 5% underpaid. The straight line gets these three closer, 1 to 4% over. We chose ours because cheats hurt every animal.

## When a dog comes back
The rescuer confirms in two taps. The points and money go back, and the receipt says why. We tested six players and a rescuer at once, with lost connections and double taps.

## What stops abuse
**Built today:**
- In a real league, only the rescuer's link can mark a home. The demo also has a practice clock. The server checks every move, and a double tap counts once.
- Sponsor money waits 14 days before it is ready to pay. A return in that time stops it. A later one is still taken back.
- One league can mark ten homes a day. The sponsor's limit caps any damage.
- An animal signed today counts from tomorrow (after opening day), so a same-day tip is worth nothing. Receipts show last-minute signings.
- Leaving out photos can raise an animal's points, in one test from 11 to 16. The even split leaves the shelter only a third of the extra money.
- Anyone can tap Meet through a shared link, so those taps are shown apart as unchecked. Only league members' requests move an animal up the rescuer's list.
- Most rude words, links and phone numbers are refused. A line is seen only after the rescuer agrees: one a week, paid once for each animal.

**Needed before real money:** in the demo, whoever starts a league also gets the rescuer's link, so judges can try both sides. A real league would give it only to a checked shelter.

## Who pays, and how it reaches shelters
1. **A sponsor** promises RM1 a point, up to a limit that is always on screen.
2. A rescuer confirms a home, and a receipt is written.
3. The pot is split evenly between three shelters, so a false home brings its shelter only a third.
4. **Friends can add a small gift** towards one shared goal: RM50, what [SPCA Selangor lists](https://www.spca.org.my/what-we-do/spay-neuter/) for a vaccination.
5. **The season album, RM10 once.** An illustrated book of your own squad: each animal's wait, who went home, why it had its number, and the league's story. Keep it, share it, print it. It also hangs evening lights over your pitch. You see that RM9.90 reaches shelters before you pay. It buys no points, and free players lose nothing.

In a real launch all pay shelters directly through a payment company, so we never hold money.

People give more when [someone they know asks](https://econweb.ucsd.edu/~jandreon/PhilanthropyAndFundraising/Volume%202/28%20Meer%202011.pdf). So the gift appears after an animal goes home. Small extras that only change a game's look have [raised over $500,000 for charity](https://gamedeveloper.com/design/11-bit-studios-has-raised-over-500k-for-war-child-through-charity-dlc). We found no sales figures for a paid album, so that part is a bet.

**For 1,000 players over a 14-week season:**

| | Low | Middle | High |
|---|---|---|---|
| Gifts reach shelters | RM297 | RM1,440 | RM2,880 |
| As vaccinations at RM50 | 5 | 28 | 57 |
| Separately, albums (1%, 1.9%, 3.5% buy: guesses) | RM99 | RM188 | RM347 |
| Hosting | $0 | $0 | $0 |

Most inputs are guesses, listed in the repository. **The sponsor, and lines, are unproven and not in this table.** A full league could cost a sponsor RM800, so 1,000 players would need about RM133,000. We have asked no business.

## What it costs to run
**Per 1,000 active players a month: $0**, inside Cloudflare's free limits up to about 4,000 players. At 10,000 it is about $17.50 a month, or $1.75 per 1,000. There is no AI bill. This comes from the price list, not real crowds. A person's time is extra.

## How it would launch
1. **One shelter, one league, no sponsor money yet.** A false home then pays nothing.
2. **Ask three Malaysian businesses** for one fixed limit each. If they say no, gifts still reach shelters.
3. **Then more shelters**, with listings coming straight from PetFinder.my if it agrees.

We would watch one number first: how many people ask to meet the animals nobody picks? If it stays flat, this is only a game.

## What we do not know
- No real player or rescuer has used it, so we cannot say that playing leads to more visits or adoptions. Our seasons are replays of past listings.
- A typical player still has one quiet stretch of about 25 days with no home of their own.
- The data is years old. A launch would need fresh homes to retrain on.
- A Malaysian lawyer should check the money rules first.

## Credits
Data: PetFinder.my, through this contest. None of it is in the repository, the notebook's output or the video. Pictures, movement and music were made with OpenAI Codex, the video's voice with Kokoro on our own computer. Code is Apache 2.0, text CC BY 4.0.
