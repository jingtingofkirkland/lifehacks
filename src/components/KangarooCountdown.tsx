'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

/**
 * Kangaroo 2027 registration strip: regular registration closes Dec 31, 2026.
 * The days-left number is computed on the client after mount, so the static
 * export never hydrates with a stale number.
 */
export function KangarooCountdown() {
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    const close = new Date('2026-12-31T23:59:59-08:00');
    const days = Math.ceil(
      (close.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    setDaysLeft(days);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 mt-8">
      <Link
        href="/tools/kangaroo/"
        className="flex items-center gap-3 rounded-2xl border border-emerald-300/80 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-950/30 px-5 py-4 hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors"
      >
        <span className="text-2xl" aria-hidden>
          🦘
        </span>
        <span className="text-sm sm:text-base">
          <span className="font-semibold">Math Kangaroo 2027:</span>{' '}
          <span className="text-muted-foreground">
            registration closes Dec 31
            {daysLeft !== null && daysLeft > 0
              ? ` — ${daysLeft} day${daysLeft === 1 ? '' : 's'} left.`
              : '.'}
          </span>{' '}
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">
            Start practicing →
          </span>
        </span>
      </Link>
    </div>
  );
}
