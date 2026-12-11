'use client';

import { LaboratoryLayout } from '@/components/layout/laboratory-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <LaboratoryLayout>{children}</LaboratoryLayout>;
}
