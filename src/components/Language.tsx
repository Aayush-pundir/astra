'use client';
import { Choice } from '@/components/ui';
import { own } from '@/i18n/core';
import { useApp } from '@/lib/app';
import type { Prefs } from '@/lib/records';
const LANGS: [Prefs['lang'], string][] = [['en', 'English'], ['hi', 'हिन्दी'], ['hinglish', 'Hinglish']];
/** The language of the whole app. Each name is written in its own language, so it can be found from any other. */
export function Language({ wide }: { wide?: boolean }) {
  const { prefs, put } = useApp(), set = (lang: Prefs['lang']) => put('prefs', { ...prefs, lang }, { id: 'prefs', day: null, quiet: true });
  if (wide) return <Choice hideLabel label="Language" value={prefs.lang} onChange={set} options={LANGS.map(([value, name]) => ({ value, text: own(name) }))} />;
  return <select className="lang" aria-label="Language" value={prefs.lang} onChange={(e) => set(e.target.value as Prefs['lang'])}>{LANGS.map(([value, name]) => <option key={value} value={value}>{own(name)}</option>)}</select>;
}
