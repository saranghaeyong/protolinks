import { useCallback, useMemo, useState } from 'react';
import { BootSequence } from '../components/BootSequence';
import { CommandInput } from '../components/CommandInput';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Introduction } from '../components/Introduction';
import { LinkList } from '../components/LinkList';
import { TechStack } from '../components/TechStack';
import { TerminalWindow } from '../components/TerminalWindow';
import { useDirectory } from '../hooks/useDirectory';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Theme } from '../hooks/useTheme';
import { STORAGE_KEYS } from '../utils/storage';

interface HomeProps {
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

function shouldShowBootSequence(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(STORAGE_KEYS.bootSeen) !== '1';
  } catch {
    return false;
  }
}

export function Home({ theme, onToggleTheme, onNavigate }: HomeProps) {
  const { categories, links, loading, error, refresh } = useDirectory();
  const isOnline = useOnlineStatus();
  const [showBoot, setShowBoot] = useState<boolean>(shouldShowBootSequence);

  const visibleLinks = useMemo(() => links.filter((link) => link.is_visible), [links]);
  const pinnedCount = useMemo(
    () => visibleLinks.filter((link) => link.is_featured).length,
    [visibleLinks],
  );

  const finishBoot = useCallback(() => {
    setShowBoot(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEYS.bootSeen, '1');
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const navItems = [
    { label: 'Overview', href: '#overview' },
    { label: 'Directory', href: '#destinations' },
    { label: 'Stack', href: '#stack' },
    { label: 'Terminal', href: '#terminal' },
    { label: 'Admin', href: '/admin', onClick: () => onNavigate('/admin') },
  ];

  return (
    <TerminalWindow dockLabel="sarang@linux-mint: ~/workspace">
      <a
        href="#destinations"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--accent)] focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[var(--accent-contrast)]"
      >
        Skip to directory
      </a>

      <Header
        theme={theme}
        onToggleTheme={onToggleTheme}
        statusLabel={isOnline ? 'SYSTEM ONLINE' : 'OFFLINE'}
        isOnline={isOnline}
        workingDir="~/workspace"
        brandHref="/"
        onBrandClick={() => onNavigate('/')}
        navItems={navItems}
      />

      <main>
        {showBoot ? (
          <BootSequence onComplete={finishBoot} />
        ) : (
          <div className="animate-subtle-in">
            <Introduction
              theme={theme}
              isOnline={isOnline}
              totalLinks={visibleLinks.length}
              categoryCount={categories.length}
              pinnedCount={pinnedCount}
            />
            <LinkList
              categories={categories}
              links={visibleLinks}
              loading={loading}
              error={error}
              onRetry={refresh}
            />
            <TechStack />
            <CommandInput
              categories={categories}
              links={visibleLinks}
              onNavigateAdmin={() => onNavigate('/admin')}
            />
          </div>
        )}
      </main>

      <Footer
        categories={categories}
        links={visibleLinks}
        onNavigateAdmin={() => onNavigate('/admin')}
      />
    </TerminalWindow>
  );
}
