"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, User, ChevronRight, Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function PublicNavbar() {
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {}
    }
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'SUPER_ADMIN': return '/superadmin';
      case 'ADMIN': return '/admin';
      case 'DOCTOR': return '/doctor';
      case 'RECEPTIONIST': return '/reception';
      case 'PATIENT': return '/patient';
      case 'PHARMACY': return '/pharmacy';
      case 'LABORATORY': return '/laboratory';
      case 'RADIOLOGY': return '/radiology';
      default: return '/login';
    }
  };

  return (
    <header className="relative z-50 w-full">
      <nav className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-12 2xl:px-16 py-4 sm:py-5 w-full">
        <Link href="/" className="flex items-center shrink-0">
          <img src="/arogyasangam-logo.png" alt="Arogya Sangam Logo" className="h-9 sm:h-11 lg:h-14 w-auto object-contain" />
        </Link>

        <div className="hidden xl:flex items-center gap-8 text-[15px] font-medium text-foreground/80">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <Link href="/features" className="hover:text-primary transition-colors">Features</Link>
          <a href="/features" className="flex items-center gap-1 hover:text-primary transition-colors">Modules <ChevronDown className="h-4 w-4" /></a>
          <Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
          <a href="/demo" className="flex items-center gap-1 hover:text-primary transition-colors">Resources <ChevronDown className="h-4 w-4" /></a>
          <a href="/features" className="hover:text-primary transition-colors">About Us</a>
        </div>

        <div className="hidden lg:flex items-center gap-6 shrink-0">
          {user ? (
            <Link href={getDashboardPath()} className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-teal-600 transition-colors">
              <div className="bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 p-1.5 rounded-full">
                <User className="h-4 w-4" />
              </div>
              My Profile
            </Link>
          ) : (
            <Link href="/login" className="text-[15px] font-medium text-foreground/80 hover:text-primary transition-colors">
              Login
            </Link>
          )}
          <div className="ml-2">
            <ThemeToggle />
          </div>
          <Link href="/demo">
            <button className="bg-[#158f76] hover:bg-[#127a65] text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg shadow-[#158f76]/20">
              Book a Demo <ChevronRight className="h-4 w-4" />
            </button>
          </Link>
        </div>

        {/* Mobile / Tablet Actions */}
        <div className="flex xl:hidden items-center gap-2">
          <div className="lg:hidden">
            <ThemeToggle />
          </div>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-4 right-4 sm:left-6 sm:right-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 space-y-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm font-semibold">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200">Home</Link>
            <Link href="/features" onClick={() => setMobileMenuOpen(false)} className="px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200">Features & Modules</Link>
            <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200">Pricing</Link>
            <Link href="/doctors" onClick={() => setMobileMenuOpen(false)} className="px-3.5 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200">Find Doctors</Link>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
            {user ? (
              <Link
                href={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-bold text-sm"
              >
                <User className="h-4 w-4" /> My Profile
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Login
              </Link>
            )}
            <Link
              href="/demo"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-[#158f76] hover:bg-[#127a65] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-[#158f76]/20"
            >
              Book a Demo <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
