# Design notes

## How each number is shown
| Where seen | Reader | Job | The one fact |
|---|---|---|---|
| Animal card | A player | Trust the points | Every reason adds up to the number shown |
| Table | A player | See who leads | Points, after animals that came back are taken off |
| Pot | A player or sponsor | See the money | What is pledged, what is given, what is left under the limit |
| Fairness chart | A judge | Decide if the points are fair | How far the worst group is from 1.00 |
| Cheating chart | A judge | Decide if it can be gamed | What an attacker with their own model gains |

Same meaning everywhere: **yellow** is a home, **green** is our model, **grey** is every other way to set points.

## Demo video
**Contest rules for it:** YouTube, 3 minutes or less, show the working product, say which payments are simulated. The video alone decides who reaches the Top 100. "Flashy editing earns nothing", so motion has to explain something.

**Ours:** under 2 minutes, 1920x1080, bright daylight, real screens recorded from the test site. Voice made on our own computer, music and effects made with Codex Sound, both named in the write-up.

**One question, answered at the end:** what if the animal nobody picks was worth the most?
**Carried through every shot:** the yellow door.
**The one surprise:** the door opens again and the dog comes back. The points and the money go back too. No other entry shows its own bad day.
**Before:** a dog waits, and nobody is looking. **Break:** friends pick that dog on purpose. **Climb:** are the points fair, can they be cheated? **Turn:** the dog comes back. **Land:** the dog goes home, and stays.

| Seconds | Picture | Voice |
|---|---|---|
| 0-9 | Four phones on a sunny lawn: three friends and a rescuer. The rescuer taps once. The dog gets up and trots out through the yellow door on every phone at once | A rescuer taps once, and Bruno goes home. On every phone, at the same moment, a friend just scored. |
| 9-15 | Push through the door into the full squad | What if the animal nobody picks was worth the most? |
| 15-27 | One phone, big. Pick a squad, eleven places fill | This is The Waiting League. Fantasy football, but your squad is eleven animals waiting for a home. |
| 27-44 | Bruno's card. Each reason slides on and adds to the number. Then a brand new listing gets its number at once | Bruno's number is the weeks we expect Bruno to wait. Old adds. Big adds. Every reason is on the card, and a brand new listing gets its number at once. |
| 44-62 | The door frame becomes the chart. Fair is the doorway; each way of setting points is a bar that sticks out of it | Is that fair? Pay every animal the same, and one group is off by half. A general AI's formula, by a quarter. Ours, by seven percent. |
| 62-72 | The straight-line model steps up level with ours, then the cheat test | A simple straight-line model ties us on that. But a cheater gains 43 percent against it, and 24 against ours. |
| 72-88 | The path: sponsor, limit, pot, three shelters. "Made up" label stays on the whole time | In our plan a sponsor pays one ringgit a point, up to a limit, and shelters split it evenly. Friends can chip in. Here the sponsor and every payment are made up. |
| 88-98 | Music drops out. The door opens again. The dog walks back in | And if Bruno comes back? The points go back. So does the money. |
| 98-108 | Cost, three plain lines | It runs without any AI service. Hosting is free for about four thousand players. After that, under two dollars a month per thousand. |
| 108-118 | Bruno trots out again. The door closes. Name and address. Last 2 seconds still | So who would you pick? |

Numbers are checked against `results/` before the voice is made. No contest row, photo or rescuer is shown. All animals are drawn and made up.
