import { ArrowUpRight } from 'lucide-react';
import type { ResumeLink, ResumeStory as Story } from '@/lib/content/resume';
import ResumeFigure from './ResumeFigure';

export function ResumeAnchor({ link, className }: { link: ResumeLink; className?: string }) {
  return (
    <a
      href={link.href}
      className={`inline-flex items-center gap-1 text-[#c9a962] underline-offset-4 transition-colors hover:text-white hover:underline ${className ?? ''}`}
    >
      {link.label}
      <ArrowUpRight aria-hidden size={14} className="print:hidden" />
    </a>
  );
}

function Part({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
      <dt className="font-wedding-display text-lg italic leading-snug text-[#c9a962]">{term}</dt>
      <dd className="text-[15px] leading-relaxed text-[#cfcfcf]">{children}</dd>
    </div>
  );
}

function Lines({ lines }: { lines: string[] }) {
  if (lines.length === 1) return <p>{lines[0]}</p>;
  return (
    <ul className="space-y-2">
      {lines.map((line) => (
        <li key={line} className="flex gap-3">
          <span aria-hidden className="mt-[0.75em] h-1 w-1 shrink-0 rounded-full bg-[#c9a962]/70" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ResumeStory({ story }: { story: Story }) {
  return (
    <div className="space-y-6 border-t border-[#1f1f1f] pt-5">
      {story.figure && <ResumeFigure figure={story.figure} />}
      <dl className="space-y-4">
        <Part term="The problem">
          <p>{story.problem}</p>
        </Part>
        <Part term="What I built">
          <Lines lines={story.built} />
        </Part>
        <Part term="Verification">
          <Lines lines={story.verification} />
        </Part>
        {story.links && story.links.length > 0 && (
          <Part term="Links">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {story.links.map((link) => (
                <li key={link.href}>
                  <ResumeAnchor link={link} />
                </li>
              ))}
            </ul>
          </Part>
        )}
      </dl>
    </div>
  );
}
