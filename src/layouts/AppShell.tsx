import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNav, TABS } from './BottomNav';

const TAB_PATHS: string[] = TABS.map((t) => t.to);

/** Kerangka aplikasi: area konten, bottom navigation, dan latar status bar. */
export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const showNav = TAB_PATHS.includes(pathname);
  return (
    <div className="shell">
      <main className={showNav ? 'page with-nav' : 'page'}>{children}</main>
      {showNav && <BottomNav />}
      <div className="statusbar-backdrop" />
    </div>
  );
}

export function useIsTabRoot() {
  const { pathname } = useLocation();
  return TAB_PATHS.includes(pathname);
}
