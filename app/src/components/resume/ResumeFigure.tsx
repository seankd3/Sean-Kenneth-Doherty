import type { ResumeFigure as Figure } from '@/lib/content/resume';

function formatNumber(value: number) {
  return Number.isInteger(value) ? value.toLocaleString('en-US') : String(value);
}

function Flow({ figure }: { figure: Extract<Figure, { kind: 'flow' }> }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-2">
      {figure.steps.map((label, index) => (
        <li key={index} className="flex items-center">
          {index > 0 && <span aria-hidden className="mx-2 h-px w-3 shrink-0 bg-line-strong" />}
          <span className="border border-line bg-canvas px-3 py-1 text-small text-ink">{label}</span>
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
            <div className="mb-2 flex items-baseline justify-between gap-4 text-small">
              <span className="text-ink-quiet">{row.label}</span>
              <span className="shrink-0 tabular-nums text-ink-quiet">
                {row.beforeLabel ?? formatNumber(row.before)} to{' '}
                <span className="text-ink">
                  {row.afterLabel ?? formatNumber(row.after)}
                  {row.unit}
                </span>
                {exact && <span className="sr-only">, {cut}% lower</span>}
              </span>
            </div>
            <div aria-hidden className="relative h-1.5 bg-line">
              <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${Math.max(share, 2)}%` }} />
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
        <div key={stat.label} className="flex flex-col-reverse border-t border-line pt-3">
          <dt className="mt-1 text-small text-ink-quiet">{stat.label}</dt>
          <dd className="text-body font-medium tabular-nums text-ink">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ResumeFigure({ figure }: { figure: Figure }) {
  return (
    <figure className="border border-line bg-surface p-6">
      {figure.kind === 'flow' && <Flow figure={figure} />}
      {figure.kind === 'compare' && <Compare figure={figure} />}
      {figure.kind === 'stats' && <Stats figure={figure} />}
      <figcaption className="mt-6 text-small text-ink-quiet">{figure.caption}</figcaption>
    </figure>
  );
}
