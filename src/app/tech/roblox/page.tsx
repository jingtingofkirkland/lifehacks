import Link from 'next/link';
import { ArrowLeft, Download, Flame, Ghost, Rocket, Star, Users, Zap } from 'lucide-react';
import ScriptCopy from './ScriptCopy';

export const metadata = {
  title: 'Roblox Templates - Great Seattle Life Hacks',
  description:
    'Free Roblox Lua script templates you can download and import straight into Roblox Studio. Parkour 100: a 100-floor rainbow tower with lava traps, fake platforms, checkpoints, and multiplayer push fun.',
  alternates: { canonical: 'https://lifehacks.zeey-app.net/tech/roblox/' },
};

const templates = [
  {
    id: 'parkour100',
    updated:
      'Updated Dec 11, 2026 · v14 — checkpoint respawn every 5 floors, checkpoint button · 已更新到 v14',
    playUrl: '/games/parkour100/',
    title: 'Parkour 100 · 一百层跑酷',
    file: '/downloads/roblox/parkour100.rbxmx',
    fileName: 'parkour100.rbxmx',
    scriptFile: '/downloads/roblox/parkour100.lua',
    scriptFileName: 'parkour100.lua',
    image: '/images/roblox-parkour100.jpg',
    imageAlt:
      'Rainbow parkour tower with lava trap platforms, fake platforms, and a golden checkpoint',
    description:
      'A fancy 100-floor rainbow tower, now in English! Gentle turns, straight sprint sections with speed pads, speed & jump pickup orbs, and sliding platforms. Every floor has platforms in several directions — pick the right way! Red lava kills you, fake platforms vanish, and the real one hides a tiny white dot. Checkpoint every 5 floors; press R or tap the on-screen button to go back. Friends can join, and everyone gets a push tool.',
    descriptionZh:
      '一百层彩虹塔（英文版）：转弯更缓、直线冲刺+加速垫、加速球/跳跳球、平移平台。每层多个方向选准方向，lava 踩上就死、假台阶踩上消失、真台阶藏白色小圆点。每 5 层存档，掉下去按 R 或点按钮回存档点。',
    features: [
      { icon: Flame, label: 'Lava traps · lava 陷阱' },
      { icon: Ghost, label: 'Fake platforms · 假台阶' },
      { icon: Star, label: 'Checkpoint every 5 floors · 每 5 层存档' },
      { icon: Users, label: 'Multiplayer + push tool · 多人 + 推推手' },
      { icon: Zap, label: 'Sprint straights + speed pads · 直线冲刺 + 加速垫' },
      { icon: Rocket, label: 'Speed & jump pickups · 加速球 + 跳跳球' },
    ],
  },
  {
    id: 'junglebounce',
    updated: 'New Dec 12, 2026 · v1 — first release · 首次发布 v1',
    title: 'Jungle Bounce Run · 竹林蹦蹦跑',
    file: '/downloads/roblox/junglebounce.rbxmx',
    fileName: 'junglebounce.rbxmx',
    scriptFile: '/downloads/roblox/junglebounce.lua',
    scriptFileName: 'junglebounce.lua',
    image: '/images/roblox-junglebounce.jpg',
    imageAlt:
      'Blocky character bouncing over a jungle river on a dirt path through bamboo',
    description:
      'A long bamboo-canyon course! Run the dirt path, step on yellow bounce pads to fly over gullies and rivers, ride sliding platforms, hit speed pads, collect golden coins, and reach the trophy. 24 stages with checkpoint flags every 4 stages; press R or tap the button to go back.',
    descriptionZh:
      '竹林峡谷长跑道：沿土路跑，踩黄色踏板蹦过沟壑和河流，坐平移平台、踩加速垫、吃金币，冲到终点奖杯。共 24 关，每 4 关一个存档旗，按 R 或点按钮回存档点。',
    features: [
      { icon: Rocket, label: 'Bounce pads over rivers · 踏板蹦过河流' },
      { icon: Star, label: '24 stages + checkpoints · 24 关 + 存档旗' },
      { icon: Zap, label: 'Speed pads + coin trail · 加速垫 + 金币' },
      { icon: Users, label: 'Multiplayer friendly · 可多人一起跑' },
    ],
  },
];

export default function RobloxTemplatesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900">
      <div className="relative z-10 container max-w-5xl mx-auto px-6 pt-8 pb-16">
        <Link
          href="/tech/"
          className="inline-flex items-center text-white/60 hover:text-white transition-colors mb-12"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to AI Techs
        </Link>

        <div className="text-center mb-14">
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 tracking-tight">
            Roblox Templates
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Free Lua scripts you can download and import straight into Roblox
            Studio. 免费脚本，下载后直接导入 Roblox Studio 就能玩。
          </p>
        </div>

        <div className="space-y-10">
          {templates.map((t) => (
            <article
              key={t.id}
              className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={t.image}
                alt={t.imageAlt}
                className="w-full aspect-video object-cover"
              />
              <div className="p-8">
                <h2 className="text-3xl font-bold text-white mb-1">{t.title}</h2>
                <p className="text-emerald-300/90 text-sm font-semibold mb-3">
                  {t.updated}
                </p>
                <p className="text-white/70 leading-relaxed mb-3">{t.description}</p>
                <p className="text-white/70 leading-relaxed mb-6">{t.descriptionZh}</p>

                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  {t.features.map((f) => (
                    <li
                      key={f.label}
                      className="flex items-center gap-3 text-white/80 text-sm bg-white/5 border border-white/10 rounded-xl px-4 py-3"
                    >
                      <f.icon className="w-5 h-5 text-amber-300 shrink-0" />
                      {f.label}
                    </li>
                  ))}
                </ul>

                {t.playUrl && (
                  <a
                    href={t.playUrl}
                    className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-full px-7 py-3.5 transition-colors mr-3 mb-3"
                  >
                    🎮 Play in browser · 网页版直接玩
                  </a>
                )}
                <a
                  href={t.file}
                  download={t.fileName}
                  className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-full px-7 py-3.5 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  Download {t.fileName} · 下载模板（拖进 Studio 就能玩）
                </a>
                <a
                  href={t.scriptFile}
                  download={t.scriptFileName}
                  className="inline-flex items-center gap-2 ml-3 mt-3 sm:mt-0 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-full px-7 py-3.5 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  {t.scriptFileName} · 脚本版
                </a>

                <ScriptCopy scriptFile={t.scriptFile} />

                <div className="mt-8 text-white/60 text-sm leading-relaxed space-y-2">
                  <p className="font-semibold text-white/80">How to import · 怎么导入</p>
                  <p>
                    Easiest: download the <strong>.rbxmx</strong> template and drag
                    it straight into your Roblox Studio window, then press{' '}
                    <strong>Play</strong>. Or use the .lua script version: copy
                    everything in the file and paste it into a Script inside{' '}
                    <strong>ServerScriptService</strong>. The tower builds itself
                    next to your existing scene and won&apos;t break anything you
                    already made. Delete the Script to remove it.
                  </p>
                  <p>
                    注意：贴到 Command Bar 只能看塔的样子，陷阱/存档不会生效；要真正玩请拖模板或贴到 Script 里再 Play。最简单：下载 <strong>.rbxmx</strong> 模板文件，直接拖进 Roblox
                    Studio 窗口，点 <strong>Play</strong> 就能玩。也可以用 .lua
                    脚本版：把里面的字全部复制，贴到{' '}
                    <strong>ServerScriptService</strong> 里的一个 Script 里面。
                    塔会建在你原来的场景旁边，不会弄坏你原来的东西，
                    不想要了删掉 Script 就行。
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <footer className="border-t border-white/10 py-8">
        <div className="container max-w-5xl mx-auto px-6 text-center">
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} Great Seattle Life Hacks
          </p>
        </div>
      </footer>
    </div>
  );
}
