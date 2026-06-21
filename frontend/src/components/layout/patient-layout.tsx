'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PatientSidebar } from './patient-sidebar';

export function PatientLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (!token || !userStr) {
      router.push('/login');
    } else {
      const user = JSON.parse(userStr);
      if (user.role !== 'PATIENT') {
        router.push('/login');
      } else {
        setLoading(false);
      }
    }
  }, [router]);

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <PatientSidebar />
      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
