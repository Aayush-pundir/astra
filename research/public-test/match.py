# Finds the Wikidata item of each timed birth by exact birth date and name. Names are used only to match and are not kept.
import csv,subprocess,sys,time,re,unicodedata,datetime as D,os
part,parts=int(sys.argv[1]),int(sys.argv[2])
def norm(s): return [w for w in re.split(r'[^a-z]+',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode()) if len(w)>1]
def day(x):
    if x['DATE']: return x['DATE'][:10]
    ut=D.datetime.fromisoformat(x['DATE-UT']); return (ut+D.timedelta(hours=float(x['LG'] or 0)/15)).date().isoformat()
r=[x for x in csv.DictReader(open('x/ogdb-time.csv'),delimiter=';') if x['DATE'] or x['DATE-UT']]; by={}
for x in r: by.setdefault(day(x),[]).append(x)
days=sorted(by)[part::parts]
def q(ds):
    v=' '.join(f'"{d}T00:00:00Z"^^xsd:dateTime' for d in ds)
    Q=f'SELECT ?p ?b ?l WHERE {{ VALUES ?b {{ {v} }} ?p wdt:P569 ?b ; rdfs:label ?l . FILTER(LANG(?l) IN ("en","fr","de","it","mul")) }}'
    for k in range(4):
        t=subprocess.run(['curl','-s','-m','70','-A','research-script/1.0','-H','Accept: text/csv','https://query.wikidata.org/sparql','--data-urlencode','query='+Q],capture_output=True,text=True).stdout
        if t.startswith('p,b,l') and 'Exception' not in t: return list(csv.DictReader(t.replace('\r','').split('\n')))
        time.sleep(4)
    if len(ds)>10: h=len(ds)//2; return q(ds[:h])+q(ds[h:])
    print('GAP',len(ds),flush=True); return []
old=[l.split(',') for l in open(f'wd/match_{part}.csv').read().replace('\r','').split('\n')[1:-1]]
stop=old[-1][2] if len(old[-1])==3 and len(old[-1][2])==10 else old[-2][2]; old=[r for r in old if len(r)==3 and len(r[2])==10 and r[2]<stop]; start=days.index(stop)
fh=open(f'wd/match_{part}.csv','w'); o=csv.writer(fh); o.writerow(['ogid','qid','date']); o.writerows(old); n=len(old); days=days[start:]; print('resume',start,n,flush=True)
for i in range(0,len(days),60):
    ds=days[i:i+60]; got={}; tmp={}
    for w in (x for x in q(ds) if x.get('b') and x.get('l')): tmp.setdefault((w['b'][:10],w['p'].split('/')[-1]),[]).append(set(norm(w['l'])))
    for (b_,p_),ls in tmp.items(): got.setdefault(b_,[]).append((p_,ls))
    for d in ds:
        for x in by[d]:
            f,g=norm(x['FNAME']),norm(x['GNAME']); hit=[p for p,ls in got.get(d,[]) if f and any(set(f)<=l and (not g or set(g)&l) for l in ls)]
            if len(set(hit))==1: o.writerow([x['OGID'],hit[0],d]); n+=1
    fh.flush()
    if i%300==0: print(i,len(days),n,flush=True)
print('END',n,flush=True)
