'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, Calendar, Activity, DollarSign, Wallet, Landmark, 
  Stethoscope, Pill, FlaskConical, Scan, BedDouble, DoorOpen 
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    todaysRevenue: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    opdPatients: 0,
    ipdPatients: 0,
    totalAppointments: 0,
    todaysAppointments: 0,
    pharmacies: 0,
    laboratories: 0,
    radiologies: 0,
    beds: 0,
    rooms: 0,
    totalPatients: 0,
    totalDoctors: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      const token = localStorage.getItem('token');
      try {
        const res = await fetch('/api/admin/metrics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        } else {
          toast.error('Failed to fetch dashboard statistics');
        }
      } catch (e) {
        toast.error('Network Error');
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  const revenueStats = [
    { title: "Today's Revenue", value: formatCurrency(metrics.todaysRevenue), icon: DollarSign, color: 'text-emerald-600' },
    { title: "Monthly Revenue", value: formatCurrency(metrics.monthlyRevenue), icon: Wallet, color: 'text-teal-600' },
    { title: "Yearly Revenue", value: formatCurrency(metrics.yearlyRevenue), icon: Landmark, color: 'text-indigo-600' },
  ];

  const patientStats = [
    { title: "Total Appointments", value: metrics.totalAppointments, icon: Calendar, color: 'text-blue-600' },
    { title: "OPD Patients", value: metrics.opdPatients, icon: Stethoscope, color: 'text-sky-600' },
    { title: "IPD Patients", value: metrics.ipdPatients, icon: Activity, color: 'text-violet-600' },
  ];

  const facilityStats = [
    { title: "Pharmacies", value: metrics.pharmacies, icon: Pill, color: 'text-rose-600' },
    { title: "Laboratories", value: metrics.laboratories, icon: FlaskConical, color: 'text-amber-600' },
    { title: "Radiologies", value: metrics.radiologies, icon: Scan, color: 'text-cyan-600' },
    { title: "Rooms", value: metrics.rooms, icon: DoorOpen, color: 'text-fuchsia-600' },
    { title: "Beds", value: metrics.beds, icon: BedDouble, color: 'text-pink-600' },
    { title: "Doctors", value: metrics.totalDoctors, icon: Users, color: 'text-slate-600' },
  ];

  if (loading) return <div className="p-8">Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Hospital Overview</h1>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Financials</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {revenueStats.map((stat, i) => (
            <Card key={i} className="glass-card bg-gradient-to-br from-white to-slate-50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{stat.title}</CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Patient Traffic</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {patientStats.map((stat, i) => (
            <Card key={i} className="glass-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{stat.title}</CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Facilities & Partners</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {facilityStats.map((stat, i) => (
            <Card key={i} className="glass-card">
              <CardHeader className="flex flex-col items-center justify-center pb-2 pt-6">
                <div className={`p-3 rounded-2xl bg-slate-50 mb-3 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">{stat.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center pb-6">
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
