import { PatientLayout } from '@/components/layout/patient-layout';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PatientLayout>{children}</PatientLayout>;
}
