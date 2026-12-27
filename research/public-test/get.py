import subprocess,sys,time,datetime as D
out='wd/'; k,p=sys.argv[1:3]
def q(a,b,depth=0):
    Q=f'SELECT ?p ?b ?m WHERE {{ ?p p:P569/psv:P569 ?bv . ?bv wikibase:timePrecision 11 ; wikibase:timeValue ?b . FILTER(?b >= "{a}T00:00:00Z"^^xsd:dateTime && ?b < "{b}T00:00:00Z"^^xsd:dateTime) ?p p:{p}/pqv:P580 ?mv . ?mv wikibase:timePrecision 11 ; wikibase:timeValue ?m . }}'
    r=subprocess.run(['curl','-sG','-m','70','-A','research-script/1.0','-H','Accept: text/csv','https://query.wikidata.org/sparql','--data-urlencode','query='+Q],capture_output=True,text=True).stdout
    if r.startswith('p,b,m') and 'Exception' not in r:
        print(k,a,b,r.count('\n')-1,flush=True); return r.replace('\r','').split('\n')[1:]
    if depth>5: print('GAP',k,a,b,flush=True); return []
    time.sleep(3 if 'Exception' in r else 20); x,y=D.date.fromisoformat(a),D.date.fromisoformat(b); m=str(x+(y-x)/2); return q(a,m,depth+1)+q(m,b,depth+1)
import os
for y in range(int(sys.argv[3]),int(sys.argv[4])):
    if os.path.exists(f'{out}{k}_{y}.csv'): continue
    rows=[l for l in q(f'{y}-01-01',f'{y+1}-01-01') if l]; open(f'{out}{k}_{y}.csv','w').write('p,b,m\n'+'\n'.join(rows)+'\n'); time.sleep(1)
print('END',k,flush=True)
