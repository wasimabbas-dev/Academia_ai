import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const { user, logout } = useAuth();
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
          </main>
        </div>
      </div>
    </>
  );
}
