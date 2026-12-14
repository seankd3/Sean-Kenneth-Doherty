import { ChevronRight } from 'lucide-react';
import type { ResumeFigure as Figure } from '@/lib/content/resume';

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toLocaleString('en-US') : String(value);
}

function Flow({ figure }: { figure: Extract<Figure, { kind: 'flow' }> }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-2">
      {figure.steps.map((label, index) => (
        <li key={index} className="flex items-center">
          {index > 0 && <ChevronRight aria-hidden size={14} className="mx-1 shrink-0 text-[#5a5a5a]" />}
          <span className="border border-[#2a2a2a] bg-[#141414] px-2.5 py-1.5 text-xs leading-tight text-[#d0d0d0] sm:text-[13px]">
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Compare({ figure }: { figure: Extract<Figure, { kind: 'compare' }> }) {
  return (
    <ul className="space-y-4">
      {figure.rows.map((row) => {
        const share = (row.after / row.before) * 100;
        const exact = !row.beforeLabel && !row.afterLabel;
        const cut = Math.round(100 - share);
        return (
          <li key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 text-[13px]">
              <span className="text-[#c9c9c9]">{row.label}</span>
              <span className="shrink-0 font-aerospace-display text-xs tabular-nums text-white">
                {row.beforeLabel ?? formatNumber(row.before)}
                <span className="text-[#6a6a6a]"> → </span>
                <span className="text-[#c9a962]">{row.afterLabel ?? formatNumber(row.after)}</span>
                {row.unit}
                {exact && <span className="sr-only">, {cut}% lower</span>}
              </span>
            </div>
            <div aria-hidden className="relative h-1.5 bg-[#242424]">
              <div className="absolute inset-y-0 left-0 bg-[#c9a962]" style={{ width: `${Math.max(share, 2)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Stats({ figure }: { figure: Extract<Figure, { kind: 'stats' }> }) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {figure.stats.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse border border-[#2a2a2a] bg-[#141414] p-4">
          <dt className="mt-1 text-xs leading-snug text-[#9a9a9a]">{stat.label}</dt>
          <dd className="font-aerospace-display text-xl tabular-nums text-[#c9a962] md:text-2xl">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ResumeFigure({ figure }: { figure: Figure }) {
  return (
    <figure className="border border-[#222] bg-[#0f0f0f] p-5">
      {figure.kind === 'flow' && <Flow figure={figure} />}
      {figure.kind === 'compare' && <Compare figure={figure} />}
      {figure.kind === 'stats' && <Stats figure={figure} />}
      <figcaption className="mt-5 text-xs leading-relaxed text-[#8a8a8a]">{figure.caption}</figcaption>
    </figure>
  );
}
