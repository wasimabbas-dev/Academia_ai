import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={user} isOpen={isOpen} setIsOpen={setIsOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar user={user} onLogout={logout} isOpen={isOpen} setIsOpen={setIsOpen} />
        <main className="flex-1 overflow-y-auto bg-ivory-100 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
