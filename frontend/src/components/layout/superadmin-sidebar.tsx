import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Building2, 
  LayoutDashboard, 
  LogOut, 
  Users, 
  Stethoscope, 
  CheckCircle, 
  BarChart3, 
  Settings, 
  FileText, 
  HeadphonesIcon,
  UserCog,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { EditProfileDialog } from '@/components/EditProfileDialog';

export function SuperAdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('/api/superadmin/pending-requests', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPendingCount(data.length);
        }
      } catch {}
    };
    fetchPending();
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Dashboard', path: '/superadmin', icon: LayoutDashboard },
    { name: 'Hospitals & Clinics', path: '/superadmin/hospitals', icon: Building2 },
    { name: 'Doctors', path: '/superadmin/doctors', icon: Stethoscope },
    { name: 'Patients', path: '/superadmin/patients', icon: Users },
    { name: 'Subscriptions', path: '/superadmin/subscriptions', icon: CheckCircle },
    { name: 'Reports & Analytics', path: '/superadmin/reports', icon: BarChart3 },
    { name: 'User Management', path: '/superadmin/users', icon: UserCog },
    { name: 'Settings', path: '/superadmin/settings', icon: Settings },
    { name: 'System Logs', path: '/superadmin/logs', icon: FileText },
    { name: 'Support', path: '/superadmin/support', icon: HeadphonesIcon },
  ];

  return (
    <div className="flex h-full w-64 max-w-[85vw] flex-col bg-[#064e3b] text-emerald-100 shadow-xl z-10 overflow-y-auto">
      <div className="flex h-20 items-center justify-center border-b border-emerald-800/50 px-4 relative shrink-0">
        <div className="flex flex-col items-center">
          <img src="/arogyasangam-logo.png" alt="Arogya Sangam Logo" className="h-10 mb-1 brightness-0 invert" />
          <span className="text-xs text-emerald-300 uppercase tracking-widest font-semibold">Super Admin Portal</span>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-emerald-200 hover:bg-emerald-800/60 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      <div className="flex-1 py-6 overflow-y-auto custom-scrollbar">
        <nav className="flex flex-col gap-1.5 px-4">
          {menu.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => onClose && onClose()}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition-all duration-200 ${
                  isActive 
                    ? 'bg-emerald-500 text-white font-bold shadow-md shadow-emerald-900/50' 
                    : 'text-emerald-200 hover:bg-emerald-800/50 hover:text-white'
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                <span className="flex-1">{item.name}</span>
                {item.name === 'User Management' && pendingCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white shadow-sm animate-pulse">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Promotional / Branding Section at Bottom */}
      <div className="p-6 relative mt-auto border-t border-emerald-800/50">
        <div className="absolute inset-0 opacity-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/e4/India_map_en.svg')] bg-contain bg-center bg-no-repeat"></div>
        <div className="relative z-10 flex flex-col items-start gap-1">
          <div className="text-sm font-bold text-white uppercase tracking-wide leading-tight">
            Building<br/>A Healthier India<br/>Together
          </div>
          <div className="text-[10px] text-emerald-300 mt-2 font-medium">
            Connected Care.<br/>Stronger Communities.
          </div>
        </div>
      </div>
      
      <div className="p-4 border-t border-emerald-800/50 flex flex-col gap-2 bg-emerald-950/30">
        <div className="brightness-200 invert opacity-80 hover:opacity-100 transition-opacity">
          <EditProfileDialog />
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-emerald-300 transition-all hover:bg-red-500/20 hover:text-red-300 group"
        >
          <LogOut className="h-5 w-5 text-emerald-400 group-hover:text-red-400 transition-colors" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
