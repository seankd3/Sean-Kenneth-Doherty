import type { Metadata } from 'next';
import NotFoundContent from '@/components/NotFoundContent';
import RouteShell from '@/components/RouteShell';
import { siteConfig } from '@/lib/content/site';

export const metadata: Metadata = {
  title: { absolute: `Page Not Found | ${siteConfig.name}` },
  description: 'This page does not exist or has moved. Start from the home page or the galleries.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <RouteShell>
      <NotFoundContent />
    </RouteShell>
  );
}
