import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import AIFloatingIcon from './AIFloatingIcon';
import AppFooter from './AppFooter';
import MobileBottomNav from './MobileBottomNav';
import { useLocation } from 'react-router-dom';

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <div className="app-shell flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] overflow-hidden bg-[var(--background)] md:h-dvh">
        <Sidebar user={user} isOpen={isOpen} setIsOpen={setIsOpen} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar user={user} onLogout={logout} />
          <main className="app-main-scroll flex min-h-0 flex-1 flex-col overflow-y-auto bg-[var(--background)]">
            <div className="app-main-content flex min-h-full flex-1 flex-col animate-fade-in">
              <div className="min-h-0 flex-1">
                <Suspense fallback={<div className="page-container text-sm text-mute" role="status">Loading page…</div>}>
                  <Outlet />
                </Suspense>
              </div>
            </div>
          </main>
          {location.pathname === '/' && <AppFooter />}
        </div>
      </div>
      <MobileBottomNav isAdmin={user?.role === 'admin'} />
      <AIFloatingIcon />
    </>
  );
}
