import { PROFILE } from '../data/profile';
import { TECH_STACK_ITEMS } from './TechLogos';

export function TechStack() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="border-t border-[var(--border-subtle)] px-4 py-8 sm:px-7 lg:px-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
            <span className="text-[var(--text-muted)]">:</span>
            <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
            <span className="text-[var(--text-muted)]">$ </span>
            <span className="text-[var(--text-primary)]">ls ./stack</span>
          </p>
          <h2
            id="stack-heading"
            className="mt-1.5 font-mono text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
          >
            Core Technologies &amp; Tools
          </h2>
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
          {TECH_STACK_ITEMS.length} tools
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {TECH_STACK_ITEMS.map(({ id, name, category, colorClass, Logo }) => (
          <div
            key={id}
            className="group flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-3.5 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
          >
            <div className={`text-[var(--text-secondary)] transition-colors duration-150 ${colorClass}`}>
              <Logo className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">{name}</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{category}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
