import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';
import type { PortfolioCategoryCard } from '@/lib/gallery-config';

interface PortfolioCategoryGridProps {
  cards: readonly PortfolioCategoryCard[];
  reveal?: boolean;
}

/**
 * Editorial 3-column portfolio category grid shared by `/` and `/galleries/`.
 * Keeps photographs clean and unobstructed (no text overlays, dark scrims, or decorative icons)
 * with restrained typography below each frame.
 */
export default function PortfolioCategoryGrid({
  cards,
  reveal = false,
}: PortfolioCategoryGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-11">
      {cards.map((card, index) => {
        const content = (
          <Link
            href={card.link}
            className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0a]"
          >
            <div className="relative aspect-[3/2] overflow-hidden border border-white/[0.08] bg-[#111] transition-colors duration-500 group-hover:border-[#c9a962]/45">
              <Photo
                photo={card.photo}
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 50vw, 420px"
                alt={`${card.title} photography`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />
            </div>

            <div className="pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-wedding-display text-2xl md:text-[26px] text-[var(--ink)] tracking-[0.01em] transition-colors duration-300 group-hover:text-[#c9a962]">
                  {card.title}
                </h3>
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--ink-muted)] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#c9a962]"
                />
              </div>
              <p className="mt-1 text-sm text-[var(--ink-muted)] leading-relaxed">
                {card.description}
              </p>
            </div>
          </Link>
        );

        return reveal ? (
          <Reveal key={card.link} delay={index * 0.05}>
            {content}
          </Reveal>
        ) : (
          <div key={card.link}>{content}</div>
        );
      })}
    </div>
  );
}
