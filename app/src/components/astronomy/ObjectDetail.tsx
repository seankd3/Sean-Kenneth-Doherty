import { ArrowUpRight, Download } from 'lucide-react';
import type { AstronomyObject } from '@/lib/content/astronomy-types';
import type { FilterRow } from '@/lib/astronomy-filter';
import {
  CREDIT_NOTE,
  RELEASE,
  TONE_CLASSES,
  formatDate,
  formatDecDms,
  formatObsTime,
  formatRaHms,
  formatUtc,
  orbitCaveat,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import ObjectNav from './ObjectNav';

const NIGHT_COLORS = ['#c9a962', '#38bdf8', '#f472b6', '#a3a3a3', '#4ade80'];
const nightColor = (night: number) => NIGHT_COLORS[(night - 1) % NIGHT_COLORS.length];

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">{label}</dt>
      <dd className="mt-0.5 text-lg text-white tabular-nums">{children}</dd>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-2.5 grid grid-cols-1 sm:grid-cols-[14rem_1fr] gap-1 sm:gap-4">
      <dt className="text-[#8a8a8a]">{label}</dt>
      <dd className="text-[#d4d4d4] break-all">{children}</dd>
    </div>
  );
}

/** Residual scatter (O−C, arcsec) drawn on the server. */
function Residuals({ o }: { o: AstronomyObject }) {
  const pts = o.observations.filter((ob) => ob.resE !== null && ob.resN !== null);
  if (pts.length === 0) return null;
  const size = 300;
  const c = size / 2;
  const peak = Math.max(0.2, ...pts.map((p) => Math.hypot(p.resE!, p.resN!)));
  const max = Math.ceil(peak * 10) / 10;
  const scale = (c - 24) / max;
  const rings = [max / 2, max];
  return (
    <figure>
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[300px] h-auto" role="img" aria-label={`Position residuals for ${o.id}; RMS ${o.rmsArcsec.toFixed(3)} arcseconds`}>
        <line x1={12} y1={c} x2={size - 12} y2={c} stroke="#262626" />
        <line x1={c} y1={12} x2={c} y2={size - 12} stroke="#262626" />
        {rings.map((r) => (
          <g key={r}>
            <circle cx={c} cy={c} r={r * scale} fill="none" stroke="#2a2a2a" />
            <text x={c + 4} y={c - r * scale + 11} fill="#8a8a8a" fontSize="9" fontFamily="monospace">
              {r.toFixed(2)}″
            </text>
          </g>
        ))}
        <circle cx={c} cy={c} r={o.rmsArcsec * scale} fill="#c9a962" fillOpacity={0.07} stroke="#c9a962" strokeDasharray="4 3" />
        {pts.map((p, i) => (
          <circle key={i} cx={c + p.resE! * scale} cy={c - p.resN! * scale} r={3.6} fill={nightColor(p.night)} stroke="#0a0a0a" />
        ))}
        <text x={c} y={10} fill="#8a8a8a" fontSize="9" textAnchor="middle" fontFamily="monospace">N</text>
        <text x={size - 4} y={c - 4} fill="#8a8a8a" fontSize="9" textAnchor="end" fontFamily="monospace">E</text>
      </svg>
      <figcaption className="mt-2 text-xs text-[#8a8a8a] leading-relaxed">
        Each dot is one position minus the fitted orbit (east and north, arcseconds), coloured by night. The dashed
        circle is the RMS, {o.rmsArcsec.toFixed(3)}″.
      </figcaption>
    </figure>
  );
}

export default function ObjectDetail({
  o,
  navRows,
  classLabels,
}: {
  o: AstronomyObject;
  navRows: FilterRow[];
  classLabels: Record<string, string>;
}) {
  const nights = [...new Set(o.observations.map((ob) => ob.night))];
  const catalogs = [...new Set(o.observations.map((ob) => ob.astCat))];
  const hasExtras = o.observations.some((ob) => ob.expnum !== null);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      <ObjectNav id={o.id} rows={navRows} labels={classLabels} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pt-8 pb-8 sm:pt-10">
          <p className="font-aerospace-display text-[11px] uppercase tracking-[0.18em] text-[#c9a962]">
            Unidentified moving object · {o.instrument} ({o.observatoryCode})
          </p>
          <h1 className="mt-2 font-aerospace-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">{o.id}</h1>
          <p className="mt-4 text-base text-[#c4c4c4] max-w-3xl leading-relaxed">
            {o.nObs} positions over {o.nNights} nights ({o.dateStart} to {o.dateEnd}) measured from archival {o.instrument}{' '}
            images ({o.telescope}, proposal {o.proposal}) and submitted to the IAU Minor Planet Center on{' '}
            {formatDate(o.submittedUtc)}.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center px-2.5 py-1 border font-aerospace-display text-xs ${TONE_CLASSES[o.status.tone]}`}>
              MPC status (as of {formatDate(o.status.checkedUtc)}): {o.status.label}
            </span>
            {o.status.designation && (
              <span className="font-aerospace-display text-sm text-[#c9a962]">Designation {o.status.designation}</span>
            )}
          </div>
          <p className="mt-2 text-xs text-[#8a8a8a] max-w-3xl">{o.status.meaning}</p>

          <dl className="mt-7 pt-5 border-t border-[#222] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6 font-aerospace-display">
            <Spec label="O−C RMS">{o.rmsArcsec.toFixed(3)}″</Spec>
            <Spec label="Median mag">{o.magMed !== null ? o.magMed.toFixed(1) : '—'}</Spec>
            <Spec label="Arc">{o.arcDays.toFixed(2)} d</Spec>
            <Spec label="RA (median)">{formatRaHms(o.raMed)}</Spec>
            <Spec label="Dec (median)">{formatDecDms(o.decMed)}</Spec>
            <Spec label="Position catalog">{catalogs.map((c) => c.replace(/^Gaia(\d)$/, 'Gaia DR$1')).join(', ')}</Spec>
          </dl>
        </header>

        <section aria-labelledby="images-heading" className="py-8 border-t border-[#222]">
          <h2 id="images-heading" className="font-wedding-display text-2xl sm:text-3xl">Image cutouts</h2>
          {o.images ? (
            <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <figure className="lg:col-span-4">
                <picture>
                  <source media="(prefers-reduced-motion: reduce)" srcSet={withBasePath(o.images.poster.src)} />
                  <img
                  src={withBasePath(o.images.blink.src)}
                  alt={`${o.id} blinking between ${o.images.frames} exposures`}
                  width={o.images.blink.width}
                  height={o.images.blink.height}
                  className="w-full max-w-[360px] h-auto bg-black [image-rendering:pixelated]"
                  />
                </picture>
                <figcaption className="mt-2 text-xs text-[#8a8a8a] leading-relaxed">
                  The {o.images.frames} cutouts played in time order. Each is centred on the predicted position, so the
                  object holds still at the green cross while background stars drift.
                </figcaption>
              </figure>
              <figure className="lg:col-span-8">
                <a href={withBasePath(o.images.sheet.src)} target="_blank" rel="noopener noreferrer" className="block border border-[#222] hover:border-[#c9a962]">
                  <img
                    src={withBasePath(o.images.sheet.src)}
                    alt={`${o.id}: ${o.images.frames} cutouts side by side`}
                    width={o.images.sheet.width}
                    height={o.images.sheet.height}
                    loading="lazy"
                    className="w-full h-auto bg-black"
                  />
                </a>
                <figcaption className="mt-2 text-xs text-[#8a8a8a] leading-relaxed">
                  All cutouts side by side, from the pipeline&apos;s review sheet (shown light-on-dark). The object is at
                  the green cross in each.
                </figcaption>
              </figure>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#a3a3a3] max-w-3xl">
              Cutouts for this early submission are not published on this site. The positions below are the submitted
              record.
            </p>
          )}
        </section>

        <section aria-labelledby="orbit-heading" className="py-8 border-t border-[#222] grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h2 id="orbit-heading" className="font-wedding-display text-2xl sm:text-3xl">Orbit</h2>
            {o.orbit ? (
              <>
                <p className="mt-2 text-sm text-[#a3a3a3]">
                  {orbitCaveat(o.orbit.arcDays)}. Region implied by these elements:{' '}
                  <span className="text-white">{o.orbit.classLabel}</span>.
                </p>
                <dl className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 font-aerospace-display">
                  <Spec label="a">{o.orbit.a.toFixed(2)} AU</Spec>
                  <Spec label="e">{o.orbit.e.toFixed(2)}</Spec>
                  <Spec label="q">{o.orbit.q.toFixed(2)} AU</Spec>
                  <Spec label="Q">{o.orbit.Q.toFixed(2)} AU</Spec>
                </dl>
                <p className="mt-4 text-xs text-[#8a8a8a] leading-relaxed">
                  An orbit from a few days of positions is loosely constrained, especially a and e. Only more
                  observations, linked by the MPC, can fix it.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-[#a3a3a3]">No orbit fit was published for this early submission.</p>
            )}
          </div>
          <div>
            <h2 className="font-wedding-display text-2xl sm:text-3xl">Residuals</h2>
            <div className="mt-4">
              {hasExtras ? <Residuals o={o} /> : <p className="text-sm text-[#a3a3a3]">Per-position residuals are not published for this early submission.</p>}
            </div>
          </div>
        </section>

        <section aria-labelledby="obs-heading" className="py-8 border-t border-[#222]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="obs-heading" className="font-wedding-display text-2xl sm:text-3xl">
              Submitted positions ({o.observations.length})
            </h2>
            <span className="font-aerospace-display text-[11px] text-[#8a8a8a]">
              As in the ADES file · times are exposure midpoints (UTC)
            </span>
          </div>
          <div className="mt-4 overflow-x-auto border-y border-[#222]">
            <table className="w-full text-left font-aerospace-display text-xs tabular-nums">
              <thead className="text-[10px] uppercase tracking-wider text-[#8a8a8a]">
                <tr className="border-b border-[#222]">
                  <th className="py-2.5 pr-3">Night</th>
                  <th className="py-2.5 px-3">Time (UTC)</th>
                  <th className="py-2.5 px-3">RA (°)</th>
                  <th className="py-2.5 px-3">Dec (°)</th>
                  <th className="py-2.5 px-3 text-right">±RA/Dec (″)</th>
                  <th className="py-2.5 px-3">Mag</th>
                  <th className="py-2.5 px-3">Band</th>
                  {hasExtras && <th className="py-2.5 px-3">Exposure</th>}
                  {hasExtras && <th className="py-2.5 px-3 text-right">SNR</th>}
                  {hasExtras && <th className="py-2.5 pl-3 text-right">O−C E/N (″)</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818]">
                {o.observations.map((ob) => (
                  <tr key={ob.obsTime}>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[#a3a3a3]">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: nightColor(ob.night) }} />
                        {ob.night}
                      </span>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">{formatObsTime(ob.obsTime)}</td>
                    <td className="py-2 px-3">{ob.ra.toFixed(6)}</td>
                    <td className="py-2 px-3">{ob.dec >= 0 ? '+' : ''}{ob.dec.toFixed(6)}</td>
                    <td className="py-2 px-3 text-right text-[#a3a3a3]">
                      {ob.rmsRA !== null ? `${ob.rmsRA.toFixed(3)}/${ob.rmsDec?.toFixed(3)}` : '—'}
                    </td>
                    <td className="py-2 px-3">{ob.mag !== null ? ob.mag.toFixed(2) : '—'}</td>
                    <td className="py-2 px-3 text-[#c9a962]">{ob.band}</td>
                    {hasExtras && <td className="py-2 px-3 text-[#a3a3a3]">{ob.expnum ?? '—'}{ob.ccd !== null ? ` / CCD ${ob.ccd}` : ''}</td>}
                    {hasExtras && <td className="py-2 px-3 text-right text-[#a3a3a3]">{ob.snr !== null ? ob.snr.toFixed(1) : '—'}</td>}
                    {hasExtras && (
                      <td className="py-2 pl-3 text-right text-[#a3a3a3] whitespace-nowrap">
                        {ob.resE !== null ? `${ob.resE >= 0 ? '+' : ''}${ob.resE.toFixed(3)} / ${ob.resN! >= 0 ? '+' : ''}${ob.resN!.toFixed(3)}` : '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nights.length > 1 && (
            <p className="mt-2 text-xs text-[#8a8a8a]">Nights are numbered from the first exposure; a gap of more than 12 hours starts a new night.</p>
          )}
        </section>

        <section aria-labelledby="record-heading" className="py-8 border-t border-[#222]">
          <h2 id="record-heading" className="font-wedding-display text-2xl sm:text-3xl">Submission record</h2>
          <dl className="mt-4 border-y border-[#222] divide-y divide-[#181818] font-aerospace-display text-xs">
            <Row label="Submitter tracklet ID (trkSub)">{o.id}</Row>
            <Row label="MPC submission ID">{o.submissionId}</Row>
            <Row label="Submitted">{formatUtc(o.submittedUtc)}</Row>
            <Row label="MPC status codes">
              {o.status.mpcCodes.length
                ? o.status.mpcCodes.map((c) => `${c.code} × ${c.count}`).join(', ')
                : 'none returned'}{' '}
              (WAMO, {formatUtc(o.status.checkedUtc)})
            </Row>
            <Row label="Observatory">
              {o.observatoryCode} · {o.instrument} · {o.telescope}
            </Row>
            <Row label="Original observers">{o.observers.join(', ') || '—'}</Row>
            <Row label="Measurer">Sean Kenneth Doherty</Row>
            <Row label="ADES file SHA-256">{o.ades.sha256}</Row>
          </dl>
          <div className="mt-5 flex flex-wrap gap-3 font-aerospace-display text-xs uppercase tracking-wider">
            {o.ades.href ? (
              <a
                href={withBasePath(o.ades.href)}
                download={`${o.id}.xml`}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
              >
                <Download size={13} /> ADES file ({(o.ades.bytes / 1024).toFixed(1)} KB)
              </a>
            ) : (
              <a
                href={RELEASE.ades}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
              >
                ADES file in the data release <ArrowUpRight size={13} />
              </a>
            )}
          </div>
          <p className="mt-5 text-xs text-[#8a8a8a] leading-relaxed max-w-3xl">{CREDIT_NOTE}</p>
        </section>
      </div>
    </div>
  );
}
