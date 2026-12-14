'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';

/** Site-wide Framer Motion config honoring prefers-reduced-motion. */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
