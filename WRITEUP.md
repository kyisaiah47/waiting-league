# The Waiting League: fantasy football for shelter animals
*Draft. Numbers match `results/`.*

What if the animal nobody picks was worth the most?

**[Watch the video](VIDEO_LINK) · [Play it](LIVE_LINK) · [Notebook](NOTEBOOK_LINK) · [Code](REPO_LINK)**

You and up to five friends each keep a squad of 11 animals that are waiting for a home. When a rescuer confirms that one has found a family, its player scores. The longer an animal was likely to wait, the more it is worth. So an old black dog is about as good a pick as a puppy, and people look at animals they would have scrolled past.

**Real:** the points, their tests, and a live league you can play now. **Made up:** the animals, shelters, sponsor and every payment.

## Why a league
People already pay attention for months to athletes they will never meet, because a friend picked a different one. Charity leagues raise money that way: £3,400 in [one](https://justgiving.com/fundraising/fplcalm), £720 from 18 people in [another](https://www.justgiving.com/campaign/hfcfpl2526). They score footballers, and both offered prizes. The second charged £40 to enter. Ours has neither, so we expect less for each player.

No buy-in, no prize, no weekly chore. Empty places refill overnight, and in 1,000 replayed seasons doing nothing did as well as choosing at random. Four choices are there if you want them: the opening squad, a captain, who steps in, and swaps. Going by the numbers alone never won more leagues. Small ones bring more homes. Big ones bring rare, big days, about 8% fewer points, and last place more often (26% of seasons, against 15%). Someone who knows more than our model wins 21% of leagues, against 17% by luck.

## The points
A point is one week of waiting, at the pace similar animals found homes. The model learned from 14,993 past PetFinder.my listings: age, size, breed, health, photos, write-up, fee. It is small on purpose: 220 decision trees in an 81 KB file, running inside the game's own server code with no AI service.

It asks three plain questions. Will this animal go home in the first week? If not, by day 30? If not, by day 90? Each answer gives its own number, so an animal still waiting on day 8 or day 31 becomes worth more or less from then on. Each reason on a card is that feature's exact share, so the reasons always add up to the number.

![A home on every phone, a card with its reasons, and a vaccination paid for together](CARD_IMAGE)

## Are the points fair?
Fair means every kind of animal earns the same per place in a squad. We checked 12 groups we did not choose by our own model: youngest, oldest, cats, dogs, few photos and so on. Every animal was scored by a model that never saw it or its rescuer.

| Way to set points | Worst group off by | Average group off by | What a cheater gains |
|---|---|---|---|
| Same for all | 49% | 23% | 83% |
| General AI's formula | 24% | 13% | 83% |
| Age and type | 25% | 11% | 71% |
| Simple rule from the data | 27% | 11% | 50% |
| Straight-line model | 8.2% | 2.6% | 42% |
| **Ours** | **8.0%** (4.7 to 15) | **2.6%** (2.1 to 5.7) | **20%** (14 to 28) |

**On fairness, ours ties with a plain straight-line model.** It was better in only 60% of 400 redraws. We say as fair as the best simple model, not fairer.

**Ours is harder to cheat.** We gave an attacker their own stronger model, trained on the same data, and let them take only the animals ours underpays. They gained 20%, against 42% with the straight line. Splitting the animals differently gave ours up to 27%. A second attacker, built from straight lines instead of trees, gained 18% against 30%.

**What is still wrong:** animals a general AI calls hard are 8% underpaid. The oldest, and those with few photos, are 5% underpaid. The straight line gets these three closer, 1 to 4% over. We still chose ours, because an open door for cheats hurts every animal in the league. We searched for a fix without looking at the test groups. The best one closed under one point of that gap and needed five models, so we kept the small one.

## When a dog comes back
It happens, and most demos skip it. The rescuer taps once. The points leave the table, the money goes back under the sponsor's limit, and the receipt says why. Every phone reads the same list of events, so they cannot disagree. We tested it with six players and a rescuer at once, with lost connections and double taps.

## What stops abuse
**Built today:**
- Only the rescuer's link can mark a home. The server checks every move, and a double tap counts once.
- Sponsor money waits 14 days before it is ready to pay. A return in that time stops it.
- One league can mark ten homes a day. The sponsor's limit caps any damage.
- An animal signed today counts from tomorrow, so an insider tip is worth nothing.

**Needed before real money:** in the demo, whoever starts a league also gets the rescuer's link, so judges can try both sides. A real league would give it only to a shelter we had checked, and a person would look at odd patterns.

## Who pays, and how it reaches shelters
1. **A sponsor** promises RM1 a point, up to a limit that is always on screen.
2. An animal goes home, a rescuer confirms, and a receipt is written with its name.
3. The pot is split evenly, so no shelter gains by tapping faster.
4. **Friends can add a small gift** towards one shared goal: RM50, what [SPCA Selangor lists](https://www.spca.org.my/what-we-do/spay-neuter/) for a vaccination.

In a real launch both pay the shelters' own accounts through a payment company. We never hold the money. Today every payment is a test.

The gift is placed where evidence points: people give more when [someone they know asks](https://econweb.ucsd.edu/~jandreon/PhilanthropyAndFundraising/Volume%202/28%20Meer%202011.pdf) and perhaps when [a goal is nearly reached](https://www.cmu.edu/dietrich/sds/docs/loewenstein/GoalGradient.pdf). It appears only after an animal goes home, can be hidden, and buys no points.

**For 1,000 players over a 14-week season, gifts only:**

| | Low | Middle | High |
|---|---|---|---|
| Reaches shelters | RM297 | RM1,440 | RM2,880 |
| Vaccinations at RM50 | 5 | 28 | 57 |
| Hosting | $0 | $0 | $0 |

Most inputs are our guesses, listed with sources in the repository. **The sponsor is unproven and not in this table.** A full league would earn about RM800, but no business has agreed and we have asked none.

## What it costs to run
**Per 1,000 active players a month: $0**, inside Cloudflare's free limits up to about 4,000 players. At 10,000 it is about $17.50 a month, or $1.75 per 1,000. There is no AI bill. This is worked out from the price list, not measured with real crowds. It leaves out a person's time to welcome rescuers, which will be the real cost.

## How it would launch
1. **One shelter, one league.** A rescuer already updates listings when an animal goes home. Ours is the same tap.
2. **Ask three Malaysian businesses** for one fixed limit each. Three yeses would settle the sponsor question. If they say no, gifts still reach shelters, and hosting stays free for the first 4,000 players.
3. **Then more shelters**, with listings coming straight from PetFinder.my if it agrees.

We would watch one number first: do underpicked animals get more views and visits? If not, this is only a game.

## What we do not know
- No real player or rescuer has used it. Our seasons are replays of past listings, with the exact day inside each speed band drawn at random.
- In the demo, a practice clock sends animals home at the pace their points stand for. A real league has no clock, only rescuers.
- A typical player still has one quiet stretch of about 25 days with no home of their own.
- Homes in the data are years old. A launch would need fresh ones to retrain on.
- A Malaysian lawyer should check the gift and sponsor rules first.

## Credits
Data: PetFinder.my, through this contest. None of it is in the repository, the notebook's output or the video. Pictures, movement and music were made with OpenAI Codex, the video's voice with Kokoro on our own computer. Code is Apache 2.0, text CC BY 4.0.
