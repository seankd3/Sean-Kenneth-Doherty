import type { ReactNode } from 'react';
import { Plus } from '@/components/Icon';
import type { ResumeFigure } from '@/lib/content/resume';

function figureBadge(kind?: ResumeFigure['kind']): string {
  if (kind === 'flow') return 'Diagram';
  if (kind === 'compare') return 'Benchmarks';
  if (kind === 'stats') return 'Metrics';
  return 'Case study';
}

/**
 * One résumé line that opens to show its story: a native <details>, rendered on the server.
 * It works without JavaScript, and find-in-page reaches the closed text.
 * /resume/#<id> opens it (see ResumeControls).
 */
export default function ResumeDetails({
  id,
  lead,
  summary,
  figureKind,
  defaultOpen,
  children,
}: {
  id?: string;
  lead?: string;
  summary: string;
  figureKind?: ResumeFigure['kind'];
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const badge = figureBadge(figureKind);

  return (
    <li>
      <details id={id} open={defaultOpen} className="group">
        <summary className="group/summary flex min-h-11 cursor-pointer list-none items-start gap-4 py-3 [&::-webkit-details-marker]:hidden print:min-h-0 print:gap-2 print:py-0.5">
          <span aria-hidden className="mt-3 h-px w-3 shrink-0 bg-ink" />
          <span className="flex-1 text-body text-ink transition-colors group-hover/summary:text-ink-quiet">
            {lead && <strong className="font-medium">{lead} </strong>}
            {summary}
          </span>
          {/* Both labels share one grid cell, so opening never changes the badge's width. */}
          <span
            aria-hidden
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line-strong px-3 py-0.5 text-small text-ink-quiet transition-colors group-open:border-ink group-open:text-ink group-hover/summary:border-ink group-hover/summary:text-ink group-active/summary:bg-ink/10 print:hidden"
          >
            <span className="hidden grid-cols-1 sm:grid">
              <span className="col-start-1 row-start-1 group-open:invisible">{badge}</span>
              <span className="invisible col-start-1 row-start-1 group-open:visible">Hide</span>
            </span>
            <Plus className="transition-transform duration-200 group-open:rotate-45" />
          </span>
        </summary>
        <div className="pb-6 pl-7 duration-200 animate-in fade-in-0 slide-in-from-top-1 motion-reduce:animate-none md:pr-4 print:hidden">
          {children}
        </div>
      </details>
    </li>
  );
}
