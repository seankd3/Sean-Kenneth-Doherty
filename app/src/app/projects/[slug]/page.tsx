import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Cpu } from 'lucide-react';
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
      <div className="min-h-screen bg-[#0a0a0a] text-[#f4f1ea]">
        <section className="px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/projects/"
              className="mb-10 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[var(--ink-muted)] transition-colors hover:text-[#c9a962]"
            >
              <ArrowLeft size={14} />
              All projects
            </Link>

            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="font-wedding-display text-4xl text-[#f4f1ea] md:text-6xl">{project.title}</h1>
              <span className="text-xs uppercase tracking-[0.18em] text-[#c9a962]">
                {project.status}
              </span>
            </div>

            {project.image ? (
              <div className="overflow-hidden border border-white/10 bg-[#0b0b0b] p-3 sm:p-5">
                <Photo
                  photo={project.image}
                  sizes="(max-width: 1023px) calc(100vw - 56px), 960px"
                  priority
                  alt={project.imageAlt || project.title}
                  className="mx-auto h-auto max-h-[560px] w-full object-contain"
                />
              </div>
            ) : project.cardStats && project.cardStats.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 border border-white/10 bg-[#101010] p-6 md:grid-cols-4">
                {project.cardStats.map((stat) => (
                  <div key={stat.label} className="border border-white/[0.08] bg-[#141414] p-4">
                    <p className="font-aerospace-display text-2xl text-[#c9a962]">{stat.value}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">{stat.label}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-8">
              <ProjectActions project={project} showProjectPage={false} size="lg" />
              {project.playUrl && playNote && <p className="mt-3 text-sm text-[var(--ink-muted)]">{playNote}</p>}
            </div>

            <p className="mt-10 max-w-3xl text-lg leading-relaxed text-[#d8d4cc]">{project.summary}</p>

            <p className="mt-5 text-xs tracking-[0.06em] text-[var(--ink-muted)]">
              {project.tags.join(' · ')}
            </p>

            <section className="mt-12">
              <h2 className="mb-4 flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-[#f4f1ea]">
                <Cpu size={15} className="text-[#c9a962]" />
                What it does
              </h2>
              <ul className="grid gap-3 md:grid-cols-2">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="border-l border-[#c9a962]/40 pl-4 text-sm leading-relaxed text-[var(--ink-secondary)]"
                  >
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>

            {project.updates.length > 0 && (
              <section className="mt-12">
                <h2 className="mb-2 flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-[#f4f1ea]">
                  <CalendarDays size={15} className="text-[#c9a962]" />
                  Recent changes
                </h2>
                {project.build && (
                  <p className="mb-6 text-sm text-[var(--ink-muted)]">
                    The build on this site is commit <CommitHash project={project} commit={project.build.commit} />.
                  </p>
                )}
                <div className="space-y-5">
                  {project.updates.map((update) => (
                    <div key={`${update.date}-${update.title}`} className="border-t border-white/10 pt-5">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#f4f1ea]">{update.title}</p>
                        <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)]">
                          {update.commit && <CommitHash project={project} commit={update.commit} />}
                          <time>{update.date}</time>
                        </div>
                      </div>
                      {update.summary && (
                        <p className="max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">{update.summary}</p>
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
