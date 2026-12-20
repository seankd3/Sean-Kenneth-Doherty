import { projects, projectsPage } from '@/lib/content';
import { CommitHash, ProjectActions } from '@/components/ProjectParts';
import Photo from '@/components/Photo';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils';

const path = '/projects/';
export const metadata = routeMetadata(path);

export default function ProjectsPage() {
  return (
    <RouteShell path={path}>
      <section className="page-section">
        <div className="page-column">
          <div className="mb-12 max-w-prose">
            <h1 className="text-display font-medium text-ink">{projectsPage.title}</h1>
            <p className="mt-4 text-body text-ink-quiet">{projectsPage.description}</p>
          </div>

          <div className="space-y-8">
            {projects.map((project, index) => {
              const latest = project.updates[0];

              return (
                <article
                  key={project.slug}
                  className={cn(
                    'grid overflow-hidden border border-line bg-surface',
                    (project.image || project.cardStats?.length) && 'lg:grid-cols-2'
                  )}
                >
                  {project.image ? (
                    <div className="flex flex-col justify-center border-b border-line p-4 sm:p-6 lg:border-b-0 lg:border-r">
                      <Photo
                        photo={project.image}
                        sizes="(max-width: 1023px) calc(100vw - 72px), 560px"
                        priority={index === 0}
                        alt={project.imageAlt || project.title}
                        className="block h-auto w-full object-contain"
                      />
                    </div>
                  ) : project.cardStats && project.cardStats.length > 0 ? (
                    <dl className="grid grid-cols-2 content-center gap-4 border-b border-line p-6 md:p-12 lg:border-b-0 lg:border-r">
                      {project.cardStats.map((stat) => (
                        <div key={stat.label} className="border-t border-line pt-3">
                          <dd className="text-body font-medium tabular-nums text-ink">{stat.value}</dd>
                          <dt className="mt-1 text-small text-ink-quiet">{stat.label}</dt>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  <div className="flex flex-col p-6 md:p-8">
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
                      <h2 className="text-body font-medium text-ink">{project.title}</h2>
                      <span className="text-small text-ink-quiet">{project.status}</span>
                    </div>

                    <p className="mb-2 text-body text-ink-quiet">{project.summary}</p>
                    <p className="mb-6 text-small text-ink-quiet">{project.tags.join(', ')}</p>

                    {project.highlights.length > 0 && (
                      <ul className="mb-6 space-y-2">
                        {project.highlights.map((highlight) => (
                          <li key={highlight} className="border-l border-line-strong pl-4 text-small text-ink">
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}

                    {latest && (
                      <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-small text-ink-quiet">
                        <span className="text-ink">{latest.title}</span>
                        {latest.commit && <CommitHash project={project} commit={latest.commit} />}
                        <time className="tabular-nums">{latest.date}</time>
                      </p>
                    )}

                    <div className="mt-6">
                      <ProjectActions project={project} showProjectPage />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </RouteShell>
  );
}
