"""python notebook.py OUT_FOLDER [picture.jpg] : builds the Kaggle notebook from the scripts in this folder, so both always hold the same code."""
import sys,os,json,base64
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];pic=sys.argv[2] if len(sys.argv)>2 else None;cells=[]
def md(t,att=None):
    c={'cell_type':'markdown','metadata':{},'source':t.strip().splitlines(True)}
    if att:c['attachments']={'league.jpg':{'image/jpeg':base64.b64encode(open(att,'rb').read()).decode()}}
    cells.append(c)
def code(t,hide=False):cells.append({'cell_type':'code','execution_count':None,'outputs':[],'metadata':{'_kg_hide-input':True} if hide else {},'source':t.strip().splitlines(True)})
def script(name):code(f'%%writefile ml/{name}.py\n'+open(f'{here}/{name}.py').read(),True)

md('''# The Waiting League: fair points for shelter animals
**Fantasy football for shelter animals.** You pick a squad of 11 who are waiting for a home. When one goes home, you score. The harder that home is to find, the more it is worth, so every animal is as good a pick as any other.

'''+('![The league on a phone](attachment:league.jpg)\n' if pic else '')+'''
A game like this lives or dies on its points. If puppies are easy points, everyone picks puppies and the old dog sits alone again. This notebook trains the model that sets the points, then tries hard to break it.

| Question | Short answer |
|---|---|
| Is every kind of animal an equally good pick? | Within about 3% on average, 8% at worst. A simple rule is off by up to 27% |
| Do we need anything clever for that? | A straight-line model ties on fairness. Ours is harder to cheat |
| Can a player with a strong model beat it? | A little: about 20% more points on the main split, against 42% with the straight-line model. Section 3 repeats it on nine more splits |
| Do a player's choices matter? | They change the kind of season. Only knowing more than our numbers seemed to win more often, and that gap could be chance. Doing nothing costs nothing |
| What does it cost to run? | Nothing per prediction. The model is one small file of decision trees |

Everything printed here is a total. No listing, photo, rescuer or single animal's prediction is shown or saved. Every animal in the app is made up. Data: PetFinder.my, through this contest.''',pic)

code('''
import os,sys,glob,json,subprocess,time
os.makedirs('ml',exist_ok=True)
T=next(p for g in ['/kaggle/input/*/petfinder-adoption-prediction/train/train.csv','/kaggle/input/*/*/petfinder-adoption-prediction/train/train.csv','/kaggle/input/petfinder-adoption-prediction/train/train.csv','/kaggle/input/*/*/*/petfinder-adoption-prediction/train/train.csv','/kaggle/input/**/train/train.csv'] for p in glob.glob(g,recursive=True))
def run(*a,**env):
    t=time.time();r=subprocess.run([sys.executable,*a],env={**os.environ,**env},capture_output=True,text=True)
    if r.returncode:print(r.stderr[-3000:]);raise SystemExit('stopped')
    print(f'{a[0]} finished in {time.time()-t:.0f} seconds')
import numpy as np,pandas as pd,matplotlib.pyplot as plt
INK,GREEN,YELLOW,GREY,PAPER='#183c32','#175546','#f0a800','#b9bfae','#fbf8ec'
plt.rcParams.update({'figure.facecolor':PAPER,'axes.facecolor':PAPER,'savefig.facecolor':PAPER,'text.color':INK,'axes.labelcolor':INK,'xtick.color':INK,'ytick.color':INK,'font.size':12,'axes.spines.top':False,'axes.spines.right':False,'axes.spines.left':False,'axes.edgecolor':GREY,'axes.titleweight':'bold','axes.titlelocation':'left','axes.titlesize':15})
''')
md('''## 1. What the points mean
**One point is one week of waiting.** An animal worth 12 is the kind that takes about 12 weeks to find a home at the pace similar animals found one.

The data does not give dates. It gives bands: the first week, days 8 to 30, days 31 to 90, or no home by day 100. So the model learns three separate questions: *of the animals still waiting at the start of this band, how many went home in it?* That also gives the game something natural: an animal that is still waiting on day 8 and day 31 becomes worth a different number.

Eighteen facts from the listing go in. Breed name and state stay out on purpose, and the only colour fact is whether the animal is all black: a player should be able to read the reasons and nod. Rescuer IDs are used only to keep one rescuer's animals together when testing, never as a clue.''')
script('common')
code('''
sys.path.insert(0,'ml');import common as C
d=pd.read_csv(T);risk,home=C.stages(d.AdoptionSpeed)
print(f'{len(d):,} listings from {d.RescuerID.nunique():,} rescuers')
display(pd.DataFrame({'Still waiting at the start':risk.sum(0),'Went home in this band':home.sum(0),'Share':(home.sum(0)/risk.sum(0)).round(2)},index=['First week','Days 8 to 30','Days 31 to 90']))
''')
md('''## 2. Is every kind of animal an equally good pick?
**The test.** Put one group of animals in a squad, say the oldest fifth. How many points does each place earn per week, against the average animal? **1.00 is fair.** Above 1.00, the group is easy money. Below, it is a sacrifice.

- Twelve groups that our model did not choose. Two of them were picked by a general AI's own formula.
- Five parts, and a rescuer's animals are always in one part only. Each animal gets its points from a model that never saw it or its rescuer.
- Ranges come from drawing whole rescuers again 400 times.

**The five rivals:** the same points for everyone, a table of age and type, a formula written by a general AI from what it knows about pets, a simple rule learned from the data (age, type, photos, breed, neutered), and a straight-line model (logistic regression) with every fact we use.''')
script('general_ai');script('fairness')
code('''
run('ml/fairness.py',T,'fairness.json','ml/general_ai.py',OOF='/tmp/points.npz')
F=json.load(open('fairness.json'))['methods'];pc=lambda x:f'{100*x:.1f}%'
NAMES={'same points':'Same points for all','general AI':"General AI's formula",'age and type':'Age and type','simple rule':'Simple rule from the data','straight-line model':'Straight-line model','ours':'Ours'}
display(pd.DataFrame([{'Way to set points':NAMES[k],'Worst group is off by':f"{pc(m['worst'])} ({pc(m['worst_range'][0])} to {pc(m['worst_range'][1])})",'Average group is off by':f"{pc(m['average'])} ({pc(m['average_range'][0])} to {pc(m['average_range'][1])})",'Ours is fairer in':pc(m['ours_better_share'])+' of redraws' if 'ours_better_share' in m else ''} for k,m in F.items()]).style.hide(axis='index'))
''')
code('''
G=list(F['ours']['groups']);fig,ax=plt.subplots(figsize=(11,7.2));y=np.arange(len(G))[::-1]
ax.axvspan(.95,1.05,color='#dfe8cf',zorder=0);ax.axvline(1,color=INK,lw=1.2)
for k,c,s,n in [('same points',GREY,70,'Same points for all'),('simple rule','#d9822b',70,'Simple rule from the data'),('straight-line model','#5b8fb9',70,'Straight-line model'),('ours',GREEN,130,'Ours, with its range')]:
    v=[F[k]['groups'][g] for g in G]
    if k=='ours':ax.hlines(y,[a[1] for a in v],[a[2] for a in v],color=GREEN,lw=3,alpha=.35)
    ax.scatter([a[0] for a in v],y,s=s,color=c,label=n,zorder=3,edgecolor=PAPER)
ax.set_yticks(y,G);ax.tick_params(length=0);ax.set_xlabel('Points earned per place and week, against the average animal. 1.00 is fair');ax.set_title('Every kind of animal earns about the same');ax.legend(frameon=False,ncols=2,loc='upper center',bbox_to_anchor=(.45,-.1));plt.tight_layout();plt.show()
''',True)
md('''**What this shows, good and bad**
- Simple rules leave easy money lying around. Youngest animals pay well over the odds and the oldest well under.
- **The straight-line model ties with ours.** On fairness alone, you could use it. We say so in the app's notes and in the write-up.
- **Our weak spot:** animals the general AI calls hard are paid 8% too little, and the oldest and those with the fewest photos 5%. The straight line gets these three closer to fair (1 to 4% too much). We still use the trees, because of section 3. Section 5 is our attempt to fix that.''')
md('''## 3. Can somebody cheat it?
Points can be fair on average and still have holes. So we build the cheat: a player who trains **their own stronger model** on every field in the data, including breed, colour and state, and takes only the fifth of animals that our points undervalue most.

1.00 means the cheat gains nothing over picking at random.

Our model is made of trees, and so is this cheat. To be sure that isn't what decides the result, a **second cheat** uses straight lines instead: every breed, colour and state as its own fact, with curves for age and photos.''')
script('exploit')
code('''
run('ml/exploit.py',T,'/tmp/points.npz','exploit.json',EDGE='/tmp/edge.npz')
E={k.replace('_',' '):v for k,v in json.load(open('exploit.json')).items()};K=sorted(NAMES,key=lambda k:-E[k][0]);fig,ax=plt.subplots(figsize=(11,4.4));y=np.arange(len(K))
ax.barh(y,[E[k][0]-1 for k in K],left=1,color=[GREEN if k=='ours' else GREY for k in K],height=.62)
for i,k in enumerate(K):ax.plot(E[k][1:3],[i,i],color=INK,lw=2);ax.text(E[k][2]+.012,i,f'{E[k][0]:.2f}',va='center',weight='bold')
ax.set_yticks(y,[NAMES[k] for k in K]);ax.tick_params(length=0);ax.set_xlim(1,2.1);ax.set_xlabel('Points a cheat earns for each point of a random player. 1.00 is cheat-proof');ax.set_title('Ours leaves the cheat the least');plt.tight_layout();plt.show()
display(pd.DataFrame([{'Way to set points':NAMES[k],'Cheat with trees':f'{E[k][0]:.2f} ({E[k][1]:.2f} to {E[k][2]:.2f})','Cheat with straight lines':'{:.2f} ({:.2f} to {:.2f})'.format(*E[k+', straight-line cheat'])} for k in K]).style.hide(axis='index'))
print('With a captain who counts double:',{NAMES[k]:E[k+', with captain'] for k in K})
''')
md('''**Is that gap luck?** One way of splitting the animals could flatter us. So both models are trained again on nine more splits, with a new cheat each time.''')
script('resplit')
code('''
run('ml/resplit.py',T,'/tmp/points.npz','resplit.json','10')
R=json.load(open('resplit.json'));r=pd.DataFrame(R['rows']);fig,ax=plt.subplots(figsize=(11,3.6));x=np.arange(len(r))
ax.bar(x-.2,r.line_cheat*100,.38,color=GREY,label='Straight-line model');ax.bar(x+.2,r.ours_cheat*100,.38,color=GREEN,label='Ours')
ax.set_xticks(x,['Main split']+[f'Split {i}' for i in x[1:]]);ax.tick_params(length=0);ax.set_ylabel('Extra points for a cheat, %');ax.set_title("What a cheat gains, on ten splits of the animals");ax.set_ylim(0,60);ax.legend(frameon=False,ncols=2,loc='upper right');plt.tight_layout();plt.show()
M=R['mean'];print(f"A cheat gains {pc(M['ours_cheat'])} on average with ours ({pc(R['min']['ours_cheat'])} to {pc(R['max']['ours_cheat'])}), and {pc(M['line_cheat'])} with the straight line ({pc(R['min']['line_cheat'])} to {pc(R['max']['line_cheat'])}). Ours is harder to cheat in {R['ours_harder_to_cheat_in']} of {R['splits']} splits.")
print(f"Fairness over the ten groups that need no outside AI: worst {pc(M['ours_worst'])} with ours and {pc(M['line_worst'])} with the straight line, average {pc(M['ours_average'])} and {pc(M['line_average'])}.")
''')
md('''This is where the trees earn their place over the straight line. The main split is kind to ours, so read the average of all ten too. And because players win no money and no prizes, there is little reason to cheat in the first place.''')
md('''## 4. Is it a game? Do choices matter?
Real seasons, replayed. Six teams, eleven animals each, fourteen weeks, with what really happened to each listing. One team makes choices, five never touch anything. A free place refills by itself overnight.

- **Choices:** the opening squad, a captain who counts double, and one of two animals for a free place.
- **The rule we set ourselves:** doing nothing must cost nothing. This is for people with jobs.

The data has bands, not dates, so the exact day inside a band and the listing day are drawn at random.''')
script('replay');script('choices')
code('''
run('ml/replay.py',T,'/tmp/points.npz','replay.json',LEAGUE='6',SQUADS='5,11')
run('ml/choices.py',T,'/tmp/points.npz','choices.json','1000',EXPERT='/tmp/edge.npz')
S=json.load(open('choices.json'))['ways'];SAY={'nothing':'Does nothing','coin flips':'Picks at random','quick':'Always takes the small number','brave':'Always takes the big number','reads the table':'Big when behind, small when ahead','expert':'Has a stronger model'}
display(pd.DataFrame([{'Player':SAY[k],'Points a season':round(w['points']),'Against doing nothing':f"{100*w['against_nothing']:+.0f}% (±{100*w['against_range']:.0f})",'Wins the league':pc(w['wins']),'Weeks with an own animal home':f"{100*w['weeks_with_own_home']:.0f}%",'Longest quiet spell':f"{w['longest_wait_days']:.0f} days"} for k,w in S.items()]).style.hide(axis='index'))
display(pd.DataFrame(json.load(open('replay.json')))[['squad','picks','weeks_with_own_home','longest_wait_days','days_with_league_home']].style.hide(axis='index').format(precision=2))
''')
md('''**Read honestly**
- Picking at random and doing nothing come out the same within the error range. Nobody is punished for being busy.
- Choices that use the numbers change the season you get. Small numbers give more homes and shorter waits. Big numbers give rare, big days.
- **Still quiet:** a typical team has one stretch of about three and a half weeks with no home of its own. A home somewhere in the league fills about half of all days.''')
md('''## 5. Trying to pay the underpaid animals fairly
The weak groups from section 2 must not be used to fix the model, or the test stops being a test. So the search never sees them.

- **Inside each training part only,** we compare larger models, averages of several models, and a small automatic correction. The correction looks for the most over- or underpaid band of *any* listing field, cut by machine.
- **The rule was written before the run:** take the smallest gap from fair pay, among set-ups that are no easier to cheat than today's.
- The outer part is scored once.

This is our second round. In the first, a larger model paid more fairly but was easier to cheat, so we added the second half of the rule. We say so because a search you repeat until you like the answer proves nothing.''')
script('improve2');script('nested')
code('''
run('ml/improve2.py',T,'search.json','1',OOF='/tmp/search.npz')
picked=[r['picked'] for r in json.load(open('search.json'))];print('Picked in the five parts:',picked)
''')
RESULT=len(cells);md('RESULT_OF_SEARCH')
md('''## 6. One listing, with its reasons
A player never sees a bare number. Each point is split between the facts of the listing with Shapley values: every order in which the facts could have been told is tried, and each fact gets its average effect. The rounded parts always add up to the total. This animal is made up.''')
script('export')
code('''
run('ml/export.py',T,'model.json','check.json')
from itertools import combinations;from math import factorial
M=json.load(open('model.json'))
def worth(f,stage):
    s=0
    for t in M['trees']:
        n=t[0]
        while len(n)>1:n=t[n[2] if (stage if n[0]==18 else f[n[0]])<=n[1] else n[3]]
        s+=n[0]
    return float(C.points(np.full((1,3),1/(1+np.exp(-s))))[0,stage])
K=C.FEATS;usual=dict(zip(K,[1,3,1,0,1,0,0,2,1,0,1,0,1,1,0,0,3,40]))          # a common dog listing
tom=dict(usual,Age=84,Female=0,Size=3,Photos=1,Words=12,Vaccinated=1)            # made up
FACT={'Seven years old':['Age'],'Male':['Female'],'Large when grown':['Size'],'Only one photo':['Photos'],'Short write-up':['Words'],'Vaccinated':['Vaccinated']};N=list(FACT)
val=lambda S:worth([tom[k] if any(k in FACT[g] for g in S) else usual[k] for k in K],0)
V={frozenset(c):val(c) for r in range(len(N)+1) for c in combinations(N,r)};n=len(N)
add={g:sum(factorial(len(c))*factorial(n-len(c)-1)/factorial(n)*(V[c|{g}]-V[c]) for c in V if g not in c) for g in N}
o=sorted(N,key=lambda g:-abs(add[g]));x=V[frozenset()];fig,ax=plt.subplots(figsize=(11,4.6));ax.barh(0,x,color=GREY);ax.text(x/2,0,f'{x:.1f}',ha='center',va='center')
for i,g in enumerate(o,1):
    ax.barh(i,add[g],left=x,color=YELLOW if add[g]>0 else '#7fb28f');ax.text(max(x,x+add[g])+.2,i,f'{add[g]:+.1f}',va='center',weight='bold');x+=add[g]
ax.barh(len(o)+1,x,color=GREEN);ax.text(x/2,len(o)+1,f'{x:.1f} points',ha='center',va='center',color='white',weight='bold')
ax.set_yticks(range(len(o)+2),['A common dog listing',*o,'This animal']);ax.invert_yaxis();ax.tick_params(length=0);ax.set_title('Why he is worth this much in his first week');plt.tight_layout();plt.show()
print('model.json:',os.path.getsize('model.json')//1000,'KB,',len(M['trees']),'trees')
''')
md('''**Try it with your own animal:** change `tom` and run the cell again. The same file runs inside the app, where you can type in any listing.

A reason describes listings, not worth. "Only one photo: +2" means similar animals with one photo waited longer. It does not prove that adding photos would shorten the wait.''')
md('''## 7. From points to shelter money
**What the game asks for.** When an animal goes home, its league sees a shared goal for the shelter and a small, optional gift. No entry fee, no prizes, no pressure, and a gift never buys points. The app in this contest uses test payments only.

| For 1,000 players in one 14-week season | Low | Middle | High |
|---|---|---|---|
| Players who give once | 3.3% | 6% (assumed) | 12% |
| Gift after a RM1 bank fee | RM9 | RM24 | RM24 |
| **Reaches shelters** | **RM297** | **RM1,440** | **RM2,880** |
| Running cost a month | $0 | $0 | $0 |

- The 3.3% and 12% are published rates for people who opened a donation page, not for players. The gift sizes are our guess. Even the low case could be too high.
- A sponsor who pays RM1 a point, up to a limit, is **unproven**. No business has agreed, so it is not in the table.
- **Cost:** no AI service is called. Points are worked out by walking small trees on a free web server. At 10,000 players the hosting comes to about $17.50 a month, $1.75 per 1,000 players, from the price list.''')
md('''## 8. What we do not know
- Adoption speed is in bands, so days inside a band are drawn, not known.
- The listings are from Malaysia, some years ago. New ones may move differently. Retraining takes seconds.
- An animal with no home by day 100 is not followed further. The points stop at 40.
- Fair on these twelve groups is not fair on every group anyone could name.
- Nobody has played a full real season. Homes and choices here are replayed from history.
- Whether players give is the biggest open question, and no model can answer it.

**Licence:** code Apache 2.0, text CC BY 4.0. Model data: PetFinder.my, through this contest.''')
code('''
import shutil;shutil.rmtree('ml/__pycache__',ignore_errors=True);print('Saved with this notebook, totals only:',sorted(os.listdir('.')))         # per-animal numbers stay in /tmp and are never saved
''')
r=f'{here}/../notebook/search.md';cells[RESULT]['source']=(open(r).read() if os.path.exists(r) else '**Result:** filled in after the runs.').strip().splitlines(True)
for i,c in enumerate(cells):c['id']=f'c{i}'
os.makedirs(out,exist_ok=True)
json.dump({'cells':cells,'metadata':{'kernelspec':{'display_name':'Python 3','language':'python','name':'python3'},'language_info':{'name':'python'}},'nbformat':4,'nbformat_minor':5},open(f'{out}/waiting-league.ipynb','w'),indent=1);print(len(cells),'cells')
