import { Star } from '@/components/Icon';
import type { Testimonial } from '@/lib/testimonials';
import Reveal from '@/components/Reveal';

interface TestimonialsProps {
  testimonials: Testimonial[];
  title?: string;
}

/** Renders nothing while there are no real testimonials (lib/testimonials.ts). */
export default function Testimonials({ testimonials, title = 'Kind words' }: TestimonialsProps) {
  if (testimonials.length === 0) return null;

  return (
    <section className="page-section">
      <div className="page-column">
        <h2 className="mb-8 text-body font-medium text-ink">{title}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Reveal key={testimonial.id} delay={index * 0.08} className="border border-line bg-surface p-6">
              <div className="mb-4 flex gap-1" role="img" aria-label={`${testimonial.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} weight={i < testimonial.rating ? 'fill' : 'regular'} className={i < testimonial.rating ? 'text-ink' : 'text-line-strong'} />
                ))}
              </div>
              <p className="text-body text-ink">&ldquo;{testimonial.quote}&rdquo;</p>
              <p className="mt-6 text-small text-ink">{testimonial.name}</p>
              <p className="text-small text-ink-quiet">
                {testimonial.role}, {testimonial.event}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
