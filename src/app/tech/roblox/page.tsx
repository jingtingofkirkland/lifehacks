import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Download, Gamepad2, Users, Flag, Hand } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Roblox Templates — Free Lua Scripts for Roblox Studio | Great Seattle Life Hacks',
  description:
    'Free downloadable Roblox Lua script templates you can drop straight into Roblox Studio. Start with Parkour 100: a 100-floor rainbow tower obby with checkpoints every 10 floors, multiplayer racing, and a push hand.',
  alternates: {
    canonical: 'https://lifehacks.zeey-app.net/tech/roblox/',
  },
};

/**
 * /tech/roblox/
 *
 * Downloadable Roblox Lua script / scene templates. Each template is a
 * single .lua file in public/downloads/roblox/ that kids can drag into
 * Roblox Studio (or paste into a Script in ServerScriptService) and play
 * immediately. Add new templates by appending to this array and dropping
 * the .lua file into public/downloads/roblox/.
 */
const templates = [
  {
    id: 'parkour100',
    name: 'Parkour 100 · 一百层跑酷',
    badge: 'Obby · Multiplayer',
    description:
      'A 100-floor rainbow tower to climb: clouds, floating islands, rainbow rings, and stars and a moon near the top. Race your friends to the top — and use the push hand to shove them off. Checkpoints every 10 floors send you back up when you fall.',
    descriptionZh:
      '一百层彩虹塔：云朵、漂浮小岛、彩虹圈，高处还有星星和月亮。可以和朋友一起比赛往上跳，还能用推推手把别人推下去；每 10 层有一个存档点，掉下去会送你回来。',
    file: '/downloads/roblox/parkour100.lua',
    fileName: 'parkour100.lua',
    highlights: [
      { icon: Gamepad2, text: '100 rainbow floors, one script builds it all' },
      { icon: Users, text: 'Multiplayer — friends can join and race' },
      { icon: Hand, text: 'Push hand included: shove rivals off the tower' },
      { icon: Flag, text: 'Checkpoint every 10 floors' },
    ],
  },
];

export default function RobloxTemplatesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16">
        <Link
          href="/tech/"
          className="inline-flex items-center text-white/60 hover:text-white transition-colors mb-10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to AI Techs
        </Link>

        <header className="mb-12 max-w-3xl">
          <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-500/20 text-blue-300 rounded-full mb-4">
            Games · Roblox Studio
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 tracking-tight">
            Roblox Templates
          </h1>
          <p className="text-lg text-white/60 leading-relaxed">
            Free Lua script templates you can drop straight into your own Roblox
            Studio place. Download a file, drag it in, press Play — a whole new
            scene appears next to whatever you already built. 删除 Script 就能
            移除，不会弄坏你原来的场景。
          </p>
        </header>

        {/* Template cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {templates.map((template) => (
            <article
              key={template.id}
              className="group relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300"
            >
              <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-500/20 text-blue-300 rounded-full mb-4">
                {template.badge}
              </span>
              <h2 className="text-2xl font-semibold text-white mb-3 group-hover:text-blue-300 transition-colors">
                {template.name}
              </h2>
              <p className="text-white/60 text-sm leading-relaxed mb-3">
                {template.description}
              </p>
              <p className="text-white/60 text-sm leading-relaxed mb-5">
                {template.descriptionZh}
              </p>

              <ul className="space-y-2 mb-6">
                {template.highlights.map((highlight) => (
                  <li
                    key={highlight.text}
                    className="flex items-center text-sm text-white/50"
                  >
                    <highlight.icon className="w-4 h-4 mr-2 text-blue-400 shrink-0" />
                    {highlight.text}
                  </li>
                ))}
              </ul>

              <a
                href={template.file}
                download={template.fileName}
                className="inline-flex items-center rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <Download className="w-4 h-4 mr-2" />
                Download {template.fileName}
              </a>
            </article>
          ))}
        </div>

        {/* How to import */}
        <section aria-label="How to import" className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-white mb-4">
            How to import into Roblox Studio
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-white/70 leading-relaxed mb-6">
            <li>
              Download the <code className="text-blue-300">.lua</code> file
              above.
            </li>
            <li>
              Drag the file straight into your Roblox Studio window — or copy
              all of its text and paste it into a <strong>Script</strong>{' '}
              inside <strong>ServerScriptService</strong>.
            </li>
            <li>
              Press the <strong>Play</strong> button. The scene builds itself
              on empty ground next to your existing build.
            </li>
            <li>
              Want it gone? Just delete the Script. Your original place is
              untouched.
            </li>
          </ol>
          <p className="text-white/60 leading-relaxed">
            中文说明：下载 .lua 文件后，直接把它拖进 Roblox Studio
            窗口，或者把文件里的字全部复制，贴到 ServerScriptService
            里的一个 Script 里面，然后点 Play 就能玩。不想要了，把这个
            Script 删掉就行，不会弄坏你原来的东西。
          </p>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="container max-w-6xl mx-auto px-6 text-center">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} Great Seattle Life Hacks
          </p>
        </div>
      </footer>
    </div>
  );
}
