'use client';
import { Body } from '@/components/Body';
import { offsetAt } from '@/engine/time';
import { useApp } from '@/lib/app';

const at = (h: number, r: number): [number, number] => { const a = ((h / 24) * 360 + 90) * (Math.PI / 180); return [+(Math.cos(a) * r).toFixed(2), +(Math.sin(a) * r).toFixed(2)]; };
const arc = (from: number, to: number, r: number) => { const [x1, y1] = at(from, r), [x2, y2] = at(to, r); return `M${x1},${y1} A${r},${r} 0 ${(to - from + 24) % 24 > 12 ? 1 : 0} 1 ${x2},${y2}`; };

/** The day as a 24-hour instrument scale: midnight at the bottom, noon at the top. */
export function DayDial() {
  const { engine, natal, home, today, now, clock } = useApp(), t = engine.dayTimes(today, home), lord = engine.periodNow(natal, now).md.lord, phase = engine.panchang(now, home).phase;
  const hour = (ms: number) => (((ms + offsetAt(ms, home.zone)) / 3600000) % 24 + 24) % 24, h = hour(now), [nx, ny] = at(h, 148), [ix, iy] = at(h, 122);
  const hora = t?.horas.find((x) => x.start <= now && now < x.end);
  return (
    <figure className="dial">
      <div className="dial-face"><div className="dial-lord"><Body id={lord} size={210} phase={phase} priority /></div><svg viewBox="-172 -172 344 344" role="img" aria-label={t ? `Day scale. Sunrise ${clock(t.rise)}, sunset ${clock(t.set)}. Abhijit ${clock(t.abhijit[0])} to ${clock(t.abhijit[1])}. Rahu Kalam ${clock(t.rahu[0])} to ${clock(t.rahu[1])}. Time now ${clock(now)}.` : `Day scale. The Sun does not rise and set here today. Time now ${clock(now)}.`}>
        <circle r="138" className="dial-night" />{t && <path d={arc(hour(t.rise), hour(t.set), 138)} className="dial-day" />}
        {Array.from({ length: 96 }, (_, i) => { const q = i / 4, big = i % 24 === 0, full = i % 4 === 0, [x1, y1] = at(q, 130), [x2, y2] = at(q, big ? 114 : full ? 121 : 126); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={big ? 'tick big' : 'tick'} />; })}
        {[0, 6, 12, 18].map((q) => { const [x, y] = at(q, 104); return <text key={q} x={x} y={y + 4}>{q === 0 ? '12 am' : q === 12 ? '12 pm' : q < 12 ? `${q} am` : `${q - 12} pm`}</text>; })}
        {t && <><path d={arc(hour(t.abhijit[0]), hour(t.abhijit[1]), 152)} className="dial-good" /><path d={arc(hour(t.rahu[0]), hour(t.rahu[1]), 152)} className="dial-care" /></>}
        <line x1={ix} y1={iy} x2={nx} y2={ny} className="dial-now" /><circle cx={nx} cy={ny} r="4.5" className="dial-dot" />
      </svg></div>
      <figcaption>
        <dl>
          <div><dt>{lord}</dt><dd>rules your main period now</dd></div>
          {t ? <><div><dt>Sun</dt><dd>{clock(t.rise)} to {clock(t.set)}</dd></div>
            <div><dt><i className="key good" />Abhijit</dt><dd>{clock(t.abhijit[0])} to {clock(t.abhijit[1])}</dd></div>
            <div><dt><i className="key care" />Rahu Kalam</dt><dd>{clock(t.rahu[0])} to {clock(t.rahu[1])}</dd></div>
            {hora && <div><dt>Hora</dt><dd>{hora.lord}, until {clock(hora.end)}</dd></div>}</> : <div><dt>Sun</dt><dd>does not rise and set here today</dd></div>}
        </dl>
      </figcaption>
    </figure>
  );
}
