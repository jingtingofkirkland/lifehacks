'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { trackEvent } from '@/lib/pixel';

/**
 * The hero call-to-action on the Education landing page.
 *
 * Reports a HeroClick event to the Meta Pixel when clicked, so the
 * AdLanding → HeroClick → GameStarted funnel shows whether visitors
 * tap the hero button or drop off before it. Same pattern as GameCard.
 */
export function HeroCheckButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href="/tools/kangaroo/readiness/"
      className={className}
      onClick={() => trackEvent('HeroClick', { game: 'kangaroo_readiness' })}
    >
      {children}
    </Link>
  );
}
