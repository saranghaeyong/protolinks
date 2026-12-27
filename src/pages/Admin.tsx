import { useEffect } from 'react';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { TerminalWindow } from '../components/TerminalWindow';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { useDirectory } from '../hooks/useDirectory';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Theme } from '../hooks/useTheme';

interface AdminProps {
  theme: Theme;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

export function Admin({ theme, onToggleTheme, onNavigate }: AdminProps) {
  const { data, error, hasLegacyCustomData, persist, resetDefaults, dismissLegacyNotice } =
    useDirectory();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Admin Console — SARANG.SYS';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const navItems = [
    { label: 'Public Site', href: '/', onClick: () => onNavigate('/') },
    { label: 'Admin', href: '/admin', onClick: () => onNavigate('/admin') },
  ];

  return (
    <TerminalWindow maxWidthClass="max-w-[1180px]" dockLabel="sarang@linux-mint: ~/workspace/admin">
      <Header
        theme={theme}
        onToggleTheme={onToggleTheme}
        statusLabel={isOnline ? 'LOCAL ADMIN' : 'OFFLINE'}
        isOnline={isOnline}
        workingDir="~/workspace/admin"
        brandHref="/"
        onBrandClick={() => onNavigate('/')}
        navItems={navItems}
      />

      <main>
        <AdminDashboard
          data={data}
          storageError={error}
          hasLegacyCustomData={hasLegacyCustomData}
          onPersist={persist}
          onResetDefaults={resetDefaults}
          onDismissLegacyNotice={dismissLegacyNotice}
          onGoHome={() => onNavigate('/')}
        />
      </main>

      <Footer />
    </TerminalWindow>
  );
}
