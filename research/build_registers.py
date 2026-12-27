"""Writes sources.csv (every source the documents cite) and catalogue.csv (library records found, none reviewed).
Run: python3 research/build_registers.py [folder of Internet Archive search results]"""
import csv, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); DATE = '2026-12-27'
# id, title, url, type, how far it was read
P, V, S, O = 'primary', 'vendor page', 'secondary', 'official'
FULL, SUM = 'page read', 'search summary only'
SRC = [
('C1','Co-Star, US App Store',V,FULL,'https://apps.apple.com/us/app/id1264782561'),
('C2','The Pattern, US App Store',V,FULL,'https://apps.apple.com/us/app/id1071085727'),
('C3','The Pattern privacy policy',V,FULL,'https://www.thepattern.com/privacy-policy'),
('C4','TimePassages, US App Store',V,FULL,'https://apps.apple.com/us/app/timepassages-astrology/id488946918'),
('C5','AstroSage Kundli AI, US App Store',V,FULL,'https://apps.apple.com/us/app/-/id824705526'),
('C6','AstroSage privacy policy',V,FULL,'https://www.astrosage.com/privacy-policy.asp'),
('C7','Drik Panchang, App Store',V,FULL,'https://apps.apple.com/app/id1321271821'),
('C8','ClickAstro website',V,FULL,'https://www.clickastro.com/'),
('C9','ClickAstro privacy policy',V,FULL,'https://www.clickastro.com/privacy-policy'),
('C10','ClickAstro, US App Store',V,FULL,'https://apps.apple.com/us/app/clickastro-horoscope/id1444986768'),
('C11','Prokerala astrology page',V,FULL,'https://www.prokerala.com/astrology/'),
('C12','Prokerala API pricing',V,FULL,'https://api.prokerala.com/pricing'),
('C13','Prokerala API privacy policy',V,FULL,'https://api.prokerala.com/privacy'),
('C14','Astro.com homepage',V,FULL,'https://www.astro.com/'),
('C15','Astro.com privacy policy',V,FULL,'https://www.astro.com/contact/legal_e.htm'),
('C16','Surfshark, astrology apps and privacy',S,SUM,'https://surfshark.com/research/chart/astrology-apps-privacy'),
('A1','Swiss Ephemeris overview',O,FULL,'https://www.astro.com/swisseph/swephinfo_e.htm'),
('A2','Swiss Ephemeris price page',O,FULL,'https://www.astro.com/swisseph/swephprice_e.htm'),
('A3','Swiss Ephemeris programming manual',O,'page partly read','https://www.astro.com/swisseph/swephprg.htm'),
('A4','Swiss Ephemeris general documentation',O,'page partly read','https://www.astro.com/swisseph/swisseph.htm'),
('A5','JPL Horizons API',O,FULL,'https://ssd-api.jpl.nasa.gov/doc/horizons.html'),
('A6','JPL Horizons manual',O,FULL,'https://ssd.jpl.nasa.gov/horizons/manual.html'),
('A7','Time zone database, theory and pragmatics',O,FULL,'https://data.iana.org/time-zones/theory.html'),
('A8','Astronomy Engine README',V,SUM,'https://raw.githubusercontent.com/cosinekitty/astronomy/master/README.md'),
('A9','astronomy-engine package record',V,FULL,'https://registry.npmjs.org/astronomy-engine/latest'),
('A10','sweph package record',V,FULL,'https://registry.npmjs.org/sweph/latest'),
('A11','swisseph-wasm package record',V,FULL,'https://registry.npmjs.org/swisseph-wasm/latest'),
('A12','Bhatnagar, zero point of the Indian calendar, IAU Symposium',P,SUM,'https://resolve.cambridge.org/core/journals/symposium-international-astronomical-union/article/effect-of-the-new-equinox-definition-on-the-zeropoint-of-longitude-of-the-indian-calendar/93E5CF48518F9C350FB67FFC82E27187'),
('A13','Positional Astronomy Centre, Kolkata, history',O,FULL,'https://packolkata.imd.gov.in/history.php'),
('A14','GNU AGPL licence text',O,SUM,'https://gnu.org/l/agpl'),
('T1','Brihat Parashara Hora Shastra, overview',S,SUM,'https://en.wikipedia.org/wiki/Brihat_Parashara_Hora_Shastra'),
('T2','Shyamasundara Dasa, on the authenticity of BPHS',S,SUM,'https://shyamasundaradasa.com/jyotish/resources/articles/bphs.html'),
('T3','Jaimini Sutras, B. Suryanarain Rao, 1949 scan',P,'catalogue record only','https://archive.org/details/in.ernet.dli.2015.486584'),
('T4','Krishnamurti Padhdhati vol. 1, scan',P,'catalogue record only','https://archive.org/details/in.ernet.dli.2015.128044'),
('T5','Lal Kitab 1941, scan',P,'catalogue record only','https://archive.org/details/LalKitab1941_572'),
('T6','Ptolemy, Tetrabiblos, tr. Robbins 1940',P,SUM,'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/'),
('T7','Vettius Valens, Anthologies, on the Riley translation',S,SUM,'https://roger-pearse.com/weblog/2010/12/13/the-mark-riley-translation-of-vettius-valens'),
('T8','Lilly, Christian Astrology, 1659 scan',P,'catalogue record only','https://archive.org/details/b30328524_0001'),
('T9','Phaladeepika, V. Subrahmanya Sastri, 1950 scan',P,'catalogue record only','https://archive.org/details/phaladeepika-2nd-ed.-1950-by-v-subrahmanya-sastri'),
('T10','Calendar Reform Committee history, scan',P,SUM,'https://archive.org/details/HistoryOfCalendarPanchangaCommittee'),
('T11','Copyright Act 1957, chapter V',O,SUM,'https://copyright.gov.in/Copyright_Act_1957/chapter_v.html'),
('T12','Deva Keralam book 3, Santhanam, scan',P,'catalogue record only','https://archive.org/details/nbln-deva-keralam-chandra-kala-nadi-book-3-by-achyuta-o'),
('E1','Carlson, A double-blind test of astrology, Nature 1985',P,SUM,'https://www.nature.com/articles/318419a0'),
('E2','Narlikar and others, Indian test of astrology, account',S,SUM,'https://thoughtnaction.antisuperstition.org/?p=616'),
('E3','Narlikar and others, abstract as posted',S,SUM,'https://groups.google.com/g/iisc-freethinkers/c/Xh9RZ8fOdp0'),
('E4','Barnum effect',S,SUM,'https://en.wikipedia.org/wiki/Barnum_effect'),
('H1','WHO physical activity fact sheet',O,FULL,'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
('H2','Adult sleep duration consensus, AASM and SRS 2015',P,SUM,'https://pmc.ncbi.nlm.nih.gov/articles/PMC4434546/'),
('H3','EFSA dietary reference values for water 2010',P,SUM,'https://core.ac.uk/download/13780775.pdf'),
('H4','National Academies water intake release 2004',O,SUM,'https://www.nationalacademies.org/news/report-sets-dietary-intake-levels-for-water-salt-and-potassium-to-maintain-health-and-reduce-chronic-disease-risk'),
('H5','ICMR-NIN Dietary Guidelines for Indians 2024',O,'could not be opened (over the reader size limit)','https://nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf'),
('H6','ICMR guideline on salt, news report',S,SUM,'https://www.indiatvnews.com/health/icmr-releases-dietary-guidelines-for-indians-says-restrict-salt-intake-2024-05-10-930567'),
('H7','Daily steps meta-analysis, Lancet Public Health 2025',P,SUM,'https://pubmed.ncbi.nlm.nih.gov/40713949/'),
('H8','Time to form a habit, systematic review 2024',P,SUM,'https://pubmed.ncbi.nlm.nih.gov/39685110/'),
('H9','UCL summary of Lally habit study',O,SUM,'https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit'),
('H10','MyFitnessPal use in eating disorders 2017',P,SUM,'https://pubmed.ncbi.nlm.nih.gov/28843591/'),
('H11','Diet and fitness apps and disordered eating, review 2025',P,SUM,'https://pubmed.ncbi.nlm.nih.gov/39671845/'),
('H12','Smartphone interventions for depression, meta-analysis',P,SUM,'https://pmc.ncbi.nlm.nih.gov/articles/PMC5608852'),
('H13','WHO-5 questionnaire',O,SUM,'https://cdn.who.int/media/docs/default-source/mental-health/who-5_english-original4da539d6ed4b49389e3afe47cda2326a.pdf'),
('X1','Next.js blog',V,FULL,'https://nextjs.org/blog'),
('X2','next package record',V,FULL,'https://registry.npmjs.org/next/latest'),
('X3','three package record',V,FULL,'https://registry.npmjs.org/three/latest'),
('X4','@react-three/fiber package record',V,FULL,'https://registry.npmjs.org/@react-three/fiber/latest'),
('X5','react package record',V,FULL,'https://registry.npmjs.org/react/latest'),
('X6','Supabase pricing',V,FULL,'https://supabase.com/pricing.md'),
('X7','Supabase regions',V,FULL,'https://supabase.com/docs/guides/platform/regions'),
('X8','Supabase row level security guide',V,FULL,'https://supabase.com/docs/guides/database/postgres/row-level-security'),
('X9','Vercel Hobby plan',V,FULL,'https://vercel.com/docs/plans/hobby'),
('X10','Vercel terms, Hobby use',V,'page partly read','https://vercel.com/legal/terms'),
('X11','Vercel pricing',V,FULL,'https://vercel.com/pricing'),
('X12','Claude API pricing',V,FULL,'https://platform.claude.com/docs/en/about-claude/pricing'),
('X13','Claude API and data retention',V,'page partly read','https://platform.claude.com/docs/en/manage-claude/api-and-data-retention'),
('X14','Anthropic, how long organisation data is stored',V,SUM,'https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data'),
('X15','Claude search results and citations',V,SUM,'https://platform.claude.com/docs/en/build-with-claude/search-results'),
('X16','WebKit, web push on iPhone',V,FULL,'https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/'),
('X17','Google Fit and Health Connect comparison guide',O,SUM,'https://developer.android.com/health-and-fitness/health-connect/comparison-guide'),
('X18','Health Connect FAQ',O,SUM,'https://d.android.com/guide/health-and-fitness/health-connect/frequently-asked-questions'),
('X19','Apple Health needs a native app',S,SUM,'https://www.themomentum.ai/blog/do-you-need-a-mobile-app-to-access-apple-health-data'),
('X20','Temporal browser support',S,SUM,'https://web-platform-dx.github.io/web-features-explorer/features/temporal'),
('X21','WCAG 2.2 target size',O,SUM,'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum'),
('L1','Digital Personal Data Protection Act 2023, Gazette text',O,'relevant sections read','https://prsindia.org/files/bills_acts/bills_parliament/2023/Digital_Personal_Data_Protection_Act,_2023.pdf'),
('L2','DPDP Rules 2025, SCC Online highlights',S,'page partly read','https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/'),
('L3','DPDP Rules, rule 7 on breaches',S,SUM,'https://www.dpdpa.com/dpdparules/rule7.html'),
]
with open(f'{HERE}/sources.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['id','title','type','extent_read','url','accessed'])
    w.writerows([*r, DATE] for r in SRC)
print('sources', len(SRC))
if len(sys.argv) > 1:
    drop = re.compile(r'mimansa|mimamsa|grihya|penguin|jiddu|reader$|shocking world|kupdf|number games|navels', re.I)
    rows, seen = [], set()
    for p in sorted(glob.glob(sys.argv[1] + '/ia_*.json')):
        track = os.path.basename(p)[3:-5]
        for x in json.load(open(p))['response']['docs']:
            one = lambda v: '; '.join(map(str, v)) if isinstance(v, list) else str(v or '')
            t = one(x.get('title'))
            if x['identifier'] in seen or drop.search(t): continue
            seen.add(x['identifier'])
            rows.append([track, t, one(x.get('creator')), one(x.get('year')), one(x.get('language')), one(x.get('licenseurl')), 'https://archive.org/details/' + x['identifier'], 'uploader claim, not verified' if x.get('licenseurl') else 'unknown', 'no', DATE])
    with open(f'{HERE}/catalogue.csv', 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['search_track','title','creator','year','language','licence_url','url','licence_status','reviewed','accessed']); w.writerows(rows)
    print('catalogue records', len(rows))
