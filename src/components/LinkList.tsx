import { useMemo, useState } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { Category, LinkRecord } from '../types/database';
import { LinkItem } from './LinkItem';

interface LinkListProps {
  categories: Category[];
  links: LinkRecord[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function LinkList({ categories, links, loading, error, onRetry }: LinkListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');

  const categoryNameMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories],
  );

  const featuredLinks = useMemo(() => links.filter((link) => link.is_featured), [links]);

  const filteredLinks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return links.filter((link) => {
      if (activeCategoryId !== 'all' && link.category_id !== activeCategoryId) {
        return false;
      }
      if (!query) return true;
      const catName = (categoryNameMap.get(link.category_id) ?? '').toLowerCase();
      return (
        link.title.toLowerCase().includes(query) ||
        link.url.toLowerCase().includes(query) ||
        link.description.toLowerCase().includes(query) ||
        catName.includes(query)
      );
    });
  }, [links, searchQuery, activeCategoryId, categoryNameMap]);

  const visibleCategories = useMemo(
    () =>
      activeCategoryId === 'all'
        ? categories
        : categories.filter((c) => c.id === activeCategoryId),
    [categories, activeCategoryId],
  );

  const isFiltering = Boolean(searchQuery.trim()) || activeCategoryId !== 'all';

  if (loading) {
    return (
      <section aria-busy="true" aria-label="Loading directory" className="px-4 py-8 sm:px-7 lg:px-8">
        <p className="font-mono text-xs text-[var(--accent)] sm:text-sm">
          {PROFILE.promptHost} <span className="text-[var(--text-primary)]">ls ./destinations</span>
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-32 animate-pulse rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)]"
            />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section role="alert" className="px-4 py-8 sm:px-7 lg:px-8">
        <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] px-4 py-4">
          <p className="font-mono text-xs font-semibold text-[var(--danger)]">
            Unable to load directory
          </p>
          <p className="mt-1 text-sm text-[var(--text-primary)]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <div id="destinations" className="divide-y divide-[var(--border-subtle)]">
      {/* Featured / Pinned Cards */}
      {featuredLinks.length > 0 && (
        <section id="featured" aria-labelledby="featured-heading" className="px-4 py-8 sm:px-7 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
                <span className="text-[var(--text-muted)]">:</span>
                <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
                <span className="text-[var(--text-muted)]">$ </span>
                <span className="text-[var(--text-primary)]">ls ./featured</span>
              </p>
              <h2
                id="featured-heading"
                className="mt-1.5 font-mono text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
              >
                Pinned Destinations
              </h2>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {featuredLinks.length} pinned
            </span>
          </div>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredLinks.map((link) => (
              <LinkItem
                key={`featured-${link.id}`}
                link={link}
                categoryName={categoryNameMap.get(link.category_id)}
                variant="card"
              />
            ))}
          </div>
        </section>
      )}

      {/* Full Searchable Directory */}
      <section aria-labelledby="directory-heading" className="px-4 py-8 sm:px-7 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              <span className="text-[var(--accent)]">{PROFILE.promptUser}</span>
              <span className="text-[var(--text-muted)]">:</span>
              <span className="text-[var(--accent-cyan)]">{PROFILE.promptDir}</span>
              <span className="text-[var(--text-muted)]">$ </span>
              <span className="text-[var(--text-primary)]">ls ./destinations</span>
            </p>
            <h2
              id="directory-heading"
              className="mt-1.5 font-mono text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
            >
              Link Directory
            </h2>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Filter links..."
              aria-label="Filter directory links"
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-terminal)] py-2 pl-9 pr-8 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category segmented filter buttons */}
        {categories.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter by category"
            className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategoryId === 'all'}
              onClick={() => setActiveCategoryId('all')}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeCategoryId === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              All ({links.length})
            </button>
            {categories.map((cat) => {
              const count = links.filter((l) => l.category_id === cat.id).length;
              const active = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategoryId(cat.id)}
                  className={`rounded-md border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-terminal)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        )}

        {isFiltering && filteredLinks.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-terminal)] px-4 py-10 text-center">
            <p className="font-mono text-sm text-[var(--text-primary)]">No matching destinations</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Try a different keyword or reset the active category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategoryId('all');
              }}
              className="mt-4 rounded-md border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Reset filters
            </button>
          </div>
        ) : categories.length === 0 && links.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-terminal)] px-4 py-10 text-center">
            <p className="font-mono text-sm text-[var(--text-primary)]">Directory is empty</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              No public categories or links have been published yet.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {visibleCategories.map((category) => {
              const items = filteredLinks.filter((link) => link.category_id === category.id);
              if (searchQuery.trim() && items.length === 0) return null;

              return (
                <div key={category.id} id={`category-${category.slug}`}>
                  <div className="mb-2.5 flex items-baseline justify-between gap-2">
                    <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                      <span className="mr-1.5 text-[var(--accent-cyan)]">~/</span>
                      {category.name}
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      {items.length} {items.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-4 font-mono text-xs text-[var(--text-secondary)]">
                      No links published in {category.name} yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)]">
                      {items.map((link, idx) => (
                        <LinkItem
                          key={link.id}
                          link={link}
                          categoryName={category.name}
                          index={idx}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
