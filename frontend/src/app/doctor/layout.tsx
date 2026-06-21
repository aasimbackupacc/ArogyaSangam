import { DoctorLayout } from '@/components/layout/doctor-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DoctorLayout>{children}</DoctorLayout>;
}
