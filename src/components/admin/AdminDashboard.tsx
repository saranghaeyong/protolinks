import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Info, Plus, Search } from 'lucide-react';
import type {
  Category,
  CategoryInput,
  DirectoryData,
  LinkInput,
  LinkRecord,
} from '../../types/database';
import { formatSavedTimestamp, generateId } from '../../utils/storage';
import { ConfirmModal } from '../ConfirmModal';
import { AdminBackup } from './AdminBackup';
import { AdminCategories } from './AdminCategories';
import { AdminLinkForm } from './AdminLinkForm';
import { AdminLinkList } from './AdminLinkList';

interface AdminDashboardProps {
  data: DirectoryData;
  storageError: string | null;
  hasLegacyCustomData: boolean;
  onPersist: (next: DirectoryData) => { ok: boolean; error?: string };
  onResetDefaults: () => { ok: boolean; error?: string };
  onDismissLegacyNotice: () => void;
  onGoHome: () => void;
}

type AdminTab = 'links' | 'categories' | 'backup';

interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

type PendingModal =
  | { kind: 'delete-link'; record: LinkRecord }
  | { kind: 'delete-category'; record: Category; linkCount: number }
  | { kind: 'import-backup'; payload: DirectoryData; fileName: string }
  | { kind: 'reset-defaults' };

export function AdminDashboard({
  data,
  storageError,
  hasLegacyCustomData,
  onPersist,
  onResetDefaults,
  onDismissLegacyNotice,
  onGoHome,
}: AdminDashboardProps) {
  const { categories, links, updatedAt } = data;
  const [tab, setTab] = useState<AdminTab>('links');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkRecord | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingModal, setPendingModal] = useState<PendingModal | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredLinks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return links.filter((link) => {
      if (categoryFilter !== 'all' && link.category_id !== categoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        link.title.toLowerCase().includes(query) ||
        link.url.toLowerCase().includes(query) ||
        link.description.toLowerCase().includes(query)
      );
    });
  }, [links, searchQuery, categoryFilter]);

  const visibleCount = useMemo(() => links.filter((l) => l.is_visible).length, [links]);
  const featuredCount = useMemo(() => links.filter((l) => l.is_featured).length, [links]);

  const nextLinkSortOrder = useMemo(() => {
    const scope =
      categoryFilter === 'all'
        ? links
        : links.filter((link) => link.category_id === categoryFilter);
    return scope.reduce((max, item) => Math.max(max, item.sort_order), 0) + 10;
  }, [links, categoryFilter]);

  const saveLinks = (nextLinks: LinkRecord[], successMessage: string) => {
    const result = onPersist({ ...data, links: nextLinks });
    if (!result.ok) {
      const errorMsg = result.error ?? 'Failed to save changes locally.';
      showToast('error', errorMsg);
      return { error: errorMsg };
    }
    showToast('success', successMessage);
    return { error: null };
  };

  const saveCategories = (nextCategories: Category[], successMessage: string) => {
    const result = onPersist({ ...data, categories: nextCategories });
    if (!result.ok) {
      const errorMsg = result.error ?? 'Failed to save categories locally.';
      showToast('error', errorMsg);
      return { error: errorMsg };
    }
    showToast('success', successMessage);
    return { error: null };
  };

  const handleSaveLink = async (input: LinkInput, editingId?: string) => {
    const now = new Date().toISOString();
    let res: { error: string | null };

    if (editingId) {
      const nextLinks = links.map((link) =>
        link.id === editingId ? { ...link, ...input, updated_at: now } : link,
      );
      res = saveLinks(nextLinks, `Updated "${input.title}".`);
    } else {
      const created: LinkRecord = {
        id: generateId('link'),
        ...input,
        created_at: now,
        updated_at: now,
      };
      res = saveLinks([...links, created], `Added "${input.title}".`);
    }

    if (!res.error) {
      setFormOpen(false);
      setEditingLink(null);
    }
    return res;
  };

  const handleToggleVisible = (link: LinkRecord) => {
    const now = new Date().toISOString();
    const nextLinks = links.map((item) =>
      item.id === link.id ? { ...item, is_visible: !item.is_visible, updated_at: now } : item,
    );
    saveLinks(nextLinks, link.is_visible ? `Hidden "${link.title}".` : `Shown "${link.title}".`);
  };

  const handleToggleFeatured = (link: LinkRecord) => {
    const now = new Date().toISOString();
    const nextLinks = links.map((item) =>
      item.id === link.id ? { ...item, is_featured: !item.is_featured, updated_at: now } : item,
    );
    saveLinks(
      nextLinks,
      link.is_featured ? `Unpinned "${link.title}".` : `Pinned "${link.title}" to featured.`,
    );
  };

  const handleMoveLink = (link: LinkRecord, direction: 'up' | 'down') => {
    const idx = filteredLinks.findIndex((item) => item.id === link.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= filteredLinks.length) return;

    const neighbor = filteredLinks[swapIdx];
    const nextOrderA =
      link.sort_order === neighbor.sort_order
        ? direction === 'up'
          ? neighbor.sort_order - 1
          : neighbor.sort_order + 1
        : neighbor.sort_order;
    const nextOrderB = link.sort_order;
    const now = new Date().toISOString();

    const nextLinks = links.map((item) => {
      if (item.id === link.id) return { ...item, sort_order: nextOrderA, updated_at: now };
      if (item.id === neighbor.id) return { ...item, sort_order: nextOrderB, updated_at: now };
      return item;
    });
    saveLinks(nextLinks, `Reordered "${link.title}".`);
  };

  const handleCreateCategory = async (input: CategoryInput) => {
    if (categories.some((cat) => cat.slug === input.slug)) {
      const message = `A category with slug "${input.slug}" already exists.`;
      showToast('error', message);
      return { error: message };
    }
    const created: Category = {
      id: generateId('cat'),
      name: input.name,
      slug: input.slug,
      sort_order: input.sort_order,
      created_at: new Date().toISOString(),
    };
    return saveCategories([...categories, created], `Created category "${input.name}".`);
  };

  const handleUpdateCategory = async (id: string, input: CategoryInput) => {
    if (categories.some((cat) => cat.slug === input.slug && cat.id !== id)) {
      const message = `Another category already uses slug "${input.slug}".`;
      showToast('error', message);
      return { error: message };
    }
    const nextCategories = categories.map((cat) =>
      cat.id === id ? { ...cat, ...input } : cat,
    );
    return saveCategories(nextCategories, `Updated category "${input.name}".`);
  };

  const handleMoveCategory = (category: Category, direction: 'up' | 'down') => {
    const idx = categories.findIndex((c) => c.id === category.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= categories.length) return;

    const neighbor = categories[swapIdx];
    const nextOrderA =
      category.sort_order === neighbor.sort_order
        ? direction === 'up'
          ? neighbor.sort_order - 1
          : neighbor.sort_order + 1
        : neighbor.sort_order;
    const nextOrderB = category.sort_order;

    const nextCategories = categories.map((item) => {
      if (item.id === category.id) return { ...item, sort_order: nextOrderA };
      if (item.id === neighbor.id) return { ...item, sort_order: nextOrderB };
      return item;
    });
    saveCategories(nextCategories, `Reordered "${category.name}".`);
  };

  const handleConfirmModal = () => {
    if (!pendingModal) return;

    switch (pendingModal.kind) {
      case 'delete-link': {
        const nextLinks = links.filter((item) => item.id !== pendingModal.record.id);
        saveLinks(nextLinks, `Deleted "${pendingModal.record.title}".`);
        if (editingLink?.id === pendingModal.record.id) {
          setEditingLink(null);
          setFormOpen(false);
        }
        break;
      }

      case 'delete-category': {
        if (pendingModal.linkCount === 0) {
          const nextCategories = categories.filter((c) => c.id !== pendingModal.record.id);
          saveCategories(nextCategories, `Deleted category "${pendingModal.record.name}".`);
          if (categoryFilter === pendingModal.record.id) {
            setCategoryFilter('all');
          }
        }
        break;
      }

      case 'import-backup': {
        const result = onPersist(pendingModal.payload);
        if (result.ok) {
          showToast(
            'success',
            `Restored ${pendingModal.payload.links.length} link(s) and ${pendingModal.payload.categories.length} category/categories from "${pendingModal.fileName}".`,
          );
          setCategoryFilter('all');
          setEditingLink(null);
          setFormOpen(false);
        } else {
          showToast('error', result.error ?? 'Failed to save imported backup.');
        }
        break;
      }

      case 'reset-defaults': {
        const result = onResetDefaults();
        if (result.ok) {
          showToast('success', 'Directory reset to original starter links.');
          setCategoryFilter('all');
          setSearchQuery('');
          setEditingLink(null);
          setFormOpen(false);
        } else {
          showToast('error', result.error ?? 'Failed to reset directory.');
        }
        break;
      }
    }

    setPendingModal(null);
  };

  const modalTitle =
    pendingModal?.kind === 'delete-link'
      ? `Delete "${pendingModal.record.title}"?`
      : pendingModal?.kind === 'delete-category'
        ? `Delete category "${pendingModal.record.name}"?`
        : pendingModal?.kind === 'import-backup'
          ? 'Replace current directory with backup?'
          : 'Reset directory to starter defaults?';

  const modalDescription =
    pendingModal?.kind === 'delete-link'
      ? 'This removes the link from this browser immediately. Export a JSON backup first if you want a copy.'
      : pendingModal?.kind === 'delete-category'
        ? pendingModal.linkCount > 0
          ? `This category currently holds ${pendingModal.linkCount} link(s). Move or delete those links first before deleting the category.`
          : 'This removes the empty category from this browser.'
        : pendingModal?.kind === 'import-backup'
          ? `Import "${pendingModal.fileName}" containing ${pendingModal.payload.categories.length} categories and ${pendingModal.payload.links.length} links? Your current saved links in this browser will be replaced.`
          : 'This replaces all links and categories saved in this browser with the original starter dataset. Your current custom links will be lost unless you exported a JSON backup.';

  const modalConfirmLabel =
    pendingModal?.kind === 'delete-category' && pendingModal.linkCount > 0
      ? 'Understood'
      : pendingModal?.kind === 'import-backup'
        ? 'Replace Data'
        : pendingModal?.kind === 'reset-defaults'
          ? 'Reset Defaults'
          : 'Delete';

  const modalDestructive =
    pendingModal?.kind === 'delete-link' ||
    pendingModal?.kind === 'reset-defaults' ||
    (pendingModal?.kind === 'delete-category' && pendingModal.linkCount === 0);

  return (
    <div className="divide-y divide-[var(--border-subtle)]">
      <section className="px-4 py-7 sm:px-7 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              <span className="text-[var(--accent)]">sarang@linux-mint</span>
              <span className="text-[var(--text-muted)]">:</span>
              <span className="text-[var(--accent-cyan)]">~/workspace/admin</span>
              <span className="text-[var(--text-muted)]">$ </span>
              <span className="text-[var(--text-primary)]">manage --local</span>
            </p>
            <h1 className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Local Directory Manager
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
              Last saved: {formatSavedTimestamp(updatedAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-terminal)] px-3.5 py-2 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap"
          >
            View Public Site
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          role="note"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-[var(--warning-border)] bg-[var(--warning-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--warning)]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <span className="font-mono font-semibold">Local admin mode (no backend):</span>{' '}
            Changes are saved strictly in this browser&apos;s <code className="font-mono">localStorage</code>{' '}
            and do not sync automatically across devices or browsers. This mode has no server-side
            authentication and is intended for personal management on a trusted device—not for
            storing private secrets. Use <strong className="font-semibold">Backup &amp; Restore</strong>{' '}
            to export and move your links as JSON.
          </div>
        </div>

        {hasLegacyCustomData && (
          <div
            role="note"
            className="mt-4 flex flex-col gap-3 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--text-primary)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <span className="font-mono font-semibold text-[var(--accent)]">
                Older demo links detected:
              </span>{' '}
              Your custom links from earlier storage were preserved. You can keep them or switch to
              the new 5 default links (a confirmation dialog will appear before replacing data).
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingModal({ kind: 'reset-defaults' })}
                className="rounded-md bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
              >
                Load 5 defaults
              </button>
              <button
                type="button"
                onClick={onDismissLegacyNotice}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-panel)] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                Keep mine
              </button>
            </div>
          </div>
        )}

        {storageError && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs text-[var(--danger)]"
          >
            {storageError}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">Total Links</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {links.length}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">Categories</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-cyan)] tabular-nums">
              {categories.length}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">Visible</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent)] tabular-nums">
              {visibleCount}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-4 py-3.5">
            <p className="font-mono text-[11px] text-[var(--text-secondary)]">Pinned</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {featuredCount}
            </p>
          </div>
        </div>

        {toast && (
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`mt-5 rounded-md border px-3.5 py-2.5 text-xs ${
              toast.type === 'success'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)]'
            }`}
          >
            {toast.text}
          </div>
        )}
      </section>

      <section className="px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Management sections"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'links'}
              onClick={() => setTab('links')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'links'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Links
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'categories'}
              onClick={() => setTab('categories')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'categories'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Categories
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'backup'}
              onClick={() => setTab('backup')}
              className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                tab === 'backup'
                  ? 'bg-[var(--bg-panel)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Backup &amp; Restore
            </button>
          </div>

          {tab === 'links' && (
            <button
              type="button"
              onClick={() => {
                setEditingLink(null);
                setFormOpen(true);
              }}
              className="inline-flex w-fit items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Link
            </button>
          )}
        </div>

        {tab === 'links' ? (
          <div className="mt-6 space-y-5">
            {formOpen && (
              <AdminLinkForm
                categories={categories}
                editingLink={editingLink}
                defaultSortOrder={nextLinkSortOrder}
                saving={false}
                onSave={handleSaveLink}
                onCancel={() => {
                  setFormOpen(false);
                  setEditingLink(null);
                }}
              />
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  aria-label="Search links"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, URL, or description..."
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:w-52"
              >
                <option value="all">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <AdminLinkList
              links={filteredLinks}
              categories={categories}
              busyId={null}
              onEdit={(link) => {
                setEditingLink(link);
                setFormOpen(true);
              }}
              onToggleVisible={handleToggleVisible}
              onToggleFeatured={handleToggleFeatured}
              onMove={handleMoveLink}
              onDelete={(link) => setPendingModal({ kind: 'delete-link', record: link })}
            />
          </div>
        ) : tab === 'categories' ? (
          <div className="mt-6">
            <AdminCategories
              categories={categories}
              links={links}
              busyId={null}
              onCreate={handleCreateCategory}
              onUpdate={handleUpdateCategory}
              onMove={handleMoveCategory}
              onRequestDelete={(category, linkCount) =>
                setPendingModal({ kind: 'delete-category', record: category, linkCount })
              }
            />
          </div>
        ) : (
          <div className="mt-6">
            <AdminBackup
              data={data}
              onRequestImport={(payload, fileName) =>
                setPendingModal({ kind: 'import-backup', payload, fileName })
              }
              onRequestReset={() => setPendingModal({ kind: 'reset-defaults' })}
              onNotify={showToast}
            />
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(pendingModal)}
        title={modalTitle}
        description={modalDescription}
        confirmLabel={modalConfirmLabel}
        destructive={modalDestructive}
        onConfirm={handleConfirmModal}
        onCancel={() => setPendingModal(null)}
      />
    </div>
  );
}
