'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ActivitySquare, FlaskConical, Settings, LogOut } from 'lucide-react';
import Link from 'next/link';
import { EditProfileDialog } from '@/components/EditProfileDialog';

export default function LaboratoryLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.role !== 'LABORATORY') {
      router.push('/login');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col transition-all duration-300">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <ActivitySquare className="w-6 h-6 text-indigo-600 mr-2" />
          <span className="font-bold text-lg text-slate-900 tracking-tight">Laboratory</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <Link href="/laboratory" className="flex items-center px-3 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl font-medium transition-colors">
            <FlaskConical className="w-5 h-5 mr-3" />
            Lab Tests
          </Link>
          <Link href="#" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium transition-colors">
            <Settings className="w-5 h-5 mr-3" />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-100 flex flex-col gap-2">
          <EditProfileDialog />
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl font-medium transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
