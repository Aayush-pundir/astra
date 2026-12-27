# First dated wedding, office, award and child for each matched person. Numbers only, no names.
import csv,glob,subprocess,time,sys
from concurrent.futures import ThreadPoolExecutor
ids=[]
for f in sorted(glob.glob('wd/match_?.csv')): ids+=[r['qid'] for r in csv.DictReader(open(f))]
ids=sorted(set(ids)); print('people',len(ids),flush=True)
P={'wedding':'?p p:P26/pqv:P580 ?mv .','office':'?p p:P39/pqv:P580 ?mv .','award':'?p p:P166/pqv:P585 ?mv .','child':'?p wdt:P40/p:P569/psv:P569 ?mv .'}
def q(k,c,d=0):
    Q='SELECT ?p (MIN(?m) AS ?d) WHERE { VALUES ?p { '+' '.join('wd:'+i for i in c)+' } '+P[k]+' ?mv wikibase:timePrecision 11 ; wikibase:timeValue ?m . } GROUP BY ?p'
    for t in range(5):
        r=subprocess.run(['curl','-s','-m','65','-A','research-script/1.0','-H','Accept: text/csv','https://query.wikidata.org/sparql','--data-urlencode','query='+Q],capture_output=True,text=True).stdout
        if r.startswith('p,d') and 'Exception' not in r: return [(k,x['p'].split('/')[-1],x['d'][:10]) for x in csv.DictReader(r.splitlines())]
        time.sleep(3*(t+1))
    print('GAP',k,len(c),flush=True); return []
jobs=[(k,ids[i:i+400]) for k in P for i in range(0,len(ids),400)]
with ThreadPoolExecutor(3) as ex: rows=[r for x in ex.map(lambda j:q(*j),jobs) for r in x]
w=csv.writer(open('wd/events.csv','w')); w.writerow(['kind','qid','date']); w.writerows(rows)
import collections; print(collections.Counter(r[0] for r in rows))
