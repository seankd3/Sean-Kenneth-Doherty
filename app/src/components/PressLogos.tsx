import { pressAndMedia } from '@/lib/content';
import { cn } from '@/lib/utils';

/**
 * "Press & media" logo row. Logos are drawn as one-color silhouettes in the
 * theme's ink (white on the dark theme, black on the light aerospace theme),
 * so every logo has contrast on either background without per-logo flags.
 */
export default function PressLogos({ theme }: { theme: 'dark' | 'light' }) {
  const dark = theme === 'dark';
  return (
    <div>
      <h2
        className={cn(
          'text-center mb-8',
          dark
            ? 'font-wedding-display text-2xl md:text-3xl text-[var(--ink)]'
            : 'font-aerospace-display text-2xl md:text-3xl text-[#1a1a1a]'
        )}
      >
        Press &amp; media
      </h2>
      <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-8 items-start">
        {pressAndMedia.map((outlet) => (
          <li key={outlet.name} className="flex flex-col items-center text-center">
            <div className="h-12 flex items-center justify-center w-full px-2">
              <img
                src={outlet.logo}
                alt=""
                className={cn(
                  'max-h-10 max-w-[150px] object-contain brightness-0',
                  dark ? 'invert opacity-85' : 'opacity-80'
                )}
                loading="lazy"
              />
            </div>
            <span
              className={cn(
                'mt-3 text-sm',
                dark ? 'text-[var(--ink)]' : 'font-aerospace-body text-[#1a1a1a]'
              )}
            >
              {outlet.name}
            </span>
            <span
              className={cn(
                'mt-1 text-xs leading-snug',
                dark ? 'text-[var(--ink-muted)]' : 'font-aerospace-body text-[#4a4a4a]'
              )}
            >
              {outlet.role}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
