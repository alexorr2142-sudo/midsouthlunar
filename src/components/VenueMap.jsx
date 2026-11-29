import { Link } from 'react-router-dom'
import { useLang } from '../i18n/LanguageContext'
import event from '../data/event.json'

// Zone fills alternate red and gold so neighbouring areas stay distinct.
const FILL = ['#B5121B', '#D4A017', '#8A0E15', '#F3D27A', '#B5121B']
const NUM_TEXT = ['#FFFFFF', '#2A1A12', '#FFFFFF', '#2A1A12', '#FFFFFF']

/**
 * FR-12 (stretch): schematic venue map. The drawing only carries numbers and
 * letters, and the legend underneath carries the names, so the map works in
 * every language without text overflowing the shapes. Zone and landmark
 * positions live in event.json (venueMap) so MCCC can redraw it for 2028
 * without touching code (HO-10).
 */
export default function VenueMap() {
  const { t, pick } = useLang()
  const { zones, landmarks } = event.venueMap
  const zoneName = (z) => pick(event.stages[z.stage])

  return (
    <section className="mt-12" aria-labelledby="zones-h" data-testid="venue-map">
      <h2 id="zones-h" className="font-display text-2xl font-bold text-red-dark">{t('visit.zonesTitle')}</h2>
      <p className="mt-1 text-sm text-ink/75">{t('visit.zonesNote')}</p>
      <div className="mt-4 grid gap-6 md:grid-cols-5 items-start">
        <div className="card md:col-span-3 p-3">
          <svg viewBox="0 0 400 300" className="w-full h-auto" role="img" aria-label={t('visit.zonesTitle')} aria-describedby="zones-svg-desc">
            <desc id="zones-svg-desc">{[...zones.map((z) => `${z.n} ${zoneName(z)}`), ...landmarks.map((l) => `${l.mark} ${pick(l.label)}`)].join(', ')}</desc>
            {/* North rideshare lot and main parking, outside the building */}
            <rect x="120" y="8" width="160" height="34" rx="6" fill="#2A1A12" fillOpacity="0.08" stroke="#2A1A12" strokeOpacity="0.25" strokeDasharray="4 3" />
            <rect x="10" y="262" width="250" height="32" rx="6" fill="#2A1A12" fillOpacity="0.08" stroke="#2A1A12" strokeOpacity="0.25" strokeDasharray="4 3" />
            {/* Building outline */}
            <rect x="12" y="52" width="376" height="196" rx="10" fill="#FFF8EC" stroke="#8A0E15" strokeWidth="3" />
            {zones.map((z, i) => (
              <g key={z.stage}>
                <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="8" fill={FILL[i % FILL.length]} fillOpacity="0.9" />
                <circle cx={z.x + z.w / 2} cy={z.y + z.h / 2} r="16" fill="#FFFFFF" fillOpacity={NUM_TEXT[i] === '#FFFFFF' ? 0.2 : 0.55} />
                <text x={z.x + z.w / 2} y={z.y + z.h / 2 + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill={NUM_TEXT[i % NUM_TEXT.length]}>{z.n}</text>
              </g>
            ))}
            {/* Entrance gap in the building wall */}
            <rect x="205" y="244" width="40" height="8" fill="#FFF8EC" />
            {landmarks.map((l) => (
              <g key={l.id}>
                <circle cx={l.x} cy={l.y} r="11" fill="#2A1A12" stroke="#F3D27A" strokeWidth="2" />
                <text x={l.x} y={l.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#F3D27A">{l.mark}</text>
              </g>
            ))}
            <text x="384" y="24" textAnchor="end" fontSize="12" fontWeight="700" fill="#2A1A12" aria-hidden="true">N ↑</text>
          </svg>
        </div>
        <div className="md:col-span-2 grid gap-5">
          <div>
            <h3 className="font-display text-lg font-bold text-red-dark">{t('visit.zonesAreas')}</h3>
            <ol className="mt-2 grid gap-2">
              {zones.map((z, i) => (
                <li key={z.stage} className="flex items-center gap-3" data-testid="zone-item">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-bold" style={{ background: FILL[i % FILL.length], color: NUM_TEXT[i % NUM_TEXT.length] }} aria-hidden="true">{z.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="sr-only">{z.n}. </span>
                    <span className="font-semibold">{zoneName(z)}</span>{' '}
                    <Link to={`/schedule?stage=${z.stage}`} className="text-sm text-red underline whitespace-nowrap" data-testid={`zone-link-${z.stage}`}>{t('visit.zonesSeeSchedule')}</Link>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-red-dark">{t('visit.zonesArrival')}</h3>
            <ul className="mt-2 grid gap-2">
              {landmarks.map((l) => (
                <li key={l.id} className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-bold text-gold-light" aria-hidden="true">{l.mark}</span>
                  <span><span className="sr-only">{l.mark}. </span>{pick(l.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
