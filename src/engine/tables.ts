/**
 * Rule tables, moved unchanged from the first app (legacy/src/guide.js). tests/unit/parity.test.ts proves they still agree.
 * BAV: BPHS 66. GOOD, EXEMPT, EFFECT, DEC: Phaladeepika 26. NATURE: BPHS 34. Wording is our own paraphrase.
 */
export const BAV: Record<string, string[]> = {
    Sun: ['1 2 4 7 8 9 10 11','3 6 10 11','1 2 4 7 8 9 10 11','3 5 6 9 10 11 12','5 6 9 11','6 7 12','1 2 4 7 8 9 10 11','3 4 6 10 11 12'],
    Moon: ['3 6 7 8 10 11','1 3 6 7 10 11','2 3 5 6 9 10 11','1 3 4 5 7 8 10 11','1 4 7 8 10 11 12','3 4 5 7 9 10 11','3 5 6 11','3 6 10 11'],
    Mars: ['3 5 6 10 11','3 6 11','1 2 4 7 8 10 11','3 5 6 11','6 10 11 12','6 8 11 12','1 4 7 8 9 10 11','1 3 6 10 11'],
    Mercury: ['5 6 9 11 12','2 4 6 8 10 11','1 2 4 7 8 9 10 11','1 3 5 6 9 10 11 12','6 8 11 12','1 2 3 4 5 8 9 11','1 2 4 7 8 9 10 11','1 2 4 6 8 10 11'],
    Jupiter: ['1 2 3 4 7 8 9 10 11','2 5 7 9 11','1 2 4 7 8 10 11','1 2 4 5 6 9 10 11','1 2 3 4 7 8 10 11','2 5 6 9 10 11','3 5 6 12','1 2 4 5 6 7 9 10 11'],
    Venus: ['8 11 12','1 2 3 4 5 8 9 11 12','3 5 6 9 11 12','3 5 6 9 11','5 8 9 10 11','1 2 3 4 5 8 9 10 11','3 4 5 8 9 10 11','1 2 3 4 5 8 9 11'],
    Saturn: ['1 2 4 7 8 10 11','3 6 11','3 5 6 10 11 12','6 8 9 10 11 12','5 6 11 12','6 11 12','3 5 6 11','1 3 4 6 10 11'],
  };
export const GOOD: Record<string, Record<number, number>> = {
    Sun: { 3:9, 6:12, 10:4, 11:5 }, Moon: { 1:5, 3:9, 6:12, 7:2, 10:4, 11:8 }, Mars: { 3:12, 6:9, 11:5 },
    Mercury: { 2:5, 4:3, 6:9, 8:1, 10:8, 11:12 }, Jupiter: { 2:12, 5:4, 7:3, 9:10, 11:8 },
    Venus: { 1:8, 2:7, 3:1, 4:10, 5:9, 8:5, 9:11, 11:3, 12:6 }, Saturn: { 3:12, 6:9, 11:5 },
    Rahu: { 3:0, 6:0, 10:0, 11:0 }, Ketu: { 3:0, 6:0, 10:0, 11:0 },
  };
export const EXEMPT: Record<string, string> = { Sun: 'Saturn', Saturn: 'Sun', Moon: 'Mercury', Mercury: 'Moon' };
export const VERSE: Record<string, string> = { Sun:'9-11', Moon:'12', Mars:'13-16', Mercury:'17', Jupiter:'18-20', Venus:'21', Saturn:'22-23', Rahu:'24', Ketu:'2' };
/** The text gives Ketu no lines of its own: verse 2 only says that the nodes are like the Sun. */
export const cite26 = (g: string) => (g === 'Ketu' ? 'Our own wording. Phaladeepika 26, v2 only likens Ketu to the Sun.' : `Phaladeepika 26, v${VERSE[g]}`);
export const EFFECT: Record<string, string[]> = {
    Sun: ['tiring, so pace yourself','watch spending and promises','fresh position, confidence and health','rest and home need care','the mind is restless, avoid arguments','obstacles clear, rivals step back','travel and strain, stay humble','keep clear of quarrels with authority','pride can cost you, keep a low profile','a big task gets completed','recognition and gains','expenses and friction with friends'],
    Moon: ['a fresh, fortunate start','money slips easily, hold back','efforts succeed','unease, stay close to home','low mood, be kind to yourself','health and energy recover','happiness with people','surprises, keep plans flexible','tiredness, slow down','wishes get fulfilled at work','joy and gains','spending and rest'],
    Mars: ['irritable energy, cool down first','harsh words cost money','bold effort wins','restless at home','heat in relationships, pause before replying','rivals retreat, strong for effort','friction with a partner','drive and spend carefully','low stamina, avoid ego fights','overwork risk','gains, property and drive','hidden drains on energy and cash'],
    Mercury: ['think before you spend','money through skill and speech','be careful whom you trust with words','income and comfort at home','misunderstandings with loved ones','success in study and work','talks go sideways, write things down','unexpected gain','small hurdles in plans','work and happiness flow','prosperity and good news','keep sensitive matters private'],
    Jupiter: ['expensive changes, plan them','money, family warmth and respected words','obstacles to position, be patient','family matters weigh on you','good company, learning and support','rivals and health need care','partnerships and happy travel','tiring journeys, save money','prosperity and wisdom in all things','guard your position and savings','gains, honour and children','worry over property and spending'],
    Venus: ['enjoyment and charm','money and comfort','prosperity','friends and happiness','creativity and love','avoid social slip-ups','relationship strain','gains','happiness and grace','quarrels over small things','safety and comfort','pleasant gains'],
    Saturn: ['heavy, slow, needs patience','protect money and family peace','job strength, support and income','home and comforts feel stretched','decisions feel cloudy','steady all-round success','distance and travel','losses if careless, keep routines','delays, hold to your values','extra responsibility at work','gains and honour through hard work','effort without quick return'],
    Rahu: ['confusion about yourself','watch money and speech','courage and happiness','unsettled at home','speculation goes wrong','you outsmart problems','unclear partnerships','avoid shortcuts','beliefs are tested','unusual gains at work','happiness and gains','hidden expenses'],
    Ketu: ['detached from yourself','watch money and speech','courage without fuss','unsettled at home','scattered focus','problems dissolve','distance in partnerships','avoid risk','beliefs are tested','quiet progress at work','unexpected gains','good for solitude, not spending'],
  };
export const DEC: Record<string, number> = { Sun: 0, Mars: 0, Jupiter: 1, Venus: 1, Moon: 2, Saturn: 2 };
export const NATURE: string[][] = [['Jupiter Sun Mars','Saturn Mercury Venus'],['Saturn Sun','Jupiter Venus Moon'],['Venus','Mars Jupiter Sun'],['Mars Jupiter Moon','Venus Mercury'],['Mars Jupiter Sun','Mercury Venus Saturn'],['Mercury Venus','Mars Jupiter Moon'],['Saturn Mercury Moon','Jupiter Sun Mars'],['Jupiter Moon Sun','Venus Mercury Saturn'],['Mars Sun Mercury','Venus'],['Venus Mercury','Mars Jupiter Moon'],['Venus Saturn','Jupiter Moon Mars'],['Mars Moon Jupiter','Saturn Venus Sun Mercury']];
export const HOUSES: string[] = ['self, body and confidence','money, family and speech','courage, skills and siblings','home, mother and peace of mind','study, creativity and children','work, health and competition','marriage and partnership','change, research and shared money','luck, teachers and dharma','career and public standing','income, friends and wishes','rest, foreign places and expenses'];
export const PERIOD: Record<string, string> = {
    Sun:'visibility, authority and self-respect', Moon:'people, feelings and home', Mars:'drive, property and competition', Mercury:'skill, trade, study and accounts',
    Jupiter:'learning, guidance, growth and savings', Venus:'relationships, comfort and art', Saturn:'discipline, duty and slow, lasting results',
    Rahu:'ambition, technology, foreign links and unusual routes', Ketu:'letting go, research and inner work',
  };
export const YOGAS: string[] = ['Vishkumbha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
export const BADYOGA: number[] = [1, 6, 9, 10, 13, 17, 19, 27];
export const KARANA: string[] = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti'];
export const GROUP: [string, string, number[]][] = [['Swift and movable','travel, trade, learning and quick starts',[0,6,7,12,14,21,22,23]],['Fixed','anything meant to last: contracts, home, commitments',[3,11,20,25]],['Fierce','bold, hard tasks; not ceremonies',[1,9,10,19,24]],['Sharp','research, cutting out, ending things; not new starts',[5,8,17,18]],['Soft','friendship, art, love and gentle work',[4,13,16,26]],['Mixed','routine work and focused goals',[2,15]]];
export const TARA: [string, number][] = [['Janma',-3],['Sampat',9],['Vipat',-8],['Kshema',7],['Pratyari',-7],['Sadhaka',9],['Vadha',-10],['Mitra',7],['Parama Mitra',5]];
export const LORDTIP: Record<string, string[]> = {
    Sun: ['Meet seniors, take the lead, get sunlight early.','ego clashes','Offer water to the rising Sun, or thank your father or a mentor.'],
    Moon: ['Care for people, home and your own mood.','deciding while emotional','Call your mother or someone who raised you. Drink enough water.'],
    Mars: ['Do the hardest task first. Exercise.','anger and rash driving','Work the body hard for 20 minutes, or help a sibling.'],
    Mercury: ['Clear email, accounts, study and paperwork.','careless messages','Write one page: what matters, what does not.'],
    Jupiter: ['Learn, teach, ask for advice, plan money.','over-promising','Read something wise, or share knowledge or food with someone.'],
    Venus: ['Give time to love, beauty and good company.','overspending on comfort','Do one kind thing for your partner or a friend.'],
    Saturn: ['Finish pending work. Keep the routine.','shortcuts and complaints','Serve someone who works hard for you, or clean one neglected corner.'],
  };
export const LORD: string[] = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
