import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toSlug } from '../../lib/slug';
import { validateCategorySlug } from '../../lib/validation';
import type { Category, CategoryInput, LinkRecord } from '../../types/database';

interface AdminCategoriesProps {
  categories: Category[];
  links: LinkRecord[];
  busyId: string | null;
  onCreate: (input: CategoryInput) => Promise<{ error: string | null }>;
  onUpdate: (id: string, input: CategoryInput) => Promise<{ error: string | null }>;
  onMove: (category: Category, direction: 'up' | 'down') => void;
  onRequestDelete: (category: Category, linkCount: number) => void;
}

export function AdminCategories({
  categories,
  links,
  busyId,
  onCreate,
  onUpdate,
  onMove,
  onRequestDelete,
}: AdminCategoriesProps) {
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editOrder, setEditOrder] = useState(0);
  const [editError, setEditError] = useState<string | null>(null);

  const countByCategory = new Map<string, number>();
  links.forEach((link) => {
    countByCategory.set(link.category_id, (countByCategory.get(link.category_id) ?? 0) + 1);
  });

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    setCreateError(null);
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setCreateError('Category name is required.');
      return;
    }

    const candidateSlug = (slugTouched ? newSlug : toSlug(trimmedName)).trim().toLowerCase();
    const slugCheck = validateCategorySlug(candidateSlug);
    if (!slugCheck.valid || !slugCheck.normalized) {
      setCreateError(slugCheck.error ?? 'Invalid category slug.');
      return;
    }

    const maxOrder = categories.reduce((max, c) => Math.max(max, c.sort_order), 0);
    setCreating(true);
    try {
      const result = await onCreate({
        name: trimmedName,
        slug: slugCheck.normalized,
        sort_order: maxOrder + 10,
      });
      if (result.error) {
        setCreateError(result.error);
      } else {
        setNewName('');
        setNewSlug('');
        setSlugTouched(false);
      }
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditSlug(category.slug);
    setEditOrder(category.sort_order);
    setEditError(null);
  };

  const saveEdit = async (categoryId: string) => {
    setEditError(null);
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError('Name is required.');
      return;
    }
    const slugCheck = validateCategorySlug(editSlug);
    if (!slugCheck.valid || !slugCheck.normalized) {
      setEditError(slugCheck.error ?? 'Invalid slug.');
      return;
    }

    const result = await onUpdate(categoryId, {
      name: trimmedName,
      slug: slugCheck.normalized,
      sort_order: Number.isFinite(editOrder) ? editOrder : 0,
    });
    if (result.error) {
      setEditError(result.error);
    } else {
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] p-4"
      >
        <h3 className="font-mono text-xs font-semibold text-[var(--text-primary)]">
          Add Category
        </h3>

        {createError && (
          <p role="alert" className="mt-2.5 text-xs text-[var(--danger)]">
            {createError}
          </p>
        )}

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label
              htmlFor="cat-name"
              className="block font-mono text-xs text-[var(--text-secondary)]"
            >
              Name
            </label>
            <input
              id="cat-name"
              type="text"
              maxLength={80}
              value={newName}
              onChange={(event) => {
                const value = event.target.value;
                setNewName(value);
                if (!slugTouched) setNewSlug(toSlug(value));
              }}
              placeholder="Publications"
              className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cat-slug"
              className="block font-mono text-xs text-[var(--text-secondary)]"
            >
              Slug
            </label>
            <input
              id="cat-slug"
              type="text"
              value={newSlug}
              onChange={(event) => {
                setSlugTouched(true);
                setNewSlug(event.target.value);
              }}
              placeholder="publications"
              className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {creating ? 'Adding...' : 'Add'}
          </button>
        </div>
      </form>

      {categories.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] px-4 py-10 text-center">
          <p className="font-mono text-sm text-[var(--text-primary)]">No categories yet</p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Create a category above before adding links.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)]">
          {categories.map((category, index) => {
            const count = countByCategory.get(category.id) ?? 0;
            const isEditing = editingId === category.id;
            const isBusy = busyId === category.id;

            return (
              <div key={category.id} className="px-4 py-3.5">
                {isEditing ? (
                  <div className="space-y-3">
                    {editError && (
                      <p role="alert" className="text-xs text-[var(--danger)]">
                        {editError}
                      </p>
                    )}
                    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_92px]">
                      <input
                        type="text"
                        aria-label="Category name"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <input
                        type="text"
                        aria-label="Category slug"
                        value={editSlug}
                        onChange={(event) => setEditSlug(event.target.value)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
                      />
                      <input
                        type="number"
                        aria-label="Sort order"
                        value={editOrder}
                        onChange={(event) => setEditOrder(Number(event.target.value))}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-3 py-1.5 font-mono text-sm text-[var(--text-primary)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void saveEdit(category.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          #{category.sort_order}
                        </span>
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {category.name}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          /{category.slug}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          {count} {count === 1 ? 'link' : 'links'}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy || index === 0}
                        onClick={() => onMove(category, 'up')}
                        title="Move up"
                        aria-label={`Move ${category.name} up`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || index === categories.length - 1}
                        onClick={() => onMove(category, 'down')}
                        title="Move down"
                        aria-label={`Move ${category.name} down`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(category)}
                        title="Rename category"
                        aria-label={`Rename ${category.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-40"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onRequestDelete(category, count)}
                        title="Delete category"
                        aria-label={`Delete ${category.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] text-[var(--text-secondary)] hover:border-[var(--danger-border)] hover:text-[var(--danger)] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
