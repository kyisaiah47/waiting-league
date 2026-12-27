# Results: is it fun enough, and are the points fair?

*The first section is our early replay, used to choose the squad size. Section 3 is the newer one, with choices.*

## 1. How often does a player have something to see?
**Better, but not solved. With 11 animals instead of 5, a player has an own animal go home in 52 to 65% of weeks. That still leaves three and a half to five weeks in ten without one.**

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
| **6 teams (core, from the notebook)** | 0.8 to 1.2 | 52 to 65% | 22 to 25 days | 4.6 to 7.3 | 83 to 94% |
| 8 teams | 0.9 to 1.2 | 59 to 67% | 22 to 23 days | 7 to 10 | 85 to 94% |

**What fills the gaps, without a weekly chore**
- Friends' animals going home: something happens somewhere in a league of six on 48 to 62% of days.
- An animal's points step up on day 8 and day 31, because it has waited longer. This comes from the data.
- The lead changes 3 to 4 times a season.
- Doing nothing costs nothing: empty places refill overnight.

**Still dull:** a typical player has one stretch of over three weeks with no home of their own. In a league of six, 6 to 18% of weeks have nothing at all. We don't hide this with made-up events. The app should be a thing you glance at when a message comes, not a game you play every evening.

**Assumed, not known:** the contest data gives adoption speed in bands, not dates. We drew the exact day inside each band, and the listing day, at random.

## 2. Are the points fair?
**Yes, clearly fairer than simple rules and a general AI's guess. Against a plain straight-line model it is a tie on this test, but ours is harder to cheat.**

**How we tested.** 14,993 animals from 5,595 rescuers; no rescuer appears in both the learning and the testing part. We looked at 12 groups that our model did *not* choose, such as youngest, oldest, dogs, cats, mixed breed and few photos. Two of the groups were picked by the general AI's own rule. Fair means every group earns the same points per place in a squad: exactly 1.00. Ranges come from drawing whole rescuers again 400 times. The models are not trained again for each draw. Chance gaps only ever add to "how far off", so a range can sit mostly above its number.

| Way to set points | Worst group is off by | Average group is off by |
|---|---|---|
| Same points for all | 49% (42 to 58) | 23% (20 to 26) |
| Age and type | 25% (20 to 33) | 11% (10 to 14) |
| General AI's formula | 24% (21 to 30) | 13% (10 to 15) |
| Simple rule from the data | 27% (20 to 35) | 11% (9 to 14) |
| Straight-line model | 8.2% (6 to 15) | 2.6% (2 to 6) |
| **Ours** | 8.0% (5 to 15) | 2.6% (2 to 6) |

Ours beat all four simple rivals in every one of the 400 redraws. It beat the straight-line model in only 60% of them, which is **a tie**. We say "as fair as the best simple model", never "fairer".

**Every group, 1.00 is fair**
| Group | Same for all | Simple rule | Straight line | Ours (range) |
|---|---|---|---|---|
| Youngest fifth | 1.42 | 1.11 | 1.04 | 1.03 (0.98 to 1.09) |
| Oldest fifth | 0.70 | 0.88 | 1.04 | 0.95 (0.89 to 1.01) |
| Most photos | 1.29 | 1.09 | 0.99 | 1.00 (0.93 to 1.07) |
| Fewest photos | 0.78 | 0.84 | 1.01 | 0.95 (0.88 to 1.02) |
| Longest write-ups | 1.07 | 1.05 | 0.96 | 0.99 (0.90 to 1.06) |
| Dogs | 0.97 | 1.00 | 1.00 | 1.02 (0.97 to 1.05) |
| Cats | 1.04 | 1.00 | 0.99 | 0.98 (0.92 to 1.03) |
| Mixed breed | 0.86 | 0.89 | 0.96 | 0.98 (0.93 to 1.04) |
| Named breed | 1.11 | 1.09 | 1.03 | 1.01 (0.96 to 1.06) |
| Neutered | 0.71 | 0.94 | 0.92 | 1.00 (0.93 to 1.06) |
| General AI says it is easy | 1.49 | 1.27 | 1.00 | 1.02 (0.95 to 1.09) |
| General AI says it is hard | 0.67 | 0.80 | 1.01 | 0.92 (0.85 to 0.99) |

Our weakest groups are animals a general AI calls hard (8% underpaid), then animals with few photos and the oldest fifth (both 5%). The straight line pays these three closer to fair: 1.01, 1.01 and 1.04. We still use ours because it is harder to cheat, below. We searched for a better set-up without looking at these groups. It gained under one point in a hundred, so we kept the small model: [what we tried](notebook/search.md).

**Can a clever player cheat it?** We gave an attacker their own stronger model, trained on the same data, and let them take only the fifth of animals that our points undervalue most. 1.00 means no gain. The captain counts double. The second attacker's model is built from straight lines instead of trees.

| Way to set points | Attacker's gain | With a captain | A second attacker |
|---|---|---|---|
| General AI's formula | 1.83 (1.74 to 1.94) | 1.93 | 1.80 |
| Same points for all | 1.83 (1.74 to 1.93) | 1.90 | 1.81 |
| Age and type | 1.71 (1.63 to 1.82) | 1.80 | 1.70 |
| Simple rule from the data | 1.50 (1.43 to 1.60) | 1.52 | 1.49 |
| Straight-line model | 1.42 (1.34 to 1.51) | 1.47 | 1.30 |
| **Ours** | 1.20 (1.14 to 1.28) | 1.22 | 1.18 |

This is where ours clearly wins. But a player with their own trained model could **still gain about 23%**. With no prizes there is little reason to try.

**How steady are these numbers?** They come from the public notebook, so anyone can repeat them. The same code on our own computer, with other versions of the same tools, gave a worst group of 6.8% (straight line 8.5%) and a cheater's gain of 24% (straight line 43%). Three other ways of splitting the animals on our computer averaged 7.6% and 25%. We quote the notebook, also where our own computer looked better. Both sets are in `results/`.

**Is the gap to the straight line luck of the split?** No. The notebook trains both models and a new cheat again on ten splits of the animals (`ml/resplit.py`, `results/resplit.json`):

| Ten splits | Ours | Straight line | Ours better in |
|---|---|---|---|
| A cheat's gain | 23% (18% to 28%) | 42% (35% to 49%) | 10 of 10 |
| Average gap over ten groups | 2.3% | 3.1% | 10 of 10 |
| Worst of the ten groups | 5.8% | 8.5% | 10 of 10 |

The last two rows leave out the two groups a general AI chose, and those are where ours is weakest. With them in, the two models tie, so we still call fairness a tie. All ten splits use the same 14,993 animals, so this tests the split and not a new year of animals.

The easy-versus-overlooked comparison from the first draft is not used as proof, because our own model chose those groups.

## 3. Do choices matter?
**They change the kind of season you get. They raise your chance of winning only if you know more than our numbers. Doing nothing costs nothing.**

1,000 seasons, six teams, 14 weeks. One team chooses, five never touch anything. A fair share of wins is 16.7%.

| How the player chooses | Points against doing nothing | Wins the league | Weeks with an own animal home | Longest quiet spell |
|---|---|---|---|---|
| Does nothing |  | 16% (±2) | 55% | 25 days |
| At random | 0% (±3) | 17% (±2) | 55% | 25 days |
| Always the small number | +3% (±3) | 15% (±2) | 68% | 20 days |
| Always the big number | -8% (±4) | 16% (±2) | 35% | 36 days |
| Big when behind, small when ahead | -1% (±4) | 18% (±2) | 49% | 28 days |
| Has their own stronger model | +7% (±3) | 21% (±2) | 57% | 24 days |

- **Someone who knows more than our points** beats random choices by about 7% in points and wins 21% of leagues, against 17%, a gap that could be chance (each is ±2). We stood in for that person with a stronger model.
- **Going by the number alone doesn't win more leagues.** That is what fair points should do: no number is a free win.
- **Small numbers** give a livelier season: more homes, shorter waits, and about the same points. **Big numbers** give rare, big days, cost about 8% and end in last place in 26% of seasons, against 15% for doing nothing.
- **Write-up length, plain counts:** of 3,464 listings with under 20 words, 31.9% had no home by day 100. Of 2,721 with 100 or more, 25.2%. This compares different animals, so it does not show that longer text finds homes.
- **Still quiet:** a typical player has one stretch of about 25 days with no home of their own. Someone in the league has a home on half of all days.

**Not tested:** real players, real rescuers, and whether adoption speeds in the contest data still hold today.
