import { CalendarDays, Cpu } from 'lucide-react';
import { projects, projectsPage } from '@/lib/content';
import { CommitHash, ProjectActions } from '@/components/ProjectParts';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils';

const path = '/projects/';
export const metadata = routeMetadata(path);

export default function ProjectsPage() {
  return (
    <RouteShell path={path}>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <section className="px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 max-w-3xl">
              <h1 className="font-wedding-display text-5xl text-white md:text-7xl">
                {projectsPage.title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#a0a0a0]">
                {projectsPage.description}
              </p>
            </div>

            <div className="space-y-10">
              {projects.map((project) => {
                const latest = project.updates[0];

                return (
                  <article
                    key={project.slug}
                    className={cn(
                      'grid overflow-hidden border border-[#2a2a2a] bg-[#111]',
                      (project.image || project.cardStats?.length) && 'lg:grid-cols-[1.05fr_0.95fr]'
                    )}
                  >
                    {project.image ? (
                      <div className="flex flex-col justify-center border-b border-[#222] bg-[#0b0b0b] p-4 sm:p-6 lg:border-b-0 lg:border-r">
                        <div className="overflow-hidden border border-[#222] bg-black">
                          <img
                            src={project.image}
                            alt={project.imageAlt || project.title}
                            className="block h-auto w-full object-contain"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    ) : project.cardStats && project.cardStats.length > 0 ? (
                      <div className="grid grid-cols-2 content-center gap-4 border-b border-[#222] bg-[#0d0d0d] p-6 md:p-10 lg:border-b-0 lg:border-r">
                        {project.cardStats.map((stat) => (
                          <div key={stat.label} className="border border-[#222] bg-[#141414] p-4">
                            <p className="font-aerospace-display text-xl text-[#c9a962] md:text-2xl">{stat.value}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.15em] text-[#8a8a8a]">{stat.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="flex flex-col p-6 md:p-8">
                      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                        <h2 className="font-wedding-display text-3xl text-white md:text-4xl">
                          {project.title}
                        </h2>
                        <span className="mt-1 border border-[#c9a962] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#c9a962]">
                          {project.status}
                        </span>
                      </div>

                      <p className="mb-6 text-base leading-relaxed text-[#d8d8d8]">{project.summary}</p>

                      <div className="mb-6 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span key={tag} className="border border-[#2a2a2a] px-2.5 py-1 text-xs text-[#a0a0a0]">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {project.highlights.length > 0 && (
                        <section className="mb-6">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white">
                            <Cpu size={15} className="text-[#c9a962]" />
                            What it does
                          </h3>
                          <ul className="space-y-2.5">
                            {project.highlights.map((highlight) => (
                              <li
                                key={highlight}
                                className="border-l border-[#c9a962] pl-3.5 text-sm leading-relaxed text-[#a0a0a0]"
                              >
                                {highlight}
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {latest && (
                        <section className="mt-auto pt-2">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white">
                            <CalendarDays size={15} className="text-[#c9a962]" />
                            Latest change
                          </h3>
                          <div className="border-t border-[#2a2a2a] pt-3">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-medium text-white">{latest.title}</p>
                              <div className="flex items-center gap-3 text-xs text-[#6f6f6f]">
                                {latest.commit && <CommitHash project={project} commit={latest.commit} />}
                                <time>{latest.date}</time>
                              </div>
                            </div>
                            {latest.summary && (
                              <p className="text-sm leading-relaxed text-[#a0a0a0]">{latest.summary}</p>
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
