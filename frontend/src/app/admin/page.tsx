'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Activity, UserCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    totalDoctors: 0,
    todaysAppointments: 0,
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('http://localhost:3001/admin/metrics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (e) {
        console.error('Failed to fetch metrics');
      }
    };
    fetchMetrics();
  }, []);

  const stats = [
    { title: 'Total Patients', value: metrics.totalPatients, icon: Users, color: 'text-blue-600' },
    { title: 'Total Doctors', value: metrics.totalDoctors, icon: UserCircle, color: 'text-indigo-600' },
    { title: 'Total Appointments', value: metrics.totalAppointments, icon: Calendar, color: 'text-green-600' },
    { title: "Today's Appointments", value: metrics.todaysAppointments, icon: Activity, color: 'text-rose-600' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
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
