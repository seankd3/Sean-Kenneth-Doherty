import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Cpu, Gamepad2, RadioTower } from 'lucide-react';
import { projects, projectsPage, type Project, type ProjectUpdate } from '@/lib/content';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/projects/';
export const metadata = routeMetadata(path);

function updateCommits(update: ProjectUpdate) {
  return update.commits && update.commits.length > 0
    ? update.commits
    : update.commit
      ? [update.commit]
      : [];
}

function CommitLinks({ project, update }: { project: Project; update: ProjectUpdate }) {
  const commits = updateCommits(update);

  if (commits.length === 0) return null;

  return (
    <span className="flex flex-wrap justify-end gap-2">
      {commits.map((commit) => {
        const label = commit.length > 8 ? commit.slice(0, 8) : commit;
        if (!project.sourceUrl) {
          return (
            <span key={commit} className="font-aerospace-display uppercase">
              {label}
            </span>
          );
        }

        return (
          <a
            key={commit}
            href={`${project.sourceUrl}/commit/${commit}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-aerospace-display uppercase transition-colors hover:text-[#c9a962]"
          >
            {label}
          </a>
        );
      })}
    </span>
  );
}

function isExternalHref(href: string) {
  return href.startsWith('http://') || href.startsWith('https://');
}

export default function ProjectsPage() {
  return (
    <RouteShell path={path}>
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <section className="px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 max-w-3xl">
              <p className="mb-4 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#c9a962]">
                <RadioTower size={16} />
                {projectsPage.subtitle}
              </p>
              <h1 className="font-wedding-display text-5xl text-white md:text-7xl">
                {projectsPage.title}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#a0a0a0]">
                {projectsPage.description}
              </p>
            </div>

            <div className="space-y-10">
              {projects.map((project) => {
                const hasDetailLog = !project.detailHref && project.updates.length > 0;

                return (
                  <article
                    key={project.slug}
                    className="grid overflow-hidden border border-[#2a2a2a] bg-[#111] lg:grid-cols-[1.05fr_0.95fr]"
                  >
                    {/* Visual preview — uncropped screenshot or clean spec sheet when no screenshot exists */}
                    {project.image ? (
                      <div className="flex flex-col justify-center bg-[#0b0b0b] border-b lg:border-b-0 lg:border-r border-[#222] p-4 sm:p-6">
                        <div className="overflow-hidden border border-[#222] bg-black">
                          <img
                            src={project.image}
                            alt={project.imageAlt || project.title}
                            className="w-full h-auto block object-contain"
                            loading="lazy"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between bg-[#0d0d0d] border-b lg:border-b-0 lg:border-r border-[#222] p-6 md:p-10">
                        <div>
                          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-[#c9a962]">
                            {project.eyebrow}
                          </p>
                          <h2 className="font-wedding-display text-4xl text-white md:text-5xl">
                            {project.title}
                          </h2>
                        </div>
                        {project.cardStats && project.cardStats.length > 0 && (
                          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#222] pt-6">
                            {project.cardStats.map((stat) => (
                              <div key={stat.label} className="border border-[#222] bg-[#141414] p-4">
                                <p className="font-aerospace-display text-xl md:text-2xl text-[#c9a962]">
                                  {stat.value}
                                </p>
                                <p className="mt-1 text-xs uppercase tracking-[0.15em] text-[#8a8a8a]">
                                  {stat.label}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col p-6 md:p-8">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs uppercase tracking-[0.22em] text-[#c9a962]">
                          {project.eyebrow}
                        </p>
                        <span className="border border-[#c9a962] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#c9a962]">
                          {project.status}
                        </span>
                      </div>

                      {project.image && (
                        <h2 className="mb-4 font-wedding-display text-3xl text-white md:text-4xl">
                          {project.title}
                        </h2>
                      )}

                      <p className="mb-6 text-base leading-relaxed text-[#d8d8d8]">
                        {project.summary}
                      </p>

                      <div className="mb-6 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-[#2a2a2a] px-2.5 py-1 text-xs text-[#a0a0a0]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {project.highlights.length > 0 && (
                        <section className="mb-6">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white">
                            <Cpu size={15} className="text-[#c9a962]" />
                            Current Shape
                          </h3>
                          <ul className="space-y-2.5">
                            {project.highlights.map((highlight) => (
                              <li key={highlight} className="border-l border-[#c9a962] pl-3.5 text-sm leading-relaxed text-[#a0a0a0]">
                                {highlight}
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {project.updates.length > 0 && (
                        <section className="mt-auto pt-2">
                          <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white">
                            <CalendarDays size={15} className="text-[#c9a962]" />
                            Latest Update
                          </h3>
                          <div className="border-t border-[#2a2a2a] pt-3">
                            {project.updates.slice(0, 1).map((update) => (
                              <div key={`${project.slug}-${update.date}-${update.title}`}>
                                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                                  <p className="text-sm font-medium text-white">{update.title}</p>
                                  <div className="flex items-center gap-3 text-xs text-[#6f6f6f]">
                                    <CommitLinks project={project} update={update} />
                                    <time>{update.date}</time>
                                  </div>
                                </div>
                                <p className="text-sm leading-relaxed text-[#a0a0a0]">{update.summary}</p>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {/* Action row */}
                      <div className="mt-6 flex flex-wrap gap-3 pt-2">
                        {project.playUrl && (
                          <a
                            href={project.playUrl}
                            className="inline-flex items-center gap-2 border border-[#c9a962] bg-[#c9a962] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-black transition-colors hover:bg-white hover:border-white"
                          >
                            {project.playLabel ? <ArrowUpRight size={14} /> : <Gamepad2 size={14} />}
                            {project.playLabel || 'Play'}
                          </a>
                        )}
                        {project.detailHref && (
                          <Link
                            href={project.detailHref}
                            className="inline-flex items-center gap-2 border border-[#c9a962] bg-[#c9a962] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-black transition-colors hover:bg-white hover:border-white"
                          >
                            {project.detailLabel || 'Overview'}
                            <ArrowUpRight size={14} />
                          </Link>
                        )}
                        {hasDetailLog && (
                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-2 border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-[#c9a962] hover:text-[#c9a962]"
                          >
                            Full Build Log
                            <ArrowUpRight size={14} />
                          </Link>
                        )}
                        {project.links?.map((link) =>
                          isExternalHref(link.href) ? (
                            <a
                              key={link.href}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-[#c9a962] hover:text-[#c9a962]"
                            >
                              {link.label}
                              <ArrowUpRight size={14} />
                            </a>
                          ) : (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="inline-flex items-center gap-2 border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-[#c9a962] hover:text-[#c9a962]"
                            >
                              {link.label}
                              <ArrowUpRight size={14} />
                            </Link>
                          )
                        )}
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
