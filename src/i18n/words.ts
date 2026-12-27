import { LORDS } from '@/engine/rules';
import { H3, L3 } from './w3';
import { W1 } from './w1';
import { W2 } from './w2';
import { W4 } from './w4';
import { W5 } from './w5';
import { W5A } from './w5a';
import { W5B } from './w5b';
import { W5C } from './w5c';
import { W6C } from './w6c';
import { W6A } from './w6a';
/** Both dictionaries come from one list, so every English line has a Hindi and a Hinglish form or neither. */
export const ROWS = `${W1}${W2}${W4}${W5}${W5A}${W5B}${W5C}${W6C}${W6A}`.split('\n').filter(Boolean).map((l) => l.split('|')), HI: Record<string, string> = {}, HINGLISH: Record<string, string> = {};
const cells = (s: string) => s.split('\n').flatMap((l) => l.split('|')), h = cells(H3), l = cells(L3);
LORDS.flat().forEach((p, i) => { HI[p.text] = h[i]; HINGLISH[p.text] = l[i]; });
for (const [en, hi, hing] of ROWS) { HI[en] = hi; HINGLISH[en] = hing; }
