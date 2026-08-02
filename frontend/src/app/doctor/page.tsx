'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Stethoscope, Activity, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function DoctorDashboard() {
  const [metrics, setMetrics] = useState({
    opdPatients: 0,
    ipdPatients: 0,
    appointments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/doctor/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setMetrics(await res.json());
        }
      } catch (e) {
        toast.error('Failed to fetch dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const stats = [
    { title: 'OPD Patients', value: metrics.opdPatients, icon: Stethoscope, color: 'text-teal-600' },
    { title: 'IPD Patients', value: metrics.ipdPatients, icon: Activity, color: 'text-blue-600' },
    { title: 'Appointments', value: metrics.appointments, icon: Calendar, color: 'text-violet-600' },
  ];

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Dashboard</h1>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, i) => (
          <Card key={i} className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-slate-500">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
