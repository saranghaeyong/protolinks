const MAILTO_REGEX = /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ValidationResult {
  valid: boolean;
  normalized?: string;
  error?: string;
}

export function validateLinkUrl(raw: string): ValidationResult {
  const value = raw.trim();
  if (!value) {
    return { valid: false, error: 'URL is required.' };
  }

  if (/^(javascript|data|vbscript|file):/i.test(value)) {
    return { valid: false, error: 'Unsafe URL scheme rejected. Use https://, http://, or mailto:.' };
  }

  if (MAILTO_REGEX.test(value)) {
    return { valid: true, normalized: value };
  }

  if (!/^https?:\/\//i.test(value)) {
    return { valid: false, error: 'URL must start with https://, http://, or mailto:.' };
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, error: 'Only http://, https://, and mailto: URLs are allowed.' };
    }
    if (!parsed.hostname || !parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
      return { valid: false, error: 'Please enter a valid domain name.' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, error: 'Invalid URL format.' };
  }
}

export function isSafeHref(raw: string): boolean {
  return validateLinkUrl(raw).valid;
}

export function isMailtoUrl(raw: string): boolean {
  return /^mailto:/i.test(raw.trim());
}

export function formatDisplayHost(raw: string): string {
  const trimmed = raw.trim();
  if (isMailtoUrl(trimmed)) {
    return trimmed.replace(/^mailto:/i, '');
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '');
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const display = `${host}${path}`;
    return display.length > 42 ? `${display.slice(0, 39)}...` : display;
  } catch {
    return trimmed;
  }
}

export function validateCategorySlug(raw: string): ValidationResult {
  const value = raw.trim().toLowerCase();
  if (!value) {
    return { valid: false, error: 'Category slug is required.' };
  }
  if (!SLUG_REGEX.test(value)) {
    return {
      valid: false,
      error: 'Slug may only contain lowercase letters, numbers, and single hyphens.',
    };
  }
  return { valid: true, normalized: value };
}

export function extractErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return fallback;
}
