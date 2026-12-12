'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  Calendar, 
  FileText, 
  Pill, 
  FlaskConical, 
  User, 
  LogOut, 
  Plus, 
  ShieldCheck, 
  Globe,
  Activity,
  Heart,
  X,
  Receipt
} from 'lucide-react';
import { useState, useEffect } from 'react';

export function PatientSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [patientName, setPatientName] = useState('Patient');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        if (u.name) setPatientName(u.name);
      } catch {}
    }
  }, []);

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
    { name: 'Diagnostic & Lab Reports', path: '/patient/reports', icon: FlaskConical },
    { name: 'Bills & Invoices', path: '/patient/bills', icon: Receipt },
    { name: 'ABDM Health Consents', path: '/patient/consents', icon: ShieldCheck },
    { name: 'External Records', path: '/patient/external-records', icon: Globe },
  ];

  return (
    <div className="flex h-full w-64 max-w-[85vw] flex-col bg-[#064e3b] text-emerald-100 shadow-xl z-10 overflow-y-auto">
      {/* Brand Header with Arogya Sangam Logo */}
      <div className="flex h-20 items-center justify-center border-b border-emerald-800/50 px-6 relative shrink-0">
        <div className="flex flex-col items-center">
          <img 
            src="/arogyasangam-logo.png" 
            alt="Arogya Sangam" 
            className="h-9 mb-1 brightness-0 invert" 
          />
          <span className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">
            Patient Portal
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-emerald-200 hover:bg-emerald-800/60 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Book Appointment CTA */}
      <div className="px-4 pt-5 pb-2">
        <Link 
          href="/patient/book"
          onClick={() => onClose && onClose()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-3 font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-950/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Calendar className="w-4 h-4 text-slate-950" />
          Book Appointment
        </Link>
      </div>
      
      {/* Navigation Menu */}
      <div className="flex-1 py-4 overflow-y-auto custom-scrollbar">
        <nav className="flex flex-col gap-1 px-3">
          {menu.map((item) => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => onClose && onClose()}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition-all duration-200 text-sm font-medium ${
                  isActive 
                    ? 'bg-emerald-500 text-white font-bold shadow-md shadow-emerald-950/40' 
                    : 'text-emerald-200 hover:bg-emerald-800/50 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-emerald-400'}`} />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Promotional / Mission Section at Bottom matching Super Admin */}
      <div className="p-5 relative mt-auto border-t border-emerald-800/50">
        <div className="absolute inset-0 opacity-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/e4/India_map_en.svg')] bg-contain bg-center bg-no-repeat pointer-events-none"></div>
        <div className="relative z-10 flex flex-col items-start gap-1">
          <div className="text-xs font-bold text-white uppercase tracking-wider leading-tight">
            Building<br />A Healthier India<br />Together
          </div>
          <div className="text-[10px] text-emerald-300 mt-1 font-medium">
            Connected Care. Stronger Communities.
          </div>
        </div>
      </div>
      
      {/* Profile & Logout Section */}
      <div className="p-4 border-t border-emerald-800/50 flex flex-col gap-2.5 bg-emerald-950/40">
        <Link
          href="/patient/profile"
          onClick={() => onClose && onClose()}
          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-white bg-emerald-900/60 border border-emerald-700/50 shadow-sm transition-all hover:bg-emerald-800/60 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs shrink-0">
              {patientName.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col items-start min-w-0">
              <span className="font-bold text-xs text-white truncate max-w-[120px]">{patientName}</span>
              <span className="text-[9px] text-emerald-300 uppercase tracking-widest font-semibold">Profile Settings</span>
            </div>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-emerald-300 transition-all hover:bg-red-950/40 hover:text-red-300 text-xs font-semibold"
        >
          <LogOut className="h-4 w-4 text-emerald-400 hover:text-red-400 transition-colors" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
