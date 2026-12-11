'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, Calendar, Activity, DollarSign, Wallet, Landmark, 
  Stethoscope, Pill, FlaskConical, Scan, BedDouble, DoorOpen,
  ArrowUpRight, ArrowDownRight, UserPlus, FileText, Building2
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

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
    recentAppointments: [],
    patientTrend: []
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
          setMetrics(prev => ({ ...prev, ...data }));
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

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
            Hospital <span className="text-emerald-600 dark:text-emerald-400">Overview</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
            Manage your hospital operations, staff, and patient care – all in one place.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-3 bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
          <div className="text-right">
            <p className="text-emerald-800 dark:text-emerald-300 font-bold text-sm">Better Healthcare</p>
            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">Stronger Communities</p>
          </div>
          <Activity className="w-8 h-8 text-emerald-500 opacity-50" />
        </div>
      </div>

      {/* Row 1: Revenue Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Today's Revenue */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <span className="font-serif text-xl font-bold">₹</span>
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 12%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Today's Revenue</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {formatCurrency(metrics.todaysRevenue)}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">vs. yesterday</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDU5NjY5IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>

        {/* Monthly Revenue */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 8%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Monthly Revenue</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {formatCurrency(metrics.monthlyRevenue)}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">This month</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjM2I4MmY2IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>

        {/* Yearly Revenue */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Landmark className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 18%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Yearly Revenue</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {formatCurrency(metrics.yearlyRevenue)}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">This year</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTRiOGE2IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>
      </div>

      {/* Row 2: Patient Traffic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Appointments */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 14%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Total Appointments</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {metrics.totalAppointments}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">All time</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOGI1Y2Y2IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>

        {/* OPD Patients */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 10%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">OPD Patients</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {metrics.opdPatients}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Total registered</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTA4NTQ2IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>

        {/* IPD Patients */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-slate-950 relative group">
          <CardContent className="p-5 flex flex-col justify-between h-full relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <BedDouble className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-none font-bold">
                <ArrowUpRight className="w-3 h-3 mr-1" /> 6%
              </Badge>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">IPD Patients</p>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                {metrics.ipdPatients}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Currently admitted</p>
            </div>
          </CardContent>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:opacity-20 transition-opacity w-32 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cGF0aCBkPSJNMCA1MCBDIDI1IDUwLCAyNSAyNSwgNTAgMjUgQyA3NSAyNSwgNzUgNzUsIDEwMCA3NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDI4NGM3IiBzdHJva2Utd2lkdGg9IjUiLz48L3N2Zz4=')] bg-no-repeat bg-contain bg-bottom"></div>
        </Card>
      </div>

      {/* Row 3: Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Patient Trend Chart */}
        <Card className="lg:col-span-4 rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
          <CardHeader className="p-4 sm:p-5 pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Patient Trend
              </CardTitle>
              <p className="text-xs text-slate-500 font-medium mt-1">OPD & IPD patients for the last 7 days</p>
            </div>
            <div className="flex gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>OPD</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span>IPD</span>
            </div>
          </CardHeader>
          <CardContent className="p-5 h-64 flex items-end justify-between gap-2">
            {metrics.patientTrend.length > 0 ? metrics.patientTrend.map((day: any, i) => {
              const maxVal = Math.max(...metrics.patientTrend.map((d: any) => d.opd + d.ipd), 10);
              const opdHeight = `${(day.opd / maxVal) * 100}%`;
              const ipdHeight = `${(day.ipd / maxVal) * 100}%`;
              return (
                <div key={i} className="flex flex-col items-center justify-end h-full w-full gap-2 group relative">
                  <div className="absolute -top-8 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap pointer-events-none">
                    OPD: {day.opd} | IPD: {day.ipd}
                  </div>
                  <div className="flex items-end w-full justify-center gap-1 h-full">
                    <div className="w-3/5 bg-emerald-500 dark:bg-emerald-400 rounded-t-sm transition-all duration-500" style={{ height: opdHeight }}></div>
                    <div className="w-3/5 bg-blue-500 dark:bg-blue-400 rounded-t-sm transition-all duration-500" style={{ height: ipdHeight }}></div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">{day.date}</span>
                </div>
              );
            }) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">No data available</div>
            )}
          </CardContent>
        </Card>

        {/* Recent Appointments */}
        <Card className="lg:col-span-5 rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
          <CardHeader className="p-4 sm:p-5 pb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-800/50">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              Recent Appointments
            </CardTitle>
            <Link href="/admin/appointments" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
              View All <ArrowUpRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col">
              {metrics.recentAppointments.length > 0 ? metrics.recentAppointments.map((apt: any) => {
                const date = new Date(apt.date);
                const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                
                let statusColor = "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
                if (apt.status === 'COMPLETED') statusColor = "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
                if (apt.status === 'CANCELLED') statusColor = "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";

                return (
                  <div key={apt.id} className="flex items-center justify-between gap-2 p-3.5 sm:p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div className="w-14 sm:w-16 shrink-0 text-left sm:text-right">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{timeStr}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500 overflow-hidden shrink-0">
                        {apt.patient?.name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight truncate">
                          {apt.patient?.name || 'Unknown Patient'}
                        </span>
                        <span className="text-[10px] font-medium text-slate-500 truncate">
                          {apt.doctor?.specialization || 'General'} • Dr. {apt.doctor?.name}
                        </span>
                      </div>
                    </div>
                    <Badge className={`text-[10px] font-bold uppercase shadow-none border-none shrink-0 ${statusColor}`}>
                      {apt.status}
                    </Badge>
                  </div>
                );
              }) : (
                <div className="p-8 text-center text-slate-400 text-sm">No recent appointments found.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="lg:col-span-3 rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
          <CardHeader className="p-5 pb-2">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Quick Actions
            </CardTitle>
            <p className="text-xs text-slate-500 font-medium mt-1">Common tasks for hospital management</p>
          </CardHeader>
          <CardContent className="p-5 pt-3">
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-3">
              <Link href="/admin/patients" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Add Patient
              </Link>
              <Link href="/admin/doctors" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <Stethoscope className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Add Doctor
              </Link>
              <Link href="/admin/rooms" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <DoorOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Manage Rooms
              </Link>
              <Link href="/admin/beds" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <BedDouble className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Manage Beds
              </Link>
              <Link href="/admin/billing" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Generate Bill
              </Link>
              <Link href="/admin/reports" className="flex items-center gap-2 px-3 py-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-emerald-200 dark:hover:border-emerald-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all font-semibold text-xs">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> View Reports
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Facilities & Partners */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
        <CardHeader className="p-4 sm:p-5 pb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-800/50">
          <div>
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Facilities & Partners
            </CardTitle>
            <p className="text-xs text-slate-500 font-medium mt-1">Overview of available services and infrastructure</p>
          </div>
          <Button variant="ghost" size="sm" className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-bold text-xs">
            Manage Facilities →
          </Button>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {/* Pharmacies */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-red-200 dark:hover:border-red-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/30 text-red-500 flex items-center justify-center shrink-0">
                <Pill className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Pharmacies</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.pharmacies}</span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">Active</span>
              </div>
            </div>

            {/* Laboratories */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-amber-200 dark:hover:border-amber-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-500 flex items-center justify-center shrink-0">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Laboratories</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.laboratories}</span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">Active</span>
              </div>
            </div>

            {/* Radiologies */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-blue-200 dark:hover:border-blue-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center shrink-0">
                <Scan className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Radiologies</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.radiologies}</span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">Active</span>
              </div>
            </div>

            {/* Rooms */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-purple-200 dark:hover:border-purple-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-900/30 text-purple-500 flex items-center justify-center shrink-0">
                <DoorOpen className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Rooms</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.rooms}</span>
                <span className="text-[10px] text-slate-500 font-medium mt-1">Available</span>
              </div>
            </div>

            {/* Beds */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-rose-200 dark:hover:border-rose-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-900/30 text-rose-500 flex items-center justify-center shrink-0">
                <BedDouble className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Beds</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.beds}</span>
                <span className="text-[10px] text-slate-500 font-medium mt-1">Available</span>
              </div>
            </div>

            {/* Doctors */}
            <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 hover:border-emerald-200 dark:hover:border-emerald-900/50 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">Doctors</span>
                <span className="text-xl font-black text-slate-800 dark:text-white leading-none">{metrics.totalDoctors}</span>
                <span className="text-[10px] text-emerald-600 font-bold mt-1">Active</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
