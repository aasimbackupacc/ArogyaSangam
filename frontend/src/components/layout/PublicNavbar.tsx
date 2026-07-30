"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusSquare, ChevronDown, User, ChevronRight } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function PublicNavbar() {
  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/admin';
      case 'DOCTOR': return '/doctor';
      case 'RECEPTIONIST': return '/reception';
      case 'PATIENT': return '/patient';
      default: return '/login';
    }
  };

  return (
    <nav className="relative z-50 flex items-center justify-between px-6 lg:px-12 2xl:px-16 py-5 w-full">
      <Link href="/" className="flex items-center gap-2">
        <div className="bg-violet-600 p-2 rounded-xl text-white">
          <PlusSquare className="h-6 w-6" />
        </div>
        <div className="flex flex-col">
          <span className="text-xl lg:text-2xl font-bold leading-none text-foreground">DuoCare</span>
          <span className="text-[9px] lg:text-[10px] font-medium text-muted-foreground leading-none mt-1">Hospital Management System</span>
        </div>
      </Link>

      <div className="hidden xl:flex items-center gap-8 text-[15px] font-medium text-foreground/80">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <Link href="/features" className="hover:text-primary transition-colors">Features</Link>
        <a href="#" className="flex items-center gap-1 hover:text-primary transition-colors">Modules <ChevronDown className="h-4 w-4" /></a>
        <Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link>
        <a href="#" className="flex items-center gap-1 hover:text-primary transition-colors">Resources <ChevronDown className="h-4 w-4" /></a>
        <a href="#" className="hover:text-primary transition-colors">About Us</a>
      </div>

      <div className="hidden lg:flex items-center gap-6">
        {user ? (
          <Link href={getDashboardPath()} className="flex items-center gap-2 text-[15px] font-medium text-foreground/80 hover:text-primary transition-colors">
            <div className="bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 p-1.5 rounded-full">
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
          <button className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg shadow-violet-600/20">
            Book a Demo <ChevronRight className="h-4 w-4" />
          </button>
        </Link>
      </div>
    </nav>
  );
}
