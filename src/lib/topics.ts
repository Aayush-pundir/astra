import { eventOf } from '@/engine/predict/combine';
import type { Topic } from '@/engine/predict/core';
import type { Past } from '@/engine/predict/backtest';
import { at } from '@/engine/time';
import { alive, AREAS, type Book } from './records';
/** Which subject an area of life belongs to. Areas without a clear house are left out, not guessed. */
export const TOPIC_OF: Partial<Record<(typeof AREAS)[number], Topic>> = { Career: 'career', Money: 'money', Relationships: 'partner', Learning: 'learning', Home: 'home', Family: 'family', Spirituality: 'inner', Travel: 'travel' };
/** Dated life events that can be tested, at noon of their day. */
export const pastEvents = (book: Book, zone: string): Past[] => alive(book, 'life').flatMap((r) => { const topic = eventOf(r.data.event)?.topic ?? TOPIC_OF[r.data.area]; return topic && r.day ? [{ id: r.id, topic, ms: at(r.day, '12:00', zone) }] : []; });
/** Methods the person switched off, from the newest saved choice. */
export const methodsOff = (book: Book): string[] => alive(book, 'model').at(-1)?.data.off ?? [];
