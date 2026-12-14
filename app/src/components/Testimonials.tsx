import { Star, Quote } from 'lucide-react';
import type { Testimonial } from '@/lib/testimonials';
import Reveal from '@/components/Reveal';

interface TestimonialsProps {
  testimonials: Testimonial[];
  title?: string;
}

export default function Testimonials({
  testimonials,
  title = 'Kind words',
}: TestimonialsProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-20 md:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <Reveal className="text-center mb-16">
          <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)]">
            {title}
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Reveal
              key={testimonial.id}
              delay={index * 0.08}
              className="bg-[#101010] border border-white/10 p-8 relative group hover:border-[#c9a962]/40 transition-colors duration-300"
            >
              <Quote className="absolute top-6 right-6 w-8 h-8 text-[#c9a962]/10 group-hover:text-[#c9a962]/20 transition-colors" aria-hidden="true" />

              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < testimonial.rating
                        ? 'fill-[#c9a962] text-[#c9a962]'
                        : 'text-[#333]'
                    }
                  />
                ))}
              </div>

              <p className="text-[var(--ink-secondary)] leading-relaxed mb-6 text-sm">
                &ldquo;{testimonial.quote}&rdquo;
              </p>

              <div className="border-t border-white/[0.08] pt-4">
                <p className="text-[var(--ink)] font-medium text-sm">
                  {testimonial.name}
                </p>
                <p className="text-[var(--ink-muted)] text-xs">
                  {testimonial.role} &middot; {testimonial.event}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
