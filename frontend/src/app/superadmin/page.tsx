'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Users, 
  Stethoscope, 
  IndianRupee, 
  CalendarDays, 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  MoreVertical,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Layers,
  X,
  CreditCard,
  UserCheck,
  UserX,
  Clock,
  ShieldAlert
} from 'lucide-react';

export default function SuperAdminDashboard() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Tabs
  const [activeTab, setActiveTab] = useState<'clinics' | 'users' | 'approvals'>('clinics');
  const [chartMetric, setChartMetric] = useState<'patients' | 'revenue' | 'consults'>('patients');
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All States');
  const [planFilter, setPlanFilter] = useState('All Plans');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [hoveredChartIndex, setHoveredChartIndex] = useState<number | null>(null);

  // Approvals Action States
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectTargetUser, setRejectTargetUser] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Dialogs
  const [addClinicOpen, setAddClinicOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<any | null>(null);
  const [newClinicForm, setNewClinicForm] = useState({
    hospitalName: '',
    email: '',
    hospitalPhone: '',
    city: '',
    state: ''
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [hospitalsRes, usersRes, statsRes, pendingRes] = await Promise.all([
        fetch('/api/superadmin/hospitals', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/superadmin/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/superadmin/dashboard-stats', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/superadmin/pending-requests', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (hospitalsRes.ok) setHospitals(await hospitalsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
      if (statsRes.ok) setStats(await statsRes.json());
      if (pendingRes.ok) setPendingRequests(await pendingRes.json());
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId: string, userName?: string) => {
    setActionLoadingId(userId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${userId}/approve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success(`Account for ${userName || 'user'} approved successfully! They can now log in.`);
        fetchData();
      } else {
        toast.error('Failed to approve user');
      }
    } catch {
      toast.error('Error approving user');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTargetUser) return;
    setActionLoadingId(rejectTargetUser.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${rejectTargetUser.id}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: rejectionReason })
      });
      if (res.ok) {
        toast.warning(`Registration for ${rejectTargetUser.name || 'user'} rejected.`);
        setRejectDialogOpen(false);
        setRejectTargetUser(null);
        setRejectionReason('');
        fetchData();
      } else {
        toast.error('Failed to reject registration');
      }
    } catch {
      toast.error('Error rejecting registration');
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClinicForm)
      });
      if (res.ok) {
        toast.success(`Clinic ${newClinicForm.hospitalName} registered successfully!`);
        setAddClinicOpen(false);
        setNewClinicForm({ hospitalName: '', email: '', hospitalPhone: '', city: '', state: '' });
        fetchData();
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to create clinic');
      }
    } catch {
      toast.error('Network error creating clinic');
    }
  };

  const handleUpdateSubscription = async (id: string, plan: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/hospitals/${id}/subscription`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan, status })
      });
      if (res.ok) {
        toast.success('Subscription plan updated!');
        setSelectedHospital(null);
        fetchData();
      } else {
        toast.error('Failed to update subscription');
      }
    } catch {
      toast.error('Error updating subscription');
    }
  };

  // Filter hospitals
  const filteredHospitals = hospitals.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesState = stateFilter === 'All States' || (h.state || 'Unknown') === stateFilter;
    const matchesPlan = planFilter === 'All Plans' || h.subscriptionPlan === planFilter.toUpperCase();
    const matchesStatus = statusFilter === 'All Status' || h.subscriptionStatus === statusFilter.toUpperCase();
    return matchesSearch && matchesState && matchesPlan && matchesStatus;
  });

  // Chart data setup (interactive dynamic timeline)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = [
    { month: 'Apr', patients: 1200, revenue: 145000, consults: 3400 },
    { month: 'May', patients: 1850, revenue: 210000, consults: 4800 },
    { month: 'Jun', patients: 2400, revenue: 290000, consults: 6200 },
    { month: 'Jul', patients: 3100, revenue: 380000, consults: 8100 },
    { month: 'Aug', patients: 4200, revenue: 440000, consults: 10500 },
    { month: 'Sep', patients: 5600, revenue: 510000, consults: 13200 },
    { month: 'Oct', patients: 7100, revenue: 620000, consults: 16800 },
    { month: 'Nov', patients: Math.max(stats?.totalPatients ? stats.totalPatients * 5 : 8900, 2500), revenue: stats?.revenue || 485000, consults: 21400 },
  ];

  const maxVal = Math.max(...chartData.map(d => d[chartMetric]));
  const minVal = Math.min(...chartData.map(d => d[chartMetric]));

  // SVG Coordinates calculation for smooth area chart
  const svgWidth = 800;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 30;

  const points = chartData.map((d, i) => {
    const x = paddingX + (i / (chartData.length - 1)) * (svgWidth - paddingX * 2);
    const y = svgHeight - paddingY - ((d[chartMetric] - minVal * 0.8) / (maxVal - minVal * 0.8 || 1)) * (svgHeight - paddingY * 2);
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-3">
        <div className="relative w-12 h-12">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-600 animate-spin"></div>
          <Sparkles className="w-4 h-4 text-emerald-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Super Admin Hub...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 sm:space-y-8 pb-16">
      
      {/* 1. Header Section - Mobile First */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Live Network Pulse
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Platform <span className="text-emerald-600 dark:text-emerald-400">Overview</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Real-time analytics and management for the entire Arogya Sangam healthcare network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl shadow-sm text-xs font-bold text-slate-700 dark:text-slate-300">
            <CalendarDays className="w-4 h-4 text-emerald-600" />
            <span>Today • {format(new Date(), 'MMM dd, yyyy')}</span>
          </div>

          <Button
            onClick={() => setAddClinicOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 sm:px-5 py-2 rounded-xl shadow-md shadow-emerald-600/20 text-xs sm:text-sm flex items-center gap-2 h-auto"
          >
            <Plus className="w-4 h-4" /> Add New Clinic
          </Button>
        </div>
      </div>

      {/* Pending Approvals Urgent Alert Banner */}
      {pendingRequests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/15 to-orange-500/10 border border-amber-500/30 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/30">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                  {pendingRequests.length} Registration Request{pendingRequests.length > 1 ? 's' : ''} Awaiting Approval
                </h4>
                <Badge className="bg-amber-500 text-white font-bold text-[10px] px-2 py-0.5">
                  Action Required
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                New applicants are waiting for verification. Once approved, they will be granted immediate login access.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setActiveTab('approvals')}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-amber-600/20 shrink-0 flex items-center gap-1.5 h-auto"
          >
            Review Pending Requests ({pendingRequests.length}) →
          </Button>
        </motion.div>
      )}

      {/* 2. Top 4 Animated KPI Stat Cards with Glow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Card 1: Registered Clinics */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0b1121] shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 transition-all overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors pointer-events-none"></div>
            <CardContent className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                    Registered Clinics
                  </span>
                  <div className="flex items-baseline justify-end gap-2">
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none">
                      {stats?.totalClinics || hospitals.length || 0}
                    </h3>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                      <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +12%
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <span>Coverage</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">Across {stats?.clinicsByState?.length || 1} States</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: '82%' }}></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 2: Active Doctors */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0b1121] shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors pointer-events-none"></div>
            <CardContent className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                    Active Doctors
                  </span>
                  <div className="flex items-baseline justify-end gap-2">
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none">
                      {stats?.totalDoctors || 0}
                    </h3>
                    <span className="text-blue-600 dark:text-blue-400 text-xs font-bold flex items-center bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded">
                      <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +8%
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <span>Verified Status</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">100% Medical Council Sync</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: '68%' }}></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 3: Platform Patients */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0b1121] shadow-sm hover:shadow-xl hover:shadow-purple-500/5 transition-all overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors pointer-events-none"></div>
            <CardContent className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <Users className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                    Platform Patients
                  </span>
                  <div className="flex items-baseline justify-end gap-2">
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none">
                      {stats?.totalPatients ? stats.totalPatients.toLocaleString() : '0'}
                    </h3>
                    <span className="text-purple-600 dark:text-purple-400 text-xs font-bold flex items-center bg-purple-50 dark:bg-purple-950/60 px-1.5 py-0.5 rounded">
                      <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +18%
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <span>ABHA Linked</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">Active ABDM Gateway</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full transition-all duration-1000" style={{ width: '91%' }}></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 4: Active Subscriptions & Revenue */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800/80 bg-white dark:bg-[#0b1121] shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 transition-all overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors pointer-events-none"></div>
            <CardContent className="p-5 sm:p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <IndianRupee className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1">
                    Active Subscriptions
                  </span>
                  <div className="flex items-baseline justify-end gap-2">
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none">
                      {stats?.activeSubscriptions || hospitals.filter(h => h.subscriptionStatus === 'ACTIVE').length || 0}
                    </h3>
                    <span className="text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                      <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> +10%
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-2 border-t border-slate-100 dark:border-slate-800/60">
                <span>Monthly Inflow</span>
                <span className="font-bold text-emerald-600">₹{(stats?.revenue || 0).toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: '74%' }}></div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 3. Interactive Animated Chart & Network Distribution Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Growth Curve Chart (2 Cols) */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] lg:col-span-2 overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <CardTitle className="text-base sm:text-lg font-black text-slate-800 dark:text-white">
                  Platform Growth & Trajectory
                </CardTitle>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interactive timeline across recurring subscriptions and clinical adoption.</p>
            </div>

            {/* Switchable Metric Toggle */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl text-xs font-bold w-full sm:w-auto">
              {[
                { key: 'patients', label: 'Patients' },
                { key: 'revenue', label: 'Revenue (₹)' },
                { key: 'consults', label: 'Consults' },
              ].map(m => (
                <button
                  key={m.key}
                  onClick={() => setChartMetric(m.key as any)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    chartMetric === m.key
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="p-3 sm:p-6">
            {/* SVG Interactive Area Chart */}
            <div className="relative w-full h-52 sm:h-64 overflow-x-auto">
              <svg className="w-full min-w-[460px] h-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="50%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>

                {/* Horizontal Guide Grid Lines */}
                {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => (
                  <line
                    key={i}
                    x1={paddingX}
                    y1={svgHeight - paddingY - ratio * (svgHeight - paddingY * 2)}
                    x2={svgWidth - paddingX}
                    y2={svgHeight - paddingY - ratio * (svgHeight - paddingY * 2)}
                    stroke="currentColor"
                    className="text-slate-100 dark:text-slate-800/80"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Animated Gradient Area */}
                <path d={areaD} fill="url(#areaGradient)" />

                {/* Animated Line Path */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#lineGradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Points on Line */}
                {points.map((p, idx) => (
                  <g key={idx} className="cursor-pointer group">
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={hoveredChartIndex === idx ? "7" : "4.5"}
                      className="fill-white dark:fill-[#0b1121] stroke-emerald-500 stroke-[3] transition-all"
                      onMouseEnter={() => setHoveredChartIndex(idx)}
                      onMouseLeave={() => setHoveredChartIndex(null)}
                    />
                    {/* Tooltip on Hover */}
                    {hoveredChartIndex === idx && (
                      <g>
                        <rect
                          x={Math.min(Math.max(p.x - 45, 6), svgWidth - 96)}
                          y={Math.max(p.y - 42, 4)}
                          width="90"
                          height="32"
                          rx="8"
                          className="fill-slate-900 dark:fill-white"
                        />
                        <text
                          x={Math.min(Math.max(p.x, 51), svgWidth - 51)}
                          y={Math.max(p.y - 22, 24)}
                          textAnchor="middle"
                          className="fill-white dark:fill-slate-900 font-bold text-[11px]"
                        >
                          {chartMetric === 'revenue' ? `₹${p[chartMetric].toLocaleString()}` : p[chartMetric].toLocaleString()}
                        </text>
                      </g>
                    )}
                    {/* Month Label */}
                    <text
                      x={p.x}
                      y={svgHeight - 10}
                      textAnchor="middle"
                      className="text-[11px] font-bold fill-slate-400 dark:fill-slate-500"
                    >
                      {p.month}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Current Momentum: Strong
              </span>
              <span>Predicted Q4 Annualized Growth: <strong className="text-slate-800 dark:text-white">+32.4%</strong></span>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Tier Distribution Radial / Donut Card */}
        <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] lg:col-span-1 flex flex-col justify-between">
          <CardHeader className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center justify-between">
              <span>Subscription Share</span>
              <Badge className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 text-[10px]">
                SaaS Plans
              </Badge>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5 flex-1 flex flex-col justify-center items-center">
            {/* SVG Modern Donut */}
            <div className="relative w-40 h-40 my-2 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" className="stroke-slate-100 dark:stroke-slate-800/80 stroke-[12] fill-none" />
                {/* Premium Segment (60%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  className="stroke-blue-500 stroke-[12] fill-none transition-all duration-1000"
                  strokeDasharray="238.7"
                  strokeDashoffset="95.5"
                />
                {/* Basic Segment (30%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  className="stroke-emerald-500 stroke-[12] fill-none transition-all duration-1000"
                  strokeDasharray="238.7"
                  strokeDashoffset="167"
                  transform="rotate(216 50 50)"
                />
              </svg>

              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-slate-800 dark:text-white leading-none">
                  {stats?.totalClinics || hospitals.length || 0}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Clinics</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full space-y-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Premium Plan (₹7,500/mo)
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">60%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Basic Plan (₹2,500/mo)
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">30%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"></span> Free Community
                </span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">10%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4. Tab Navigation: Clinics & Subscriptions | User Management */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-slate-100 dark:bg-[#0b1121] p-1 rounded-2xl border border-slate-200 dark:border-slate-800 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('clinics')}
              className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'clinics'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
              }`}
            >
              Clinics & Subscriptions ({filteredHospitals.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'users'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
              }`}
            >
              User Management ({users.length})
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'approvals'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-amber-600'
              }`}
            >
              <span>Pending Approvals</span>
              {pendingRequests.length > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === 'approvals' ? 'bg-white text-amber-700' : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400'
                }`}>
                  {pendingRequests.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Content: Clinics Table */}
        {activeTab === 'clinics' && (
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] overflow-hidden">
            <CardHeader className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white">
                  Registered Hospitals & Clinics
                </CardTitle>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Manage subscription tiers, billing status, and infrastructure access.</p>
              </div>

              {/* Search & Select Filters - Mobile Responsive Wrap */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="Search clinic or city..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-10 rounded-xl text-xs border-slate-200 dark:border-slate-800"
                  />
                </div>

                <Select value={stateFilter} onValueChange={(val) => setStateFilter(val || '')}>
                  <SelectTrigger className="flex-1 sm:w-[130px] h-10 rounded-xl text-xs font-bold border-slate-200 dark:border-slate-800">
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All States">All States</SelectItem>
                    {stats?.clinicsByState?.map((c: any) => (
                      <SelectItem key={c.state} value={c.state}>{c.state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={planFilter} onValueChange={(val) => setPlanFilter(val || '')}>
                  <SelectTrigger className="flex-1 sm:w-[120px] h-10 rounded-xl text-xs font-bold border-slate-200 dark:border-slate-800">
                    <SelectValue placeholder="Plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All Plans">All Plans</SelectItem>
                    <SelectItem value="FREE">Free</SelectItem>
                    <SelectItem value="BASIC">Basic</SelectItem>
                    <SelectItem value="PREMIUM">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            {/* Responsive Table */}
            <div className="overflow-x-auto">
              <Table className="text-xs">
                <TableHeader className="bg-slate-50/60 dark:bg-slate-900/40">
                  <TableRow className="border-slate-100 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <TableHead className="py-3 px-4">#</TableHead>
                    <TableHead className="py-3">Clinic Name</TableHead>
                    <TableHead className="py-3">Location</TableHead>
                    <TableHead className="py-3">Onboarded</TableHead>
                    <TableHead className="py-3 text-center">Doctors</TableHead>
                    <TableHead className="py-3 text-center">Patients</TableHead>
                    <TableHead className="py-3">Plan</TableHead>
                    <TableHead className="py-3">Status</TableHead>
                    <TableHead className="py-3 text-right pr-6">Manage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {filteredHospitals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-10 text-slate-400">
                        No clinics match your search or filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredHospitals.map((h, i) => (
                      <TableRow key={h.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        <TableCell className="px-4 font-mono text-slate-400">{i + 1}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-100 dark:border-emerald-800/60">
                              {h.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-bold text-slate-800 dark:text-white">{h.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-500">
                          {h.city || 'Unknown'}, {h.state || 'Unknown'}
                        </TableCell>
                        <TableCell className="text-slate-500 whitespace-nowrap">
                          {format(new Date(h.createdAt), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className="text-center font-bold text-slate-700 dark:text-slate-300">
                          {h._count?.doctors || 0}
                        </TableCell>
                        <TableCell className="text-center font-bold text-slate-700 dark:text-slate-300">
                          {h._count?.patients ? h._count.patients.toLocaleString() : 0}
                        </TableCell>
                        <TableCell>
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            h.subscriptionPlan === 'PREMIUM'
                              ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800'
                              : h.subscriptionPlan === 'BASIC'
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400'
                          }`}>
                            {h.subscriptionPlan}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 font-bold text-[11px]">
                            {h.subscriptionStatus === 'ACTIVE' ? (
                              <>
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                <span className="text-emerald-600">Active</span>
                              </>
                            ) : (
                              <>
                                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                <span className="text-rose-600">Past Due</span>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-6 whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedHospital(h)}
                            className="h-8 rounded-lg text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-xs font-bold"
                          >
                            Manage Plan
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* Tab Content: Users Management */}
        {activeTab === 'users' && (
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] overflow-hidden">
            <CardHeader className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">
                Platform User Accounts
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">All doctors, receptionists, pharmacists, and clinic admins registered on Arogya Sangam.</p>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table className="text-xs">
                <TableHeader className="bg-slate-50/60 dark:bg-slate-900/40">
                  <TableRow className="border-slate-100 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <TableHead className="py-3 px-4">#</TableHead>
                    <TableHead className="py-3">Name / Contact</TableHead>
                    <TableHead className="py-3">Role</TableHead>
                    <TableHead className="py-3">Clinic / Tenant</TableHead>
                    <TableHead className="py-3">Approval Status</TableHead>
                    <TableHead className="py-3">Created On</TableHead>
                    <TableHead className="py-3 text-right pr-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-slate-400">
                        No user records available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((u, i) => (
                      <TableRow key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <TableCell className="px-4 font-mono text-slate-400">{i + 1}</TableCell>
                        <TableCell>
                          <div className="font-bold text-slate-800 dark:text-white">{u.name || 'Staff User'}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{u.phone}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-bold text-[10px]">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300 font-medium">
                          {u.tenant?.name || 'General Platform'}
                        </TableCell>
                        <TableCell>
                          {u.approvalStatus === 'PENDING' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 animate-pulse">
                              <Clock className="w-3 h-3" /> Waiting Approval
                            </span>
                          ) : u.approvalStatus === 'REJECTED' ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                              Rejected
                            </span>
                          ) : u.isActive ? (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600">
                              Active
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500">
                              Disabled
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-500">
                          {format(new Date(u.createdAt), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className="text-right pr-6 whitespace-nowrap">
                          {u.approvalStatus === 'PENDING' && u.role === 'ADMIN' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                disabled={actionLoadingId === u.id}
                                onClick={() => handleApprove(u.id, u.name)}
                                className="h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm"
                              >
                                <UserCheck className="w-3 h-3" />
                                Approve
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={actionLoadingId === u.id}
                                onClick={() => {
                                  setRejectTargetUser(u);
                                  setRejectionReason('');
                                  setRejectDialogOpen(true);
                                }}
                                className="h-7 px-2.5 rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 text-[11px] font-bold flex items-center gap-1"
                              >
                                <UserX className="w-3 h-3" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 font-medium">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* Tab Content: Pending Approvals */}
        {activeTab === 'approvals' && (
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121] overflow-hidden">
            <CardHeader className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-white">
                    Registration Requests Pending Approval
                  </CardTitle>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400">
                    {pendingRequests.length} Pending
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Review new Hospital Admin registrations. Once accepted, hospitals will receive login access immediately.
                </p>
              </div>
            </CardHeader>

            <div className="overflow-x-auto">
              <Table className="text-xs">
                <TableHeader className="bg-slate-50/60 dark:bg-slate-900/40">
                  <TableRow className="border-slate-100 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <TableHead className="py-3 px-4">#</TableHead>
                    <TableHead className="py-3">Applicant / Phone</TableHead>
                    <TableHead className="py-3">Role Requested</TableHead>
                    <TableHead className="py-3">Clinic / Center Name</TableHead>
                    <TableHead className="py-3">Credentials / Details</TableHead>
                    <TableHead className="py-3">Registered On</TableHead>
                    <TableHead className="py-3 text-right pr-6">Decision Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {pendingRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <CheckCircle className="w-10 h-10 text-emerald-500" />
                          <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">All Registration Requests Approved!</h4>
                          <p className="text-xs text-slate-400">There are no pending accounts waiting for review right now.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pendingRequests.map((req, i) => (
                      <TableRow key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <TableCell className="px-4 font-mono text-slate-400">{i + 1}</TableCell>
                        <TableCell>
                          <div className="font-bold text-slate-800 dark:text-white">{req.name || 'Applicant'}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{req.phone}</div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`font-bold text-[10px] ${
                              req.role === 'ADMIN' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                              req.role === 'DOCTOR' ? 'bg-purple-50 text-purple-600 border-purple-200' :
                              req.role === 'PHARMACY' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              req.role === 'LABORATORY' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                              req.role === 'RADIOLOGY' ? 'bg-cyan-50 text-cyan-600 border-cyan-200' :
                              'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {req.role === 'ADMIN' ? 'Hospital Admin' : req.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-700 dark:text-slate-200 font-semibold">
                          {req.tenant?.name || 'General Platform'}
                          {(req.tenant?.city || req.tenant?.state) && (
                            <div className="text-[10px] text-slate-400 font-normal">
                              {[req.tenant?.city, req.tenant?.state].filter(Boolean).join(', ')}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-500 text-[11px]">
                          {req.doctor && (
                            <div>
                              <span className="font-semibold text-slate-700 dark:text-slate-300">{req.doctor.specialization}</span>
                              {req.doctor.qualification && <span className="text-slate-400 ml-1">({req.doctor.qualification})</span>}
                            </div>
                          )}
                          {req.pharmacist && (
                            <div>
                              <span className="font-mono text-slate-600 dark:text-slate-300">Lic: {req.pharmacist.licenseNumber}</span>
                              {req.pharmacist.ownerName && <div className="text-slate-400">Owner: {req.pharmacist.ownerName}</div>}
                            </div>
                          )}
                          {req.laboratory && (
                            <div>
                              <span className="font-mono text-slate-600 dark:text-slate-300">Lic: {req.laboratory.licenseNumber}</span>
                              {req.laboratory.ownerName && <div className="text-slate-400">Owner: {req.laboratory.ownerName}</div>}
                            </div>
                          )}
                          {req.radiology && (
                            <div>
                              <span className="font-mono text-slate-600 dark:text-slate-300">Lic: {req.radiology.licenseNumber}</span>
                              {req.radiology.ownerName && <div className="text-slate-400">Owner: {req.radiology.ownerName}</div>}
                            </div>
                          )}
                          {req.patient && (
                            <div>
                              <span className="text-slate-600 dark:text-slate-300">Gender: {req.patient.gender}</span>
                            </div>
                          )}
                          {req.role === 'ADMIN' && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">New Clinic Workspace</span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-500 whitespace-nowrap">
                          {format(new Date(req.createdAt), 'MMM dd, yyyy • HH:mm')}
                        </TableCell>
                        <TableCell className="text-right pr-6 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              disabled={actionLoadingId === req.id}
                              onClick={() => handleApprove(req.id, req.name)}
                              className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              {actionLoadingId === req.id ? 'Approving...' : 'Approve'}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={actionLoadingId === req.id}
                              onClick={() => {
                                setRejectTargetUser(req);
                                setRejectionReason('');
                                setRejectDialogOpen(true);
                              }}
                              className="h-8 rounded-xl text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950 text-xs font-bold flex items-center gap-1.5"
                            >
                              <UserX className="w-3.5 h-3.5" />
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>

      {/* 5. Add New Clinic Dialog Modal */}
      <Dialog open={addClinicOpen} onOpenChange={setAddClinicOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              Onboard New Hospital / Clinic
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Create a tenant clinic instance with dedicated admin credentials.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateClinic} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Hospital / Clinic Name</Label>
              <Input
                required
                placeholder="e.g. Fortis Care Hospital"
                value={newClinicForm.hospitalName}
                onChange={e => setNewClinicForm({ ...newClinicForm, hospitalName: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Official Email</Label>
              <Input
                type="email"
                required
                placeholder="admin@hospital.com"
                value={newClinicForm.email}
                onChange={e => setNewClinicForm({ ...newClinicForm, email: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Administrator Phone</Label>
              <Input
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={newClinicForm.hospitalPhone}
                onChange={e => setNewClinicForm({ ...newClinicForm, hospitalPhone: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">City</Label>
                <Input
                  placeholder="e.g. Mumbai"
                  value={newClinicForm.city}
                  onChange={e => setNewClinicForm({ ...newClinicForm, city: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">State</Label>
                <Input
                  placeholder="e.g. Maharashtra"
                  value={newClinicForm.state}
                  onChange={e => setNewClinicForm({ ...newClinicForm, state: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setAddClinicOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl">
                Onboard Clinic
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 6. Manage Clinic Subscription Dialog */}
      <Dialog open={!!selectedHospital} onOpenChange={() => setSelectedHospital(null)}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" />
              Manage Subscription Plan
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {selectedHospital?.name} • Update SaaS tier and account billing standing.
            </DialogDescription>
          </DialogHeader>

          {selectedHospital && (
            <div className="space-y-4 text-xs pt-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Plan:</span>
                  <span className="font-bold text-slate-800 dark:text-white">{selectedHospital.subscriptionPlan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold text-emerald-600">{selectedHospital.subscriptionStatus}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold">Select New Subscription Plan</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['FREE', 'BASIC', 'PREMIUM'].map(plan => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => handleUpdateSubscription(selectedHospital.id, plan, selectedHospital.subscriptionStatus)}
                      className={`p-3 rounded-xl border text-xs font-bold text-center transition-all ${
                        selectedHospital.subscriptionPlan === plan
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Label className="text-xs font-bold">Change Account Status</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateSubscription(selectedHospital.id, selectedHospital.subscriptionPlan, 'ACTIVE')}
                    className="text-emerald-600 border-emerald-200 dark:border-emerald-800 font-bold text-xs"
                  >
                    Set Active
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateSubscription(selectedHospital.id, selectedHospital.subscriptionPlan, 'PAST_DUE')}
                    className="text-rose-600 border-rose-200 dark:border-rose-800 font-bold text-xs"
                  >
                    Set Past Due
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-rose-600">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              Reject Registration Request
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Are you sure you want to decline registration for <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.name || rejectTargetUser?.phone}</span>?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>Role:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.role}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Phone:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.phone}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Organization:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.tenant?.name || 'N/A'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Rejection Reason (will be shown to applicant upon login attempt)
              </Label>
              <Input
                placeholder="e.g. Incomplete credentials or license verification failed."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="h-10 rounded-xl text-xs"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              className="rounded-xl text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={actionLoadingId !== null}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs h-9"
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
