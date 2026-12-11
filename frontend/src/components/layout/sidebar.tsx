import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Users, 
  UserPlus, 
  LayoutDashboard, 
  LogOut, 
  Bed, 
  BedDouble, 
  DollarSign, 
  UserCog, 
  CalendarCheck,
  Building2,
  TestTube,
  Activity,
  FileText,
  Settings,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Doctors', path: '/admin/doctors', icon: UserPlus },
    { name: 'Receptionists', path: '/admin/receptionists', icon: Users },
    { name: 'Patients', path: '/admin/patients', icon: Users },
    { name: 'Appointments', path: '/admin/appointments', icon: CalendarCheck },
    { name: 'Room Management', path: '/admin/rooms', icon: Bed },
    { name: 'Bed Management', path: '/admin/beds', icon: BedDouble },
    { name: 'Pharmacies', path: '/admin/pharmacies', icon: Building2 },
    { name: 'Laboratories', path: '/admin/laboratories', icon: TestTube },
    { name: 'Radiologies', path: '/admin/radiologies', icon: Activity },
    { name: 'Billing Desk', path: '/admin/billing', icon: DollarSign },
    { name: 'Reports', path: '/admin/reports', icon: FileText },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="flex h-full w-64 max-w-[85vw] flex-col bg-white dark:bg-slate-950 border-r border-slate-100 dark:border-slate-800 shadow-sm z-10 overflow-y-auto">
      <div className="flex flex-col h-20 items-center justify-center px-6 border-b border-slate-100 dark:border-slate-800 relative shrink-0">
        <img src="/arogyasangam-logo.png" alt="Arogya Sangam" className="h-8 mb-1 dark:brightness-0 dark:invert" />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hospital Admin Portal</span>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      <div className="flex-1 py-4 overflow-y-auto custom-scrollbar">
        <nav className="flex flex-col gap-1 px-3">
          {menu.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => onClose && onClose()}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition-all duration-200 text-sm font-medium ${
                  isActive 
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-bold' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <item.icon className={`h-4 w-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      
      {/* Profile Section aligned with mockup */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3 bg-slate-50/50 dark:bg-slate-900/50">
        <Link 
          href="/admin/profile"
          onClick={() => onClose && onClose()}
          className="flex items-center gap-3 p-2 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm cursor-pointer hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">City Care Hospital</span>
            <span className="text-[10px] text-slate-500 truncate">Pune, Maharashtra</span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">View Profile →</span>
          </div>
        </Link>

        <Link
          href="/admin/profile"
          onClick={() => onClose && onClose()}
          className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
            HA
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xs text-slate-800 dark:text-slate-200">Hospital Admin</span>
            <span className="text-[10px] text-slate-500">Manage Account</span>
          </div>
          <div className="ml-auto text-slate-400">›</div>
        </Link>
        
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-slate-500 dark:text-slate-400 transition-all hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 group text-sm font-medium"
        >
          <LogOut className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors" />
          Logout
        </button>
      </div>
    </div>
  );
}
