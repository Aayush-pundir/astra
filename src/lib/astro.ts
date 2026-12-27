import { NINE, type BodyName, type Graha } from '@/engine/types';
export { SIGNS, ordinal } from '@/engine/vedic';
/** Display words and helpers. No astronomy is calculated here. */
export type BodyId = BodyName; export type { Graha };
export const GRAHAS = NINE;
export const RASHIS = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
export const HOUSES = ['Self, body', 'Money, family', 'Courage, siblings', 'Home, mother', 'Study, children', 'Work, health', 'Partnership', 'Change, shared money', 'Luck, teachers', 'Career, standing', 'Gains, friends', 'Rest, expenses'];
export const BODY: Record<BodyId, { hindi: string; short: string; hue: string }> = {
  Sun: { hindi: 'सूर्य', short: 'Su', hue: '#f2b35c' }, Moon: { hindi: 'चन्द्र', short: 'Mo', hue: '#dfe4f5' }, Mars: { hindi: 'मंगल', short: 'Ma', hue: '#e07a55' }, Mercury: { hindi: 'बुध', short: 'Me', hue: '#a9b0ba' }, Jupiter: { hindi: 'गुरु', short: 'Ju', hue: '#d9b08c' }, Venus: { hindi: 'शुक्र', short: 'Ve', hue: '#ecd3a4' },
  Saturn: { hindi: 'शनि', short: 'Sa', hue: '#d3b987' }, Rahu: { hindi: 'राहु', short: 'Ra', hue: '#b3a1ff' }, Ketu: { hindi: 'केतु', short: 'Ke', hue: '#ff9d8a' }, Uranus: { hindi: 'अरुण', short: 'Ur', hue: '#9fd6e3' }, Pluto: { hindi: 'यम', short: 'Pl', hue: '#c9b8a6' }, Neptune: { hindi: 'वरुण', short: 'Ne', hue: '#6f9bff' },
};
/** Classes of signs that all Parashari texts share. The short meanings are common convention, not quoted from a text. */
export const ELEMENT = ['Fire', 'Earth', 'Air', 'Water'] as const, MOTION = [['movable', 'begins things'], ['fixed', 'stays with things'], ['dual', 'adapts']] as const;
export const RULER: Graha[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
export const level = (score: number) => (score >= 58 ? 3 : score >= 45 ? 2 : 1);
export function degrees(lon: number): string { const t = Math.floor((((lon % 30) + 30) % 30) * 60 + 1e-6); return `${Math.floor(t / 60)}°${String(t % 60).padStart(2, '0')}′`; }
/** Words, never a percentage: the score is our own formula and not a probability. */
export const tone = (score: number) => (score >= 58 ? 'Supportive' : score >= 45 ? 'Mixed' : 'Demanding');
export const hours = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return `${h} h${m ? ` ${m} min` : ''}`; };
