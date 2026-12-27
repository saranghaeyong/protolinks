import { useEffect, useState } from 'react';

interface BootSequenceProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  { status: 'OK', text: 'Mounting local workspace ~/workspace (sarang-sys:directory:v2)...', color: 'text-[var(--accent)]' },
  { status: 'OK', text: 'Loading theme preferences and directory index...', color: 'text-[var(--accent-cyan)]' },
  { status: 'OK', text: 'Terminal session ready.', color: 'text-[var(--accent)]' },
];

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setVisibleCount(2), 210));
    timers.push(window.setTimeout(() => setVisibleCount(3), 470));
    timers.push(window.setTimeout(onComplete, 840));
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onComplete]);

  return (
    <section
      aria-label="Terminal initialization"
      className="flex min-h-[300px] flex-col justify-between bg-[var(--bg-terminal)] px-5 py-10 sm:px-8 sm:py-12"
    >
      <div className="space-y-3 font-mono text-xs sm:text-sm">
        <p className="text-[var(--text-secondary)]">
          <span className="text-[var(--accent)]">sarang@linux-mint</span>
          <span>:</span>
          <span className="text-[var(--accent-cyan)]">~/workspace</span>
          <span>$ </span>
          <span className="text-[var(--text-primary)]">./sarang-sys --boot</span>
        </p>

        <div className="space-y-2 pt-2">
          {BOOT_LINES.slice(0, visibleCount).map((line) => (
            <p key={line.text} className="animate-subtle-in text-[var(--text-secondary)]">
              <span className={`mr-2 font-semibold ${line.color}`}>[{line.status}]</span>
              {line.text}
            </p>
          ))}
        </div>

        <p className="pt-2">
          <span className="terminal-cursor" aria-hidden="true" />
        </p>
      </div>

      <div className="pt-8">
        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Skip intro
        </button>
      </div>
    </section>
  );
}
