import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, LayoutDashboard, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { EditProfileDialog } from '@/components/EditProfileDialog';

export function SuperAdminSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Dashboard', path: '/superadmin', icon: LayoutDashboard },
    { name: 'Hospitals', path: '/superadmin/hospitals', icon: Building2 },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-slate-900 text-slate-300 shadow-xl z-10">
      <div className="flex h-16 items-center px-6 text-xl font-bold border-b border-slate-800 text-white">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">Doctor SaaS</span>
        <span className="ml-2 text-xs font-bold text-slate-800 bg-blue-400 px-2 py-0.5 rounded uppercase tracking-wider">Super</span>
      </div>
      <div className="flex-1 py-6">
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
                    ? 'bg-blue-500/10 text-blue-400 font-semibold shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-4 border-t border-slate-800 flex flex-col gap-2">
        <div className="brightness-200 invert">
          <EditProfileDialog />
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-400 group"
        >
          <LogOut className="h-5 w-5 text-slate-500 group-hover:text-red-400 transition-colors" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
