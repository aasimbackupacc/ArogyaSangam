'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Pill, 
  FileCheck2, 
  Settings, 
  LogOut, 
  CheckCircle,
  Building2,
  Clock,
  PackageCheck,
  X
} from 'lucide-react';
import { useState, useEffect } from 'react';

export function PharmacySidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pharmacyName, setPharmacyName] = useState('Medical Pharmacy');
  const [licenseNumber, setLicenseNumber] = useState('');

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        if (u.name) setPharmacyName(u.name);
        if (u.licenseNumber) setLicenseNumber(u.licenseNumber);
      } catch {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menu = [
    { name: 'Prescriptions Queue', path: '/pharmacy', icon: Pill },
    { name: 'Dispensed Medicines', path: '/pharmacy/dispensed', icon: PackageCheck },
    { name: 'Store Profile', path: '/pharmacy/profile', icon: Settings },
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
            Pharmacy Portal
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close sidebar" className="md:hidden absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg text-emerald-200 hover:bg-emerald-800/60 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      {/* Navigation Menu */}
      <div className="flex-1 py-5 overflow-y-auto custom-scrollbar">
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
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Watermark Section at Bottom */}
      <div className="p-5 relative mt-auto border-t border-emerald-800/50">
        <div className="absolute inset-0 opacity-10 bg-[url('https://upload.wikimedia.org/wikipedia/commons/e/e4/India_map_en.svg')] bg-contain bg-center bg-no-repeat pointer-events-none"></div>
        <div className="relative z-10 flex flex-col items-start gap-1">
          <div className="text-xs font-bold text-white uppercase tracking-wider leading-tight">
            Building<br />A Healthier India<br />Together
          </div>
          <div className="text-[10px] text-emerald-300 mt-1 font-medium">
            Affordable Medicines. Prompt Dispensation.
          </div>
        </div>
      </div>
      
      {/* Profile & Logout Section */}
      <div className="p-4 border-t border-emerald-800/50 flex flex-col gap-2.5 bg-emerald-950/40">
        <Link
          href="/pharmacy/profile"
          onClick={() => onClose && onClose()}
          className="flex items-center gap-3 p-2 rounded-xl bg-emerald-900/40 border border-emerald-800/60 hover:bg-emerald-900/70 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-xs shrink-0">
            {pharmacyName.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="font-bold text-xs text-white truncate">{pharmacyName}</span>
            <span className="text-[10px] text-emerald-300 truncate">
              {licenseNumber ? `Lic: ${licenseNumber}` : 'Licensed Pharmacy'}
            </span>
          </div>
          <span className="ml-auto text-emerald-400 text-xs">›</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-emerald-300 transition-all hover:bg-rose-500/20 hover:text-rose-300 group text-xs font-semibold"
        >
          <LogOut className="h-4 w-4 text-emerald-400 group-hover:text-rose-400 transition-colors" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
