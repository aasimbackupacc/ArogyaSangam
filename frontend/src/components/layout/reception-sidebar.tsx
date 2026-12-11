import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Users, Calendar, LogOut, Bed, BedDouble, Activity, DollarSign, X } from 'lucide-react';
import { EditProfileDialog } from '@/components/EditProfileDialog';

export function ReceptionSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Dashboard', path: '/reception', icon: Home },
    { name: 'IPD Patients', path: '/reception/ipd', icon: Activity },
    { name: 'Patients', path: '/reception/patients', icon: Users },
    { name: 'Appointments', path: '/reception/appointments', icon: Calendar },
    { name: 'Room Management', path: '/reception/rooms', icon: Bed },
    { name: 'Bed Management', path: '/reception/beds', icon: BedDouble },
    { name: 'Billing Desk', path: '/reception/billing', icon: DollarSign },
  ];

  return (
    <div className="flex h-full w-64 max-w-[85vw] flex-col bg-white border-r border-slate-200 shadow-sm z-10 overflow-y-auto">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 text-xl font-bold border-b border-slate-100 text-slate-900 shrink-0">
        <div className="flex items-center min-w-0">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600 truncate">Doctor SaaS</span>
          <span className="ml-2 text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">Desk</span>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="md:hidden p-2 -mr-2 rounded-lg text-slate-500 hover:bg-slate-100 shrink-0">
            <X className="w-5 h-5" />
          </button>
        )}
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
        <EditProfileDialog />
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
