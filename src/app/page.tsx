import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsletterForm } from '@/components/NewsletterForm';

const HOME_DESCRIPTION =
  'Free math practice, games and printable worksheets for elementary kids — plus practical everyday tools, space & AI explainers, and Seattle know-how. Little hacks that make family life easier.';

export const metadata: Metadata = {
  // <title> carries the search keywords, the H1 carries the brand
  // (v3 brand correction, 2026-10-21): title管搜索、H1管品牌.
  title:
    'Great Seattle Life Hacks — Free Math Practice, Tools & Tech for Families',
  description: HOME_DESCRIPTION,
  alternates: { canonical: 'https://lifehacks.zeey-app.net/' },
  openGraph: {
    type: 'website',
    siteName: 'Great Seattle Life Hacks',
    title:
      'Great Seattle Life Hacks — Free Math Practice, Tools & Tech for Families',
    description: HOME_DESCRIPTION,
    url: 'https://lifehacks.zeey-app.net/',
    images: [{ url: '/logo.png' }],
  },
  twitter: {
    card: 'summary',
    title:
      'Great Seattle Life Hacks — Free Math Practice, Tools & Tech for Families',
    description: HOME_DESCRIPTION,
    images: ['/logo.png'],
  },
};



/**
 * Homepage v2 (2027-01-01, user-approved restructure): three sections
 * only — Kids Math (main line), Family Games, Tools & Guides. One
 * headline, three big cards, this week's problem, newsletter. All
 * existing URLs unchanged; Space/AI/Roblox live under Tools.
 */
const SECTIONS = [
  {
    tag: 'START HERE',
    emoji: '🦘',
    title: 'Kids Math',
    body: 'Is your child ready for Math Kangaroo? Take the 5-minute readiness check, print practice worksheets, and follow the free 20-week plan to contest day.',
    href: '/tools/education/',
    cta: 'Check readiness',
    main: true,
  },
  {
    tag: '',
    emoji: '🎮',
    title: 'Family Games',
    body: 'Free games to play together — card duels, a Monopoly-style board game, crystal defense and more. No download, no sign-up.',
    href: '/games/',
    cta: 'Play together',
    main: false,
  },
  {
    tag: '',
    emoji: '🛠️',
    title: 'Tools & Guides',
    body: '2027 printable calendar, Roblox templates, Seattle local gems, space & AI explainers, and handy everyday tools.',
    href: '/tools/',
    cta: 'Browse tools',
    main: false,
  },
];

export default function HomePage() {
  return (
    <main>
      <nav className="sticky top-0 z-10 bg-white/95 dark:bg-background/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="font-extrabold text-[15px] whitespace-nowrap">
            🦘 Great Seattle <span className="text-orange-500">Life Hacks</span>
          </Link>
          <Link href="/tools/education/" className="text-sm font-semibold bg-orange-500 text-white rounded-full px-3.5 py-1.5">
            Kids Math
          </Link>
          <Link href="/games/" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-500">
            Games
          </Link>
          <Link href="/tools/" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-500">
            Tools
          </Link>
          <a href="#newsletter" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-500">
            Newsletter
          </a>
        </div>
      </nav>

      <section className="bg-gradient-to-b from-sky-50 to-white dark:from-sky-950/40 dark:to-background">
        <div className="max-w-4xl mx-auto px-4 pt-14 pb-10 text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
            Math practice &amp; games
            <br />
            for <span className="text-orange-500">elementary kids</span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Free worksheets, readiness checks, and family games — made by a
            Seattle parent, updated every week.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.title}
              href={s.href}
              className={`flex flex-col rounded-3xl bg-white dark:bg-card p-6 transition-shadow hover:shadow-md ${
                s.main
                  ? 'border-2 border-orange-500'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {s.tag ? (
                <span className="self-start text-[11px] font-bold bg-orange-100 text-orange-700 rounded-full px-2.5 py-1 mb-3">
                  {s.tag}
                </span>
              ) : null}
              <p className="text-4xl mb-3" aria-hidden>{s.emoji}</p>
              <h2 className="text-xl font-bold mb-1.5">{s.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
                {s.body}
              </p>
              <span className="font-bold text-orange-500 text-sm">{s.cta} →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-4">
        <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-xl font-bold mb-1.5">🧩 This week&apos;s problem</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
              A + B = 17, B + C = 23, A + C = 20. What is C? One new problem
              every week — try it with your kid at dinner.
            </p>
          </div>
          <Link
            href="/tools/education/"
            className="inline-block rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 text-sm transition-colors"
          >
            See the answer
          </Link>
        </div>
      </section>

      <section id="newsletter" className="max-w-5xl mx-auto px-4 py-4 pb-14">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-card p-6 sm:p-8">
          <h2 className="text-xl font-bold text-center mb-2">
            📬 A fresh worksheet every Friday
          </h2>
          <p className="text-center text-sm text-muted-foreground leading-relaxed mb-6 max-w-xl mx-auto">
            One printable math worksheet in your inbox each week, following
            the free 20-week Kangaroo plan. Your first email includes the
            complete 40-problem printable pack.
          </p>
          <NewsletterForm />
          <p className="text-xs text-muted-foreground text-center mt-4">
            Free · Unsubscribe anytime · We only email the weekly worksheet.
          </p>
        </div>
        <p className="text-xs text-muted-foreground mt-10 text-center">
          Great Seattle Life Hacks — made with care in Bellevue, WA.
        </p>
      </section>
    </main>
  );
}
