import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { astronomySummary as S } from '@/lib/content/astronomy-summary';
import { catalogRows, mpcBatches } from '@/lib/content/astronomy-catalog';
import {
  CLASS_COLORS,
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

function Stat({ label, value, note, small }: { label: string; value: string; note?: string; small?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">{label}</dt>
      <dd className={`mt-0.5 text-white tabular-nums ${small ? 'text-sm sm:text-base leading-snug' : 'text-xl sm:text-2xl'}`}>
        {value}
        {note && <span className="block text-[11px] text-[#8a8a8a] mt-0.5">{note}</span>}
      </dd>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="py-2.5 flex items-center justify-between gap-3 text-[#d4d4d4] hover:text-[#c9a962] transition-colors"
    >
      <span>{children}</span>
      <ArrowUpRight size={13} className="shrink-0" />
    </a>
  );
}

export default function AstronomyOverview() {
  const checked = formatDate(S.status.checkedUtc);
  const featured = S.featured;
  const option = (key: string, label: string, count: number) => ({ key, label, count });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="pt-10 pb-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8">
            <p className="font-aerospace-display text-[11px] uppercase tracking-[0.2em] text-[#c9a962]">
              Astronomy · open data
            </p>
            <h1 className="mt-3 font-wedding-display text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight">
              {n(S.totalObjects)} moving objects, measured and submitted to the Minor Planet Center
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#c4c4c4] leading-relaxed max-w-3xl">
              I found {n(S.totalObjects)} moving objects in archival {sitesPhrase()} telescope images,
              measured their positions against the Gaia star catalog, and submitted them to the IAU Minor
              Planet Center (MPC) in its standard ADES format. The MPC accepted all {n(S.totalBatches)}{' '}
              submission files for processing with {S.totalFaults === 0 ? 'no' : n(S.totalFaults)} errors.
            </p>
            <p className="mt-3 text-sm sm:text-base text-[#a3a3a3] leading-relaxed max-w-3xl">
              As of {checked}, {statusClause()}. {designationSentence()} Designations and credit for new
              objects are assigned by the MPC.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 font-aerospace-display text-xs uppercase tracking-wider">
              <a href="#catalog" className="px-4 py-2.5 bg-[#c9a962] text-[#0a0a0a] hover:bg-white transition-colors">
                Browse all {n(S.totalObjects)}
              </a>
              <a
                href={RELEASE.release}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
              >
                Open data release <ArrowUpRight size={13} />
              </a>
            </div>
          </div>

          {featured && (
            <Link
              href={`/astronomy/${featured.id}/`}
              className="lg:col-span-4 w-full max-w-xs mx-auto lg:max-w-none group block border border-[#222] bg-[#0e0e0e] hover:border-[#c9a962]/70 transition-colors"
            >
              <picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet={withBasePath(featured.poster.src)} />
                <img
                src={withBasePath(featured.blink.src)}
                alt={`${featured.id}: the object moving across ${featured.instrument} image cutouts`}
                width={featured.blink.width}
                height={featured.blink.height}
                className="w-full h-auto block bg-black [image-rendering:pixelated]"
                />
              </picture>
              <span className="block p-4 font-aerospace-display">
                <span className="block text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">Example</span>
                <span className="block mt-1 text-sm font-bold text-white group-hover:text-[#c9a962]">
                  {featured.id} · {featured.instrument}
                </span>
                <span className="block mt-1 text-[11px] text-[#a3a3a3] leading-relaxed">
                  Each frame is a cutout from a different exposure, centred on the predicted position.
                  The object stays at the cross while background stars move. O−C RMS {featured.rmsArcsec.toFixed(3)}″.
                </span>
              </span>
            </Link>
          )}
        </header>

        <dl className="pt-6 pb-10 border-t border-[#222] grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-6 font-aerospace-display">
          <Stat label="Tracklets submitted" value={n(S.totalObjects)} note={`${n(S.totalBatches)} files · ${n(S.totalFaults)} errors`} />
          <Stat label="Positions measured" value={n(S.totalObservations)} note={`${S.firstObservation.slice(0, 4)}–${S.lastObservation.slice(0, 4)} images`} />
          <Stat label="Median residual (O−C RMS)" value={`${S.medianRmsArcsec.toFixed(3)}″`} note={`range ${S.minRmsArcsec.toFixed(3)}–${S.maxRmsArcsec.toFixed(3)}″`} />
          <Stat label={`MPC status (as of ${checked})`} value={S.status.line} small />
        </dl>

        <section id="catalog" aria-labelledby="catalog-heading" className="pt-8 border-t border-[#222] scroll-mt-24">
          <h2 id="catalog-heading" className="font-wedding-display text-3xl sm:text-4xl">
            All {n(S.totalObjects)} tracklets
          </h2>
          <p className="mt-2 mb-6 text-sm text-[#a3a3a3] max-w-3xl leading-relaxed">
            Each card is one object, with a cutout from its first exposure. Orbit regions come from orbits fitted to
            arcs of {S.arcDaysRange ? `${S.arcDaysRange[0]}–${S.arcDaysRange[1]}` : 'a few'} days, so they are
            indicative only. {S.totalObjects - S.orbitFits > 0 && `${S.totalObjects - S.orbitFits} early submissions have no orbit fit.`}
          </p>
          <CatalogBrowser
            rows={catalogRows.map(toFilterRow)}
            classColors={CLASS_COLORS}
            classes={S.classes.map((c) => option(c.key, c.label, c.count))}
            sites={S.sites.map((s) => option(s.code, `${s.code} · ${s.instrument}`, s.count))}
            statuses={S.status.groups.map((g) => option(g.code, g.label, g.count))}
          />
        </section>

        <section aria-labelledby="method-heading" className="pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <h2 id="method-heading" className="font-wedding-display text-2xl sm:text-3xl">
              How the measurements were made
            </h2>
            <ol className="mt-5 space-y-4 text-sm text-[#b5b5b5] leading-relaxed list-decimal pl-5 marker:text-[#c9a962]">
              <li>
                Searched public archival exposures from {S.sites.map((s) => `${s.instrument} at ${s.site} (MPC code ${s.code})`).join(', ')} for
                objects that move consistently across two to four nights.
              </li>
              <li>
                Measured each position on the original CCD pixels with a 2D PSF fit and an astrometric solution tied
                to Gaia stars. Catalog per position: {catalogsPhrase()}.
              </li>
              <li>
                Fitted a short-arc orbit, checked candidates against known objects, and reviewed every cutout by eye.
              </li>
              <li>
                Submitted the positions in ADES 2022 format. The MPC returned a submission ID for each file and
                reported no errors. Status is then read from the MPC&apos;s public WAMO service.
              </li>
            </ol>
            <p className="mt-5 text-xs text-[#8a8a8a] leading-relaxed">{CREDIT_NOTE}</p>
          </div>

          <div className="lg:col-span-5 space-y-6 font-aerospace-display text-xs">
            <div className="bg-[#0e0e0e] border border-[#1f1f1f] p-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#8a8a8a]">Data release v1.0.0 · CC BY 4.0</p>
              <div className="mt-2 divide-y divide-[#1a1a1a]">
                <ExternalLink href={RELEASE.release}>GitHub release v1.0.0</ExternalLink>
                <ExternalLink href={RELEASE.mrt}>Machine-readable table (AAS MRT)</ExternalLink>
                <ExternalLink href={RELEASE.ades}>All submitted ADES files and MPC receipts</ExternalLink>
                <ExternalLink href={RELEASE.checksums}>CITATION.cff and SHA256SUMS.txt</ExternalLink>
              </div>
            </div>
            <div className="bg-[#0e0e0e] border border-[#1f1f1f] p-5">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#8a8a8a]">Manuscript drafts (not yet submitted)</p>
              <div className="mt-2 divide-y divide-[#1a1a1a]">
                {RELEASE.manuscripts.map((m) => (
                  <ExternalLink key={m.href} href={m.href}>
                    {m.label}
                  </ExternalLink>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="ledger-heading" className="pt-16">
          <h2 id="ledger-heading" className="font-wedding-display text-2xl sm:text-3xl">
            MPC submission files
          </h2>
          <p className="mt-2 mb-5 text-sm text-[#a3a3a3] max-w-3xl">
            Each row is one file as submitted. Download it and compare its SHA-256 with the value shown.
          </p>
          <div className="overflow-x-auto border-y border-[#222]">
            <table className="w-full text-left font-aerospace-display text-xs tabular-nums">
              <thead className="text-[10px] uppercase tracking-wider text-[#8a8a8a]">
                <tr className="border-b border-[#222]">
                  <th className="py-3 pr-3">Objects</th>
                  <th className="py-3 px-3">Obs.</th>
                  <th className="py-3 px-3">Proposal</th>
                  <th className="py-3 px-3 text-right">Positions</th>
                  <th className="py-3 px-3">MPC submission ID</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 pl-3">File · SHA-256</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818]">
                {mpcBatches.map((b) => (
                  <tr key={b.batchKey}>
                    <td className="py-2.5 pr-3 text-white font-bold whitespace-nowrap">{b.tag}</td>
                    <td className="py-2.5 px-3 text-[#a3a3a3]">{b.observatoryCode}</td>
                    <td className="py-2.5 px-3 text-[#a3a3a3]">{b.proposals.join(', ')}</td>
                    <td className="py-2.5 px-3 text-right">{b.nObs}</td>
                    <td className="py-2.5 px-3 text-[#c9a962] whitespace-nowrap">{b.submissionId}</td>
                    <td className="py-2.5 px-3 text-[#8a8a8a] whitespace-nowrap">{formatUtc(b.submittedUtc)}</td>
                    <td className="py-2.5 pl-3 whitespace-nowrap">
                      {b.href ? (
                        <a href={withBasePath(b.href)} download className="text-[#d4d4d4] hover:text-[#c9a962]" title={b.sha256}>
                          XML · {b.sha256.slice(0, 12)}…
                        </a>
                      ) : (
                        <span className="text-[#8a8a8a]" title={b.sha256}>
                          in release · {b.sha256.slice(0, 12)}…
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="pipeline-heading" className="pt-16 max-w-3xl">
          <h2 id="pipeline-heading" className="font-wedding-display text-2xl sm:text-3xl">
            Beyond minor planets
          </h2>
          <p className="mt-3 text-sm text-[#a3a3a3] leading-relaxed">
            The same pipeline cross-matches public survey catalogs across other kinds of objects. It has produced{' '}
            {(S.candidates.count / 1e6).toFixed(2)} million automated catalog cross-match candidates
            {S.candidates.asOf ? ` (as of ${formatDate(S.candidates.asOf)})` : ''}. These are not individually vetted
            and are not claims about new objects.{' '}
            <Link href="/projects/" className="text-[#c9a962] hover:text-white underline underline-offset-4">
              Engineering details
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
