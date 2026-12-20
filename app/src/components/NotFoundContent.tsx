import Link from 'next/link';

export default function NotFoundContent() {
  return (
    <div className="page-column flex min-h-[70vh] flex-col justify-center py-24">
      <h1 className="text-display text-ink">Page not found</h1>
      <p className="mt-4 max-w-prose text-body text-ink-quiet">This page doesn&apos;t exist or has moved.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="button-primary">
          Home
        </Link>
        <Link href="/galleries/" className="button-secondary">
          Galleries
        </Link>
      </div>
    </div>
  );
}
