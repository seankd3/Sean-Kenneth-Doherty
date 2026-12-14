import Link from 'next/link';
import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import { commitUrl, type Project } from '@/lib/content';
import { cn } from '@/lib/utils';

/** A commit hash, linked to the public repo when there is one. */
export function CommitHash({ project, commit }: { project: Project; commit: string }) {
  const label = commit.slice(0, 7);
  const href = commitUrl(project, commit);
  if (!href) return <span className="font-aerospace-display">{label}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-aerospace-display underline decoration-[#3a3a3a] underline-offset-4 transition-colors hover:text-[#c9a962]"
    >
      {label}
    </a>
  );
}

const primary =
  'inline-flex items-center gap-2 border border-[#c9a962]/70 bg-[#c9a962] font-medium uppercase text-[#0a0a0a] transition-colors hover:bg-[#f4f1ea] hover:border-[#f4f1ea]';
const secondary =
  'inline-flex items-center gap-2 border border-white/20 uppercase text-[#f4f1ea] transition-colors hover:border-[#c9a962] hover:text-[#c9a962]';

/**
 * The project's actions, in one order everywhere: the thing to try, then the
 * project page (on the index), then the live site, then the source.
 */
export function ProjectActions({
  project,
  showProjectPage,
  size = 'sm',
}: {
  project: Project;
  showProjectPage: boolean;
  size?: 'sm' | 'lg';
}) {
  const pad = size === 'lg' ? 'px-6 py-3 text-sm tracking-[0.2em]' : 'px-4 py-2 text-xs tracking-[0.2em]';
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
  const projectPage = showProjectPage && !project.detailHref;

  return (
    <div className="flex flex-wrap gap-3">
      {project.playUrl && (
        <a href={project.playUrl} className={cn(primary, pad)}>
          <Gamepad2 size={14} />
          {project.playLabel || 'Play'}
        </a>
      )}
      {project.detailHref && (
        <Link href={project.detailHref} className={cn(primary, pad)}>
          {project.detailLabel || 'Open'}
          <ArrowUpRight size={14} />
        </Link>
      )}
      {project.liveUrl && (
        <a href={project.liveUrl} {...external} className={cn(project.playUrl ? secondary : primary, pad)}>
          {new URL(project.liveUrl).hostname}
          <ArrowUpRight size={14} />
        </a>
      )}
      {projectPage && (
        <Link href={`/projects/${project.slug}/`} className={cn(secondary, pad)}>
          Details
          <ArrowUpRight size={14} />
        </Link>
      )}
      {project.sourceUrl && (
        <a href={project.sourceUrl} {...external} className={cn(secondary, pad)}>
          Source on GitHub
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}
