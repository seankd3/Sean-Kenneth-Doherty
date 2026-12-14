import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundContent() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-xl">
        <p className="text-[#c9a962] text-xs tracking-[0.22em] uppercase mb-4">404</p>
        <h1 className="font-wedding-display text-6xl md:text-8xl text-[var(--ink)] mb-6">
          Page Not Found
        </h1>
        <p className="text-[var(--ink-secondary)] text-lg mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center space-x-2 border border-[#c9a962]/60 text-[var(--ink)] px-8 py-4 font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors duration-300"
        >
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
