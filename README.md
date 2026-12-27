# The Waiting League

Fantasy football for shelter animals. You get a squad of 11 who are waiting for a home. When one finds a family, you score. The harder that home is to find, the more it is worth.

**[Play it](https://kyisaiah47.dev/hackathons/waiting-league/) · [Watch the film](https://youtu.be/0CdmOB6h9Xs) · [Notebook](https://www.kaggle.com/code/kyisaiah47/the-waiting-league) · [Write-up](WRITEUP.md)**

Points come from a model trained on 14,993 past PetFinder.my listings. A sponsor pays for each point, up to a limit, and shelters share the pot evenly.

**What is real and what is not:** the points model and its test results are real. The animals, shelters, sponsor and payments in the game are made up. No real money moves.

## Run it
```
cd app
npm install
npm test
npm run dev        # http://localhost:8797
```
Try it with friends: start a league, share the code, and open the rescuer's page on another phone.

**Two more ways to raise money, both with test payments:** a player writes one true line for an animal, the rescuer approves it, and the sponsor pays RM2. And the season album, RM10, a keepsake of your own squad to keep, share and print. RM9.90 reaches the shelters. Neither changes a single point.

## How it fits together
| Part | What it does |
|---|---|
| `app/src/league.ts` | The rules of the game, shared by the server and every page |
| `app/src/score.ts` | Turns a listing into points and plain reasons. No outside AI service |
| `app/src/worker.ts` | One small live server per league (Cloudflare Durable Object) |
| `app/src/client/` | The game and the rescuer's page |
| `app/src/album.ts`, `app/src/client/album.tsx` | The season album: its pages, its price and what reaches shelters |
| `app/check/album.mjs` | Buys, opens and checks an album, and that a wrong key opens nothing |
| `app/check/lost.mjs` | Wrong links say so, and two payment windows charge once |
| `app/check/live.mjs` | Six players and a rescuer in one league, checked for the same result on every screen |
| `app/check/record.mjs` | Films three separate browsers in one league |
| `ml/` | Training, fairness, cheating, choices and replay checks, and the search for fairer points |
| `notebook/` | The Kaggle notebook, built from `ml/` by `ml/notebook.py`, and what the search found |
| `results/` | The numbers those checks produced in the notebook. `this-computer/` holds the same checks run on our own computer |

## Train it again
Download the contest data from [PetFinder.my AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good) and keep it outside this repository. It may not be shared, so it is not here.
```
pip install pandas scikit-learn lightgbm
python ml/export.py train.csv model.json check.json
OOF=points.npz python ml/fairness.py train.csv fairness.json ml/general_ai.py
EDGE=edge.npz python ml/exploit.py train.csv points.npz exploit.json
EXPERT=edge.npz python ml/choices.py train.csv points.npz choices.json 1000
```
Every animal is tested by a model that never saw it or its rescuer. See [RESULTS.md](RESULTS.md) for the numbers, including what did not work, [notebook/search.md](notebook/search.md) for the search that we did not ship, and [MONEY.md](MONEY.md) for the money and its sources.

## Credits
Pictures and movement: made with OpenAI Codex. Every animal in them is made up. Model data: PetFinder.my, through the Kaggle contest. Code: Apache 2.0. Text: CC BY 4.0. Fonts: Gabarito and Atkinson Hyperlegible Next, both OFL.
