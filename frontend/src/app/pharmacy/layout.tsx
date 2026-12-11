'use client';

import { PharmacyLayout } from '@/components/layout/pharmacy-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PharmacyLayout>{children}</PharmacyLayout>;
}
