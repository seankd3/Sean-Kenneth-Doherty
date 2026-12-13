import { siteConfig } from '@/lib/content/site';
import { absoluteUrl } from '@/lib/seo/url';
import type { Section } from '@/lib/route-sections';
import { fullTitle, isIndexable, routes, routeSection } from '@/lib/seo/routes';

export const dynamic = 'force-static';

const sections: { section: Section; heading: string }[] = [
  { section: 'photography', heading: 'Photography' },
  { section: 'engineering', heading: 'Engineering and software' },
  { section: 'astronomy', heading: 'Astronomy' },
];

/** llms.txt (https://llmstxt.org): who Sean is and the pages that say so. */
export function GET() {
  // One page per minor planet submission is for the sitemap, not this summary.
  const keyPages = routes.filter((r) => isIndexable(r) && !/^\/astronomy\/[^/]+\/$/.test(r.path));
  const lines = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.about.identity}`,
    '',
    `${siteConfig.name} runs ${siteConfig.title} in ${siteConfig.location}, builds software, and measures minor planets on archival survey images. This site covers all three.`,
    '',
    '## About',
    '',
    `- [Résumé](${absoluteUrl('/resume/')}): work history, engineering, and photography`,
    `- [GitHub](${siteConfig.social.github}): source code`,
    `- [Instagram](${siteConfig.social.instagram}): recent photography`,
    `- [X](${siteConfig.social.twitter})`,
    `- Contact: ${siteConfig.email}, ${absoluteUrl('/contact/')}`,
    '',
    ...sections.flatMap(({ section, heading }) => [
      `## ${heading}`,
      '',
      ...keyPages
        .filter((r) => routeSection(r) === section)
        .map((r) => `- [${fullTitle(r)}](${absoluteUrl(r.path)}): ${r.description}`),
      '',
    ]),
    `## Optional`,
    '',
    `- [Sitemap](${absoluteUrl('/sitemap.xml')}): every page, including each minor planet submission`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
