import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { projects } from '@/lib/content';
import { CommitHash, ProjectActions } from '@/components/ProjectParts';
import Photo from '@/components/Photo';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

export function generateStaticParams() {
  return projects
    .filter((project) => !project.detailHref)
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  return routeMetadata(`/projects/${(await params).slug}/`);
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const playNote = [
    project.build?.note,
    project.playNote,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <RouteShell path={`/projects/${project.slug}/`}>
      <section className="page-section">
        <div className="page-column">
          <Link href="/projects/" className="quiet-link mb-8 inline-block text-small">
            All projects
          </Link>

          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="text-display font-medium text-ink">{project.title}</h1>
            <span className="text-small text-ink-quiet">{project.status}</span>
          </div>

          {project.image ? (
            <div className="overflow-hidden border border-line bg-surface p-4 sm:p-6">
              <Photo
                photo={project.image}
                sizes="(max-width: 1023px) calc(100vw - 72px), 1000px"
                priority
                alt={project.imageAlt || project.title}
                className="mx-auto h-auto max-h-[35rem] w-full object-contain"
              />
            </div>
          ) : project.cardStats && project.cardStats.length > 0 ? (
            <dl className="grid grid-cols-2 gap-4 border border-line bg-surface p-6 md:grid-cols-4">
              {project.cardStats.map((stat) => (
                <div key={stat.label} className="border-t border-line pt-3">
                  <dd className="text-body font-medium tabular-nums text-ink">{stat.value}</dd>
                  <dt className="mt-1 text-small text-ink-quiet">{stat.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-8">
            <ProjectActions project={project} showProjectPage={false} />
            {project.playUrl && playNote && <p className="mt-3 text-small text-ink-quiet">{playNote}</p>}
          </div>

          <div className="mt-12 max-w-prose">
            <p className="text-body text-ink">{project.summary}</p>
            <p className="mt-4 text-small text-ink-quiet">{project.tags.join(', ')}</p>
          </div>

          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="border-l border-line-strong pl-4 text-body text-ink-quiet">
                {highlight}
              </li>
            ))}
          </ul>

          {project.updates.length > 0 && (
            <section className="mt-16 max-w-prose">
              <h2 className="mb-2 text-body font-medium text-ink">Recent changes</h2>
              {project.build && (
                <p className="mb-6 text-small text-ink-quiet">
                  The build on this site is commit <CommitHash project={project} commit={project.build.commit} />.
                </p>
              )}
              <div className="space-y-6">
                {project.updates.map((update) => (
                  <div key={`${update.date}-${update.title}`} className="border-t border-line pt-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-body font-medium text-ink">{update.title}</p>
                      <p className="flex items-center gap-3 text-small text-ink-quiet">
                        {update.commit && <CommitHash project={project} commit={update.commit} />}
                        <time className="tabular-nums">{update.date}</time>
                      </p>
                    </div>
                    {update.summary && <p className="text-body text-ink-quiet">{update.summary}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </RouteShell>
  );
}
