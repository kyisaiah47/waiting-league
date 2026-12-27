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

**Ours:** 140 seconds, 1920x1080, bright daylight, real screens recorded from the test site. Voice made on our own computer, music and effects made with Codex Sound, both named in the write-up.

**One question, answered at the end:** what if the animal nobody picks was worth more?
**Carried through every shot:** the yellow door.
**The one surprise:** the door opens again and the dog comes back. The points and the money go back too. No other entry shows its own bad day.
**Before:** a dog waits, and nobody is looking. **Break:** friends pick that dog on purpose. **Climb:** are the points fair, can they be cheated? **Turn:** the dog comes back. **Land:** the dog goes home, and stays.

| Seconds | Picture | Voice |
|---|---|---|
| 0-12.6 | Four phones on a sunny lawn, two of them enlarged as the rescuer confirms. Then the dog waits by the yellow door | A rescuer confirms it, and Bruno goes home. On every phone, at the same moment. Bruno is eight, and older dogs wait longer for a home. So what if the animal nobody picks was worth more? |
| 12.6-28.8 | The real app: a league starts, a squad runs on, one goes home | This is The Waiting League. It's fantasy football, but your squad is eleven animals waiting for a home. When one goes home, you score. The longer we expect the wait, the more it's worth. How do we know? Our model learned from fifteen thousand past PetFinder listings. |
| 28.8-41 | The dog's card: each reason adds up to 27. A new listing gets its number | Bruno is worth twenty-seven. Being eight adds ten. Being male takes off three. Every reason is on the card. And a brand new listing gets its number at once. |
| 41-66.2 | The door frame becomes the chart: 49, 24, 8. The straight line ties. Then the cheat test | But is it fair? Pay every animal the same, and one group is off by half. A general AI's formula? Off by a quarter. And ours? Just eight percent. Now, a plain straight-line model ties us there. So we sent in a cheater. A stronger AI that hunts for animals we pay too little. Over ten tries, a cheater gains forty-two percent against the straight line. Against ours, twenty-three. |
| 66.2-85.8 | Sponsor, limit, three shelters, gift. The "made up" label stays on | And the money? In our plan, a sponsor pays one ringgit a point, up to a limit, and the shelters split it evenly. Friends can chip in too. Today, the sponsor and every payment are made up. And if you've fallen for one? Tap Meet, and the shelter sees that someone is asking. It never changes the points. |
| 85.8-93.8 | One true line: written, approved by the rescuer, RM2 added | You can also write one true line for an animal. The rescuer checks it, friends cheer it, and the sponsor adds two ringgit. |
| 93.8-105.8 | The season album and evening lights, with the test-money label | And for ten ringgit, keep your season as an album. Your squad, the reasons, and everyone who went home. Nine ninety goes to shelters. Evening lights for your pitch, and not one extra point. |
| 105.8-118.7 | The dog comes back. Points and money go back, shown enlarged on two phones | Sponsor money waits fourteen days. Because sometimes, a dog comes back. Then the points go back, and so does the money. And in a real league, only the rescuer can mark a home. |
| 118.7-134 | Cost, the shared goal, what is next | There's no AI bill, and hosting is free for about four thousand players. Friends pay for one vaccination together. Our guess? A thousand players fund twenty-eight a season. Next: one real shelter. Because the win we want is one more dog going home. |
| 134-140.3 | Name and question, held still | So, who would you pick? |

Numbers are checked against `results/` before the voice is made. No contest row, photo or rescuer is shown. All animals are drawn and made up.
