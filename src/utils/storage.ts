import { ALLOWED_ICON_SET } from '../data/icons';
import { createDefaultDirectory, STORAGE_SCHEMA_VERSION } from '../data/defaultLinks';
import { toSlug } from '../lib/slug';
import { validateCategorySlug, validateLinkUrl } from '../lib/validation';
import type { Category, DirectoryData, LinkRecord } from '../types/database';

export const STORAGE_KEYS = {
  directory: 'sarang-sys:directory:v2',
  legacyDirectoryV1: 'sarang-sys:directory:v1',
  legacyNoticeDismissed: 'sarang-sys:v1-migration-dismissed',
  theme: 'sarang-sys-theme',
  bootSeen: 'sarang-sys-boot-seen',
} as const;

export const DIRECTORY_UPDATED_EVENT = 'sarang-sys:directory-updated';

const MAX_CATEGORIES = 100;
const MAX_LINKS = 500;
const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB

const OLD_DEMO_LINK_IDS = new Set([
  'link-portfolio',
  'link-resume',
  'link-github',
  'link-certificates',
  'link-academic',
  'link-software-project',
  'link-ml-project',
  'link-creative-site',
  'link-linkedin',
  'link-email',
]);

export interface StorageResult<T> {
  ok: boolean;
  data: T;
  error?: string;
  hasLegacyCustomData?: boolean;
}

export interface BackupValidationResult {
  valid: boolean;
  data?: DirectoryData;
  error?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return a.created_at.localeCompare(b.created_at);
  });
}

function sortLinks(links: LinkRecord[]): LinkRecord[] {
  return [...links].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return a.created_at.localeCompare(b.created_at);
  });
}

function sanitizeIsoTimestamp(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? fallback : new Date(parsed).toISOString();
}

export function isOldDemoPlaceholderLink(link: LinkRecord): boolean {
  const lowerUrl = link.url.toLowerCase();
  const isExamplePlaceholder =
    lowerUrl.includes('example.com/replace-with-') ||
    lowerUrl.includes('replace-with-your-email@example.com');
  const isBracketPlaceholder = /\[placeholder\]/i.test(link.title);
  const isUneditedLegacyPortfolio =
    link.id === 'link-portfolio' && lowerUrl === 'https://sarangrn.vercel.app/';

  return isExamplePlaceholder || isBracketPlaceholder || isUneditedLegacyPortfolio;
}

function isPureLegacyDemoDirectory(data: DirectoryData): boolean {
  if (data.links.length === 0) return false;
  return data.links.every(
    (link) => OLD_DEMO_LINK_IDS.has(link.id) && isOldDemoPlaceholderLink(link),
  );
}

function hasLegacyPlaceholderEntries(data: DirectoryData): boolean {
  return data.links.some((link) => isOldDemoPlaceholderLink(link));
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Strictly validates an untrusted JSON payload (from localStorage or uploaded backup).
 * Rejects malformed structures, duplicate IDs/slugs, unsafe URLs, and oversized datasets.
 */
export function validateDirectoryPayload(raw: unknown): BackupValidationResult {
  if (!isPlainObject(raw)) {
    return { valid: false, error: 'Backup must be a JSON object.' };
  }

  if (!Array.isArray(raw.categories) || !Array.isArray(raw.links)) {
    return {
      valid: false,
      error: 'Backup JSON must include "categories" and "links" arrays.',
    };
  }

  if (raw.categories.length > MAX_CATEGORIES) {
    return { valid: false, error: `Backup exceeds maximum of ${MAX_CATEGORIES} categories.` };
  }

  if (raw.links.length > MAX_LINKS) {
    return { valid: false, error: `Backup exceeds maximum of ${MAX_LINKS} links.` };
  }

  const now = new Date().toISOString();
  const seenCategoryIds = new Set<string>();
  const seenCategorySlugs = new Set<string>();
  const cleanCategories: Category[] = [];

  for (let i = 0; i < raw.categories.length; i += 1) {
    const item = raw.categories[i];
    if (!isPlainObject(item)) {
      return { valid: false, error: `Category entry #${i + 1} is invalid.` };
    }

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const rawSlug =
      typeof item.slug === 'string' && item.slug.trim() ? item.slug.trim() : toSlug(name);
    const slugCheck = validateCategorySlug(rawSlug);
    const sortOrder =
      typeof item.sort_order === 'number' && Number.isFinite(item.sort_order)
        ? Math.round(item.sort_order)
        : (i + 1) * 10;

    if (!id || id.length > 80) {
      return { valid: false, error: `Category #${i + 1} is missing a valid id.` };
    }
    if (!name || name.length > 80) {
      return { valid: false, error: `Category #${i + 1} must have a name (1–80 characters).` };
    }
    if (!slugCheck.valid || !slugCheck.normalized) {
      return {
        valid: false,
        error: `Category "${name}" has an invalid slug: ${slugCheck.error ?? 'invalid format'}`,
      };
    }
    if (seenCategoryIds.has(id)) {
      return { valid: false, error: `Duplicate category id detected: "${id}".` };
    }
    if (seenCategorySlugs.has(slugCheck.normalized)) {
      return {
        valid: false,
        error: `Duplicate category slug detected: "${slugCheck.normalized}".`,
      };
    }

    seenCategoryIds.add(id);
    seenCategorySlugs.add(slugCheck.normalized);
    cleanCategories.push({
      id,
      name,
      slug: slugCheck.normalized,
      sort_order: sortOrder,
      created_at: sanitizeIsoTimestamp(item.created_at, now),
    });
  }

  const seenLinkIds = new Set<string>();
  const cleanLinks: LinkRecord[] = [];

  for (let i = 0; i < raw.links.length; i += 1) {
    const item = raw.links[i];
    if (!isPlainObject(item)) {
      return { valid: false, error: `Link entry #${i + 1} is invalid.` };
    }

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    const rawUrl = typeof item.url === 'string' ? item.url.trim() : '';
    const urlCheck = validateLinkUrl(rawUrl);
    const description =
      typeof item.description === 'string' ? item.description.trim().slice(0, 400) : '';
    const categoryId = typeof item.category_id === 'string' ? item.category_id.trim() : '';
    const rawIcon = typeof item.icon === 'string' ? item.icon.trim().toLowerCase() : 'globe';
    const icon = ALLOWED_ICON_SET.has(rawIcon) ? rawIcon : 'globe';
    const sortOrder =
      typeof item.sort_order === 'number' && Number.isFinite(item.sort_order)
        ? Math.round(item.sort_order)
        : (i + 1) * 10;
    const isVisible = typeof item.is_visible === 'boolean' ? item.is_visible : true;
    const isFeatured = typeof item.is_featured === 'boolean' ? item.is_featured : false;

    if (!id || id.length > 80) {
      return { valid: false, error: `Link #${i + 1} is missing a valid id.` };
    }
    if (!title || title.length > 120) {
      return { valid: false, error: `Link #${i + 1} must have a title (1–120 characters).` };
    }
    if (!urlCheck.valid || !urlCheck.normalized) {
      return {
        valid: false,
        error: `Link "${title}" has an invalid URL: ${urlCheck.error ?? 'unsupported scheme'}`,
      };
    }
    if (!categoryId || !seenCategoryIds.has(categoryId)) {
      return {
        valid: false,
        error: `Link "${title}" references an unknown category_id ("${categoryId || 'empty'}").`,
      };
    }
    if (seenLinkIds.has(id)) {
      return { valid: false, error: `Duplicate link id detected: "${id}".` };
    }

    seenLinkIds.add(id);
    const createdAt = sanitizeIsoTimestamp(item.created_at, now);
    cleanLinks.push({
      id,
      title,
      url: urlCheck.normalized,
      description,
      category_id: categoryId,
      icon,
      sort_order: sortOrder,
      is_visible: isVisible,
      is_featured: isFeatured,
      created_at: createdAt,
      updated_at: sanitizeIsoTimestamp(item.updated_at, createdAt),
    });
  }

  return {
    valid: true,
    data: {
      version: STORAGE_SCHEMA_VERSION,
      updatedAt: sanitizeIsoTimestamp(raw.updatedAt, now),
      categories: sortCategories(cleanCategories),
      links: sortLinks(cleanLinks),
    },
  };
}

function isNoticeDismissed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.legacyNoticeDismissed) === '1';
  } catch {
    return false;
  }
}

export function dismissLegacyDemoNotice(): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.legacyNoticeDismissed, '1');
  } catch {
    // Ignore storage write errors
  }
}

export function loadDirectory(): StorageResult<DirectoryData> {
  if (typeof window === 'undefined') {
    return { ok: true, data: createDefaultDirectory() };
  }

  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEYS.directory);
    if (currentRaw) {
      const parsed: unknown = JSON.parse(currentRaw);
      const validation = validateDirectoryPayload(parsed);
      if (!validation.valid || !validation.data) {
        return {
          ok: false,
          data: createDefaultDirectory(),
          error: `Saved directory data could not be read (${validation.error ?? 'corrupted format'}). Showing default links without overwriting your browser storage.`,
        };
      }

      const showNotice = !isNoticeDismissed() && hasLegacyPlaceholderEntries(validation.data);
      return { ok: true, data: validation.data, hasLegacyCustomData: showNotice };
    }

    // One-time migration from v1 storage:
    // - If v1 contains ONLY untouched old demo placeholder links, replace cleanly with the 5 new defaults.
    // - If v1 contains ANY user-created/edited links, preserve them in v2 and surface a non-destructive prompt in /admin.
    const legacyRaw = window.localStorage.getItem(STORAGE_KEYS.legacyDirectoryV1);
    if (legacyRaw) {
      try {
        const parsedLegacy: unknown = JSON.parse(legacyRaw);
        const legacyValidation = validateDirectoryPayload(parsedLegacy);
        if (legacyValidation.valid && legacyValidation.data) {
          if (isPureLegacyDemoDirectory(legacyValidation.data)) {
            const freshDefaults = createDefaultDirectory();
            window.localStorage.setItem(STORAGE_KEYS.directory, JSON.stringify(freshDefaults));
            return { ok: true, data: freshDefaults, hasLegacyCustomData: false };
          }

          const preservedData: DirectoryData = {
            ...legacyValidation.data,
            version: STORAGE_SCHEMA_VERSION,
          };
          window.localStorage.setItem(STORAGE_KEYS.directory, JSON.stringify(preservedData));
          const showNotice =
            !isNoticeDismissed() && hasLegacyPlaceholderEntries(preservedData);
          return { ok: true, data: preservedData, hasLegacyCustomData: showNotice };
        }
      } catch {
        // Malformed legacy entry — fall through to fresh defaults without erasing v1 key
      }
    }

    // First visit: initialize the 5 default links once and save them.
    const defaults = createDefaultDirectory();
    try {
      window.localStorage.setItem(STORAGE_KEYS.directory, JSON.stringify(defaults));
    } catch {
      return {
        ok: false,
        data: defaults,
        error: 'Browser storage is unavailable. Changes will not persist after refresh.',
      };
    }
    return { ok: true, data: defaults, hasLegacyCustomData: false };
  } catch (err) {
    return {
      ok: false,
      data: createDefaultDirectory(),
      error:
        err instanceof Error
          ? `Unable to access browser storage: ${err.message}`
          : 'Unable to access browser storage.',
    };
  }
}

export function saveDirectory(next: DirectoryData): StorageResult<DirectoryData> {
  const payload: DirectoryData = {
    version: STORAGE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    categories: sortCategories(next.categories),
    links: sortLinks(next.links),
  };

  if (typeof window === 'undefined') {
    return { ok: true, data: payload };
  }

  try {
    window.localStorage.setItem(STORAGE_KEYS.directory, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(DIRECTORY_UPDATED_EVENT));
    return { ok: true, data: payload };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Storage quota exceeded or browser storage blocked.';
    return { ok: false, data: payload, error: `Failed to save changes locally: ${message}` };
  }
}

export function resetDirectoryToDefaults(): StorageResult<DirectoryData> {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.legacyNoticeDismissed);
  } catch {
    // Ignore storage access errors
  }
  return saveDirectory(createDefaultDirectory());
}

export function parseBackupFileText(rawText: string): BackupValidationResult {
  if (!rawText || !rawText.trim()) {
    return { valid: false, error: 'The selected file is empty.' };
  }
  if (rawText.length > MAX_BACKUP_BYTES) {
    return { valid: false, error: 'Backup file exceeds the 2 MB size limit.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Please select a valid SARANG.SYS backup.' };
  }

  return validateDirectoryPayload(parsed);
}

export function exportDirectoryAsJson(data: DirectoryData): void {
  const exportPayload: DirectoryData = {
    version: STORAGE_SCHEMA_VERSION,
    updatedAt: data.updatedAt,
    categories: sortCategories(data.categories),
    links: sortLinks(data.links),
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `sarang-sys-backup-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function formatSavedTimestamp(iso: string | null): string {
  if (!iso) return 'Not saved yet';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
