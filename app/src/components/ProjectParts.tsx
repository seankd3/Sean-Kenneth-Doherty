import Link from 'next/link';
import { Game } from '@/components/Icon';
import { commitUrl, type Project } from '@/lib/content';

/** A commit hash, linked to the public repo when there is one. */
export function CommitHash({ project, commit }: { project: Project; commit: string }) {
  const label = commit.slice(0, 7);
  const href = commitUrl(project, commit);
  if (!href) return <span className="tabular-nums">{label}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-link tabular-nums">
      {label}
    </a>
  );
}

/**
 * The project's actions, in one order everywhere: the thing to try, then the
 * project page (on the index), then the live site, then the source. The first
 * action is the primary button; the rest are secondary.
 */
export function ProjectActions({ project, showProjectPage }: { project: Project; showProjectPage: boolean }) {
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
  const projectPage = showProjectPage && !project.detailHref;

  return (
    <div className="flex flex-wrap gap-3">
      {project.playUrl && (
        <a href={project.playUrl} className="button-primary">
          <Game />
          {project.playLabel || 'Play'}
        </a>
      )}
      {project.detailHref && (
        <Link href={project.detailHref} className="button-primary">
          {project.detailLabel || 'Open'}
        </Link>
      )}
      {project.liveUrl && (
        <a href={project.liveUrl} {...external} className={project.playUrl ? 'button-secondary' : 'button-primary'}>
          {new URL(project.liveUrl).hostname}
        </a>
      )}
      {projectPage && (
        <Link href={`/projects/${project.slug}/`} className="button-secondary">
          Details
        </Link>
      )}
      {project.sourceUrl && (
        <a href={project.sourceUrl} {...external} className="button-secondary">
          Source on GitHub
        </a>
      )}
    </div>
  );
}
