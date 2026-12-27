import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Eye,
  EyeOff,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react';
import { formatDisplayHost, isMailtoUrl, isSafeHref } from '../../lib/validation';
import type { Category, LinkRecord } from '../../types/database';
import { IconRenderer } from '../IconRenderer';

interface AdminLinkListProps {
  links: LinkRecord[];
  categories: Category[];
  busyId: string | null;
  onEdit: (link: LinkRecord) => void;
  onToggleVisible: (link: LinkRecord) => void;
  onToggleFeatured: (link: LinkRecord) => void;
  onMove: (link: LinkRecord, direction: 'up' | 'down') => void;
  onDelete: (link: LinkRecord) => void;
}

export function AdminLinkList({
  links,
  categories,
  busyId,
  onEdit,
  onToggleVisible,
  onToggleFeatured,
  onMove,
  onDelete,
}: AdminLinkListProps) {
  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

  if (links.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] px-4 py-10 text-center">
        <p className="font-mono text-sm text-[var(--text-primary)]">No matching links</p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Add your first link or adjust the current filter.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)]">
      {links.map((link, index) => {
        const isBusy = busyId === link.id;
        const categoryName = categoryNameMap.get(link.category_id) ?? 'Unassigned';
        const safe = isSafeHref(link.url);

        return (
          <div
            key={link.id}
            className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)] lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)]"
                aria-hidden="true"
              >
                <IconRenderer name={link.icon} className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    #{link.sort_order}
                  </span>
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {link.title}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    {categoryName}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      link.is_visible ? 'text-[var(--accent)]' : 'text-[var(--warning)]'
                    }`}
                  >
                    {link.is_visible ? 'Visible' : 'Hidden'}
                  </span>
                  {link.is_featured && (
                    <>
                      <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-xs text-[var(--accent)]">Pinned</span>
                    </>
                  )}
                </div>

                {safe ? (
                  <a
                    href={link.url}
                    target={isMailtoUrl(link.url) ? undefined : '_blank'}
                    rel={isMailtoUrl(link.url) ? undefined : 'noopener noreferrer'}
                    className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate font-mono text-xs text-[var(--text-muted)] hover:text-[var(--accent)]"
                  >
                    <span className="truncate">{formatDisplayHost(link.url)}</span>
                    {!isMailtoUrl(link.url) && (
                      <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                  </a>
                ) : (
                  <p className="mt-0.5 font-mono text-xs text-[var(--danger)]">Invalid URL</p>
                )}

                {link.description && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                    {link.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-11 lg:pl-0">
              <button
                type="button"
                disabled={isBusy || index === 0}
                onClick={() => onMove(link, 'up')}
                title="Move up"
                aria-label={`Move ${link.title} up`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isBusy || index === links.length - 1}
                onClick={() => onMove(link, 'down')}
                title="Move down"
                aria-label={`Move ${link.title} down`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onToggleFeatured(link)}
                title={link.is_featured ? 'Unpin from featured' : 'Pin to featured'}
                aria-label={link.is_featured ? `Unpin ${link.title}` : `Pin ${link.title}`}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors disabled:opacity-40 ${
                  link.is_featured
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent)]'
                }`}
              >
                {link.is_featured ? (
                  <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onToggleVisible(link)}
                title={link.is_visible ? 'Hide link' : 'Show link'}
                aria-label={link.is_visible ? `Hide ${link.title}` : `Show ${link.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                {link.is_visible ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onEdit(link)}
                title="Edit link"
                aria-label={`Edit ${link.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => onDelete(link)}
                title="Delete link"
                aria-label={`Delete ${link.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--danger-border)] hover:text-[var(--danger)] disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
