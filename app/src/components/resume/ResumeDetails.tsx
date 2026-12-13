import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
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
        <summary className="group/summary flex cursor-pointer list-none items-start gap-4 py-3.5 [&::-webkit-details-marker]:hidden print:gap-2 print:py-0.5">
          <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-[#c9a962] print:hidden" />
          <span aria-hidden className="hidden print:block print:text-[8pt] print:leading-[1.45]">
            •
          </span>
          <span className="flex-1 text-[15px] leading-relaxed text-[#e6e6e6] transition-colors group-hover/summary:text-white md:text-base print:text-[9pt] print:leading-[1.35]">
            {lead && <strong className="font-medium text-white print:font-semibold">{lead} </strong>}
            {summary}
          </span>
          <span
            aria-hidden
            className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3a3a3a] bg-[#121212] px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-[#b8b8b8] transition-[border-color,color,background-color] duration-200 group-open:border-[#c9a962]/70 group-open:bg-[#c9a962]/10 group-open:text-[#c9a962] group-hover/summary:border-[#c9a962] group-hover/summary:text-[#c9a962] motion-reduce:transition-none print:hidden"
          >
            <span className="hidden sm:inline group-open:hidden">{badge}</span>
            <span className="hidden sm:group-open:inline">Hide</span>
            <Plus
              size={13}
              strokeWidth={2}
              className="transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
            />
          </span>
        </summary>
        <div className="pb-6 pl-7 animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none md:pr-4 print:hidden">
          {children}
        </div>
      </details>
    </li>
  );
}
