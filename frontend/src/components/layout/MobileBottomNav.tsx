"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, Plus, FileText, User, X, Stethoscope, Activity, FileBarChart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);

  const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Calendar, label: 'Appointments', href: '/patient/appointments' },
    { isAction: true },
    { icon: FileText, label: 'Health Records', href: '/patient/reports' },
    { icon: User, label: 'Profile', href: '/patient/profile' },
  ];

  const quickActions = [
    { icon: Stethoscope, label: 'Book Appointment', href: '/doctors', color: 'bg-teal-100 text-teal-600' },
    { icon: Activity, label: 'Find Hospital', href: '/hospitals', color: 'bg-blue-100 text-blue-600' },
    { icon: FileBarChart, label: 'Upload Lab Report', href: '/records/upload', color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <>
      <AnimatePresence>
        {isQuickActionOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden flex items-end justify-center pb-24"
            onClick={() => setIsQuickActionOpen(false)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 w-[calc(100%-2rem)] max-w-sm max-h-[85dvh] overflow-y-auto shadow-xl"
            >
              <div className="flex justify-between items-center mb-5 gap-2">
                <h3 className="font-bold text-slate-800 dark:text-white text-lg">Quick Actions</h3>
                <button onClick={() => setIsQuickActionOpen(false)} aria-label="Close quick actions" className="bg-slate-100 dark:bg-slate-800 p-2.5 rounded-full text-slate-500">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {quickActions.map((action, idx) => {
                  const Icon = action.icon;
                  return (
                    <Link href={action.href} key={idx} onClick={() => setIsQuickActionOpen(false)} className="flex flex-col items-center gap-2 min-w-0">
                      <div className={`p-3.5 sm:p-4 rounded-2xl ${action.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 text-center leading-tight">{action.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 pb-safe md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.05)] rounded-t-3xl">
        <div className="flex justify-around items-center h-16 px-2 relative">
          {navItems.map((item, idx) => {
            if (item.isAction) {
              return (
                <div key="action" className="relative -top-5">
                  <button
                    onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
                    className="w-12 h-12 rounded-full bg-[#158f76] text-white flex items-center justify-center shadow-lg shadow-[#158f76]/40 transition-transform active:scale-95"
                  >
                    <motion.div
                      animate={{ rotate: isQuickActionOpen ? 45 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Plus className="w-6 h-6" />
                    </motion.div>
                  </button>
                </div>
              );
            }

            const Icon = item.icon!;
            const isActive = pathname === item.href;

            return (
              <Link href={item.href!} key={item.label} className="flex-1 min-w-0 flex flex-col items-center justify-center py-1.5 gap-1 px-0.5">
                <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? 'text-[#158f76] dark:text-[#2dd4bf]' : 'text-slate-400 dark:text-white'}`} />
                <span className={`text-[10px] font-medium truncate max-w-full transition-colors ${isActive ? 'text-[#158f76] dark:text-[#2dd4bf]' : 'text-slate-400 dark:text-white'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
