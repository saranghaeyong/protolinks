import { useCallback, useEffect, useState } from 'react';
import type { Category, DirectoryData, LinkRecord } from '../types/database';
import {
  DIRECTORY_UPDATED_EVENT,
  dismissLegacyDemoNotice,
  loadDirectory,
  resetDirectoryToDefaults,
  saveDirectory,
  STORAGE_KEYS,
} from '../utils/storage';

export interface DirectoryHookState {
  data: DirectoryData;
  categories: Category[];
  links: LinkRecord[];
  updatedAt: string;
  loading: boolean;
  error: string | null;
  hasLegacyCustomData: boolean;
  refresh: () => void;
  persist: (next: DirectoryData) => { ok: boolean; error?: string };
  resetDefaults: () => { ok: boolean; error?: string };
  dismissLegacyNotice: () => void;
}

export function useDirectory(): DirectoryHookState {
  const [state, setState] = useState<{
    data: DirectoryData;
    error: string | null;
    loading: boolean;
    hasLegacyCustomData: boolean;
  }>(() => {
    const initial = loadDirectory();
    return {
      data: initial.data,
      error: initial.ok ? null : (initial.error ?? null),
      loading: false,
      hasLegacyCustomData: Boolean(initial.hasLegacyCustomData),
    };
  });

  const refresh = useCallback(() => {
    const result = loadDirectory();
    setState({
      data: result.data,
      error: result.ok ? null : (result.error ?? null),
      loading: false,
      hasLegacyCustomData: Boolean(result.hasLegacyCustomData),
    });
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.directory || event.key === null) {
        refresh();
      }
    };
    const handleCustomUpdate = () => {
      refresh();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(DIRECTORY_UPDATED_EVENT, handleCustomUpdate);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(DIRECTORY_UPDATED_EVENT, handleCustomUpdate);
    };
  }, [refresh]);

  const persist = useCallback((next: DirectoryData) => {
    const result = saveDirectory(next);
    setState((prev) => ({
      data: result.data,
      error: result.ok ? null : (result.error ?? null),
      loading: false,
      hasLegacyCustomData: prev.hasLegacyCustomData,
    }));
    return { ok: result.ok, error: result.error };
  }, []);

  const resetDefaults = useCallback(() => {
    const result = resetDirectoryToDefaults();
    setState({
      data: result.data,
      error: result.ok ? null : (result.error ?? null),
      loading: false,
      hasLegacyCustomData: false,
    });
    return { ok: result.ok, error: result.error };
  }, []);

  const dismissLegacyNotice = useCallback(() => {
    dismissLegacyDemoNotice();
    setState((prev) => ({ ...prev, hasLegacyCustomData: false }));
  }, []);

  return {
    data: state.data,
    categories: state.data.categories,
    links: state.data.links,
    updatedAt: state.data.updatedAt,
    loading: state.loading,
    error: state.error,
    hasLegacyCustomData: state.hasLegacyCustomData,
    refresh,
    persist,
    resetDefaults,
    dismissLegacyNotice,
  };
}
