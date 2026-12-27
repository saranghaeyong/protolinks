import { useEffect, useState, type FormEvent } from 'react';
import { ICON_OPTIONS } from '../../data/icons';
import { validateLinkUrl } from '../../lib/validation';
import type { Category, LinkInput, LinkRecord } from '../../types/database';
import { IconRenderer } from '../IconRenderer';

interface AdminLinkFormProps {
  categories: Category[];
  editingLink: LinkRecord | null;
  defaultSortOrder: number;
  saving: boolean;
  onSave: (input: LinkInput, editingId?: string) => Promise<{ error: string | null }>;
  onCancel: () => void;
}

export function AdminLinkForm({
  categories,
  editingLink,
  defaultSortOrder,
  saving,
  onSave,
  onCancel,
}: AdminLinkFormProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [icon, setIcon] = useState('globe');
  const [sortOrder, setSortOrder] = useState(defaultSortOrder);
  const [isVisible, setIsVisible] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (editingLink) {
      setTitle(editingLink.title);
      setUrl(editingLink.url);
      setDescription(editingLink.description);
      setCategoryId(editingLink.category_id);
      setIcon(editingLink.icon);
      setSortOrder(editingLink.sort_order);
      setIsVisible(editingLink.is_visible);
      setIsFeatured(editingLink.is_featured);
      setFormError(null);
    } else {
      setTitle('');
      setUrl('');
      setDescription('');
      setCategoryId(categories[0]?.id ?? '');
      setIcon('globe');
      setSortOrder(defaultSortOrder);
      setIsVisible(true);
      setIsFeatured(false);
      setFormError(null);
    }
  }, [editingLink, categories, defaultSortOrder]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Title is required.');
      return;
    }

    const urlCheck = validateLinkUrl(url);
    if (!urlCheck.valid || !urlCheck.normalized) {
      setFormError(urlCheck.error ?? 'Please enter a valid URL.');
      return;
    }

    if (!categoryId) {
      setFormError('Please select a category. Create one first if none exist.');
      return;
    }

    const result = await onSave(
      {
        title: trimmedTitle,
        url: urlCheck.normalized,
        description: description.trim(),
        category_id: categoryId,
        icon,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 0,
        is_visible: isVisible,
        is_featured: isFeatured,
      },
      editingLink?.id,
    );

    if (result.error) {
      setFormError(result.error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-panel-subtle)] p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
          {editingLink ? 'Edit Link' : 'Add Link'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          Cancel
        </button>
      </div>

      {formError && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]"
        >
          {formError}
        </div>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="link-title"
            className="block font-mono text-xs text-[var(--text-secondary)]"
          >
            Title *
          </label>
          <input
            id="link-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Portfolio"
            className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="link-url"
            className="block font-mono text-xs text-[var(--text-secondary)]"
          >
            URL *
          </label>
          <input
            id="link-url"
            type="text"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com or mailto:you@example.com"
            className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="link-description"
            className="block font-mono text-xs text-[var(--text-secondary)]"
          >
            Description
          </label>
          <input
            id="link-description"
            type="text"
            maxLength={400}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short readable summary shown beneath the link title"
            className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="link-category"
            className="block font-mono text-xs text-[var(--text-secondary)]"
          >
            Category *
          </label>
          <select
            id="link-category"
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {categories.length === 0 ? (
              <option value="">No categories available</option>
            ) : (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="grid grid-cols-[1fr_104px] gap-3">
          <div>
            <label
              htmlFor="link-icon"
              className="block font-mono text-xs text-[var(--text-secondary)]"
            >
              Icon
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <span
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--accent)]"
                aria-hidden="true"
              >
                <IconRenderer name={icon} className="h-4 w-4" />
              </span>
              <select
                id="link-icon"
                value={icon}
                onChange={(event) => setIcon(event.target.value)}
                className="min-w-0 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="link-order"
              className="block font-mono text-xs text-[var(--text-secondary)]"
            >
              Order
            </label>
            <input
              id="link-order"
              type="number"
              step={1}
              value={sortOrder}
              onChange={(event) => setSortOrder(Number(event.target.value))}
              className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(event) => setIsVisible(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>Visible on public homepage</span>
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(event) => setIsFeatured(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>Pinned in featured section</span>
        </label>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || categories.length === 0}
          className="rounded-md bg-[var(--accent)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          {saving ? 'Saving...' : editingLink ? 'Save Changes' : 'Save Link'}
        </button>
      </div>
    </form>
  );
}
