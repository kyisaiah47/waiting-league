# We tried to raise the two underpaid groups. It helped a little, so we left the model alone.

**The problem.** Animals with few photos earn about 6% too little for their place in a squad. Animals a general AI calls hard earn about 8% too little.

**The rule we set.** We never tuned on the twelve test groups. A machine cut every listing field into bands, and ten set-ups were compared inside the training parts only. The winner was scored once on animals it had never seen.

**Round one** made pay fairer but the points easier to cheat. So we ran a second round with one more rule: no winner may be easier to cheat than today's model. That makes this a second look at the same data, and the ranges below don't account for it.

**Round two, average of three different splits**

| | Today's model | Best set-up found |
|---|---|---|
| Worst group is off by | 7.6% | 6.9% |
| Average group is off by | 2.7% | 2.3% |
| Fewest photos (1.00 is fair) | 0.94 | 0.95 |
| General AI says hard | 0.92 | 0.93 |
| What a cheater gains | 25% | 26% |

The gain showed up in all three splits, and in 83 to 91% of redraws. It is real but small: well under one point on almost every card.

**Decision: keep today's model.** The better set-up needs five models in place of one, so the file and the work per animal would grow five times, for a gap that would still be about 7%. Changing the kind of trees doesn't fix it. More facts about these animals might, such as photo quality, or how long similar animals waited this year.

Code: `ml/improve.py`, `ml/improve2.py`, `ml/nested.py`. Totals: `results/search/`.
