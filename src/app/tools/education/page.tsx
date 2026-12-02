import Link from 'next/link';
import { Metadata } from 'next';
import type { ReactNode } from 'react';
import { UsefulnessFeedback } from '@/components/UsefulnessFeedback';
import { GameCard } from './GameCard';
import { HeroCheckButton } from './HeroCheckButton';

export const metadata: Metadata = {
  title: 'Education: Learning Games for Kids - Great Seattle Life Hacks',
  description:
    'Mini learning games for kids: learn through practice, get tips the moment you get stuck, no separate lessons. Printable worksheets included.',
  alternates: { canonical: 'https://lifehacks.zeey-app.net/tools/education/' },
};

interface GameEntry {
  title: string;
  desc: string;
  href: string;
  game: string;
  icon: ReactNode;
  tag: string;
  /** Card call-to-action; defaults to 'Play now'. */
  cta?: string;
}

const games: GameEntry[] = [
  {
    title: 'Merge Racer: Addition Game for Kids',
    desc: 'Tap two number cars to merge into the target number, get racing tips when stuck, and print custom worksheets.',
    href: '/tools/math-addition',
    game: 'merge_racer',
    icon: (
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="24" fill="#D1FAE5" stroke="#059669" strokeWidth="2"/>
        <path d="M32 20v24M20 32h24" stroke="#059669" strokeWidth="5" strokeLinecap="round"/>
      </svg>
    ),
    tag: 'Addition',
  },
  {
    title: 'Bubble Pop: Missing Number Game for Kids',
    desc: 'Pop the bubble holding the missing number, get ten-frame tips when stuck, and print custom worksheets.',
    href: '/tools/math-bubble-pop',
    game: 'bubble_pop',
    icon: (
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="30" r="20" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2"/>
        <ellipse cx="25" cy="23" rx="6" ry="4" fill="#FFFFFF" opacity="0.8" transform="rotate(-24 25 23)"/>
        <text x="32" y="38" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#0284C7">?</text>
      </svg>
    ),
    tag: 'Missing number',
  },
  {
    title: 'Bridge Builder: Word Problem Game for Kids',
    desc: 'Solve story problems to lay bridge planks, get drawing hints when stuck, and print custom worksheets.',
    href: '/tools/math-bridge-builder',
    game: 'bridge_builder',
    icon: (
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
        <rect x="6" y="38" width="52" height="18" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2"/>
        <path d="M10 38 Q32 16 54 38" stroke="#B45309" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <path d="M20 32v6M32 27v11M44 32v6" stroke="#B45309" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    ),
    tag: 'Word problems',
  },
  {
    title: 'Math Kangaroo Prep: Practice for Grades 3–4',
    desc: 'Kangaroo-style practice problems: a daily challenge, timed quizzes with explanations, and printable worksheets.',
    href: '/tools/kangaroo',
    game: 'kangaroo_prep',
    icon: (
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="38" r="16" fill="#FEF3C7" stroke="#D97706" strokeWidth="2"/>
        <path d="M27 38l4 4 7-8" stroke="#D97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 24 L32 32 L40 24" stroke="#D97706" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 14 L26 26 M44 14 L38 26" stroke="#B45309" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    ),
    tag: 'Contest prep',
    cta: 'Start practicing',
  },
  {
    title: 'Kangaroo Readiness Check: Is Your Child Ready? (Grades 3–4)',
    desc: 'Nine quick Kangaroo-style questions with instant topic-by-topic strengths, a recommended practice path, and a printable 4-week plan.',
    href: '/tools/kangaroo/readiness',
    game: 'kangaroo_readiness',
    icon: (
      <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="24" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2"/>
        <path d="M32 32 L32 18" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round"/>
        <path d="M32 32 L43 38" stroke="#DB2777" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="32" cy="32" r="3.5" fill="#7C3AED"/>
        <path d="M14 44a22 22 0 0 0 36 0" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 5"/>
      </svg>
    ),
    tag: 'Readiness check',
    cta: 'Take the free check',
  },
];

/* decorative SVGs */
const CapSvg = () => (
  <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="text-emerald-300/20 dark:text-emerald-600/10">
    <path d="M60 30 L100 48 L60 66 L20 48 Z" fill="currentColor"/>
    <path d="M40 56 V74 C40 82 80 82 80 74 V56" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <line x1="100" y1="48" x2="100" y2="72" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
    <circle cx="100" cy="78" r="5" fill="currentColor"/>
  </svg>
);

const PencilSvg = () => (
  <svg width="80" height="80" viewBox="0 0 80 80" fill="none" className="text-teal-400/15 dark:text-teal-600/10">
    <path d="M20 60 L28 44 L52 20 L60 28 L36 52 Z" fill="currentColor"/>
    <path d="M20 60 L18 68 L26 66 Z" fill="currentColor"/>
  </svg>
);

export default function EducationPage() {
  return (
    <article className="min-h-screen bg-gradient-to-b from-emerald-50 via-teal-50/80 to-background dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-background relative overflow-hidden">

      {/* ── Decorative background elements ── */}
      <div className="absolute top-12 right-[-30px] opacity-60 pointer-events-none select-none" aria-hidden><CapSvg /></div>
      <div className="absolute top-[340px] left-[-20px] opacity-50 pointer-events-none select-none rotate-[-30deg]" aria-hidden><PencilSvg /></div>
      <div className="absolute bottom-20 right-4 opacity-30 pointer-events-none select-none rotate-[15deg]" aria-hidden><PencilSvg /></div>

      <div className="relative max-w-3xl mx-auto px-4 py-8">
        {/* ── Back link ── */}
        <Link href="/tools" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors group">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-0.5 transition-transform"><path d="M15 18l-6-6 6-6"/></svg>
          Back to Tools
        </Link>

        {/* ── Hero: the readiness check is the one-tap start ── */}
        <div className="mt-8 mb-10 text-center">
          {/* decorative line */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-emerald-400/60" />
            <span className="text-emerald-500 dark:text-emerald-400 text-2xl">&#10022;</span>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-emerald-400/60" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-emerald-700 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-400 bg-clip-text text-transparent">
            Is Your Child Ready for Math Kangaroo?
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto leading-relaxed">
            Nine quick questions for grades 3–4 — answer them together and see
            exactly which topics are strong and which to practice next. Free,
            about 5 minutes, no sign-up.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3">
            <HeroCheckButton
              className="inline-flex items-center justify-center gap-1.5 px-8 py-3.5 rounded-full
                bg-emerald-600 text-white text-lg font-semibold hover:bg-emerald-700
                dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-emerald-950
                transition-colors"
            >
              Take the free check
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </HeroCheckButton>
            <a href="#games" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              or browse all math games below ↓
            </a>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-5">
            Free forever · No sign-up to play
          </p>
        </div>

        {/* ── Games grid ── */}
        <section id="games" className="mb-12 scroll-mt-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => (
              <GameCard
                key={game.href}
                href={game.href}
                game={game.game}
                className="group relative block p-6 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/40
                  bg-white/80 dark:bg-card/80 backdrop-blur-sm
                  hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/20
                  hover:border-emerald-300 dark:hover:border-emerald-600
                  hover:-translate-y-0.5
                  transition-all duration-300"
              >
                {/* tag */}
                {game.tag && (
                  <span className="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                    {game.tag}
                  </span>
                )}
                <div className="flex items-start gap-4">
                  <div className="shrink-0 mt-0.5 p-2 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 border border-emerald-100 dark:border-emerald-900/30 group-hover:scale-110 transition-transform duration-300">
                    {game.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{game.desc}</p>
                    <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400 group-hover:gap-2 transition-all">
                      {game.cta ?? 'Play now'}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                    </span>
                  </div>
                </div>
              </GameCard>
            ))}
          </div>
        </section>

        {/* ── Newsletter CTA ── */}
        <section className="mb-12">
          <div className="relative overflow-hidden p-6 sm:p-7 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/40
            bg-gradient-to-br from-emerald-100/90 via-teal-50/70 to-white/90 dark:from-emerald-950/70 dark:via-teal-950/40 dark:to-card/90
            shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-10 6L2 7" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold">Get the Weekly Math Worksheet</h2>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  One free email every Friday — hand-picked problems, a printable
                  worksheet, and a peek at next week. No spam, unsubscribe anytime.
                </p>
              </div>
              <Link
                href="/newsletter/"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 px-6 py-3 rounded-full
                  bg-emerald-600 text-white font-semibold hover:bg-emerald-700
                  dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-emerald-950
                  transition-colors"
              >
                Subscribe free
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Instagram follow ── */}
        <div className="mb-10 -mt-6 text-center">
          <a
            href="https://www.instagram.com/zeehome2025/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
            <span>
              Follow on Instagram{' '}
              <span className="font-semibold text-foreground/80 group-hover:text-foreground">@zeehome2025</span>
            </span>
          </a>
        </div>

        {/* ── Chinese companion learning (Beast Academy) ── */}
        <section className="mb-12">
          <Link
            href="/learn/beast-academy"
            className="group relative flex items-start gap-4 p-6 rounded-2xl border border-teal-200/80 dark:border-teal-800/40
              bg-white/80 dark:bg-card/80 backdrop-blur-sm
              hover:shadow-xl hover:shadow-teal-200/40 dark:hover:shadow-teal-900/20
              hover:border-teal-300 dark:hover:border-teal-600
              hover:-translate-y-0.5
              transition-all duration-300"
          >
            <span className="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">
              中文陪学
            </span>
            <div className="shrink-0 mt-0.5 p-2 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/50 dark:to-emerald-950/50 border border-teal-100 dark:border-teal-900/30 group-hover:scale-110 transition-transform duration-300">
              <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="24" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2"/>
                <path d="M32 25c-3-2.6-7-3.7-11-3.2v17.6c4-.5 8 .6 11 3.2 3-2.6 7-3.7 11-3.2V21.8c-4-.5-8 .6-11 3.2z" fill="#F0FDFA" stroke="#0D9488" strokeWidth="2" strokeLinejoin="round"/>
                <path d="M32 25v17.6" stroke="#0D9488" strokeWidth="2"/>
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-lg group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                Beast Academy 中文陪学
              </h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                用中文陪孩子学 Beast Academy：把整数等难点概念讲透，配数学英文词卡和原创小练习，都能打印出来慢慢练。
              </p>
              <span className="inline-flex items-center gap-1 mt-3 text-xs font-medium text-teal-600 dark:text-teal-400 group-hover:gap-2 transition-all">
                开始陪学
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </span>
            </div>
          </Link>
        </section>

        {/* ── Feedback ── */}
        <div className="mb-10">
          <UsefulnessFeedback
            page="tools-education"
            prompt="Was this page helpful?"
            helper="One click helps us build more free learning games you'll actually use."
          />
        </div>

        {/* ── Footer accent ── */}
        <div className="text-center pb-8">
          <p className="text-xs text-muted-foreground/50">More learning games coming soon.</p>
        </div>
      </div>
    </article>
  );
}
