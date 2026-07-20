import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Calendar, Stethoscope, LogOut, FileText, Pill, FlaskConical, User } from 'lucide-react';

export function PatientSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'My Dashboard', path: '/patient', icon: Home },
    { name: 'My Appointments', path: '/patient/appointments', icon: Calendar },
    { name: 'My Prescriptions', path: '/patient/prescriptions', icon: FileText },
    { name: 'Medicines Dispensed', path: '/patient/dispensed', icon: Pill },
    { name: 'Lab Reports', path: '/patient/reports', icon: FlaskConical },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-white border-r border-slate-200 shadow-sm z-10">
      <div className="flex h-16 items-center px-6 text-xl font-bold border-b border-slate-100 text-slate-900">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600">Patient Portal</span>
      </div>
      <div className="px-4 pt-6 pb-2">
        <Link 
          href="/"
          onClick={() => onClose && onClose()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white py-3 font-semibold shadow-md shadow-violet-200 transition-all"
        >
          <Calendar className="w-5 h-5" />
          Book Appointment
        </Link>
      </div>
      <div className="flex-1 py-4">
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
        <Link
          href="/patient/profile"
          onClick={() => onClose && onClose()}
          className={`flex w-full items-between justify-between rounded-2xl px-3 py-3 text-slate-700 bg-white/40 backdrop-blur-xl border border-slate-200 shadow-sm transition-all duration-300 hover:shadow-md hover:bg-white/60 hover:border-slate-350 group outline-none focus-visible:ring-2 focus-visible:ring-teal-500 relative overflow-hidden`}
        >
          {/* Subtle background glow effect */}
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-teal-500/5 rounded-full blur-2xl group-hover:bg-teal-500/10 transition-all duration-500"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="flex items-center justify-center p-2.5 rounded-xl bg-gradient-to-br from-teal-50/80 to-white border border-teal-100/50 shadow-sm group-hover:shadow group-hover:from-teal-100/80 transition-all duration-300">
              <User className="h-5 w-5 text-teal-600/80 group-hover:text-teal-700 transition-colors" />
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
