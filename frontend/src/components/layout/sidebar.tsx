import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, UserPlus, LayoutDashboard, LogOut, Bed, BedDouble, Activity, DollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { EditProfileDialog } from '@/components/EditProfileDialog';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'IPD Patients', path: '/admin/ipd', icon: Activity },
    { name: 'Doctors', path: '/admin/doctors', icon: UserPlus },
    { name: 'Receptionists', path: '/admin/receptionists', icon: Users },
    { name: 'Room Management', path: '/admin/rooms', icon: Bed },
    { name: 'Bed Management', path: '/admin/beds', icon: BedDouble },
    { name: 'Billing Desk', path: '/admin/billing', icon: DollarSign },
  ];

  return (
    <div className="flex h-screen w-64 flex-col bg-white border-r border-slate-200 shadow-sm z-10">
      <div className="flex h-16 items-center px-6 text-xl font-bold border-b border-slate-100 text-slate-900">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-violet-600">Doctor SaaS</span>
        <span className="ml-2 text-sm font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Admin</span>
      </div>
      <div className="flex-1 py-6">
        <nav className="flex flex-col gap-2 px-4">
          {menu.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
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
