'use client';

import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';

/**
 * Copy / view the Lua script right on the page.
 * Fetches the .lua file at click time so it always copies the latest version.
 */
export default function ScriptCopy({ scriptFile }: { scriptFile: string }) {
  const [code, setCode] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  async function loadCode(): Promise<string | null> {
    if (code !== null) return code;
    try {
      const res = await fetch(`${scriptFile}?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      setCode(text);
      return text;
    } catch {
      setError(true);
      return null;
    }
  }

  async function copyScript() {
    const text = await loadCode();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: expand the code so it can be selected manually.
      setOpen(true);
    }
  }

  async function toggleOpen() {
    if (!open) await loadCode();
    setOpen(!open);
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={copyScript}
        className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white font-bold rounded-full px-7 py-3.5 transition-colors"
      >
        {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
        {copied ? 'Copied! · 已复制，去 Studio 粘贴吧' : 'Copy script · 直接复制脚本'}
      </button>
      <button
        type="button"
        onClick={toggleOpen}
        className="inline-flex items-center gap-2 ml-3 mt-3 sm:mt-0 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold rounded-full px-7 py-3.5 transition-colors"
      >
        {open ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        {open ? 'Hide script · 收起' : 'View script · 展开看脚本'}
      </button>
      {error && (
        <p className="mt-3 text-rose-300 text-sm">
          Couldn&apos;t load the script here — please use the download buttons
          above. 没加载出来，请用上面的下载按钮。
        </p>
      )}
      {open && code !== null && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
            <span className="text-white/60 text-sm font-mono">parkour100.lua</span>
            <button
              type="button"
              onClick={copyScript}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? '已复制' : '复制全部'}
            </button>
          </div>
          <pre className="max-h-96 overflow-auto p-4 text-xs leading-relaxed text-emerald-100/90 font-mono whitespace-pre">
            {code}
          </pre>
        </div>
      )}
    </div>
  );
}
