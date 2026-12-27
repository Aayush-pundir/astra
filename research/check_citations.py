"""Fails if a document cites an id missing from sources.csv. Lists unused ids. Add --links to test every URL."""
import csv, glob, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = {r['id']: r for r in csv.DictReader(open(f'{root}/research/sources.csv'))}
used, bad = set(), []
for p in sorted(glob.glob(f'{root}/docs/*.md')):
    for grp in re.findall(r'\[((?:[ACEHLTX]\d+)(?:, ?[ACEHLTX]\d+)*)\]', open(p).read()):
        for i in re.split(r', ?', grp):
            used.add(i); i in src or bad.append((os.path.basename(p), i))
print('cited', len(used), 'of', len(src), '| missing:', bad or 'none', '| unused:', sorted(set(src) - used) or 'none')
if '--links' in sys.argv:
    def hit(r):
        c = subprocess.run(['curl','-sL','-o','/dev/null','-m','20','-A','Mozilla/5.0','-w','%{http_code}',r['url']], capture_output=True, text=True).stdout
        return r['id'], c, r['url']
    with ThreadPoolExecutor(12) as ex: res = list(ex.map(hit, src.values()))
    print('links ok', sum(c == '200' for _, c, _ in res)); [print(' ', *x) for x in res if x[1] != '200']
sys.exit(bool(bad))
