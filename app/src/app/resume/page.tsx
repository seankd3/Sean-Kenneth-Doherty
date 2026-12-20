import { Download, Email, GitHub, Globe, Location } from '@/components/Icon';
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
      <span aria-hidden className="mt-3 h-px w-3 shrink-0 bg-line-strong" />
      <span className="flex-1 text-body text-ink-quiet">
        {item.lead && <strong className="font-medium text-ink">{item.lead} </strong>}
        {item.summary}
      </span>
    </li>
  );
}

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-6 border-t border-line pt-8 text-body font-medium text-ink print:mb-1 print:pt-2">
      {children}
    </h2>
  );
}

export default function ResumePage() {
  const pdfHref = withBasePath(person.pdfFile);

  return (
    <RouteShell path={path} nodes={[profilePageNode]}>
      <div id="resume">
        <article className="page-column page-section print:max-w-none print:p-0">
          <header className="mb-12 max-w-3xl print:mb-2 print:max-w-none">
            <h1 className="text-display font-medium text-ink">{person.name}</h1>
            <p className="mt-2 text-body text-ink">{person.title}</p>

            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-small text-ink-quiet print:mt-1 print:gap-x-3 print:gap-y-0">
              <li className="flex items-center gap-2">
                <Location className="print:hidden" />
                {person.location}
              </li>
              <li>{person.availability}</li>
              <li>
                <a href={person.emailHref} className="quiet-link flex items-center gap-2">
                  <Email className="print:hidden" />
                  {person.email}
                </a>
              </li>
              <li>
                <a href={person.github} className="quiet-link flex items-center gap-2">
                  <GitHub className="print:hidden" />
                  github.com/seankd3
                </a>
              </li>
              <li>
                <a href={person.azimuthSite} className="quiet-link flex items-center gap-2">
                  <Globe className="print:hidden" />
                  azimuthphoto.com
                </a>
              </li>
              <li className="hidden print:list-item">
                <a href={person.url}>seankennethdoherty.com/resume</a>
              </li>
            </ul>

            <div className="mt-6 space-y-4 text-body text-ink print:mt-2 print:space-y-1">
              {resume.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </header>

          <div className="mb-12 print:hidden">
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {resume.highlights.map((card) => (
                <li key={card.metric}>
                  <a
                    href={card.href}
                    className="group block h-full border border-line bg-surface p-4 transition-colors hover:border-line-strong active:bg-ink/10"
                  >
                    <span className="block text-body font-medium tabular-nums text-ink group-hover:underline">
                      {card.metric}
                    </span>
                    <span className="mt-1 block text-small text-ink-quiet">{card.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div data-share-image-hidden className="mt-8 flex flex-wrap items-center gap-3">
              <a href={pdfHref} download className="button-primary">
                <Download />
                Download PDF
              </a>
              <CopyEmailButton email={person.email} />
              <ResumeControls />
            </div>

            <nav
              data-share-image-hidden
              aria-label="Résumé sections"
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-small"
            >
              <a href="#experience" className="quiet-link">
                Experience
              </a>
              <a href="#projects" className="quiet-link">
                Projects
              </a>
              <a href="#skills" className="quiet-link">
                Skills
              </a>
              <a href="#background" className="quiet-link">
                Education and background
              </a>
            </nav>
          </div>

          <section aria-labelledby="experience">
            <SectionHeading id="experience">Experience</SectionHeading>
            <div className="space-y-12 print:space-y-2">
              {resume.roles.map((role) => (
                <section key={role.id} aria-labelledby={`${role.id}-heading`} className="print:break-inside-avoid-page">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 id={`${role.id}-heading`} className="text-body font-medium text-ink">
                      {role.org}
                      <span className="sr-only">, </span>
                      <span className="block font-normal text-ink-quiet print:inline">
                        <span aria-hidden className="hidden print:inline">
                          {', '}
                        </span>
                        {role.title}
                      </span>
                    </h3>
                    <p className="text-small tabular-nums text-ink-quiet">
                      {role.dates}, {role.place}
                    </p>
                  </div>
                  {role.orgNote && <p className="mt-1 text-small text-ink-quiet print:mt-0">{role.orgNote}</p>}
                  <ul className="mt-4 divide-y divide-line print:mt-0.5 print:divide-y-0">
                    {role.items.map((item) => (
                      <Line key={item.id} item={item} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <section aria-labelledby="projects" className="mt-16 print:mt-0 print:break-before-page">
            <SectionHeading id="projects">Featured engineering projects</SectionHeading>
            <ul className="divide-y divide-line print:space-y-2 print:divide-y-0">
              {resume.projects.map((project) => (
                <li key={project.id} id={project.id} className="py-6 first:pt-0 print:break-inside-avoid print:py-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 print:flex-nowrap">
                    <div>
                      <h3 className="text-body font-medium text-ink">{project.name}</h3>
                      <p className="mt-1 text-small text-ink-quiet print:hidden">{project.tagline}</p>
                    </div>
                    <ResumeAnchor
                      link={{ label: project.hrefLabel, href: project.href }}
                      className="shrink-0 text-small print:no-underline"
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
            <SectionHeading id="skills">Technical skills</SectionHeading>
            <dl className="space-y-4 print:space-y-1">
              {resume.skills.map((skill) => (
                <div key={skill.area} className="grid gap-1 sm:grid-cols-[11rem_1fr] print:grid-cols-[9.5rem_1fr]">
                  <dt className="text-small font-medium text-ink">{skill.area}</dt>
                  <dd className="text-body text-ink-quiet">{skill.items}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="background" className="mt-16 print:mt-4">
            <SectionHeading id="background">Education and earlier background</SectionHeading>
            <div className="grid gap-12 md:grid-cols-[2fr_3fr] print:grid-cols-[1fr_1.6fr] print:gap-6">
              <div>
                <h3 className="mb-3 text-small font-medium text-ink print:mb-1">Education</h3>
                <ul className="space-y-3 print:space-y-1">
                  {resume.education.map((entry) => (
                    <li key={entry.school} className="text-body">
                      <span className="font-medium text-ink">{entry.school}</span>
                      <span className="ml-2 text-small tabular-nums text-ink-quiet">{entry.dates}</span>
                      <span className="block text-ink-quiet">{entry.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="mb-3 text-small font-medium text-ink print:mb-1">Earlier work</h3>
                <ul className="space-y-3 print:space-y-1">
                  {resume.earlier.map((group) => (
                    <li key={group.label} className="text-body">
                      <span className="font-medium text-ink">{group.label}</span>{' '}
                      <span className="text-ink-quiet">{group.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <p className="mt-16 border-t border-line pt-8 text-small text-ink-quiet print:hidden">
            Diagrams are my own summaries; no employer data or screenshots appear on this page.
          </p>
        </article>
      </div>
    </RouteShell>
  );
}
