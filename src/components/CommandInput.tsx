import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Trash2,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { isMailtoUrl, isSafeHref } from '../lib/validation';
import type { Category, LinkRecord } from '../types/database';
import { TECH_STACK_ITEMS } from './TechLogos';

interface CommandOutputLine {
  text: string;
  tone?: 'default' | 'accent' | 'cyan' | 'error' | 'muted';
  link?: { label: string; url: string };
}

interface CommandEntry {
  id: string;
  command: string;
  lines: CommandOutputLine[];
}

interface CommandInputProps {
  categories: Category[];
  links: LinkRecord[];
  onNavigateAdmin?: () => void;
}

const AVAILABLE_COMMANDS = [
  'help',
  'about',
  'links',
  'portfolio',
  'certificates',
  'projects',
  'stack',
  'admin',
  'clear',
] as const;

function lineToneClass(tone?: CommandOutputLine['tone']): string {
  switch (tone) {
    case 'accent':
      return 'text-[var(--accent)]';
    case 'cyan':
      return 'text-[var(--accent-cyan)]';
    case 'error':
      return 'text-[var(--danger)]';
    case 'muted':
      return 'text-[var(--text-muted)]';
    default:
      return 'text-[var(--text-secondary)]';
  }
}

export function CommandInput({ categories, links, onNavigateAdmin }: CommandInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [input, setInput] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [history, setHistory] = useState<CommandEntry[]>([
    {
      id: 'welcome-entry',
      command: 'help',
      lines: [
        { text: 'Welcome! All destinations above are clickable without typing commands.', tone: 'cyan' },
        { text: 'Optional commands: help · about · links · portfolio · certificates · projects · stack · admin · clear', tone: 'muted' },
      ],
    },
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const handleCopyCommand = async (entryId: string, cmdText: string) => {
    try {
      await navigator.clipboard.writeText(cmdText);
      setCopiedId(entryId);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const runCommand = (rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    setCmdHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 25));
    setHistoryIndex(-1);

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    if (cmd === 'admin') {
      if (onNavigateAdmin) {
        onNavigateAdmin();
        return;
      }
      setHistory((prev) => [
        ...prev.slice(-9),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          command: trimmed,
          lines: [{ text: 'Open /admin in your browser to manage local links and backups.', tone: 'cyan' }],
        },
      ]);
      return;
    }

    const categoryMap = new Map(categories.map((c) => [c.id, c]));
    let lines: CommandOutputLine[] = [];

    switch (cmd) {
      case 'help':
        lines = [
          { text: 'Optional interactive commands (no CLI experience required):', tone: 'cyan' },
          { text: '  help          Show this command reference' },
          { text: '  about         Display identity and focus areas' },
          { text: '  links         List all visible directory links' },
          { text: '  portfolio     Show the primary portfolio destination' },
          { text: '  certificates  Show certificate and achievement entries' },
          { text: '  projects      Show coded software and GitHub projects' },
          { text: '  stack         List core technologies and tools' },
          { text: '  admin         Open local directory manager (/admin)' },
          { text: '  clear         Clear terminal output history' },
        ];
        break;

      case 'about':
        lines = [
          { text: PROFILE.name, tone: 'accent' },
          { text: PROFILE.subtitle, tone: 'cyan' },
          { text: PROFILE.intro },
        ];
        break;

      case 'links':
        lines =
          links.length === 0
            ? [{ text: 'No visible links are currently published.', tone: 'muted' }]
            : links.map((link) => {
                const cat = categoryMap.get(link.category_id)?.name ?? 'Directory';
                return {
                  text: `[${cat}] `,
                  tone: 'muted',
                  link: isSafeHref(link.url) ? { label: link.title, url: link.url } : undefined,
                };
              });
        break;

      case 'portfolio': {
        const match = links.find(
          (l) =>
            l.title.toLowerCase().includes('portfolio') ||
            l.url.toLowerCase().includes('sarangrn.vercel.app'),
        );
        const targetUrl = match && isSafeHref(match.url) ? match.url : PROFILE.portfolioUrl;
        lines = [
          {
            text: 'Primary destination → ',
            tone: 'cyan',
            link: { label: match?.title ?? 'Professional Portfolio', url: targetUrl },
          },
        ];
        break;
      }

      case 'certificates': {
        const matches = links.filter((l) => {
          const cat = categoryMap.get(l.category_id);
          return (
            l.title.toLowerCase().includes('certif') ||
            l.description.toLowerCase().includes('certif') ||
            cat?.slug.includes('achieve') ||
            cat?.slug.includes('academic') ||
            cat?.slug.includes('certif')
          );
        });
        lines =
          matches.length > 0
            ? matches.map((l) => ({
                text: `${categoryMap.get(l.category_id)?.name ?? 'Achievements'}: `,
                tone: 'cyan',
                link: isSafeHref(l.url) ? { label: l.title, url: l.url } : undefined,
              }))
            : [{ text: 'No certificate links found yet.', tone: 'muted' }];
        break;
      }

      case 'projects': {
        const matches = links.filter((l) => {
          const cat = categoryMap.get(l.category_id);
          return (
            cat?.slug.includes('project') ||
            cat?.slug.includes('development') ||
            l.title.toLowerCase().includes('project') ||
            l.icon === 'github' ||
            l.icon === 'code' ||
            l.icon === 'cpu'
          );
        });
        lines =
          matches.length > 0
            ? matches.map((l) => ({
                text: `${categoryMap.get(l.category_id)?.name ?? 'Development'}: `,
                tone: 'cyan',
                link: isSafeHref(l.url) ? { label: l.title, url: l.url } : undefined,
              }))
            : [{ text: 'No project links found yet.', tone: 'muted' }];
        break;
      }

      case 'stack':
        lines = [
          { text: 'Core stack:', tone: 'cyan' },
          {
            text: `  ${TECH_STACK_ITEMS.map((t) => t.name).join(' · ')}`,
            tone: 'accent',
          },
        ];
        break;

      default:
        lines = [
          {
            text: `bash: ${trimmed}: command not found. Click any command chip above or type "help".`,
            tone: 'error',
          },
        ];
    }

    setHistory((prev) => [
      ...prev.slice(-9),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        command: trimmed,
        lines,
      },
    ]);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      setHistory([]);
      return;
    }
    if (event.key === 'Escape') {
      inputRef.current?.blur();
      return;
    }
    if (event.key === 'ArrowUp' && cmdHistory.length > 0) {
      event.preventDefault();
      const next = Math.min(historyIndex + 1, cmdHistory.length - 1);
      setHistoryIndex(next);
      setInput(cmdHistory[next]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const next = historyIndex - 1;
        setHistoryIndex(next);
        setInput(cmdHistory[next]);
      }
    }
  };

  return (
    <section
      id="terminal"
      aria-labelledby="command-heading"
      className="border-t border-[var(--border-subtle)] px-4 py-8 sm:px-7 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-[var(--text-secondary)]">
            <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
            <span className="text-[var(--text-muted)]">:</span>
            <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
            <span className="text-[var(--text-muted)]">$ </span>
            <span className="text-[var(--text-primary)]">bash --interactive</span>
          </p>
          <h2
            id="command-heading"
            className="mt-1.5 font-mono text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
          >
            Interactive Terminal
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHistory([])}
            title="Clear terminal output (Ctrl+L)"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            title={expanded ? 'Collapse terminal height' : 'Expand terminal height'}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)]"
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Compact
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Expand
              </>
            )}
          </button>
        </div>
      </div>

      {/* Clickable quick command buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {AVAILABLE_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal viewport */}
      <div className="terminal-surface mt-4 overflow-hidden rounded-lg">
        <div
          aria-live="polite"
          className={`space-y-4 overflow-y-auto p-4 font-mono text-xs transition-[max-height] duration-200 sm:text-[13px] ${
            expanded ? 'max-h-[460px]' : 'max-h-64'
          }`}
        >
          {history.length === 0 ? (
            <p className="text-[var(--text-muted)]">
              Terminal cleared. Click a command chip above or type{' '}
              <span className="text-[var(--accent)]">help</span> to begin.
            </p>
          ) : (
            history.map((entry) => (
              <div key={entry.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 break-all">
                    <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
                    <span className="text-[var(--text-muted)]">:</span>
                    <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
                    <span className="text-[var(--text-muted)]">$ </span>
                    <span className="font-semibold text-[var(--text-primary)]">{entry.command}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopyCommand(entry.id, entry.command)}
                    title="Copy command"
                    aria-label={`Copy command ${entry.command}`}
                    className="shrink-0 rounded p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent)]"
                  >
                    {copiedId === entry.id ? (
                      <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="space-y-1 pl-3">
                  {entry.lines.map((line, i) => (
                    <p
                      key={`${entry.id}-${i}`}
                      className={`whitespace-pre-wrap break-words leading-relaxed ${lineToneClass(line.tone)}`}
                    >
                      <span>{line.text}</span>
                      {line.link && (
                        <a
                          href={line.link.url}
                          target={isMailtoUrl(line.link.url) ? undefined : '_blank'}
                          rel={isMailtoUrl(line.link.url) ? undefined : 'noopener noreferrer'}
                          className="inline-flex items-center gap-0.5 text-[var(--accent-blue)] underline underline-offset-2 transition-colors hover:text-[var(--accent)]"
                        >
                          {line.link.label}
                          {!isMailtoUrl(line.link.url) && (
                            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                          )}
                        </a>
                      )}
                    </p>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Prompt input bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3.5 py-2.5 focus-within:bg-[var(--bg-panel)]"
        >
          <label
            htmlFor="terminal-command-input"
            className="shrink-0 font-mono text-xs select-none sm:text-[13px]"
          >
            <span className="text-[var(--accent)]">sarang</span>
            <span className="hidden text-[var(--text-muted)] sm:inline">@linux-mint</span>
            <span className="text-[var(--text-muted)]">:</span>
            <span className="text-[var(--accent-cyan)]">~</span>
            <span className="text-[var(--text-muted)]">$</span>
          </label>
          <input
            ref={inputRef}
            id="terminal-command-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="type help, links, stack, projects..."
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            className="shrink-0 rounded-md bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            Run
          </button>
        </form>
      </div>

      {/* Keyboard shortcuts helper */}
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
        <span>
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-1.5 py-0.5 text-[var(--text-secondary)]">
            Enter
          </kbd>{' '}
          run command
        </span>
        <span>
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-1.5 py-0.5 text-[var(--text-secondary)]">
            ↑ / ↓
          </kbd>{' '}
          history
        </span>
        <span>
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-1.5 py-0.5 text-[var(--text-secondary)]">
            Ctrl + L
          </kbd>{' '}
          clear
        </span>
        <span>
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-1.5 py-0.5 text-[var(--text-secondary)]">
            Esc
          </kbd>{' '}
          unfocus
        </span>
      </p>
    </section>
  );
}
