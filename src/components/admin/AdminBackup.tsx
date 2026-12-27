import { useRef, useState, type ChangeEvent } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { DirectoryData } from '../../types/database';
import {
  exportDirectoryAsJson,
  formatSavedTimestamp,
  parseBackupFileText,
  STORAGE_KEYS,
} from '../../utils/storage';

interface AdminBackupProps {
  data: DirectoryData;
  onRequestImport: (parsed: DirectoryData, fileName: string) => void;
  onRequestReset: () => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export function AdminBackup({
  data,
  onRequestImport,
  onRequestReset,
  onNotify,
}: AdminBackupProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  const handleExport = () => {
    try {
      exportDirectoryAsJson(data);
      onNotify(
        'success',
        `Exported ${data.links.length} link(s) and ${data.categories.length} category/categories as JSON.`,
      );
    } catch {
      onNotify('error', 'Failed to export backup JSON file.');
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = event.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange.
    event.target.value = '';
    if (!file) return;

    setReading(true);
    try {
      const text = await file.text();
      const validation = parseBackupFileText(text);
      if (!validation.valid || !validation.data) {
        const message = validation.error ?? 'Backup file validation failed.';
        setImportError(message);
        onNotify('error', message);
        return;
      }
      onRequestImport(validation.data, file.name);
    } catch {
      const message = 'Could not read the selected file. Please choose a valid JSON backup.';
      setImportError(message);
      onNotify('error', message);
    } finally {
      setReading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
            Storage Summary
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {STORAGE_KEYS.directory}
          </span>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-xs text-[var(--text-secondary)]">Last local save</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-[var(--text-primary)] sm:text-sm">
              {formatSavedTimestamp(data.updatedAt)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-[var(--text-secondary)]">Stored records</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-[var(--text-primary)] tabular-nums sm:text-sm">
              {data.links.length} links · {data.categories.length} categories
            </dd>
          </div>
          <div>
            <dt className="font-mono text-xs text-[var(--text-secondary)]">Schema version</dt>
            <dd className="mt-1 font-mono text-xs font-medium text-[var(--text-primary)] tabular-nums sm:text-sm">
              v{data.version}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 sm:p-5">
          <div>
            <h4 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
              Export Backup
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Download all categories and links as a portable JSON file for safekeeping or moving
              to another browser.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="mt-5 inline-flex w-fit items-center gap-2 rounded-md bg-[var(--accent)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export JSON
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 sm:p-5">
          <div>
            <h4 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
              Import Backup
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Restore from a previously exported JSON file. Structure, IDs, and URLs are validated
              before replacing your current data.
            </p>
            {importError && (
              <p role="alert" className="mt-2.5 text-xs text-[var(--danger)]">
                {importError}
              </p>
            )}
          </div>
          <div className="mt-5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleFileChange(event)}
              className="sr-only"
              aria-label="Choose JSON backup file"
            />
            <button
              type="button"
              disabled={reading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-fit items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-panel-subtle)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {reading ? 'Validating...' : 'Import JSON'}
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 sm:p-5">
          <div>
            <h4 className="font-mono text-sm font-semibold text-[var(--text-primary)]">
              Reset to Default
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Replace all saved links and categories in this browser with the original starter
              directory. Export a backup first if unsure.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestReset}
            className="mt-5 inline-flex w-fit items-center gap-2 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--danger)] transition-opacity hover:opacity-90 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
}
