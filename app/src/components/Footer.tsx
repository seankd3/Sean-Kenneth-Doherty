import Link from 'next/link';
import { Email, Instagram, Location, XSocial } from '@/components/Icon';
import { footerNavGroups, siteConfig, contactCta, serviceArea } from '@/lib/content';
import type { BottomBar } from '@/lib/route-sections';

/** Room under the footer for the fixed bar + safe-area inset at the bottom of a phone screen. */
const bottomBarPadding: Record<BottomBar['kind'], string> = {
  none: '',
  inquire: 'pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0',
  pricing: 'pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0',
};

const socialLinks = [
  { Icon: Instagram, href: siteConfig.social.instagram, label: 'Instagram' },
  { Icon: XSocial, href: siteConfig.social.twitter, label: 'X (Twitter)' },
];

/** A server component: the copyright year is the build's, not the visitor's clock. */
const Footer = ({ bottomBar }: { bottomBar: BottomBar }) => (
  <footer className={`border-t border-line bg-surface ${bottomBarPadding[bottomBar.kind]}`}>
    <div className="page-column py-12 md:py-16">
      <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="text-body font-medium text-ink transition-colors hover:text-ink-quiet">
            Sean Kenneth Doherty
          </Link>
          <div className="-ml-3 mt-3 flex items-center">
            {socialLinks.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="quiet-link inline-flex size-11 items-center justify-center"
                aria-label={label}
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>

        {footerNavGroups.map((group) => (
          <div key={group.title}>
            <h2 className="mb-3 text-small font-medium text-ink">{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.path + link.label}>
                  <Link href={link.path} className="quiet-link inline-flex min-h-8 items-center text-small">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="mb-3 text-small font-medium text-ink">Get in touch</h2>
          <ul className="mb-6 text-small">
            <li className="flex min-h-8 items-center gap-2">
              <Email className="shrink-0 text-ink-quiet" />
              <a href={`mailto:${siteConfig.email}`} className="quiet-link break-all sm:break-normal">
                {siteConfig.email}
              </a>
            </li>
            <li className="flex min-h-8 items-center gap-2 text-ink-quiet">
              <Location className="shrink-0" />
              {serviceArea.cities}
            </li>
          </ul>
          <Link href={contactCta.path} className="button-secondary">
            {contactCta.label}
          </Link>
        </div>
      </div>

      <p className="mt-12 border-t border-line pt-8 text-small text-ink-quiet">
        &copy; {new Date().getFullYear()} Sean Kenneth Doherty
      </p>
    </div>
  </footer>
);

export default Footer;
