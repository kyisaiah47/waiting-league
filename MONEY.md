# Money: what a league could raise, and what it costs

**In short:** gifts from players alone are small. The big number depends on a sponsor paying per point, and nobody has proven that yet. Running it costs almost nothing.

## What really happened elsewhere (UK, in pounds, not converted)
| Who | Raised | What it tells us |
|---|---|---|
| [One charity fantasy league, 2019](https://justgiving.com/fundraising/fplcalm) | £3,400 | A good single league |
| [One charity fantasy league, 2025](https://www.justgiving.com/campaign/hfcfpl2526) | £720 from 18 supporters | About £40 each. The modest, likely kind of result |
| [Fantasy managers' charity match](https://charitydigital.org.uk/topics/why-fundraisers-should-embrace-fantasy-football-11845) | £20,000 over three years | An event with an existing crowd, not a normal league |

These leagues already knew each other and often asked for a buy-in. Ours never needs one, so expect less.

## Our three cases, for 1,000 players in one 14-week season
Gifts only. **Every line marked "assumed" is our guess, to be replaced by real numbers.**

| | Low | Middle | High |
|---|---|---|---|
| Players who give once | 3.3% ([donation page average](https://foslab.org/projects/defaults-and-donations/), Germany) | 6% (assumed) | 12% ([US charity donation pages, 2023](https://2024.mrbenchmarks.com/)) |
| Gift | RM10 (assumed) | RM25 (assumed) | RM25 (assumed) |
| Bank fee per gift ([FPX, RM1](https://main.bcl.my/pricing/)) | RM1 | RM1 | RM1 |
| **Reaches shelters** | **RM297** | **RM1,440** | **RM2,880** |
| In real terms: cat neuterings at [RM50 with subsidy](https://www.thestar.com.my/metro/metro-news/2026/04/17/subsidised-programme-neuters-160-cats-dogs-in-shah-alam) | 5 | 28 | 57 |

The two sourced rates are for people who opened a donation page, not for people playing a game. The low case could still be too high.

## Sponsor per point: UNPROVEN
The idea: a local business pays RM1 a point, up to RM800 a league. In our replays a league of six earns about 760 to 820 points a season, so one sponsored league would bring in **roughly RM760 to RM800**. Eight sponsored leagues would beat the whole high case above.

**For it:** businesses already pay per event.
- [Cazoo: £1,000 for each Aston Villa league goal, up to £50,000](https://www.cazoo.co.uk/press/cazoo-pledges-up-to-50000-support-for-the-aston-villa-foundation/)
- [LiveScore: £25 a goal, up to £25,000](https://fcbusiness.co.uk/news/livescore-launches-life-changing-goals-campaign-with-jimmy-floyd-hasselbaink)
- [EFL Goals for Goals: £100 a goal](https://britbrief.co.uk/sports/football/billy-sharp-backs-efl-goals-for-goals-initiative.html)
- [Royal Canin Australia: $100 for each pet adopted from RSPCA](https://www.rspca.org.au/latest-news/media-centre/one-hundred-reasons-to-adopt-a-pet-from-the-rspca-during-national-pet-adoption-month/). The closest one

**Against it:** all are big brands with a big audience. No café has agreed to pay for a league of six friends, and we have asked none. We found nobody paying per *point*.

**What would settle it:** three Malaysian businesses saying yes to a fixed limit for one real season. Until then the write-up calls it unproven and leaves it out of the main figures.

## How the money moves
1. The sponsor sets a limit before the season. It is on screen all season, with what is left.
2. An animal goes home, a rescuer confirms it, and the sponsor owes its points in ringgit. The app writes a receipt with the animal's name.
3. The pot is split evenly between the shelters, so no shelter earns more by marking faster.
4. If the animal comes back, the receipt is reversed and the money returns under the limit.
5. In the core **every payment is a test**. In a real launch the sponsor and players pay the shelters' own accounts through a payment company; we never hold the money.

Players win no money and no prizes. A Malaysian lawyer should still check this before real payments.

## Running cost for 1,000 active players a month
Assumed use: 12 visits each a month, 3 minutes and 5 actions a visit. Limits and prices from [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [Workers](https://developers.cloudflare.com/workers/platform/pricing/), read Dec 27, 2026.

| What | Use a day | Free limit a day |
|---|---|---|
| Requests | about 540 | 100,000 |
| Saved rows (5 for each action) | about 10,000 | 100,000 |
| Server time, cautious (awake one minute a visit) | about 3,000 GB-seconds | 13,000 GB-seconds |
| Pages and pictures | any | free, no limit |
| AI service calls | 0 | none used |

- **Hosting: $0**, with room for about 4,000 players. After that $5 a month, and about $17.50 a month in all at 10,000 players, or **$1.75 per 1,000**.
- **AI: $0.** The model is 85 KB of decision trees. Points for one animal take about 6 thousandths of a second, on our own server.
- The $5 plan for a whole season is about $16. Even at a cautious RM5 a dollar, that is RM80, under a third of the low case.
- These are calculated from the price list, not measured with 1,000 real people.
- **Not counted:** a person's time to welcome rescuers and check odd reports. That is the real cost, and we have not measured it.
