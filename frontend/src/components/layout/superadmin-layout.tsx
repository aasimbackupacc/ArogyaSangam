'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SuperAdminSidebar } from './superadmin-sidebar';
import { Menu, Search, Bell } from 'lucide-react';

export function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
    } else {
      const parsedUser = JSON.parse(userStr);
      if (parsedUser.role !== 'SUPER_ADMIN') {
        router.push('/login');
      } else {
        setUser(parsedUser);
        setLoading(false);
      }
    }
  }, [router]);

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none md:pointer-events-auto'} transition-transform duration-300 md:relative md:translate-x-0`}>
        <SuperAdminSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-dvh">
        {/* Desktop & Mobile Top Header */}
        <header className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-white dark:bg-[#0b1121] border-b border-slate-200 dark:border-slate-800 z-30 shadow-sm shrink-0">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="p-2 -ml-2 text-slate-600 dark:text-slate-300 focus:outline-none md:hidden hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg shrink-0">
              <Menu className="h-6 w-6" />
            </button>
            <span className="md:hidden font-black text-sm text-emerald-700 dark:text-emerald-400 truncate">Super Admin</span>
            <div className="hidden md:flex relative max-w-md w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search hospitals, doctors, patients..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <ThemeToggle />
            <button aria-label="Notifications" className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>
            <div className="flex items-center gap-2 pl-2 sm:pl-4 border-l border-slate-200 dark:border-slate-800">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold text-slate-700 dark:text-white">{user?.name || 'Admin User'}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Super Admin</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 md:p-8 bg-slate-50/50 dark:bg-slate-950">{children}</main>
      </div>
    </div>
  );
}
