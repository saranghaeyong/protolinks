import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Check, Copy, Terminal } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { Theme } from '../hooks/useTheme';
import { LinuxLogo } from './TechLogos';

interface IntroductionProps {
  theme: Theme;
  isOnline: boolean;
  totalLinks: number;
  categoryCount: number;
  pinnedCount: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Introduction({
  theme,
  isOnline,
  totalLinks,
  categoryCount,
  pinnedCount,
}: IntroductionProps) {
  const [typedGreeting, setTypedGreeting] = useState<string>(() =>
    prefersReducedMotion() ? PROFILE.greeting : '',
  );
  const [doneTyping, setDoneTyping] = useState<boolean>(() => prefersReducedMotion());
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setTypedGreeting(PROFILE.greeting);
      setDoneTyping(true);
      return;
    }

    let index = 0;
    const interval = window.setInterval(() => {
      index += 1;
      setTypedGreeting(PROFILE.greeting.slice(0, index));
      if (index >= PROFILE.greeting.length) {
        window.clearInterval(interval);
        setDoneTyping(true);
      }
    }, 30);

    return () => window.clearInterval(interval);
  }, []);

  const handleCopyPortfolio = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.portfolioUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      id="overview"
      aria-labelledby="profile-heading"
      className="border-b border-[var(--border-subtle)] px-4 py-8 sm:px-7 sm:py-10 lg:px-8"
    >
      <div className="grid gap-8 lg:grid-cols-[1.22fr_0.92fr] lg:items-stretch">
        {/* Left column: Prominent hero typography & primary CTAs */}
        <div className="flex flex-col justify-center">
          <p className="font-mono text-xs sm:text-sm">
            <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
            <span className="text-[var(--text-muted)]">:</span>
            <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
            <span className="text-[var(--text-muted)]">$ </span>
            <span className="text-[var(--text-primary)]">whoami</span>
          </p>

          <p className="mt-5 min-h-[1.25rem] font-mono text-xs text-[var(--text-secondary)] sm:text-sm">
            {typedGreeting}
            {!doneTyping && <span className="ml-1 terminal-cursor" aria-hidden="true" />}
          </p>

          <h1
            id="profile-heading"
            className="mt-2 font-mono text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] [text-wrap:balance]"
          >
            {PROFILE.name}
            <span className="ml-2.5 inline-block align-baseline text-2xl sm:text-3xl">
              <span className="terminal-cursor" aria-hidden="true" />
            </span>
          </h1>

          <p className="mt-3 font-mono text-xs font-medium leading-relaxed text-[var(--accent-cyan)] sm:text-sm">
            {PROFILE.subtitle}
          </p>

          <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {PROFILE.intro}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#destinations"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              Browse Directory
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="#terminal"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-terminal)] px-4 py-2.5 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] whitespace-nowrap"
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              Open Terminal
            </a>

            <a
              href={PROFILE.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2 py-2 font-mono text-xs font-medium text-[var(--text-secondary)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              sarangrn.vercel.app
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right column: Realistic neofetch session card */}
        <div className="terminal-surface flex flex-col justify-between overflow-hidden rounded-lg">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3.5 py-2">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
              <LinuxLogo className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>system-info</span>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyPortfolio()}
              title="Copy portfolio URL"
              className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent)]"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                  <span className="text-[var(--accent)]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
          </div>

          <div className="flex-1 p-4 font-mono text-xs leading-relaxed sm:p-5">
            <p className="text-[var(--text-secondary)]">
              <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
              <span className="text-[var(--text-muted)]">:</span>
              <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
              <span className="text-[var(--text-muted)]">$ </span>
              <span className="text-[var(--text-primary)]">neofetch --compact</span>
            </p>

            <dl className="mt-4 space-y-2">
              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--border-subtle)] pb-1.5">
                <dt className="text-[var(--accent-cyan)]">user</dt>
                <dd className="text-right text-[var(--text-primary)]">Sarang R N</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--border-subtle)] pb-1.5">
                <dt className="text-[var(--accent-cyan)]">focus</dt>
                <dd className="text-right text-[var(--text-primary)]">Software Dev · ML</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--border-subtle)] pb-1.5">
                <dt className="text-[var(--accent-cyan)]">host</dt>
                <dd className="text-right text-[var(--text-primary)]">linux-mint</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--border-subtle)] pb-1.5">
                <dt className="text-[var(--accent-cyan)]">shell</dt>
                <dd className="text-right text-[var(--text-primary)]">sarang.sys v2.0</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--border-subtle)] pb-1.5">
                <dt className="text-[var(--accent-cyan)]">theme</dt>
                <dd className="text-right text-[var(--text-primary)] capitalize">{theme} mode</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[var(--accent-cyan)]">storage</dt>
                <dd className="text-right text-[var(--text-primary)]">browser localStorage</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-4 py-2 font-mono text-[11px] text-[var(--text-secondary)]">
            <span>Palette</span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-4 rounded-xs bg-[#39FF88]" />
              <span className="h-2.5 w-4 rounded-xs bg-[#36D9FF]" />
              <span className="h-2.5 w-4 rounded-xs bg-[#52A0FF]" />
              <span className="h-2.5 w-4 rounded-xs bg-[#E8F0F5] border border-[var(--border-strong)]" />
              <span className="h-2.5 w-4 rounded-xs bg-[#8795A1]" />
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column live dashboard metrics strip */}
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
          <p className="font-mono text-[11px] text-[var(--text-secondary)]">Indexed Links</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {totalLinks}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
          <p className="font-mono text-[11px] text-[var(--text-secondary)]">Categories</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-cyan)] tabular-nums">
            {categoryCount}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
          <p className="font-mono text-[11px] text-[var(--text-secondary)]">Pinned</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {pinnedCount}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
          <p className="font-mono text-[11px] text-[var(--text-secondary)]">Connection</p>
          <p
            className={`mt-1 font-mono text-2xl font-bold ${
              isOnline ? 'text-[var(--accent)]' : 'text-[var(--warning)]'
            }`}
          >
            {isOnline ? 'Online' : 'Offline'}
          </p>
        </div>
      </div>
    </section>
  );
}
