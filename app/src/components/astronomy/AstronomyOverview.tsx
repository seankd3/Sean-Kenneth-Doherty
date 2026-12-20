import Link from 'next/link';
import { astronomySummary as S } from '@/lib/content/astronomy-summary';
import { catalogRows, mpcBatches } from '@/lib/content/astronomy-catalog';
import {
  CREDIT_NOTE,
  RELEASE,
  catalogsPhrase,
  designationSentence,
  formatDate,
  formatUtc,
  sitesPhrase,
  statusClause,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import { toFilterRow } from '@/lib/astronomy-filter';
import CatalogBrowser from './CatalogBrowser';

const n = (v: number) => v.toLocaleString('en-US');

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <dt className="text-small text-ink-quiet">{label}</dt>
      <dd className="mt-1 text-body font-medium tabular-nums text-ink">
        {value}
        {note && <span className="block text-small font-normal text-ink-quiet">{note}</span>}
      </dd>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">
        {children}
      </a>
    </li>
  );
}

export default function AstronomyOverview() {
  const checked = formatDate(S.status.checkedUtc);
  const featured = S.featured;
  const option = (key: string, label: string, count: number) => ({ key, label, count });
  const unfitted = S.totalObjects - S.orbitFits;

  return (
    <div className="page-column">
      <section className="page-section">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <header className="lg:col-span-8">
            <h1 className="text-display font-medium">
              {n(S.totalObjects)} moving objects, measured and submitted to the Minor Planet Center
            </h1>
            <p className="mt-6 max-w-prose text-body text-ink">
              I found {n(S.totalObjects)} moving objects in archival {sitesPhrase()} telescope images,
              measured their positions against the Gaia star catalog, and submitted them to the IAU Minor
              Planet Center (MPC) in its standard ADES format. The MPC accepted all {n(S.totalBatches)}{' '}
              submission files for processing with {S.totalFaults === 0 ? 'no' : n(S.totalFaults)} errors.
            </p>
            <p className="mt-4 max-w-prose text-body text-ink-quiet">
              As of {checked}, {statusClause()}. {designationSentence()}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#catalog" className="button-primary">
                Browse all {n(S.totalObjects)}
              </a>
              <a href={RELEASE.release} target="_blank" rel="noopener noreferrer" className="button-secondary">
                Open data release
              </a>
            </div>
          </header>

          {featured && (
            <Link
              href={`/astronomy/${featured.id}/`}
              className="group block w-full max-w-xs border border-line bg-surface transition-colors hover:border-line-strong active:bg-ink/5 lg:col-span-4 lg:max-w-none"
            >
              <picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet={withBasePath(featured.poster.src)} />
                <img
                  src={withBasePath(featured.blink.src)}
                  alt={`${featured.id}: the object moving across ${featured.instrument} image cutouts`}
                  width={featured.blink.width}
                  height={featured.blink.height}
                  className="block h-auto w-full bg-canvas [image-rendering:pixelated]"
                />
              </picture>
              <span className="block p-4 text-small">
                <span className="block font-medium text-ink underline-offset-4 group-hover:underline">
                  {featured.id}, {featured.instrument}
                </span>
                <span className="mt-1 block text-ink-quiet">
                  The object stays at the cross while background stars move.
                </span>
              </span>
            </Link>
          )}
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 lg:grid-cols-4">
          <Stat
            label="Tracklets submitted"
            value={n(S.totalObjects)}
            note={`${n(S.totalBatches)} files, ${n(S.totalFaults)} errors`}
          />
          <Stat
            label="Positions measured"
            value={n(S.totalObservations)}
            note={`From ${S.firstObservation.slice(0, 4)}–${S.lastObservation.slice(0, 4)} images`}
          />
          <Stat
            label="Median residual (O−C RMS)"
            value={`${S.medianRmsArcsec.toFixed(3)}″`}
            note={`Range ${S.minRmsArcsec.toFixed(3)}–${S.maxRmsArcsec.toFixed(3)}″`}
          />
          <Stat label={`MPC status, ${checked}`} value={S.status.line} />
        </dl>
      </section>

      <section id="catalog" aria-labelledby="catalog-heading" className="page-section scroll-mt-24 border-t border-line">
        <h2 id="catalog-heading" className="text-body font-medium">
          All {n(S.totalObjects)} tracklets
        </h2>
        <p className="mb-8 mt-2 max-w-prose text-small text-ink-quiet">
          Orbit regions come from {S.arcDaysRange ? `${S.arcDaysRange[0]}–${S.arcDaysRange[1]}` : 'few'}-day arcs, so
          they are indicative only.{unfitted > 0 && ` ${unfitted} early submissions have no orbit fit.`}
        </p>
        <CatalogBrowser
          rows={catalogRows.map(toFilterRow)}
          classes={S.classes.map((c) => option(c.key, c.label, c.count))}
          sites={S.sites.map((s) => option(s.code, `${s.code}, ${s.instrument}`, s.count))}
          statuses={S.status.groups.map((g) => option(g.code, g.label, g.count))}
        />
      </section>

      <section aria-labelledby="method-heading" className="page-section grid grid-cols-1 gap-12 border-t border-line lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="method-heading" className="text-body font-medium">
            How the measurements were made
          </h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-body text-ink marker:text-ink-quiet">
            <li>
              Searched public archival exposures from{' '}
              {S.sites.map((s) => `${s.instrument} at ${s.site} (MPC code ${s.code})`).join(', ')} for objects that
              move consistently across two to four nights.
            </li>
            <li>
              Measured each position on the original CCD pixels with a 2D PSF fit and an astrometric solution tied
              to Gaia stars. Catalog per position: {catalogsPhrase()}.
            </li>
            <li>Fitted a short-arc orbit, checked candidates against known objects, and reviewed every cutout by eye.</li>
            <li>
              Submitted the positions in ADES 2022 format. The MPC returned a submission ID for each file and
              reported no errors. Status is then read from the MPC&apos;s public WAMO service.
            </li>
          </ol>
          <p className="mt-6 max-w-prose text-small text-ink-quiet">{CREDIT_NOTE}</p>
        </div>

        <div className="space-y-8 lg:col-span-5">
          <div>
            <h3 className="text-small font-medium text-ink">Data release (CC BY 4.0)</h3>
            <ul className="mt-3 space-y-2 text-small">
              <ExternalLink href={RELEASE.release}>GitHub release v1.0.0</ExternalLink>
              <ExternalLink href={RELEASE.mrt}>Machine-readable table (AAS MRT)</ExternalLink>
              <ExternalLink href={RELEASE.ades}>All submitted ADES files and MPC receipts</ExternalLink>
              <ExternalLink href={RELEASE.checksums}>CITATION.cff and SHA256SUMS.txt</ExternalLink>
            </ul>
          </div>
          <div>
            <h3 className="text-small font-medium text-ink">Manuscript drafts, not yet submitted</h3>
            <ul className="mt-3 space-y-2 text-small">
              {RELEASE.manuscripts.map((m) => (
                <ExternalLink key={m.href} href={m.href}>
                  {m.label}
                </ExternalLink>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="ledger-heading" className="page-section border-t border-line">
        <h2 id="ledger-heading" className="text-body font-medium">
          MPC submission files
        </h2>
        <p className="mb-6 mt-2 max-w-prose text-small text-ink-quiet">
          Download a file and compare its SHA-256 with the value shown.
        </p>
        <div className="overflow-x-auto border-y border-line">
          <table className="w-full text-left text-small tabular-nums">
            <thead className="text-ink-quiet">
              <tr className="border-b border-line">
                <th className="py-3 pr-3 font-normal">Objects</th>
                <th className="px-3 py-3 font-normal">Obs.</th>
                <th className="px-3 py-3 font-normal">Proposal</th>
                <th className="px-3 py-3 text-right font-normal">Positions</th>
                <th className="px-3 py-3 font-normal">MPC submission ID</th>
                <th className="px-3 py-3 font-normal">Submitted</th>
                <th className="py-3 pl-3 font-normal">File and SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-ink-quiet">
              {mpcBatches.map((b) => (
                <tr key={b.batchKey}>
                  <td className="whitespace-nowrap py-3 pr-3 font-medium text-ink">{b.tag}</td>
                  <td className="px-3 py-3">{b.observatoryCode}</td>
                  <td className="px-3 py-3">{b.proposals.join(', ')}</td>
                  <td className="px-3 py-3 text-right">{b.nObs}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-ink">{b.submissionId}</td>
                  <td className="whitespace-nowrap px-3 py-3">{formatUtc(b.submittedUtc)}</td>
                  <td className="whitespace-nowrap py-3 pl-3">
                    {b.href ? (
                      <a href={withBasePath(b.href)} download className="text-link" title={b.sha256}>
                        XML, {b.sha256.slice(0, 12)}…
                      </a>
                    ) : (
                      <span title={b.sha256}>In release, {b.sha256.slice(0, 12)}…</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="pipeline-heading" className="page-section border-t border-line">
        <h2 id="pipeline-heading" className="text-body font-medium">
          Beyond minor planets
        </h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">
          The same pipeline cross-matches public survey catalogs for other kinds of objects. It has produced{' '}
          {(S.candidates.count / 1e6).toFixed(2)} million automated cross-match candidates
          {S.candidates.asOf ? ` (as of ${formatDate(S.candidates.asOf)})` : ''}. These are not individually vetted
          and are not claims about new objects.{' '}
          <Link href="/projects/" className="text-link">
            Engineering details
          </Link>
        </p>
      </section>
    </div>
  );
}
