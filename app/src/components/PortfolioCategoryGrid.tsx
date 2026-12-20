import Link from 'next/link';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';
import type { PortfolioCategoryCard } from '@/lib/gallery-config';

interface PortfolioCategoryGridProps {
  cards: readonly PortfolioCategoryCard[];
  reveal?: boolean;
}

/** The portfolio category grid shared by `/` and `/galleries/`: a clean frame, then the title and one line. */
export default function PortfolioCategoryGrid({ cards, reveal = false }: PortfolioCategoryGridProps) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((card, index) => {
        const content = (
          <Link href={card.link} className="group block">
            <div className="relative aspect-[3/2] overflow-hidden bg-surface">
              <Photo
                photo={card.photo}
                sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1279px) 50vw, 380px"
                alt={`${card.title} photography`}
                className="absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80"
              />
            </div>
            <h3 className="mt-3 text-body font-medium text-ink underline-offset-4 group-hover:underline">{card.title}</h3>
            <p className="text-small text-ink-quiet">{card.description}</p>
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
