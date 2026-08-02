'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Users, LogOut, Bed, BedDouble, Activity, DollarSign, UserCog, CalendarClock, Stethoscope, Calendar } from 'lucide-react';

export function DoctorSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'My Dashboard', path: '/doctor', icon: Home },
    { name: 'My Schedule', path: '/doctor/schedule', icon: CalendarClock },
    { name: 'My Appointments', path: '/doctor/appointments', icon: Calendar },
    { name: 'OPD Patients', path: '/doctor/opd', icon: Stethoscope },
    { name: 'IPD Patients', path: '/doctor/ipd', icon: Activity },
    { name: 'All Patients', path: '/doctor/patients', icon: Users },
    { name: 'Pharmacies', path: '/doctor/pharmacies', icon: Users },
    { name: 'Laboratories', path: '/doctor/laboratories', icon: Users },
    { name: 'Radiologies', path: '/doctor/radiologies', icon: Users },
    { name: 'Room Management', path: '/doctor/rooms', icon: Bed },
    { name: 'Bed Management', path: '/doctor/beds', icon: BedDouble },
    { name: 'Billing Desk', path: '/doctor/billing', icon: DollarSign },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-white border-r border-slate-200 shadow-sm z-10">
      <div className="flex h-16 items-center px-6 text-xl font-bold border-b border-slate-100 text-slate-900">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600">Doctor SaaS</span>
        <span className="ml-2 text-sm font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">MD</span>
      </div>
      <div className="flex-1 py-6 overflow-y-auto">
        <nav className="flex flex-col gap-2 px-4">
          {menu.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => onClose && onClose()}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold shadow-sm shadow-primary/5'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-100 flex flex-col gap-2">
        {/* Profile Settings — full page navigation */}
        <Link
          href="/doctor/profile"
          onClick={() => onClose && onClose()}
          className={`flex w-full items-center justify-between rounded-2xl px-3 py-3 transition-all duration-300 group outline-none relative overflow-hidden border
            ${pathname === '/doctor/profile'
              ? 'bg-teal-50 border-teal-200 text-teal-700'
              : 'text-slate-700 bg-white/40 backdrop-blur-xl border-white/80 shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] hover:bg-white/60 hover:border-white'
            }`}
        >
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-teal-500/10 rounded-full blur-2xl group-hover:bg-teal-500/20 transition-all duration-500" />
          <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-500" />
          <div className="flex items-center gap-3 relative z-10">
            <div className="flex items-center justify-center p-2.5 rounded-xl bg-gradient-to-br from-teal-50/80 to-white border border-teal-100/50 shadow-sm group-hover:shadow transition-all duration-300">
              <UserCog className="h-5 w-5 text-teal-600" />
            </div>
            <div className="flex flex-col items-start">
              <span className="font-semibold text-sm text-slate-800 tracking-tight">Profile Settings</span>
              <span className="text-[10px] text-slate-500 font-medium tracking-widest uppercase mt-0.5">Manage Details</span>
            </div>
          </div>
        </Link>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-slate-500 transition-all hover:bg-red-50 hover:text-red-600 group"
        >
          <LogOut className="h-5 w-5 text-slate-400 group-hover:text-red-500 transition-colors" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
