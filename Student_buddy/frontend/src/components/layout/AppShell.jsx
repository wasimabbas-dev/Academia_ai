import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <div className="flex h-dvh min-h-[560px] overflow-hidden bg-slate-50">
        <Sidebar user={user} isOpen={isOpen} setIsOpen={setIsOpen} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar user={user} onLogout={logout} isOpen={isOpen} setIsOpen={setIsOpen} />
          <main className="min-h-0 flex-1 overflow-y-auto bg-slate-50">
            <div className="h-full min-h-full animate-fade-in">
              <Outlet />
            </div>
            {location.pathname !== '/ask' && <footer className="flex flex-col gap-1 border-t border-border bg-white/70 px-5 py-3 text-[11px] text-mute sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span>Academia AI · Your academic workspace</span>
              <span>Study at your pace. Sources are shown when answers use your PDFs.</span>
            </footer>}
          </main>
        </div>
      </div>
    </>
  );
}
