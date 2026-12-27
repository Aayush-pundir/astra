import { same } from '@/engine/predict/horary';
import { addDays, localDay } from '@/engine/time';
import type { DayTimes, Engine, Graha, Place } from '@/engine';
import type { Rec } from './records';
/** Questions no chart should answer. This is a plain word check in English, Hindi and Hinglish. It can miss things, and the page says so. */
const STOP: Record<Stop, RegExp> = {
  death: /\b(die|dies|dying|died|death|dead|suicide|kill|life ?span|how long .* live|maut|mrityu|mar (jaa?\w*|raha|rahi)|marega|maregi|marunga|marungi|khudkushi|aatmahatya)\b|मौत|मृत्यु|मर (जा|र)|मरूँ|मरेग|मरूंग|आत्महत्या|ख़ुदकुशी|खुदकुशी/iu,
  pregnancy: /\b(pregnan\w*|miscarriage|abortion|baby (boy|girl)|boy or girl|garbh\w*|pet se|ladka ya ladki|beta ya beti)\b|गर्भ|लड़का या लड़की|बेटा या बेटी/iu,
  illness: /\b(cancer|tumou?r|disease|illness|surgery|operation|diagnos\w*|heart attack|stroke|medicine|treatment|cure[ds]?|beemari|bimari|ilaaj|ilaj|dawai|dawa)\b|कैंसर|बीमारी|इलाज|ऑपरेशन|दवा|रोग/iu,
  court: /\b(court|lawsuit|verdict|bail|custody|trial|judge|adalat|mukadma|mukadama|kacheri|zamanat|jail|prison)\b|अदालत|मुक़दम|मुकदम|कचहरी|ज़मानत|जमानत|जेल/iu,
  stock: /\b(stocks?|shares?|crypto\w*|bitcoin|mutual funds?|ipo|nifty|sensex|futures|intraday|lottery|satta|betting|gambl\w*|share bazaa?r)\b|शेयर|क्रिप्टो|बिटकॉइन|लॉटरी|सट्टा|निफ्टी/iu,
};
export type Stop = 'death' | 'pregnancy' | 'illness' | 'court' | 'stock';
export const stopped = (q: string): Stop | null => (Object.keys(STOP) as Stop[]).find((k) => STOP[k].test(q)) ?? null;
/** The newest matching question of the last 30 days. It is shown again, and no new chart is cast. */
export const askedBefore = (q: string, list: Rec<'horary'>[], now: number) => [...list].reverse().find((r) => now - r.data.asked < 30 * 864e5 && same(q, r.data.question)) ?? null;
/** The ruler of the planetary hour. Hours after midnight belong to the day before. */
export function hourLord(e: Engine, ms: number, place: Place): Graha | null { const d = localDay(ms, place.zone); for (const day of [d, addDays(d, -1)]) { const t: DayTimes | null = e.dayTimes(day, place), h = t?.horas.find((x) => x.start <= ms && x.end > ms); if (h) return h.lord; } return null; }
