import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Cpu } from 'lucide-react';
import { projects } from '@/lib/content';
import { CommitHash, ProjectActions } from '@/components/ProjectParts';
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
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <section className="px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/projects/"
              className="mb-10 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#8a8a8a] transition-colors hover:text-[#c9a962]"
            >
              <ArrowLeft size={14} />
              All projects
            </Link>

            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-wedding-display text-4xl text-white md:text-6xl">{project.title}</h1>
              <span className="border border-[#2a2a2a] px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#a0a0a0]">
                {project.status}
              </span>
            </div>

            {project.image ? (
              <div className="overflow-hidden border border-[#2a2a2a] bg-[#0b0b0b] p-3 sm:p-5">
                <img
                  src={project.image}
                  alt={project.imageAlt || project.title}
                  className="mx-auto h-auto max-h-[560px] w-full object-contain"
                />
              </div>
            ) : project.cardStats && project.cardStats.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 border border-[#2a2a2a] bg-[#111] p-6 md:grid-cols-4">
                {project.cardStats.map((stat) => (
                  <div key={stat.label} className="border border-[#222] bg-[#0d0d0d] p-4">
                    <p className="font-aerospace-display text-2xl text-[#c9a962]">{stat.value}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.15em] text-[#8a8a8a]">{stat.label}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-8">
              <ProjectActions project={project} showProjectPage={false} size="lg" />
              {project.playUrl && playNote && <p className="mt-3 text-sm text-[#8a8a8a]">{playNote}</p>}
            </div>

            <p className="mt-10 max-w-3xl text-lg leading-relaxed text-[#d8d8d8]">{project.summary}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="border border-[#2a2a2a] px-2.5 py-1 text-xs text-[#a0a0a0]">
                  {tag}
                </span>
              ))}
            </div>

            <section className="mt-12">
              <h2 className="mb-4 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white">
                <Cpu size={16} className="text-[#c9a962]" />
                What it does
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="border-l border-[#c9a962] pl-4 text-sm leading-relaxed text-[#a0a0a0]"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>

            {project.updates.length > 0 && (
              <section className="mt-12">
                <h2 className="mb-2 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white">
                  <CalendarDays size={16} className="text-[#c9a962]" />
                  Recent changes
                </h2>
                {project.build && (
                  <p className="mb-6 text-sm text-[#8a8a8a]">
                    The build on this site is commit <CommitHash project={project} commit={project.build.commit} />.
                  </p>
                )}
                <div className="space-y-5">
                  {project.updates.map((update) => (
                    <div key={`${update.date}-${update.title}`} className="border-t border-[#2a2a2a] pt-5">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-white">{update.title}</p>
                        <div className="flex items-center gap-3 text-xs text-[#6f6f6f]">
                          {update.commit && <CommitHash project={project} commit={update.commit} />}
                          <time>{update.date}</time>
                        </div>
                      </div>
                      {update.summary && (
                        <p className="max-w-3xl text-sm leading-relaxed text-[#a0a0a0]">{update.summary}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>
      </div>
    </RouteShell>
  );
}
