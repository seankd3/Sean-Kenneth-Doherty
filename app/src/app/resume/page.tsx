import { Download, Github, Globe, Mail, MapPin } from 'lucide-react';
import { resume, type ResumeItem } from '@/lib/content/resume';
import { withBasePath } from '@/lib/site-paths';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { entityId, ref } from '@/lib/seo/entities';
import { absoluteUrl } from '@/lib/seo/url';
import ResumeDetails from '@/components/resume/ResumeDetails';
import ResumeControls, { CopyEmailButton } from '@/components/resume/ResumeControls';
import ResumeStory, { ResumeAnchor } from '@/components/resume/ResumeStory';
import './resume.css';

const path = '/resume/';
const { person } = resume;

export const metadata = {
  ...routeMetadata(path),
  keywords: [
    'Forward Deployed Engineer',
    'Systems Engineer',
    'Manufacturing Software',
    'ERP',
    'Rust',
    'Python',
    'TypeScript',
    'Austin TX',
  ],
};

const profilePageNode = {
  '@type': 'ProfilePage',
  '@id': `${absoluteUrl(path)}#profile`,
  url: absoluteUrl(path),
  name: `${person.name} — ${person.title}`,
  isPartOf: ref(entityId.website),
  mainEntity: ref(entityId.person),
};

const buttonBase =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-200';

function Line({ item, omitId }: { item: ResumeItem; omitId?: boolean }) {
  if (item.story) {
    return (
      <ResumeDetails
        id={omitId ? undefined : item.id}
        lead={item.lead}
        summary={item.summary}
        figureKind={item.story.figure?.kind}
        defaultOpen={item.defaultOpen}
      >
        <ResumeStory story={item.story} />
      </ResumeDetails>
    );
  }
  return (
    <li id={omitId ? undefined : item.id} className="flex items-start gap-4 py-3 print:gap-2 print:py-0.5">
      <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-[#3a3a3a] print:hidden" />
      <span aria-hidden className="hidden print:block print:text-[8pt] print:leading-[1.45]">
        •
      </span>
      <span className="flex-1 text-[15px] leading-relaxed text-[#d6d6d6] md:text-base print:text-[9pt] print:leading-[1.35]">
        {item.lead && <strong className="font-medium text-white print:font-semibold">{item.lead} </strong>}
        {item.summary}
      </span>
    </li>
  );
}

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-8 border-t border-[#2a2a2a] pt-10 font-wedding-display text-3xl text-white md:text-4xl print:mb-2 print:pt-2.5 print:text-[14pt]"
    >
      {children}
    </h2>
  );
}

export default function ResumePage() {
  const pdfHref = withBasePath(person.pdfFile);

  return (
    <RouteShell path={path} nodes={[profilePageNode]}>
      <div id="resume" className="bg-[#0a0a0a] text-white">
        <article className="mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 md:pt-16 lg:px-8 print:max-w-none print:p-0">
        <header className="mb-14 print:mb-2.5">
          <h1 className="font-wedding-display text-5xl font-semibold leading-none tracking-wide md:text-7xl print:text-[26pt]">
            {person.name}
          </h1>
          <p className="resume-accent mt-3 text-lg text-[#c9a962] md:text-xl print:mt-0.5 print:text-[10.5pt]">
            {person.title}
          </p>

          <ul className="resume-muted mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#b0b0b0] print:mt-1.5 print:gap-x-3 print:gap-y-0.5 print:text-[8.25pt]">
            <li className="flex items-center gap-2">
              <MapPin aria-hidden size={15} className="text-[#c9a962] print:hidden" />
              {person.location} · {person.availability}
            </li>
            <li>
              <a href={person.emailHref} className="flex items-center gap-2 transition-colors hover:text-[#c9a962]">
                <Mail aria-hidden size={15} className="text-[#c9a962] print:hidden" />
                {person.email}
              </a>
            </li>
            <li>
              <a href={person.github} className="flex items-center gap-2 transition-colors hover:text-[#c9a962]">
                <Github aria-hidden size={15} className="text-[#c9a962] print:hidden" />
                github.com/seankd3
              </a>
            </li>
            <li>
              <a href={person.azimuthSite} className="flex items-center gap-2 transition-colors hover:text-[#c9a962]">
                <Globe aria-hidden size={15} className="text-[#c9a962] print:hidden" />
                azimuthphoto.com
              </a>
            </li>
            <li className="hidden print:list-item">
              <a href={person.url}>seankennethdoherty.com/resume</a>
            </li>
          </ul>

          <div className="mt-7 max-w-3xl space-y-3.5 text-lg leading-relaxed text-[#d6d6d6] print:mt-2.5 print:max-w-none print:space-y-1 print:text-[9.25pt] print:leading-[1.35]">
            {resume.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 print:hidden">
            {resume.highlights.map((card) => (
              <a
                key={card.metric}
                href={card.href}
                className="group border border-[#262626] bg-[#111111] p-4 transition-colors hover:border-[#c9a962]/70"
              >
                <p className="font-aerospace-display text-base text-[#c9a962] transition-colors group-hover:text-white">
                  {card.metric}
                </p>
                <p className="mt-1.5 text-xs leading-snug text-[#b0b0b0]">{card.label}</p>
              </a>
            ))}
          </div>

          <div data-share-image-hidden className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
            <a href={pdfHref} download className={`${buttonBase} bg-[#c9a962] text-[#0a0a0a] hover:bg-white`}>
              <Download aria-hidden size={14} />
              Download PDF
            </a>
            <CopyEmailButton
              email={person.email}
              className={`${buttonBase} border border-[#3a3a3a] text-[#d6d6d6] hover:border-[#c9a962] hover:text-[#c9a962]`}
            />
            <ResumeControls
              className={`${buttonBase} border border-[#3a3a3a] text-[#d6d6d6] hover:border-[#c9a962] hover:text-[#c9a962]`}
            />
          </div>

          <nav
            data-share-image-hidden
            aria-label="Résumé sections"
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs uppercase tracking-[0.16em] text-[#9a9a9a] print:hidden"
          >
            <a href="#experience" className="transition-colors hover:text-[#c9a962]">
              Experience
            </a>
            <a href="#projects" className="transition-colors hover:text-[#c9a962]">
              Projects
            </a>
            <a href="#skills" className="transition-colors hover:text-[#c9a962]">
              Skills
            </a>
            <a href="#background" className="transition-colors hover:text-[#c9a962]">
              Education &amp; Background
            </a>
            <span className="text-[#9a9a9a] normal-case tracking-normal">
              Click any row below to inspect diagrams, benchmarks, and verification.
            </span>
          </nav>
        </header>

        <section aria-labelledby="experience">
          <SectionHeading id="experience">Experience</SectionHeading>
          <div className="space-y-12 print:space-y-2">
            {resume.roles.map((role) => (
              <section key={role.id} aria-labelledby={`${role.id}-heading`} className="print:break-inside-avoid-page">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 id={`${role.id}-heading`} className="font-wedding-display text-2xl text-white md:text-3xl print:text-[12pt]">
                    {role.org}
                    <span className="sr-only">, </span>
                    <span className="resume-accent block font-sans text-base text-[#c9a962] md:text-[17px] print:inline print:text-[9.5pt]">
                      <span aria-hidden className="hidden print:inline">
                        {' '}
                        /{' '}
                      </span>
                      {role.title}
                    </span>
                  </h3>
                  <p className="resume-muted font-aerospace-display text-xs tabular-nums text-[#9a9a9a] print:text-[8.25pt]">
                    {role.dates} · {role.place}
                  </p>
                </div>
                {role.orgNote && (
                  <p className="resume-muted mt-1 text-sm text-[#9a9a9a] print:mt-0 print:text-[8.25pt]">{role.orgNote}</p>
                )}
                <ul className="mt-4 divide-y divide-[#1c1c1c] print:mt-0.5 print:divide-y-0">
                  {role.items.map((item) => (
                    <Line key={item.id} item={item} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section aria-labelledby="projects" className="mt-16 print:mt-0 print:break-before-page">
          <SectionHeading id="projects">Featured Engineering Projects</SectionHeading>
          <ul className="divide-y divide-[#1c1c1c] print:divide-y-0 print:space-y-2.5">
            {resume.projects.map((project) => (
              <li key={project.id} id={project.id} className="py-5 first:pt-0 print:py-0.5 print:break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 print:flex-nowrap">
                  <div>
                    <h3 className="font-wedding-display text-2xl text-white md:text-3xl print:text-[11.5pt]">
                      {project.name}
                    </h3>
                    <p className="resume-muted mt-0.5 text-sm text-[#9a9a9a] print:hidden">
                      {project.tagline}
                    </p>
                  </div>
                  <ResumeAnchor
                    link={{ label: project.hrefLabel, href: project.href }}
                    className="shrink-0 text-sm print:text-[8.5pt] print:no-underline"
                  />
                </div>
                <ul className="mt-1 print:mt-0.5">
                  <Line item={project} omitId />
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="skills" className="mt-16 print:mt-4">
          <SectionHeading id="skills">Technical Skills</SectionHeading>
          <dl className="space-y-4 print:space-y-1.5">
            {resume.skills.map((skill) => (
              <div key={skill.area} className="grid gap-1 sm:grid-cols-[11rem_1fr] print:grid-cols-[9.5rem_1fr]">
                <dt className="resume-accent text-sm font-medium text-[#c9a962] print:text-[9pt]">{skill.area}</dt>
                <dd className="text-[15px] leading-relaxed text-[#d6d6d6] print:text-[9pt] print:leading-[1.35]">
                  {skill.items}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="background" className="mt-16 print:mt-4">
          <SectionHeading id="background">Education &amp; Earlier Background</SectionHeading>
          <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] print:grid-cols-[1fr_1.6fr] print:gap-6">
            <div>
              <h3 className="resume-accent mb-3 text-xs uppercase tracking-[0.16em] text-[#c9a962] print:mb-1 print:text-[8.5pt]">
                Education
              </h3>
              <ul className="space-y-3 print:space-y-1">
                {resume.education.map((entry) => (
                  <li key={entry.school} className="text-[15px] leading-relaxed print:text-[9pt] print:leading-[1.35]">
                    <span className="font-medium text-white">{entry.school}</span>
                    <span className="resume-muted ml-2 font-aerospace-display text-xs text-[#9a9a9a] print:text-[8.25pt]">
                      {entry.dates}
                    </span>
                    <span className="resume-muted block text-[#b0b0b0]">{entry.detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="resume-accent mb-3 text-xs uppercase tracking-[0.16em] text-[#c9a962] print:mb-1 print:text-[8.5pt]">
                Earlier Work
              </h3>
              <ul className="space-y-3 print:space-y-1">
                {resume.earlier.map((group) => (
                  <li key={group.label} className="text-[15px] leading-relaxed text-[#cfcfcf] print:text-[9pt] print:leading-[1.35]">
                    <span className="font-medium text-white">{group.label}</span>{' '}
                    <span className="resume-muted text-[#b0b0b0]">{group.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <p className="mt-16 border-t border-[#2a2a2a] pt-8 text-sm text-[#9a9a9a] print:hidden">
          Diagrams are my own summaries; no employer data or screenshots appear on this page.{' '}
          <a
            href={pdfHref}
            download
            className="text-[#c9a962] underline decoration-[#c9a962]/60 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            Download the PDF
          </a>
          .
        </p>
        </article>
      </div>
    </RouteShell>
  );
}
