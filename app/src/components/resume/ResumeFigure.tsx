import { ChevronRight, CornerDownLeft } from 'lucide-react';
import type { ResumeFigure as Figure } from '@/lib/content/resume';

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toLocaleString('en-US') : value.toFixed(1);
}

function Flow({ figure }: { figure: Extract<Figure, { kind: 'flow' }> }) {
  const { loop } = figure;
  const steps = [
    ...figure.steps.map((label) => ({ label, inLoop: false })),
    ...(loop ? loop.steps.map((label) => ({ label, inLoop: true })) : []),
    ...(loop ? loop.after.map((label) => ({ label, inLoop: false })) : []),
  ];

  return (
    <>
      <ol className="flex flex-wrap items-center gap-y-2">
        {steps.map((step, index) => (
          <li key={index} className="flex items-center">
            {index > 0 && <ChevronRight aria-hidden size={14} className="mx-1 shrink-0 text-[#5a5a5a]" />}
            <span
              className={`border px-2.5 py-1.5 text-xs leading-tight sm:text-[13px] ${
                step.inLoop
                  ? 'border-[#c9a962]/70 bg-[#c9a962]/10 text-white'
                  : 'border-[#2a2a2a] bg-[#141414] text-[#d0d0d0]'
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
      {loop && (
        <p className="mt-4 flex items-start gap-2.5 border-l border-dashed border-[#c9a962]/70 pl-3 text-[13px] leading-snug text-[#c9c9c9]">
          <CornerDownLeft aria-hidden size={15} className="mt-0.5 shrink-0 text-[#c9a962]" />
          <span>{loop.text}</span>
        </p>
      )}
    </>
  );
}

function Compare({ figure }: { figure: Extract<Figure, { kind: 'compare' }> }) {
  return (
    <ul className="space-y-4">
      {figure.rows.map((row) => {
        const share = (row.after / row.before) * 100;
        const cut = Math.round(100 - share);
        return (
          <li key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 text-[13px]">
              <span className="text-[#c9c9c9]">{row.label}</span>
              <span className="shrink-0 font-aerospace-display text-xs tabular-nums text-white">
                {formatNumber(row.before)}
                <span className="text-[#6a6a6a]"> → </span>
                <span className="text-[#c9a962]">{formatNumber(row.after)}</span>
                {row.unit}
                <span className="sr-only">, {cut}% lower</span>
              </span>
            </div>
            <div aria-hidden className="relative h-1.5 bg-[#242424]">
              <div className="absolute inset-y-0 left-0 bg-[#c9a962]" style={{ width: `${share}%` }} />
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
