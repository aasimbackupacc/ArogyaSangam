'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PatientSidebar } from './patient-sidebar';
import { Menu, Search, Bell, Calendar } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import MobileBottomNav from './MobileBottomNav';

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [patientUser, setPatientUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
    } else {
      const user = JSON.parse(userStr);
      if (user.role !== 'PATIENT') {
        router.push('/login');
      } else {
        setPatientUser(user);
        setLoading(false);
      }
    }
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  const patientName = patientUser?.name || 'Patient';

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50 dark:bg-slate-950 relative">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-950/60 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none md:pointer-events-auto'} transition-transform duration-300 md:relative md:translate-x-0`}>
        <PatientSidebar onClose={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-dvh">
        {/* Top Header Bar matching Super Admin */}
        <header className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-white dark:bg-[#0b1121] border-b border-slate-200 dark:border-slate-800 z-30 shadow-sm shrink-0 transition-colors">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button 
              onClick={() => setSidebarOpen(true)} 
              aria-label="Open menu"
              className="p-2.5 -ml-2 text-slate-600 dark:text-slate-300 focus:outline-none md:hidden hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg shrink-0"
            >
              <Menu className="h-6 w-6" />
            </button>
            <span className="md:hidden font-black text-sm text-emerald-700 dark:text-emerald-400 truncate">Patient Portal</span>
            <div className="hidden md:flex relative max-w-md w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search appointments, prescriptions, doctors..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-5 shrink-0">
            {/* Calendar Date Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            <button aria-label="Notifications" className="p-2.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 relative rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>

            {/* Patient Profile Badge */}
            <div className="flex items-center gap-2.5 pl-2 sm:pl-4 border-l border-slate-200 dark:border-slate-800">
              <div className="text-right hidden sm:block">
                <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-white leading-tight">
                  {patientName}
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider">
                  Patient
                </div>
              </div>
              <div className="h-9 w-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-emerald-500/20 shrink-0">
                {patientName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 lg:p-8 pb-24 md:pb-8 bg-slate-50 dark:bg-slate-950 transition-colors">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
