# The Waiting League: fantasy football for shelter animals
What if the animal nobody picks was worth more?

**[Watch the video](VIDEO_LINK) · [Play it](LIVE_LINK) · [Notebook](NOTEBOOK_LINK) · [Code](REPO_LINK)**

You and up to five friends each keep a squad of 11 animals that are waiting for a home. When a rescuer confirms that one has found a family, its player scores. The longer an animal was likely to wait, the more it is worth. So an old dog is about as good a pick as a puppy.

**Real:** the points, their tests, and a live league you can play now. **Made up:** the animals, shelters, sponsor and every payment.

## Why a league
People already pay attention for months to athletes they will never meet, because a friend picked a different one. Charity leagues raise money that way: £3,400 in [one](https://justgiving.com/fundraising/fplcalm), £720 from 18 people in [another](https://www.justgiving.com/campaign/hfcfpl2526), where 40% went back as prizes. Both offer prizes. Ours has none and no entry fee, so we expect less per player.

No weekly chore. Empty places refill overnight, and in 1,000 replayed seasons doing nothing did as well as choosing at random. Four choices are optional: the opening squad, a captain, who steps in, and swaps. No numbers-only plan clearly beat random. Small ones bring more homes. Big ones bring rare, big days, but about 8% fewer points.

**From liking to meeting.** Every waiting animal's card asks "Could Bruno be yours?" One tap tells the rescuer that somebody wants to meet. A shared link opens straight on the animal. It changes no points.

## The points
A point is one week of waiting, at the pace similar animals found homes. The model learned from 14,993 past PetFinder.my listings: age, size, breed, health, photos, write-up, fee. It is small: 220 decision trees in 81 KB, inside the game's server, with no AI service.

It asks three plain questions. Will this animal go home in the first week? If not, by day 30? If not, by day 90? Each answer gives its own number, so an animal still waiting on day 8 or day 31 becomes worth more or less from then on. Points stop at 40. The reasons on a card are exact shares, so they always add up to the number.

![A home on every phone, a card with its reasons, and a vaccination paid for together](CARD_IMAGE)

## Are the points fair?
Fair means every kind of animal earns the same per place in a squad. We checked 12 groups: youngest, oldest, cats, dogs, few photos and so on. Each was scored by a model that never saw it or its rescuer.

| Way to set points | Worst group off by | Average group off by | What a cheater gains |
|---|---|---|---|
| Same for all | 49% | 23% | 83% |
| General AI's formula | 24% | 13% | 83% |
| Age and type | 25% | 11% | 71% |
| Simple rule from the data | 27% | 11% | 50% |
| Straight-line model | 8.2% | 2.6% | 42% (35 to 49) |
| **Ours** | **8.0%** (4.7 to 15) | **2.6%** (2.1 to 5.7) | **23%** (18 to 28) |

**On fairness, ours ties with a plain straight-line model.** It was better in only 60% of 400 redraws. So: as fair as the best simple model, not fairer.

**Ours is harder to cheat.** An attacker with a stronger model takes only the animals we underpay. We split the data ten ways, and ours won all ten: 23% on average against 42%. (Rows above those two show one split.) A second kind of attacker gained 18% against 30%. Ours also predicts homes by day 30 slightly better (AUC 0.692 against 0.677).

**What is still wrong:** animals a general AI calls hard are 8% underpaid. The oldest, and those with few photos, are 5% underpaid. The straight line gets these three closer, 1 to 4% over. We still chose ours, because cheats hurt every animal in the league. Two searches for a fix gained under one point.

## When a dog comes back
The rescuer confirms in two taps. The points leave the table, the money goes back under the sponsor's limit, and the receipt says why. The dog keeps its weeks of waiting and everyone who asked to meet it. Every phone reads one list of events, so they cannot disagree. We tested six players and a rescuer at once, with lost connections and double taps.

## What stops abuse
**Built today:**
- In a real league, only the rescuer's link can mark a home. The demo also has a practice clock. The server checks every move, and a double tap counts once.
- Sponsor money waits 14 days before it is ready to pay. A return in that time stops it. A later one is still taken back.
- One league can mark ten homes a day. The sponsor's limit caps any damage.
- An animal signed today counts from tomorrow (after opening day), so a same-day tip is worth nothing. A tip about next week still helps, so receipts show when an animal was signed just before it went home.
- Leaving out photos raises an animal's points, in one test from 11 to 16. Such animals waited longer, and the even split leaves the shelter only a third of the extra money.
- Anyone can tap Meet through a shared link, so those taps are shown apart as unchecked. Only league members' requests move an animal up the rescuer's list.
- Rude names, web links and phone numbers are refused. New leagues, messages and gifts are limited.

**Needed before real money:** in the demo, whoever starts a league also gets the rescuer's link, so judges can try both sides. A real league would give it only to a checked shelter, and a person would look at odd patterns.

## Who pays, and how it reaches shelters
1. **A sponsor** promises RM1 a point, up to a limit that is always on screen.
2. An animal goes home, a rescuer confirms, and a receipt is written with its name.
3. The pot is split evenly between three shelters, so a false home brings its shelter only a third.
4. **Friends can add a small gift** towards one shared goal: RM50, what [SPCA Selangor lists](https://www.spca.org.my/what-we-do/spay-neuter/) for a vaccination.

In a real launch both pay shelters directly through a payment company. We never hold the money. Today every payment is a test.

The gift is placed where evidence points: people give more when [someone they know asks](https://econweb.ucsd.edu/~jandreon/PhilanthropyAndFundraising/Volume%202/28%20Meer%202011.pdf) and perhaps when [a goal is nearly reached](https://www.cmu.edu/dietrich/sds/docs/loewenstein/GoalGradient.pdf). We offer it after an animal goes home, and it is always on the Pot page. It buys no points.

**For 1,000 players over a 14-week season, gifts only:**

| | Low | Middle | High |
|---|---|---|---|
| Reaches shelters | RM297 | RM1,440 | RM2,880 |
| Vaccinations at RM50 | 5 | 28 | 57 |
| Hosting | $0 | $0 | $0 |

Most inputs are guesses, listed in the repository. **The sponsor is unproven and not in this table.** A full league would earn about RM800, but no business has agreed and we have asked none.

## What it costs to run
**Per 1,000 active players a month: $0**, inside Cloudflare's free limits up to about 4,000 players. At 10,000 it is about $17.50 a month, or $1.75 per 1,000. There is no AI bill. This comes from the price list, not real crowds. A person's time to welcome rescuers is extra.

## How it would launch
1. **One shelter, one league.** A rescuer already updates listings when an animal goes home. Ours takes two taps.
2. **Ask three Malaysian businesses** for one fixed limit each. If they say no, gifts still reach shelters.
3. **Then more shelters**, with listings coming straight from PetFinder.my if it agrees.

We would watch one number first: how many people ask to meet the animals nobody picks? The app already counts requests from league members, one per player. Taps from shared links could be faked, so they don't count. If it stays flat, this is only a game.

## What we do not know
- No real player or rescuer has used it, so we cannot say that playing leads to more visits or adoptions. Our seasons are replays of past listings.
- A typical player still has one quiet stretch of about 25 days with no home of their own.
- The data is years old. A launch would need fresh homes to retrain on.
- A Malaysian lawyer should check the gift and sponsor rules first.

## Credits
Data: PetFinder.my, through this contest. None of it is in the repository, the notebook's output or the video. Pictures, movement and music were made with OpenAI Codex, the video's voice with Kokoro on our own computer. Code is Apache 2.0, text CC BY 4.0.
