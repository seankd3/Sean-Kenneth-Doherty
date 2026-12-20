import ThanksDetails from '@/components/contact/ContactThanks';
import { Check } from '@/components/Icon';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/contact/thanks/';
export const metadata = routeMetadata(path);

export default function ContactThanksPage() {
  return (
    <RouteShell path={path}>
      {/* Tall enough that the footer starts below the fold when the per-type step appears. */}
      <section className="page-section min-h-[80svh]">
        <div className="page-column">
          <div className="max-w-prose">
            <span className="mb-8 flex h-12 w-12 items-center justify-center rounded-full border border-line-strong text-ink">
              <Check size={20} />
            </span>
            <h1 className="mb-4 text-display font-medium text-ink">Inquiry received</h1>
            <ThanksDetails />
          </div>
        </div>
      </section>
    </RouteShell>
  );
}
