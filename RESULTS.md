# Results: is it fun enough, and are the points fair?

## 1. How often does a player have something to see?
**Better, but not solved. With 11 animals instead of 5, a player has an own animal go home in 57 to 65% of weeks. That still leaves about four weeks in ten without one.**

We replayed 14-week seasons with real listings from the contest data. The low number is for players who pick at random, the high one for players who pick the newest animals.

| League of 8, squad of | Own homes a week | Weeks with an own home | Longest quiet spell | Days with a home somewhere in the league |
|---|---|---|---|---|
| 5 (the old idea) | 0.4 to 0.5 | 32 to 40% | 35 to 41 days | 36 to 45% |
| 7 | 0.5 to 0.8 | 41 to 52% | 28 to 32 days | 46 to 58% |
| 9 | 0.7 to 1.0 | 47 to 59% | 26 to 30 days | 54 to 67% |
| **11 (chosen)** | 0.9 to 1.2 | 59 to 67% | 22 to 23 days | 62 to 74% |
| 15 | 1.1 to 1.6 | 67 to 77% | 18 to 21 days | 72 to 83% |

Our old note of "about once a week" for five animals was too kind. It is closer to once every two weeks.

Fifteen is livelier but too many faces for a phone, and players stop knowing them. Eleven also reads as a team at once.

**Squad of 11, by number of friends**
| League | Own homes a week | Weeks with an own home | Longest quiet spell | League homes a week | Weeks with a home or a change in points |
|---|---|---|---|---|---|
| 4 teams | 0.8 to 1.3 | 53 to 70% | 21 to 28 days | 3.0 to 5.3 | 81 to 95% |
| **6 teams (core)** | 0.8 to 1.1 | 57 to 65% | 23 to 26 days | 5.0 to 6.8 | 84 to 93% |
| 8 teams | 0.9 to 1.2 | 59 to 67% | 22 to 23 days | 7 to 10 | 85 to 94% |

**What fills the gaps, without a weekly chore**
- Friends' animals going home: something happens somewhere in a league of six on 51 to 60% of days.
- An animal's points step up on day 8 and day 31, because it has waited longer. This comes from the data.
- The lead changes 3 to 4 times a season.
- Doing nothing costs nothing: empty places refill overnight.

**Still dull:** a typical player has one stretch of over three weeks with no home of their own. In a league of six, 7 to 16% of weeks have nothing at all. We don't hide this with made-up events. The app should be a thing you glance at when a message comes, not a game you play every evening.

**Assumed, not known:** the contest data gives adoption speed in bands, not dates. We drew the exact day inside each band, and the listing day, at random.

## 2. Are the points fair?
**Yes, clearly fairer than simple rules and a general AI's guess. Against a plain straight-line model it is a tie on this test, but ours is harder to cheat.**

**How we tested.** 14,993 animals from 5,595 rescuers; no rescuer appears in both the learning and the testing part. We looked at 12 groups that our model did *not* choose, such as youngest, oldest, dogs, cats, mixed breed and few photos. Two of the groups were picked by the general AI's own rule. Fair means every group earns the same points per place in a squad: exactly 1.00. Ranges come from drawing whole rescuers again 400 times.

| Way to set points | Worst group is off by | Average group is off by |
|---|---|---|
| Same points for all | 50% (42 to 58) | 23% (20 to 26) |
| Age and type | 25% (20 to 34) | 12% (10 to 15) |
| General AI's formula | 24% (21 to 30) | 13% (11 to 15) |
| **New, tougher rival:** simple rule made from the data | 27% (19 to 35) | 11% (9 to 14) |
| Straight-line model | 8.5% (6 to 15) | 2.7% (2.6 to 6.0) |
| **Ours** | **6.8% (4.8 to 14.6)** | **2.6% (2.0 to 5.6)** |

Ours beat all four simple rivals in every one of the 400 redraws. It beat the straight-line model in only 60% of them, which is **a tie**.

**Every group, 1.00 is fair**
| Group | Same for all | Simple rule | Straight line | Ours (range) |
|---|---|---|---|---|
| Youngest fifth | 1.42 | 1.12 | 1.05 | 1.03 (0.98 to 1.09) |
| Oldest fifth | 0.70 | 0.87 | 1.05 | 0.96 (0.89 to 1.03) |
| Most photos | 1.29 | 1.09 | 1.00 | 1.00 (0.94 to 1.08) |
| Fewest photos | 0.78 | 0.84 | 1.00 | **0.93 (0.86 to 1.00)** |
| Longest write-ups | 1.06 | 1.05 | 0.97 | 0.98 (0.90 to 1.06) |
| Dogs | 0.97 | 1.00 | 1.00 | 1.02 (0.97 to 1.05) |
| Cats | 1.04 | 1.00 | 0.99 | 0.98 (0.92 to 1.03) |
| Mixed breed | 0.86 | 0.89 | 0.96 | 0.98 (0.92 to 1.04) |
| Named breed | 1.11 | 1.09 | 1.03 | 1.01 (0.96 to 1.06) |
| Neutered | 0.71 | 0.93 | 0.92 | 1.00 (0.94 to 1.06) |
| General AI calls them easy | 1.50 | 1.27 | 1.00 | 1.02 (0.95 to 1.09) |
| General AI calls them hard | 0.67 | 0.80 | 1.02 | **0.93 (0.87 to 1.01)** |

Our weakest groups are animals with few photos and those the general AI calls hard: about 7% underpaid.

**Can a clever player cheat it?** We gave an attacker their own model trained on the same data and let them pick only the animals it liked best. 1.00 means no gain.

| Way to set points | Attacker's gain |
|---|---|
| General AI's formula | 1.89 (1.79 to 1.99) |
| Same points for all | 1.87 (1.78 to 1.99) |
| Age and type | 1.79 (1.69 to 1.90) |
| Simple rule from the data | 1.51 (1.43 to 1.61) |
| Straight-line model | 1.43 (1.35 to 1.52) |
| **Ours** | **1.24 (1.17 to 1.31)** |

This is where ours clearly wins. But a player with their own trained model could **still gain about 24%**. With no prizes there is little reason to try.

The easy-versus-overlooked comparison from the first draft is not used as proof, because our own model chose those groups.

**Not tested:** real players, real rescuers, and whether adoption speeds in the contest data still hold today.
