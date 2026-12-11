'use client';

import { RadiologyLayout } from '@/components/layout/radiology-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RadiologyLayout>{children}</RadiologyLayout>;
}
