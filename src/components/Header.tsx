import type { ReactNode } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { Theme } from '../hooks/useTheme';
import { SarangSysLogo } from './TechLogos';
import { useTerminalWindow } from './TerminalWindow';
import { ThemeToggle } from './ThemeToggle';

export interface NavItem {
  label: string;
  href: string;
  onClick?: () => void;
}

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  statusLabel: string;
  isOnline?: boolean;
  workingDir?: string;
  brandHref?: string;
  onBrandClick?: () => void;
  navItems?: NavItem[];
  rightSlot?: ReactNode;
}

export function Header({
  theme,
  onToggleTheme,
  statusLabel,
  isOnline = true,
  workingDir = '~/workspace',
  brandHref = '/',
  onBrandClick,
  navItems,
  rightSlot,
}: HeaderProps) {
  const windowControls = useTerminalWindow();

  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)]">
      {/* Row 1: Realistic desktop terminal window titlebar */}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5">
        {/* Left: Interactive macOS-style window traffic lights + logo */}
        <div className="flex min-w-0 items-center gap-3">
          {windowControls ? (
            <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="Window controls">
              <button
                type="button"
                onClick={windowControls.close}
                title="Close session"
                aria-label="Close terminal session"
                className="group inline-flex h-3 w-3 items-center justify-center rounded-full bg-[#FF5F57] transition-opacity hover:opacity-90"
              >
                <X className="h-2 w-2 text-[#4D0000] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={windowControls.minimize}
                title="Minimize window"
                aria-label="Minimize terminal window"
                className="group inline-flex h-3 w-3 items-center justify-center rounded-full bg-[#FEBC2E] transition-opacity hover:opacity-90"
              >
                <Minus className="h-2 w-2 text-[#5C3C00] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={windowControls.toggleMaximize}
                title={windowControls.isMaximized ? 'Restore width' : 'Maximize width'}
                aria-label={windowControls.isMaximized ? 'Restore terminal width' : 'Maximize terminal width'}
                className="group inline-flex h-3 w-3 items-center justify-center rounded-full bg-[#28C840] transition-opacity hover:opacity-90"
              >
                {windowControls.isMaximized ? (
                  <Minimize2 className="h-2 w-2 text-[#004D12] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-2 w-2 text-[#004D12] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                )}
              </button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
              <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
              <span className="h-3 w-3 rounded-full bg-[#28C840]" />
            </div>
          )}

          <a
            href={brandHref}
            onClick={(event) => {
              if (onBrandClick) {
                event.preventDefault();
                onBrandClick();
              }
            }}
            className="flex min-w-0 items-center gap-2 font-mono text-xs font-semibold tracking-wide text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)] sm:text-[13px]"
          >
            <SarangSysLogo className="h-4.5 w-4.5 shrink-0" />
            <span>{PROFILE.brand}</span>
          </a>
        </div>

        {/* Center: Working directory prompt (shown on md+) */}
        <div className="hidden min-w-0 items-center justify-center truncate font-mono text-xs text-[var(--text-secondary)] md:flex">
          <span className="text-[var(--accent)]">sarang@linux-mint</span>
          <span className="mx-0.5 text-[var(--text-muted)]">:</span>
          <span className="truncate text-[var(--accent-cyan)]">{workingDir}</span>
        </div>

        {/* Right: Status + Theme toggle + compact visual window controls */}
        <div className="flex shrink-0 items-center gap-2">
          {rightSlot}
          <span
            className="hidden items-center gap-1.5 font-mono text-[11px] font-medium whitespace-nowrap lg:inline-flex"
            title={isOnline ? 'Network connected' : 'Offline — local cache active'}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isOnline ? 'bg-[var(--accent)]' : 'bg-[var(--warning)]'
              }`}
              aria-hidden="true"
            />
            <span className={isOnline ? 'text-[var(--accent)]' : 'text-[var(--warning)]'}>
              {statusLabel}
            </span>
          </span>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      {/* Row 2: System info strip + single-line navigation links */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-3.5 py-2 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
          <span className={`font-medium ${isOnline ? 'text-[var(--accent)]' : 'text-[var(--warning)]'} lg:hidden`}>
            {statusLabel}
          </span>
          <span className="lg:hidden text-[var(--border-strong)]" aria-hidden="true">
            |
          </span>
          <span className="truncate md:hidden text-[var(--accent-cyan)]">{workingDir}</span>
          <span className="hidden whitespace-nowrap sm:inline">LINUX</span>
          <span className="hidden text-[var(--border-strong)] sm:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden whitespace-nowrap sm:inline">TERMINAL v2.0</span>
          <span className="hidden text-[var(--border-strong)] md:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden whitespace-nowrap md:inline text-[var(--text-muted)]">
            {isOnline ? 'LOCAL STORAGE SYNC' : 'OFFLINE MODE'}
          </span>
        </div>

        {navItems && navItems.length > 0 && (
          <nav aria-label="Workspace navigation" className="flex items-center gap-4 overflow-x-auto">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(event) => {
                  if (item.onClick) {
                    event.preventDefault();
                    item.onClick();
                  }
                }}
                className="font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap shrink-0 underline-offset-4 transition-colors hover:text-[var(--accent)] hover:underline"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
