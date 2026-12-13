import ContactPage from '@/components/contact/ContactPage';
import { contactPage } from '@/lib/content';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/url';

const path = '/contact/';
export const metadata = routeMetadata(path);

const faq = {
  '@type': 'FAQPage',
  '@id': absoluteUrl('/contact/#faq'),
  mainEntity: contactPage.faq.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

export default function ContactRoute() {
  return (
    <RouteShell path={path} nodes={[faq]}>
      <ContactPage />
    </RouteShell>
  );
}
