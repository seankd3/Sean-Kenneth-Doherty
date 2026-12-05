'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, ShieldCheck } from 'lucide-react';
import { astronomyAtlas } from '@/lib/content/astronomy-atlas';
import { astronomySummary, mpcBatches } from '@/lib/content/astronomy-data';
import { MPEC_CREDIT_NOTE, formatUtcShort } from '@/lib/astronomy';

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Archival Exposure Mining',
    detail:
      'Multi-night NOIRLab DECam (W84) and Maunakea CFHT MegaCam (T14 / 568) calibrated FITS exposures are linked across 2–5 nights to recover uncataloged moving objects.',
  },
  {
    step: '02',
    title: 'Gaia DR3 Native-Pixel Astrometry',
    detail:
      'Local Gaia DR3 affine plate solutions and 2D PSF centroiding deliver ~0.14" median astrometric RMS directly on native CCD cutouts, paired with blink-comparator verification.',
  },
  {
    step: '03',
    title: 'DE440s Orbit & MPChecker Vetting',
    detail:
      'Every tracklet undergoes full JPL DE440s n-body orbit fitting and blind MPChecker / SkyBoT checks against known numbered and provisional minor planets before submission.',
  },
  {
    step: '04',
    title: 'ADES 2022 Filing & Precovery',
    detail:
      'Accepted ADES 2022 XML submissions are tracked live via MPC WAMO. Short-arc tracklets enter MPC identification / ITF queues until multi-opposition archival precovery yields provisional designations and numbering.',
  },
];

export default function RegistryAndVerification() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  };

  return (
    <div className="pt-16 space-y-14">
      {/* AstroOS Verification & Honesty Architecture */}
      <section aria-labelledby="methodology-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#222]">
          <div>
            <p className="font-aerospace-display text-[10px] uppercase tracking-[0.2em] text-[#c9a962]">
              AstroOS Methodology &amp; Scientific Honesty
            </p>
            <h2
              id="methodology-heading"
              className="font-wedding-display text-2xl sm:text-3xl text-white mt-1"
            >
              How Candidates Are Vetted Before Filing
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 font-aerospace-display text-[11px] text-[#8a8a8a]">
            <ShieldCheck size={14} className="text-[#c9a962]" />
            Verified candidates ≠ officially filed until registry acceptance
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="bg-[#0e0e0e] border border-[#1f1f1f] p-4 flex flex-col gap-2"
            >
              <span className="font-aerospace-display text-[11px] text-[#c9a962] tracking-widest">
                {stage.step}
              </span>
              <h3 className="font-wedding-display text-lg text-white">{stage.title}</h3>
              <p className="text-xs text-[#999] leading-relaxed">{stage.detail}</p>
            </div>
          ))}
        </div>

        {/* Compact Audit Metrics Strip */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-[#0e0e0e] border border-[#1f1f1f] p-4 font-aerospace-display text-xs tabular-nums">
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-[#666]">
              Observatories
            </dt>
            <dd className="text-white mt-0.5">DECam W84 · CFHT T14 / 568</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-[#666]">
              Astrometric Reference
            </dt>
            <dd className="text-white mt-0.5">Gaia DR3 · JPL DE440s</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-[#666]">
              MPC Status Distinction
            </dt>
            <dd className="text-white mt-0.5">Filed short-arc ITF ≠ numbered</dd>
          </div>
          <div>
            <dt className="text-[10px] uppercase tracking-wider text-[#666]">
              DE440s Astrometric RMS
            </dt>
            <dd className="text-[#c9a962] mt-0.5">
              {astronomySummary.medianRmsArcsec.toFixed(3)}&Prime; median · 0 MPC faults
            </dd>
          </div>
        </dl>
      </section>

      {/* External Registry Status (Only Real Filed & In-Progress Submissions) */}
      <section aria-labelledby="registries-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <p className="font-aerospace-display text-[10px] uppercase tracking-[0.2em] text-[#c9a962]">
              External Registry Tracking
            </p>
            <h2
              id="registries-heading"
              className="font-wedding-display text-2xl sm:text-3xl text-white mt-1"
            >
              Submission &amp; Designation Status
            </h2>
          </div>
          <span className="font-aerospace-display text-xs text-[#737373]">
            Hand-reviewed astrometry &amp; photometry · Zero auto-submissions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 border border-[#c9a962]/50 bg-[#0e0e0e] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-aerospace-display text-xs font-bold uppercase tracking-wider text-white">
                  IAU Minor Planet Center
                </h3>
                <span className="font-aerospace-display text-[10px] uppercase tracking-wider px-2 py-0.5 border shrink-0 border-[#c9a962]/60 bg-[#c9a962]/15 text-[#c9a962]">
                  Accepted · WAMO Live
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#8a8a8a] leading-relaxed">
                ADES 2022 XML short-arc astrometry from DECam (W84) and CFHT (T14 / 568). Currently
                in MPC identification / ITF queues; multi-opposition precovery underway toward
                provisional designations.
              </p>
            </div>
            <div className="pt-2.5 border-t border-[#1b1b1b] flex items-baseline justify-between gap-2 font-aerospace-display text-[11px] tabular-nums">
              <span className="text-[#c9a962] font-bold">
                {astronomySummary.totalFiled} tracklets accepted
              </span>
              <span className="text-[#666] text-[10px]">
                0 faults · {astronomySummary.totalBatches} batches
              </span>
            </div>
          </div>

          <div className="p-4 border border-[#1f1f1f] bg-[#0e0e0e] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-aerospace-display text-xs font-bold uppercase tracking-wider text-white">
                  Multi-Opposition Precovery
                </h3>
                <span className="font-aerospace-display text-[10px] uppercase tracking-wider px-2 py-0.5 border shrink-0 border-[#2c2c2c] bg-[#161616] text-[#8a8a8a]">
                  In Progress
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#8a8a8a] leading-relaxed">
                Cross-epoch archival search across DECam, CFHT, Pan-STARRS, ZTF, and SkyMapper to
                link our filed minor planet tracklets across multiple oppositions for provisional
                designations and numbering.
              </p>
            </div>
            <div className="pt-2.5 border-t border-[#1b1b1b] flex items-baseline justify-between gap-2 font-aerospace-display text-[11px] tabular-nums">
              <span className="text-white">
                {astronomySummary.totalFiled} filed · +{astronomySummary.pipeline.minorPlanetsQueued} drafts
              </span>
              <span className="text-[#666] text-[10px]">DE440s LOV search</span>
            </div>
          </div>

          <div className="p-4 border border-[#1f1f1f] bg-[#0e0e0e] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-aerospace-display text-xs font-bold uppercase tracking-wider text-white">
                  ExoFOP · VSX · TNS Follow-Up
                </h3>
                <span className="font-aerospace-display text-[10px] uppercase tracking-wider px-2 py-0.5 border shrink-0 border-[#2c2c2c] bg-[#161616] text-[#8a8a8a]">
                  Selective Vetting
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#8a8a8a] leading-relaxed">
                Only individually pixel- and light-curve-verified TESS transit and optical
                transient/variable candidates are vetted for external registry submission; unvetted
                catalog matches are excluded from published counts.
              </p>
            </div>
            <div className="pt-2.5 border-t border-[#1b1b1b] flex items-baseline justify-between gap-2 font-aerospace-display text-[11px] tabular-nums">
              <span className="text-white">Hand-vetted gold samples</span>
              <span className="text-[#666] text-[10px]">Open Science v1.0.0</span>
            </div>
          </div>
        </div>
      </section>

      {/* Schema-Ready Filed Multi-Domain Records (populated automatically as VSX/TNS/ExoFOP/ATel batches are accepted) */}
      {astronomyAtlas.filedMultiDomain.length > 0 && (
        <section aria-labelledby="filed-md-heading" className="space-y-4">
          <h2
            id="filed-md-heading"
            className="font-wedding-display text-2xl sm:text-3xl text-white"
          >
            Officially Filed Multi-Domain Records ({astronomyAtlas.filedMultiDomain.length})
          </h2>
          <div className="overflow-x-auto border-y border-[#222]">
            <table className="w-full text-left border-collapse font-aerospace-display text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#222] text-[10px] uppercase tracking-wider text-[#737373]">
                  <th className="py-3 pr-4">Designation</th>
                  <th className="py-3 px-3">Registry</th>
                  <th className="py-3 px-3">Domain</th>
                  <th className="py-3 px-3">Filed</th>
                  <th className="py-3 pl-3 text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818]">
                {astronomyAtlas.filedMultiDomain.map((rec) => (
                  <tr key={`${rec.registry}-${rec.id}`} className="hover:bg-[#141414]">
                    <td className="py-2.5 pr-4 text-white font-bold">{rec.designation}</td>
                    <td className="py-2.5 px-3 text-[#c9a962]">{rec.registry}</td>
                    <td className="py-2.5 px-3 text-[#a3a3a3]">{rec.domain}</td>
                    <td className="py-2.5 px-3 text-[#8a8a8a]">
                      {formatUtcShort(rec.filedUtc)}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      {rec.url ? (
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#c9a962] hover:text-white"
                        >
                          View <ArrowUpRight size={12} />
                        </a>
                      ) : (
                        <span className="text-[#666]">Accepted</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Official Open Science Data Release & RNAAS Preprints */}
      <section aria-labelledby="release-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#222]">
          <div>
            <p className="font-aerospace-display text-[10px] uppercase tracking-[0.2em] text-[#c9a962]">
              Open Science Archive · CC-BY-4.0 · SHA-256 Verified
            </p>
            <h2
              id="release-heading"
              className="font-wedding-display text-2xl sm:text-3xl text-white mt-1"
            >
              Public Data Release (v1.0.0) &amp; RNAAS Manuscripts
            </h2>
          </div>
          <a
            href="https://github.com/seankd3/astro-discoveries/releases/tag/v1.0.0"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] font-aerospace-display text-[11px] uppercase tracking-wider transition-colors self-start sm:self-auto"
          >
            <span>Open GitHub Release v1.0.0</span>
            <ArrowUpRight size={13} />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 bg-[#0e0e0e] border border-[#1f1f1f] p-5 space-y-3">
            <p className="font-aerospace-display text-[10px] uppercase tracking-[0.18em] text-[#737373]">
              Machine-Readable Catalogs &amp; Cryptographic Proofs
            </p>
            <div className="divide-y divide-[#1a1a1a] font-aerospace-display text-xs">
              {[
                {
                  label: `AAS / CDS Machine-Readable Table (${astronomySummary.totalFiled} MPC Minor Planets)`,
                  href: 'https://github.com/seankd3/astro-discoveries/blob/main/tables/mpc_accepted_minor_planets.mrt',
                },
                {
                  label: `All ${astronomySummary.totalFiled} Official ADES 2022 XMLs + MPC Receipts`,
                  href: 'https://github.com/seankd3/astro-discoveries/tree/main/mpc',
                },
                {
                  label: 'Live-Vetted Gold Samples (AAVSO VSX · ExoFOP-TESS · X-Ray Swings)',
                  href: 'https://github.com/seankd3/astro-discoveries/tree/main/gold_samples',
                },
                {
                  label: 'CITATION.cff & SHA256SUMS.txt Manifest',
                  href: 'https://github.com/seankd3/astro-discoveries/blob/main/SHA256SUMS.txt',
                },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 flex items-center justify-between gap-3 text-[#d4d4d4] hover:text-[#c9a962] transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={13} className="shrink-0" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#0e0e0e] border border-[#1f1f1f] p-5 space-y-3">
            <p className="font-aerospace-display text-[10px] uppercase tracking-[0.18em] text-[#737373]">
              Research Notes of the AAS (AASTeX 6.3.1 Drafts + 300-DPI Figures)
            </p>
            <div className="divide-y divide-[#1a1a1a] font-aerospace-display text-xs">
              {[
                {
                  label: `Note 1: Archival Discovery & Gaia DR3 Astrometry of ${astronomySummary.totalFiled} Minor Planets (W84 / T14 / 568)`,
                  href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper1_mpc_minor_planets.tex',
                },
                {
                  label: 'Note 2: Null-Sky Audited Multi-Mission X-Ray Flux Swings (Swift × eRASS1 × 5XMM × Chandra)',
                  href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper2_xray_swings.tex',
                },
                {
                  label: 'Note 3: AstroOS Multi-Archive Candidate Discovery & Honesty-Audit Framework',
                  href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper3_astroos_framework.tex',
                },
              ].map((paper) => (
                <a
                  key={paper.href}
                  href={paper.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 flex items-center justify-between gap-3 text-[#d4d4d4] hover:text-[#c9a962] transition-colors"
                >
                  <span>{paper.label}</span>
                  <ArrowUpRight size={13} className="shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Official IAU MPC Submission Ledger Table */}
      <section aria-labelledby="ledger-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2
            id="ledger-heading"
            className="font-wedding-display text-3xl sm:text-4xl text-white"
          >
            IAU Minor Planet Center Submissions
          </h2>
          <span className="font-aerospace-display text-xs text-[#737373]">
            ADES 2022 XML · All accepted with 0 faults
          </span>
        </div>

        <div className="overflow-x-auto border-y border-[#222]">
          <table className="w-full text-left border-collapse font-aerospace-display text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[#222] text-[10px] uppercase tracking-wider text-[#737373]">
                <th className="py-3 pr-4">Batch</th>
                <th className="py-3 px-3">Campaign</th>
                <th className="py-3 px-3 text-right">Objects</th>
                <th className="py-3 px-3 text-right">Obs</th>
                <th className="py-3 px-3">MPC Submission ID</th>
                <th className="py-3 px-3">Filed</th>
                <th className="py-3 pl-3 text-right">SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181818]">
              {mpcBatches.map((batch) => (
                <tr key={batch.batchKey} className="hover:bg-[#141414] transition-colors">
                  <td className="py-3 pr-4 text-white font-bold whitespace-nowrap">
                    {batch.tag}
                  </td>
                  <td className="py-3 px-3 text-[#a3a3a3] whitespace-nowrap">
                    {batch.title} ({batch.proposal})
                  </td>
                  <td className="py-3 px-3 text-right text-white">{batch.nObjects}</td>
                  <td className="py-3 px-3 text-right text-[#b5b5b5]">{batch.nObs}</td>
                  <td className="py-3 px-3 text-[#c9a962] whitespace-nowrap">{batch.liveId}</td>
                  <td className="py-3 px-3 text-[#8a8a8a] whitespace-nowrap">
                    {formatUtcShort(batch.liveUtc)}
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => copyText(batch.batchKey, batch.sha256)}
                      className="inline-flex items-center gap-1.5 text-[#737373] hover:text-[#c9a962] transition-colors"
                      title={`Copy full SHA-256: ${batch.sha256}`}
                      aria-label={`Copy SHA-256 for ${batch.tag}`}
                    >
                      <span>{batch.sha256.slice(0, 12)}…</span>
                      {copiedKey === batch.batchKey ? (
                        <Check size={12} className="text-[#c9a962]" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Concise MPEC 2010-U20 footnote */}
        <p className="text-xs text-[#737373] leading-relaxed max-w-4xl">
          {MPEC_CREDIT_NOTE} Archival DECam InstCal frames are public NOIRLab Astro Data Archive
          observations from CTIO (W84), with original survey PIs credited on each ADES 2022
          record.{' '}
          <Link
            href="/projects"
            className="text-[#a3a3a3] hover:text-[#c9a962] underline underline-offset-4 transition-colors"
          >
            Engineering projects
          </Link>
        </p>
      </section>
    </div>
  );
}
