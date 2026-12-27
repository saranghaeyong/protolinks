import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { formatDisplayHost, isMailtoUrl, isSafeHref } from '../lib/validation';
import type { LinkRecord } from '../types/database';
import { IconRenderer } from './IconRenderer';
import { GitHubLogo, VercelLogo } from './TechLogos';

interface LinkItemProps {
  link: LinkRecord;
  categoryName?: string;
  variant?: 'row' | 'card';
  index?: number;
}

function renderBrandAwareIcon(link: LinkRecord) {
  const lowerUrl = link.url.toLowerCase();
  if (lowerUrl.includes('github.com/')) {
    return <GitHubLogo className="h-4 w-4" />;
  }
  if (lowerUrl.includes('vercel.app')) {
    return <VercelLogo className="h-3.5 w-3.5" />;
  }
  return <IconRenderer name={link.icon} className="h-4 w-4" />;
}

export function LinkItem({
  link,
  categoryName,
  variant = 'row',
  index,
}: LinkItemProps) {
  const [copied, setCopied] = useState(false);
  const safe = isSafeHref(link.url);
  const mailto = isMailtoUrl(link.url);
  const displayHost = formatDisplayHost(link.url);

  if (!safe) return null;

  const handleCopy = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (variant === 'card') {
    return (
      <div className="group relative flex h-full flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] p-4 transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--bg-hover)]">
        <div>
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--accent-cyan)] transition-colors duration-150 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
              {renderBrandAwareIcon(link)}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(event) => void handleCopy(event)}
                title={`Copy URL for ${link.title}`}
                aria-label={`Copy URL for ${link.title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-panel)] hover:text-[var(--accent)]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <a
                href={link.url}
                target={mailto ? undefined : '_blank'}
                rel={mailto ? undefined : 'noopener noreferrer'}
                aria-label={`Open ${link.title}${mailto ? '' : ' in a new tab'}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
              >
                {mailto ? (
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                )}
              </a>
            </div>
          </div>

          <a
            href={link.url}
            target={mailto ? undefined : '_blank'}
            rel={mailto ? undefined : 'noopener noreferrer'}
            className="mt-4 block focus-visible:outline-none"
          >
            <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
              {link.title}
            </h3>
            {link.description && (
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {link.description}
              </p>
            )}
          </a>
        </div>

        <a
          href={link.url}
          target={mailto ? undefined : '_blank'}
          rel={mailto ? undefined : 'noopener noreferrer'}
          className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] text-[var(--text-muted)]"
        >
          <span className="truncate text-[var(--accent-cyan)]">{displayHost}</span>
          {categoryName && <span className="shrink-0">{categoryName}</span>}
        </a>
      </div>
    );
  }

  return (
    <div className="group flex min-h-[60px] w-full items-center justify-between gap-3 px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--bg-hover)] sm:px-4">
      <a
        href={link.url}
        target={mailto ? undefined : '_blank'}
        rel={mailto ? undefined : 'noopener noreferrer'}
        aria-label={`${link.title}${mailto ? ' (email)' : ' (opens in a new tab)'}`}
        className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center"
      >
        <span
          className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)] transition-colors duration-150 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] sm:mt-0"
          aria-hidden="true"
        >
          {renderBrandAwareIcon(link)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {typeof index === 'number' && (
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
            )}
            <span className="font-mono text-sm font-semibold text-[var(--text-primary)] transition-colors duration-150 group-hover:text-[var(--accent)]">
              {link.title}
            </span>
            {link.is_featured && (
              <>
                <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[11px] text-[var(--accent)]">pinned</span>
              </>
            )}
          </div>

          {link.description && (
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
              {link.description}
            </p>
          )}
        </div>
      </a>

      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href={link.url}
          target={mailto ? undefined : '_blank'}
          rel={mailto ? undefined : 'noopener noreferrer'}
          className="hidden max-w-[190px] truncate font-mono text-xs text-[var(--accent-cyan)] transition-opacity hover:opacity-80 md:inline"
        >
          {displayHost}
        </a>

        <button
          type="button"
          onClick={(event) => void handleCopy(event)}
          title={copied ? 'Copied!' : `Copy URL for ${link.title}`}
          aria-label={`Copy URL for ${link.title}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-panel)] hover:text-[var(--accent)]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <a
          href={link.url}
          target={mailto ? undefined : '_blank'}
          rel={mailto ? undefined : 'noopener noreferrer'}
          aria-label={`Open ${link.title}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
        >
          {mailto ? (
            <Mail className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          )}
        </a>
      </div>
    </div>
  );
}
