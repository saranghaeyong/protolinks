import { createContext, useContext, useState, type ReactNode } from 'react';
import { Maximize2, Terminal } from 'lucide-react';
import { SarangSysLogo } from './TechLogos';

interface TerminalWindowContextValue {
  isMaximized: boolean;
  isMinimized: boolean;
  isClosed: boolean;
  toggleMaximize: () => void;
  minimize: () => void;
  restore: () => void;
  close: () => void;
  reopen: () => void;
}

const TerminalWindowContext = createContext<TerminalWindowContextValue | null>(null);

export function useTerminalWindow(): TerminalWindowContextValue | null {
  return useContext(TerminalWindowContext);
}

interface TerminalWindowProps {
  children: ReactNode;
  maxWidthClass?: string;
  dockLabel?: string;
}

export function TerminalWindow({
  children,
  maxWidthClass = 'max-w-[1180px]',
  dockLabel = 'sarang@linux-mint: ~/workspace',
}: TerminalWindowProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isClosed, setIsClosed] = useState(false);

  const value: TerminalWindowContextValue = {
    isMaximized,
    isMinimized,
    isClosed,
    toggleMaximize: () => setIsMaximized((prev) => !prev),
    minimize: () => setIsMinimized(true),
    restore: () => {
      setIsMinimized(false);
      setIsClosed(false);
    },
    close: () => setIsClosed(true),
    reopen: () => {
      setIsClosed(false);
      setIsMinimized(false);
    },
  };

  if (isClosed) {
    return (
      <TerminalWindowContext.Provider value={value}>
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="terminal-panel w-full max-w-md rounded-xl p-8 text-center animate-subtle-in">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--accent)]">
              <SarangSysLogo className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-mono text-base font-semibold text-[var(--text-primary)]">
              Terminal session closed
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              All saved links and preferences remain stored safely in your browser.
            </p>
            <button
              type="button"
              onClick={value.reopen}
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              Open Terminal
            </button>
          </div>
        </div>
      </TerminalWindowContext.Provider>
    );
  }

  return (
    <TerminalWindowContext.Provider value={value}>
      <div className="min-h-screen px-2.5 py-3 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
        {isMinimized ? (
          <div className="flex min-h-[82vh] items-end justify-center pb-4">
            <button
              type="button"
              onClick={value.restore}
              className="terminal-panel group flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-transform duration-150 hover:-translate-y-0.5"
              aria-label="Restore terminal window"
            >
              <SarangSysLogo className="h-5 w-5 shrink-0 text-[var(--text-primary)]" />
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                  {dockLabel}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                  Minimized · Click to restore
                </p>
              </div>
              <Maximize2 className="ml-2 h-3.5 w-3.5 shrink-0 text-[var(--accent-cyan)]" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div
            className={`mx-auto w-full transition-[max-width] duration-200 ${
              isMaximized ? 'max-w-[1440px]' : maxWidthClass
            }`}
          >
            <div className="terminal-panel overflow-hidden rounded-xl">{children}</div>
          </div>
        )}
      </div>
    </TerminalWindowContext.Provider>
  );
}
