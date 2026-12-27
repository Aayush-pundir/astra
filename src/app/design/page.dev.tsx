import type { Metadata } from 'next';
import { Body, MoonPhase } from '@/components/Body';
import { WaterDrop } from '@/components/WaterDrop';
import { Button, KindTag, Plate, Skeleton, StateNote } from '@/components/ui';
import { GRAHAS } from '@/lib/astro';
export const metadata: Metadata = { title: 'Components' };
const COLOURS = [['bg', 'Background'], ['panel', 'Panel'], ['text', 'Text'], ['muted', 'Muted text'], ['gold', 'Gold'], ['violet', 'Violet, shapes'], ['violet-text', 'Violet, text'], ['blue', 'Blue'], ['good', 'Supports'], ['care', 'Take care'], ['bad', 'Error']];
/** A workshop page for the people who build Astra. The name page.dev.tsx keeps it out of the built app, see next.config.ts. */
export default function Design() {
  return (
    <div className="page"><h1>Components</h1><p className="lead">Every shared piece, in every state.</p>
      <Plate title="Colour"><ul className="swatches">{COLOURS.map(([v, n]) => <li key={v}><i style={{ background: `var(--${v})` }} /><span>{n}</span></li>)}</ul></Plate>
      <Plate title="Type"><p className="specimen">Shravana, 13°56′ Pisces</p><p>Body text in Hanken Grotesk. Page titles in Marcellus, after letters cut in stone.</p><p lang="hi" className="specimen">शनि, गुरु, राहु</p></Plate>
      <Plate title="Kinds of information"><div className="row"><KindTag kind="astronomy" /><KindTag kind="tradition" /><KindTag kind="record" /><KindTag kind="guidance" /></div></Plate>
      <Plate title="Buttons"><div className="row"><Button look="solid">Main</Button><Button>Second</Button><Button look="quiet">Quiet</Button><Button look="solid" disabled>Unavailable</Button></div></Plate>
      <Plate title="States"><div className="grid two"><StateNote state="empty" title="No entries yet">Your first one appears here.</StateNote><StateNote state="failed" title="Could not calculate the chart" action={<Button>Try again</Button>}>Your details are kept.</StateNote><StateNote state="offline" title="Offline. 2 entries waiting">They will be sent when you reconnect.</StateNote><StateNote state="loading" title="Calculating positions" /></div><Skeleton /></Plate>
      <Plate title="Water"><div className="drops"><figure><WaterDrop ml={null} target={2000} /><figcaption>Not logged</figcaption></figure><figure><WaterDrop ml={0} target={2000} /><figcaption>0 ml, recorded</figcaption></figure><figure><WaterDrop ml={900} target={2000} /><figcaption>900 of 2,000 ml</figcaption></figure><figure><WaterDrop ml={2400} target={2000} /><figcaption>Above target</figcaption></figure></div></Plate>
      <Plate title="Bodies"><ul className="bodies">{GRAHAS.map((g) => <li key={g}><Body id={g} size={96} phase={223} /><span>{g}</span></li>)}</ul></Plate>
      <Plate title="Moon phases"><ul className="bodies">{[0, 45, 90, 135, 180, 225, 270, 315].map((p) => <li key={p}><MoonPhase phase={p} size={64} /><span>{p}°</span></li>)}</ul></Plate>
    </div>);
}
