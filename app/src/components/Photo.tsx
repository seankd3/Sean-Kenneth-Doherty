import type { CSSProperties, SyntheticEvent } from 'react';

export interface PhotoVariant {
  readonly width: number;
  readonly src: string;
}

export interface PhotoSource {
  readonly src: string;
  readonly width?: number;
  readonly height?: number;
  readonly variants?: readonly PhotoVariant[];
  /** CSS object-position (e.g. '66% 8%') so faces and key subjects stay in frame across aspect ratios. */
  readonly objectPosition?: string;
}

export function buildSrcSet(variants?: readonly PhotoVariant[]): string | undefined {
  if (!variants || variants.length <= 1) return undefined;
  return variants.map((v) => `${v.src} ${v.width}w`).join(', ');
}

interface PhotoProps {
  photo: PhotoSource | null | undefined;
  alt: string;
  /** Required responsive display width hint (e.g. '100vw', '(max-width: 767px) 50vw, 25vw'). */
  sizes: string;
  /** Mark true ONLY for the single above-the-fold LCP image on a page. */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  onLoad?: (e: SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Shared responsive image renderer for gallery photos, covers, heroes, and project cards.
 * Emits exact width-descriptor srcSet from generated variants, intrinsic dimensions to prevent
 * CLS, and lazy decoding by default so off-screen photos never compete with the LCP image.
 */
export default function Photo({
  photo,
  alt,
  sizes,
  priority = false,
  className,
  style,
  onLoad,
}: PhotoProps) {
  if (!photo?.src) return null;

  const srcSet = buildSrcSet(photo.variants);
  const mergedStyle: CSSProperties | undefined =
    photo.objectPosition || style
      ? {
          ...(photo.objectPosition ? { objectPosition: photo.objectPosition } : null),
          ...style,
        }
      : undefined;

  return (
    <img
      src={photo.src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={photo.width || undefined}
      height={photo.height || undefined}
      // The surface color is the loading state: the box keeps its size and reads as a placeholder.
      className={className ? `bg-surface ${className}` : 'bg-surface'}
      style={mergedStyle}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      onLoad={onLoad}
    />
  );
}
