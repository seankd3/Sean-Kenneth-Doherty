import { CalendarDays, Cpu } from 'lucide-react';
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
      <div className="min-h-screen bg-[#0a0a0a] text-[#f4f1ea]">
        <section className="px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 max-w-3xl">
              <h1 className="font-wedding-display text-5xl text-[#f4f1ea] md:text-7xl">
                {projectsPage.title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink-secondary)]">
                {projectsPage.description}
              </p>
            </div>

            <div className="space-y-10">
              {projects.map((project, index) => {
                const latest = project.updates[0];

                return (
                  <article
                    key={project.slug}
                    className={cn(
                      'grid overflow-hidden border border-white/10 bg-[#101010]',
                      (project.image || project.cardStats?.length) && 'lg:grid-cols-[1.05fr_0.95fr]'
                    )}
                  >
                    {project.image ? (
                      <div className="flex flex-col justify-center border-b border-white/[0.08] bg-[#0b0b0b] p-4 sm:p-6 lg:border-b-0 lg:border-r">
                        <div className="overflow-hidden border border-white/[0.08] bg-black">
                          <Photo
                            photo={project.image}
                            sizes="(max-width: 1023px) calc(100vw - 64px), 640px"
                            priority={index === 0}
                            alt={project.imageAlt || project.title}
                            className="block h-auto w-full object-contain"
                          />
                        </div>
                      </div>
                    ) : project.cardStats && project.cardStats.length > 0 ? (
                      <div className="grid grid-cols-2 content-center gap-4 border-b border-white/[0.08] bg-[#0d0d0d] p-6 md:p-10 lg:border-b-0 lg:border-r">
                        {project.cardStats.map((stat) => (
                          <div key={stat.label} className="border border-white/[0.08] bg-[#141414] p-4">
                            <p className="font-aerospace-display text-xl text-[#c9a962] md:text-2xl">{stat.value}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">{stat.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="flex flex-col p-6 md:p-8">
                      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                        <h2 className="font-wedding-display text-3xl text-[#f4f1ea] md:text-4xl">
                          {project.title}
                        </h2>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-[#c9a962]">
                          {project.status}
                        </span>
                      </div>

                      <p className="mb-4 text-base leading-relaxed text-[#d8d4cc]">{project.summary}</p>

                      <p className="mb-6 text-xs tracking-[0.06em] text-[var(--ink-muted)]">
                        {project.tags.join(' · ')}
                      </p>

                      {project.highlights.length > 0 && (
                        <section className="mb-6">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#f4f1ea]">
                            <Cpu size={14} className="text-[#c9a962]" />
                            What it does
                          </h3>
                          <ul className="space-y-2.5">
                            {project.highlights.map((highlight) => (
                              <li
                                key={highlight}
                                className="border-l border-[#c9a962]/40 pl-3.5 text-sm leading-relaxed text-[var(--ink-secondary)]"
                              >
                                {highlight}
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {latest && (
                        <section className="mt-auto pt-2">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#f4f1ea]">
                            <CalendarDays size={14} className="text-[#c9a962]" />
                            Latest change
                          </h3>
                          <div className="border-t border-white/[0.08] pt-3">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-medium text-[#f4f1ea]">{latest.title}</p>
                              <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
                                {latest.commit && <CommitHash project={project} commit={latest.commit} />}
                                <time>{latest.date}</time>
                              </div>
                            </div>
                            {latest.summary && (
                              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{latest.summary}</p>
                            )}
                          </div>
                        </section>
                      )}

                      <div className="mt-6 pt-2">
                        <ProjectActions project={project} showProjectPage />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </RouteShell>
  );
}
