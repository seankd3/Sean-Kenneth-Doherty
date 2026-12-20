import { pressAndMedia } from '@/lib/content';

/**
 * "Press & media" logo row. Logos are drawn as one-color silhouettes in the
 * theme's ink (light on the dark theme, dark on the light theme), so every
 * logo has contrast on either background without per-logo flags.
 *
 * `theme` is accepted for older callers; the page's data-theme decides the ink.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function PressLogos(_props: { theme?: 'dark' | 'light' }) {
  return (
    <div>
      <h2 className="mb-8 text-body font-medium text-ink">Press &amp; media</h2>
      <ul className="grid grid-cols-2 items-start gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {pressAndMedia.map((outlet) => (
          <li key={outlet.name}>
            <div className="flex h-12 w-full items-center">
              <img
                src={outlet.logo}
                alt=""
                className="max-h-10 max-w-36 object-contain opacity-80 brightness-0 [[data-theme=dark]_&]:invert"
                loading="lazy"
              />
            </div>
            <p className="mt-3 text-small text-ink">{outlet.name}</p>
            <p className="text-small text-ink-quiet">{outlet.role}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
