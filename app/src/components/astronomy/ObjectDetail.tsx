import { Download } from '@/components/Icon';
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

/** Nights are told apart by shade of the ink color, not by hue. */
const NIGHT_SHADES = ['fill-ink', 'fill-ink/70', 'fill-ink/45', 'fill-ink/25'];
const nightShade = (night: number) => NIGHT_SHADES[(night - 1) % NIGHT_SHADES.length];

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-small text-ink-quiet">{label}</dt>
      <dd className="mt-1 text-body tabular-nums text-ink">{children}</dd>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[14rem_1fr] sm:gap-4">
      <dt className="text-ink-quiet">{label}</dt>
      <dd className="break-all text-ink">{children}</dd>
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
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-auto w-full max-w-xs text-small"
        role="img"
        aria-label={`Position residuals for ${o.id}; RMS ${o.rmsArcsec.toFixed(3)} arcseconds`}
      >
        <line x1={12} y1={c} x2={size - 12} y2={c} className="stroke-line" />
        <line x1={c} y1={12} x2={c} y2={size - 12} className="stroke-line" />
        {rings.map((r) => (
          <g key={r}>
            <circle cx={c} cy={c} r={r * scale} fill="none" className="stroke-line" />
            <text x={c + 4} y={c - r * scale + 14} className="fill-ink-quiet">
              {r.toFixed(2)}″
            </text>
          </g>
        ))}
        <circle cx={c} cy={c} r={o.rmsArcsec * scale} fill="none" strokeDasharray="4 3" className="stroke-ink-quiet" />
        {pts.map((p, i) => (
          <circle
            key={i}
            cx={c + p.resE! * scale}
            cy={c - p.resN! * scale}
            r={3.6}
            className={`${nightShade(p.night)} stroke-canvas`}
          />
        ))}
        <text x={c} y={12} textAnchor="middle" className="fill-ink-quiet">
          N
        </text>
        <text x={size - 4} y={c - 4} textAnchor="end" className="fill-ink-quiet">
          E
        </text>
      </svg>
      <figcaption className="mt-2 max-w-prose text-small text-ink-quiet">
        Each dot is one position minus the fitted orbit, shaded by night. The dashed circle is the RMS,{' '}
        {o.rmsArcsec.toFixed(3)}″.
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
  const th = 'px-3 py-3 font-normal';

  return (
    <div>
      <ObjectNav id={o.id} rows={navRows} labels={classLabels} />

      <div className="page-column">
        <header className="page-section">
          <h1 className="text-display font-medium tabular-nums">{o.id}</h1>
          <p className="mt-6 max-w-prose text-body text-ink">
            {o.nObs} positions over {o.nNights} nights ({o.dateStart} to {o.dateEnd}) measured from archival{' '}
            {o.instrument} images ({o.telescope}, proposal {o.proposal}) and submitted to the IAU Minor Planet Center
            on {formatDate(o.submittedUtc)}.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-small">
            <span className={`inline-flex h-8 items-center border px-3 ${TONE_CLASSES[o.status.tone]}`}>
              MPC status, {formatDate(o.status.checkedUtc)}: {o.status.label}
            </span>
            {o.status.designation && <span className="text-ink">Designation {o.status.designation}</span>}
          </div>
          <p className="mt-2 max-w-prose text-small text-ink-quiet">{o.status.meaning}</p>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3 lg:grid-cols-6">
            <Spec label="O−C RMS">{o.rmsArcsec.toFixed(3)}″</Spec>
            <Spec label="Median mag">{o.magMed !== null ? o.magMed.toFixed(1) : '—'}</Spec>
            <Spec label="Arc">{o.arcDays.toFixed(2)} d</Spec>
            <Spec label="RA (median)">{formatRaHms(o.raMed)}</Spec>
            <Spec label="Dec (median)">{formatDecDms(o.decMed)}</Spec>
            <Spec label="Position catalog">{catalogs.map((c) => c.replace(/^Gaia(\d)$/, 'Gaia DR$1')).join(', ')}</Spec>
          </dl>
        </header>

        <section aria-labelledby="images-heading" className="page-section border-t border-line">
          <h2 id="images-heading" className="text-body font-medium">
            Image cutouts
          </h2>
          {o.images ? (
            <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <figure className="lg:col-span-4">
                <picture>
                  <source media="(prefers-reduced-motion: reduce)" srcSet={withBasePath(o.images.poster.src)} />
                  <img
                    src={withBasePath(o.images.blink.src)}
                    alt={`${o.id} blinking between ${o.images.frames} exposures`}
                    width={o.images.blink.width}
                    height={o.images.blink.height}
                    className="h-auto w-full max-w-sm bg-surface [image-rendering:pixelated]"
                  />
                </picture>
                <figcaption className="mt-2 max-w-prose text-small text-ink-quiet">
                  The {o.images.frames} cutouts in time order. The object holds still at the cross while background
                  stars drift.
                </figcaption>
              </figure>
              <figure className="lg:col-span-8">
                <a
                  href={withBasePath(o.images.sheet.src)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block border border-line transition-colors hover:border-line-strong"
                >
                  <img
                    src={withBasePath(o.images.sheet.src)}
                    alt={`${o.id}: ${o.images.frames} cutouts side by side`}
                    width={o.images.sheet.width}
                    height={o.images.sheet.height}
                    loading="lazy"
                    className="h-auto w-full bg-surface"
                  />
                </a>
                <figcaption className="mt-2 text-small text-ink-quiet">All cutouts side by side.</figcaption>
              </figure>
            </div>
          ) : (
            <p className="mt-4 max-w-prose text-body text-ink-quiet">
              Cutouts for this early submission are not published here. The positions below are the submitted record.
            </p>
          )}
        </section>

        <section aria-labelledby="orbit-heading" className="page-section grid grid-cols-1 gap-12 border-t border-line lg:grid-cols-2">
          <div>
            <h2 id="orbit-heading" className="text-body font-medium">
              Orbit
            </h2>
            {o.orbit ? (
              <>
                <p className="mt-2 max-w-prose text-body text-ink-quiet">
                  {orbitCaveat(o.orbit.arcDays)}. Region implied by these elements:{' '}
                  <span className="text-ink">{o.orbit.classLabel}</span>.
                </p>
                <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                  <Spec label="a">{o.orbit.a.toFixed(2)} AU</Spec>
                  <Spec label="e">{o.orbit.e.toFixed(2)}</Spec>
                  <Spec label="q">{o.orbit.q.toFixed(2)} AU</Spec>
                  <Spec label="Q">{o.orbit.Q.toFixed(2)} AU</Spec>
                </dl>
                <p className="mt-6 max-w-prose text-small text-ink-quiet">
                  An orbit from a few days of positions is loosely constrained, especially a and e. Only more
                  observations, linked by the MPC, can fix it.
                </p>
              </>
            ) : (
              <p className="mt-2 text-body text-ink-quiet">No orbit fit was published for this early submission.</p>
            )}
          </div>
          <div>
            <h2 className="text-body font-medium">Residuals</h2>
            <div className="mt-4">
              {hasExtras ? (
                <Residuals o={o} />
              ) : (
                <p className="text-body text-ink-quiet">Per-position residuals are not published for this early submission.</p>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="obs-heading" className="page-section border-t border-line">
          <h2 id="obs-heading" className="text-body font-medium">
            Submitted positions ({o.observations.length})
          </h2>
          <p className="mt-2 text-small text-ink-quiet">As in the ADES file. Times are exposure midpoints (UTC).</p>
          <div className="mt-6 overflow-x-auto border-y border-line">
            <table className="w-full text-left text-small tabular-nums">
              <thead className="text-ink-quiet">
                <tr className="border-b border-line">
                  <th className="py-3 pr-3 font-normal">Night</th>
                  <th className={th}>Time (UTC)</th>
                  <th className={th}>RA (°)</th>
                  <th className={th}>Dec (°)</th>
                  <th className={`${th} text-right`}>±RA/Dec (″)</th>
                  <th className={th}>Mag</th>
                  <th className={th}>Band</th>
                  {hasExtras && <th className={th}>Exposure</th>}
                  {hasExtras && <th className={`${th} text-right`}>SNR</th>}
                  {hasExtras && <th className="py-3 pl-3 text-right font-normal">O−C E/N (″)</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
                {o.observations.map((ob) => (
                  <tr key={ob.obsTime}>
                    <td className="whitespace-nowrap py-2 pr-3">
                      <span className="inline-flex items-center gap-2 text-ink-quiet">
                        <svg viewBox="0 0 8 8" className="h-2 w-2" aria-hidden>
                          <circle cx={4} cy={4} r={4} className={nightShade(ob.night)} />
                        </svg>
                        {ob.night}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">{formatObsTime(ob.obsTime)}</td>
                    <td className="px-3 py-2">{ob.ra.toFixed(6)}</td>
                    <td className="px-3 py-2">
                      {ob.dec >= 0 ? '+' : ''}
                      {ob.dec.toFixed(6)}
                    </td>
                    <td className="px-3 py-2 text-right text-ink-quiet">
                      {ob.rmsRA !== null ? `${ob.rmsRA.toFixed(3)}/${ob.rmsDec?.toFixed(3)}` : '—'}
                    </td>
                    <td className="px-3 py-2">{ob.mag !== null ? ob.mag.toFixed(2) : '—'}</td>
                    <td className="px-3 py-2">{ob.band}</td>
                    {hasExtras && (
                      <td className="px-3 py-2 text-ink-quiet">
                        {ob.expnum ?? '—'}
                        {ob.ccd !== null ? `, CCD ${ob.ccd}` : ''}
                      </td>
                    )}
                    {hasExtras && <td className="px-3 py-2 text-right text-ink-quiet">{ob.snr !== null ? ob.snr.toFixed(1) : '—'}</td>}
                    {hasExtras && (
                      <td className="whitespace-nowrap py-2 pl-3 text-right text-ink-quiet">
                        {ob.resE !== null
                          ? `${ob.resE >= 0 ? '+' : ''}${ob.resE.toFixed(3)} / ${ob.resN! >= 0 ? '+' : ''}${ob.resN!.toFixed(3)}`
                          : '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nights.length > 1 && (
            <p className="mt-2 text-small text-ink-quiet">
              Nights are numbered from the first exposure. A gap of more than 12 hours starts a new night.
            </p>
          )}
        </section>

        <section aria-labelledby="record-heading" className="page-section border-t border-line">
          <h2 id="record-heading" className="text-body font-medium">
            Submission record
          </h2>
          <dl className="mt-6 divide-y divide-line border-y border-line text-small tabular-nums">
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
              {o.observatoryCode}, {o.instrument}, {o.telescope}
            </Row>
            <Row label="Original observers">{o.observers.join(', ') || '—'}</Row>
            <Row label="Measurer">Sean Kenneth Doherty</Row>
            <Row label="ADES file SHA-256">{o.ades.sha256}</Row>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            {o.ades.href ? (
              <a href={withBasePath(o.ades.href)} download={`${o.id}.xml`} className="button-secondary">
                <Download /> ADES file ({(o.ades.bytes / 1024).toFixed(1)} KB)
              </a>
            ) : (
              <a href={RELEASE.ades} target="_blank" rel="noopener noreferrer" className="button-secondary">
                ADES file in the data release
              </a>
            )}
          </div>
          <p className="mt-6 max-w-prose text-small text-ink-quiet">{CREDIT_NOTE}</p>
        </section>
      </div>
    </div>
  );
}
