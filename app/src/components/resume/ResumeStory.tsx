import type { ResumeLink, ResumeStory as Story } from '@/lib/content/resume';
import ResumeFigure from './ResumeFigure';

export function ResumeAnchor({ link, className }: { link: ResumeLink; className?: string }) {
  return (
    <a href={link.href} className={`text-link ${className ?? ''}`}>
      {link.label}
    </a>
  );
}

function Part({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4">
      <dt className="text-small font-medium text-ink">{term}</dt>
      <dd className="text-body text-ink-quiet">{children}</dd>
    </div>
  );
}

function Lines({ lines }: { lines: string[] }) {
  if (lines.length === 1) return <p>{lines[0]}</p>;
  return (
    <ul className="space-y-2">
      {lines.map((line) => (
        <li key={line} className="flex gap-3">
          <span aria-hidden className="mt-3 h-px w-2 shrink-0 bg-line-strong" />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ResumeStory({ story }: { story: Story }) {
  return (
    <div className="space-y-6 border-t border-line pt-6">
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
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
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
