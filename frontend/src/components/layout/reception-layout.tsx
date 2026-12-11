'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ReceptionSidebar } from './reception-sidebar';
import { Menu, X } from 'lucide-react';

export function ReceptionLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
    } else {
      const user = JSON.parse(userStr);
      if (user.role !== 'RECEPTIONIST') {
        router.push('/login');
      } else {
        setLoading(false);
      }
    }
  }, [router]);

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none md:pointer-events-auto'} transition-transform duration-300 md:relative md:translate-x-0`}>
        <ReceptionSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-dvh">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between gap-2 px-4 py-3 bg-white border-b border-slate-200 z-30 shrink-0">
          <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600 truncate">Arogya Sangam • Desk</span>
          <button onClick={() => setSidebarOpen(true)} aria-label="Open menu" className="p-2 -mr-2 text-slate-600 focus:outline-none rounded-lg hover:bg-slate-100">
            <Menu className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
