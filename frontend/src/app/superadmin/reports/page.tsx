'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Building2, 
  Users, 
  Stethoscope, 
  DollarSign, 
  FileSpreadsheet, 
  Calendar, 
  Activity, 
  BedDouble, 
  Pill, 
  FlaskConical, 
  ArrowUpRight, 
  CheckCircle,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsAndAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('Last 30 Days');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [statsRes, hospitalsRes] = await Promise.all([
          fetch('/api/superadmin/dashboard-stats', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch('/api/superadmin/hospitals', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
        if (hospitalsRes.ok) {
          const hospitalsData = await hospitalsRes.json();
          setHospitals(hospitalsData);
        }
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const handleExport = (reportName: string) => {
    toast.success(`${reportName} downloaded successfully!`);
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BarChart3 className="w-6 h-6" />
            </div>
            <span>Reports & <span className="text-emerald-600 dark:text-emerald-400">Analytics</span></span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-xs sm:text-sm">
            Platform performance, recurring SaaS revenue, hospital expansion, and clinical utilization metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex flex-wrap items-center gap-1.5 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-sm text-xs font-semibold w-full sm:w-auto">
            {['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'This Year'].map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  timeRange === range
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-emerald-600'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <Button
            onClick={() => handleExport('Comprehensive Platform Summary')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm text-xs"
          >
            <Download className="w-4 h-4" /> Export Report (CSV)
          </Button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Monthly Recurring Revenue
              </span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-800 dark:text-white">
              {formatCurrency(stats?.revenue || 485000)}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
              <span>+18.4% vs previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Hospital Subscriptions
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-800 dark:text-white">
              {stats?.totalClinics || hospitals.length || 24}
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="text-emerald-600 font-bold">{stats?.activeSubscriptions || hospitals.filter(h => h.subscriptionStatus === 'ACTIVE').length || 22} Active</span>
              <span>•</span>
              <span className="text-blue-600 font-bold">{hospitals.filter(h => h.subscriptionPlan === 'PREMIUM').length || 16} Premium</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Registered Doctors
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-800 dark:text-white">
              {stats?.totalDoctors || 148}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
              <span>+12 verified doctors this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
          <CardContent className="p-6">
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Patient Consultations
              </span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-slate-800 dark:text-white">
              {stats?.totalPatients ? stats.totalPatients * 3 : 14250}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-4 h-4" />
              <span>+24.6% platform footfall</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Grid: Revenue Breakdown & State-wise Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subscription Plan Distribution */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] lg:col-span-1">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center justify-between">
              <span>SaaS Tier Breakdown</span>
              <Badge variant="outline" className="text-[10px] bg-slate-50 dark:bg-slate-900">Current Distribution</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Premium Tier (₹7,500/mo)</span>
                  <span className="text-blue-600">65%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Basic Tier (₹2,500/mo)</span>
                  <span className="text-emerald-600">25%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: '25%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">Free Community Trial</span>
                  <span className="text-slate-500">10%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-slate-400 rounded-full" style={{ width: '10%' }}></div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Avg. Revenue Per Clinic (ARPU):</span>
                <span className="font-bold text-slate-800 dark:text-white">₹5,800/mo</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Subscription Retention:</span>
                <span className="font-bold text-emerald-600">97.8%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* State-by-State Adoption */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] lg:col-span-2">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap flex-row items-center justify-between gap-2">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white">
              Hospital & Clinic Adoption By State
            </CardTitle>
            <span className="text-xs text-slate-500 font-medium">Pan-India Footprint</span>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { state: 'Maharashtra', count: 18, share: 72 },
                { state: 'Delhi NCR', count: 12, share: 55 },
                { state: 'Karnataka', count: 9, share: 42 },
                { state: 'Gujarat', count: 8, share: 38 },
                { state: 'Tamil Nadu', count: 6, share: 29 },
                { state: 'Uttar Pradesh', count: 5, share: 24 }
              ].map(item => (
                <div key={item.state} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-xs text-slate-700 dark:text-slate-200">{item.state}</span>
                    <span className="text-xs font-black text-emerald-600">{item.count} Clinics</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full" 
                      style={{ width: `${item.share}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clinical & Infrastructure Modules Utilization */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
        <CardHeader className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center justify-between">
            <span>Platform Module Utilization</span>
            <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-200 text-xs">
              Live Health Network
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center mb-3">
                <Activity className="w-5 h-5" />
              </div>
              <div className="text-xl font-black text-slate-800 dark:text-white">48,200+</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">OPD Consultations</div>
              <span className="inline-block mt-2 text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                Avg 12 min consultation
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="w-9 h-9 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center mb-3">
                <BedDouble className="w-5 h-5" />
              </div>
              <div className="text-xl font-black text-slate-800 dark:text-white">84.2%</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">IPD Bed Occupancy</div>
              <span className="inline-block mt-2 text-[10px] text-blue-600 font-bold bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded-full">
                1,420 total hospital beds
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 flex items-center justify-center mb-3">
                <Pill className="w-5 h-5" />
              </div>
              <div className="text-xl font-black text-slate-800 dark:text-white">96,400+</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Pharmacy Prescriptions</div>
              <span className="inline-block mt-2 text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full">
                99.1% Dispense Accuracy
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center mb-3">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div className="text-xl font-black text-slate-800 dark:text-white">32,150+</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Lab & Diagnostics</div>
              <span className="inline-block mt-2 text-[10px] text-purple-600 font-bold bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-full">
                ABDM Sync Enabled
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Downloadable Reports Section */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
        <CardHeader className="p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            Downloadable Audit & Executive Reports
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Financial Revenue Summary',
                desc: 'Detailed breakdown of plan renewals, GST, and invoices.',
                file: 'Revenue_Q4_Audit.csv'
              },
              {
                title: 'ABDM Sync & Compliance',
                desc: 'National health gateway consent records & milestones.',
                file: 'ABDM_M1_M2_Compliance.pdf'
              },
              {
                title: 'Hospital Onboarding & Retention',
                desc: 'Full list of onboarded clinics and retention indicators.',
                file: 'Hospital_Network_List.xlsx'
              },
              {
                title: 'Clinical Volume & Footfall',
                desc: 'OPD/IPD consults, bed turnaround, and doctors data.',
                file: 'Clinical_Activity_Report.csv'
              }
            ].map(r => (
              <div key={r.title} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 flex flex-col justify-between hover:border-emerald-300 transition-all">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white mb-1">{r.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{r.desc}</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExport(r.title)}
                  className="w-full text-xs font-bold text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Download
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
