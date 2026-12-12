'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { 
  Download, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  FileText, 
  Pill, 
  FlaskConical, 
  Plus, 
  ArrowRight, 
  ChevronRight,
  Phone,
  Droplets,
  MapPin,
  User,
  Activity,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Stethoscope,
  Receipt,
  Eye,
  XCircle
} from 'lucide-react';
import { AbhaVerificationModal } from '@/components/abdm/AbhaVerificationModal';

const formatTime12h = (time24?: string) => {
  if (!time24) return '';
  const [hoursStr, minutes] = time24.split(':');
  if (!hoursStr || !minutes) return time24;
  let hours = parseInt(hoursStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; 
  return `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

export default function PatientDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [downloadingBillId, setDownloadingBillId] = useState<string | null>(null);

  // Booking Modal
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookData, setBookData] = useState({ doctorId: '', date: '', time: '', reason: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  
  // ABDM State
  const [isAbhaModalOpen, setIsAbhaModalOpen] = useState(false);

  // Tabs State
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [cancellingAptId, setCancellingAptId] = useState<string | null>(null);

  const handleCancelAppointment = async (aptId: string) => {
    setCancellingAptId(aptId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/appointments/${aptId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success('Appointment cancelled successfully.');
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to cancel appointment');
      }
    } catch {
      toast.error('Network error while cancelling appointment');
    } finally {
      setCancellingAptId(null);
    }
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [profRes, aptRes, docRes, rxRes, repRes, billRes] = await Promise.all([
        fetch('/api/patient/profile', { headers }),
        fetch('/api/patient/appointments', { headers }),
        fetch('/api/patient/doctors', { headers }),
        fetch('/api/patient/prescriptions', { headers }).catch(() => null),
        fetch('/api/patient/lab-reports', { headers }).catch(() => null),
        fetch('/api/patient/bills', { headers }).catch(() => null),
      ]);

      if (profRes.ok) setProfile(await profRes.json());
      if (aptRes.ok) setAppointments(await aptRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
      if (rxRes && rxRes.ok) setPrescriptions(await rxRes.json());
      if (repRes && repRes.ok) setReports(await repRes.json());
      if (billRes && billRes.ok) setBills(await billRes.json());
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchData(); 
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookData.doctorId || !bookData.date || !bookData.time) {
      toast.error('Please select doctor, date and time');
      return;
    }

    setBookingLoading(true);
    const dateTime = new Date(`${bookData.date}T${bookData.time}`);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/patient/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          doctorId: bookData.doctorId,
          date: dateTime.toISOString(),
          reason: bookData.reason
        }),
      });

      if (res.ok) {
        toast.success('Appointment booked successfully!');
        setIsBookOpen(false);
        setBookData({ doctorId: '', date: '', time: '', reason: '' });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to book appointment');
      }
    } catch (e) {
      toast.error('Network error while booking appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  const downloadPrescription = (prescriptionId: string, prescriptionNum?: string) => {
    const token = localStorage.getItem('token');
    fetch(`/api/patient/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error();
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionNum || prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription PDF downloaded');
    })
    .catch(() => toast.error('Failed to download prescription'));
  };

  const downloadBillPdf = async (billId: string, billNumber?: string) => {
    setDownloadingBillId(billId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/bills/${billId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${billNumber || billId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice PDF downloaded');
    } catch {
      toast.error('Failed to download invoice PDF');
    } finally {
      setDownloadingBillId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading health portal…</span>
      </div>
    );
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const upcomingAppointments = appointments.filter((apt: any) => 
    apt.status === 'SCHEDULED' && new Date(apt.date) >= now
  );

  const historyAppointments = appointments.filter((apt: any) => 
    apt.status !== 'SCHEDULED' || new Date(apt.date) < now
  );

  const activeAppointments = activeTab === 'upcoming' ? upcomingAppointments : historyAppointments;

  const dispensedCount = prescriptions.filter((p: any) => p.isDispensed === true).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <AbhaVerificationModal 
        isOpen={isAbhaModalOpen} 
        onClose={() => setIsAbhaModalOpen(false)} 
        onSuccess={(abha) => {
          setProfile({ ...profile, abhaNumber: abha });
          fetchData();
        }} 
      />

      {/* ── Top Header Hero Banner ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Welcome back, {profile?.name || 'Patient'}
            </h1>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
              Personal Portal
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access your medical history, prescriptions, ABDM health records, and booked appointments
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/patient/book">
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-4 rounded-xl shadow-sm shadow-emerald-600/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Book Appointment
            </Button>
          </Link>

          {!profile?.abhaNumber && (
            <Button
              onClick={() => setIsAbhaModalOpen(true)}
              variant="outline"
              className="border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 text-xs font-semibold h-10 px-4 rounded-xl flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Link ABHA
            </Button>
          )}
        </div>
      </div>

      {/* ── 4 KPI Stats Cards matching Super Admin ── */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {/* Card 1: Upcoming Appointments */}
        <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Upcoming Visits</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {upcomingAppointments.length}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              <span>Next: {upcomingAppointments[0] ? format(new Date(upcomingAppointments[0].date), 'dd MMM') : 'None'}</span>
            </div>
          </div>
          {/* Micro Sparkline */}
          <div className="flex items-end gap-1 h-5 mt-3 opacity-60">
            <div className="flex-1 bg-emerald-500/20 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-emerald-500/40 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-emerald-500/30 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-emerald-500/60 h-4 rounded-t-sm"></div>
            <div className="flex-1 bg-emerald-500 h-5 rounded-t-sm"></div>
          </div>
        </div>

        {/* Card 2: Prescriptions */}
        <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Prescriptions</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-xl">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {prescriptions.length}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 font-semibold mt-1">
              <span>Digital EMRs linked</span>
            </div>
          </div>
          <div className="flex items-end gap-1 h-5 mt-3 opacity-60">
            <div className="flex-1 bg-blue-500/30 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-blue-500/50 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-blue-500/30 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-blue-500/70 h-4 rounded-t-sm"></div>
            <div className="flex-1 bg-blue-500 h-5 rounded-t-sm"></div>
          </div>
        </div>

        {/* Card 3: Dispensed Medicines */}
        <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Dispensed Medicines</span>
            <div className="p-2 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-xl">
              <Pill className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {dispensedCount}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-purple-600 dark:text-purple-400 font-semibold mt-1">
              <span>From network pharmacies</span>
            </div>
          </div>
          <div className="flex items-end gap-1 h-5 mt-3 opacity-60">
            <div className="flex-1 bg-purple-500/20 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-purple-500/40 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-purple-500/60 h-4 rounded-t-sm"></div>
            <div className="flex-1 bg-purple-500/50 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-purple-500 h-5 rounded-t-sm"></div>
          </div>
        </div>

        {/* Card 4: Lab & Diagnostics */}
        <div className="bg-white dark:bg-[#0b1121] p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider">Lab Reports</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-xl">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {reports.length}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1">
              <span>Ready for download</span>
            </div>
          </div>
          <div className="flex items-end gap-1 h-5 mt-3 opacity-60">
            <div className="flex-1 bg-amber-500/30 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-amber-500/40 h-2 rounded-t-sm"></div>
            <div className="flex-1 bg-amber-500/60 h-4 rounded-t-sm"></div>
            <div className="flex-1 bg-amber-500/40 h-3 rounded-t-sm"></div>
            <div className="flex-1 bg-amber-500 h-5 rounded-t-sm"></div>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid: Left Profile Card + Right Appointments ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Patient Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-col items-center text-center">
              {profile?.profileImage ? (
                <img 
                  src={profile.profileImage} 
                  alt={profile?.name} 
                  className="h-20 w-20 rounded-full object-cover border-2 border-emerald-500/20 shadow-md mb-2 ring-2 ring-emerald-500/30"
                />
              ) : (
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-2xl shadow-md mb-2 border-2 border-white/20">
                  {profile?.name ? profile.name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() : 'PT'}
                </div>
              )}
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-white">{profile?.name || 'Patient'}</CardTitle>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-full px-2.5 py-0.5 uppercase tracking-wider">
                  Patient • UID #{profile?.id ? profile.id.slice(0, 6) : '001'}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Phone</span>
                  <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">{profile?.phone || 'N/A'}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Age & Gender</span>
                  <span className="font-bold text-slate-800 dark:text-white mt-0.5 block capitalize">
                    {(() => {
                      if (!profile?.dob) return 'N/A';
                      const b = new Date(profile.dob);
                      if (isNaN(b.getTime())) return 'N/A';
                      const t = new Date();
                      let age = t.getFullYear() - b.getFullYear();
                      const m = t.getMonth() - b.getMonth();
                      if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
                      return `${age >= 0 ? age : 0} yrs, ${profile?.gender?.toLowerCase() || ''}`;
                    })()}
                  </span>
                </div>
              </div>

              {/* ABHA Badge Block */}
              <div className="pt-2">
                {profile?.abhaNumber ? (
                  <div className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 p-3 rounded-xl flex items-center justify-between border border-emerald-200 dark:border-emerald-800">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">ABHA Linked</p>
                      <p className="font-mono font-bold text-xs mt-0.5">{profile.abhaNumber}</p>
                    </div>
                    <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                ) : (
                  <Button 
                    onClick={() => setIsAbhaModalOpen(true)}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-sm flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-bold"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Link National ABHA Account
                  </Button>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-semibold">Blood Group</span>
                  <span className="font-bold text-slate-800 dark:text-white bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-md border border-red-100 dark:border-red-900/60 text-[11px]">
                    {profile?.bloodGroup ? profile.bloodGroup.replace('_POSITIVE', ' +').replace('_NEGATIVE', ' -') : 'Not Set'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block mb-0.5">Address</span>
                  <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                    {profile?.addressLine1 ? (
                      <>
                        {profile.addressLine1}
                        {profile.city && `, ${profile.city}`}
                        {profile.state && `, ${profile.state}`}
                        {profile.postalCode && ` - ${profile.postalCode}`}
                      </>
                    ) : (
                      'No address provided yet'
                    )}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/patient/profile">
                  <Button variant="outline" className="w-full h-9 rounded-xl border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                    Manage Full Profile Settings
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Appointments Activity */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-500" />
                  Appointments & Consultations
                </CardTitle>
              </div>

              {/* Tab Switcher */}
              <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
                <button
                  onClick={() => setActiveTab('upcoming')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    activeTab === 'upcoming' 
                      ? 'bg-white dark:bg-[#064e3b] text-slate-900 dark:text-white shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Upcoming ({upcomingAppointments.length})
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    activeTab === 'history' 
                      ? 'bg-white dark:bg-[#064e3b] text-slate-900 dark:text-white shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  History ({historyAppointments.length})
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {activeAppointments.length === 0 ? (
                <div className="p-5 sm:p-8 text-center text-slate-400 dark:text-slate-500">
                  <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-300">
                    {activeTab === 'upcoming' ? 'No upcoming appointments scheduled' : 'No past appointment history found'}
                  </p>
                  <p className="text-xs mt-1">Book a consultation with verified hospital specialists</p>
                  {activeTab === 'upcoming' && (
                    <Link href="/patient/book">
                      <Button
                        className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl h-9 px-4"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" /> Book Your Next Visit
                      </Button>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {activeAppointments.map((apt: any) => (
                    <div 
                      key={apt.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:border-emerald-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0">
                          <Stethoscope className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                              Dr. {apt.doctor?.name || 'Physician'}
                            </h4>
                            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md font-semibold">
                              {apt.doctor?.specialization || 'Clinical'}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                            <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                              <Calendar className="w-3 h-3 text-emerald-500" />
                              {format(new Date(apt.date), 'dd MMM yyyy')}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {apt.timeSlot ? formatTime12h(apt.timeSlot) : format(new Date(apt.date), 'hh:mm a')}
                            </span>
                            {apt.reason && (
                              <span className="text-slate-400 italic">
                                "{apt.reason}"
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          apt.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' :
                          apt.status === 'CANCELLED' ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400 border border-red-200 dark:border-red-800' :
                          'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                        }`}>
                          {apt.status}
                        </span>

                        {activeTab === 'upcoming' && apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={cancellingAptId === apt.id}
                            onClick={() => handleCancelAppointment(apt.id)}
                            className="h-8 text-xs rounded-xl border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold"
                          >
                            {cancellingAptId === apt.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <><XCircle className="w-3.5 h-3.5 mr-1" /> Cancel</>
                            )}
                          </Button>
                        )}

                        {apt.status === 'COMPLETED' && apt.prescription && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => downloadPrescription(apt.prescription.id, apt.prescription.prescriptionNumber)}
                            className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 font-semibold"
                          >
                            <Download className="w-3.5 h-3.5 mr-1" /> Rx PDF
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Invoices & Hospital Bills */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-500" />
                My Invoices & Bills ({bills.length})
              </CardTitle>
              <Link href="/patient/bills" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {bills.length === 0 ? (
                <div className="p-5 sm:p-6 text-center text-slate-400 dark:text-slate-500">
                  <Receipt className="w-9 h-9 mx-auto mb-2 opacity-30" />
                  <p className="font-bold text-sm text-slate-700 dark:text-slate-300">No invoices available yet</p>
                  <p className="text-xs mt-1">Bills generated from the hospital billing desk will appear here automatically</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bills.slice(0, 5).map((bill: any) => (
                    <div
                      key={bill.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:border-emerald-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md">
                            {bill.billNumber}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            bill.status === 'PAID'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : bill.status === 'PARTIALLY_PAID'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                          }`}>
                            {bill.status}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {bill.tenant?.name || 'Hospital Billing'}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-emerald-500" />
                            {format(new Date(bill.date), 'dd MMM yyyy')}
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            ₹ {Number(bill.total || 0).toFixed(2)}
                          </span>
                          <span>{bill.items?.length || 0} item(s)</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedBill(bill)}
                          className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadBillPdf(bill.id, bill.billNumber)}
                          disabled={downloadingBillId === bill.id}
                          className="h-8 text-xs rounded-xl border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-semibold"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" />
                          {downloadingBillId === bill.id ? 'Downloading...' : 'Download PDF'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Bill Preview Modal ── */}
      <Dialog open={!!selectedBill} onOpenChange={(open) => !open && setSelectedBill(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800">
          {selectedBill && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <Receipt className="w-5 h-5 text-emerald-600" />
                  Invoice {selectedBill.billNumber}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-xs sm:text-sm pt-1">
                <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="font-bold text-emerald-700 dark:text-emerald-400">{selectedBill.tenant?.name || 'Hospital'}</p>
                    <p className="text-xs text-slate-500">{format(new Date(selectedBill.date), 'dd MMM yyyy')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{selectedBill.status}</p>
                    {selectedBill.paymentMethod && <p className="text-xs text-slate-500">Method: {selectedBill.paymentMethod}</p>}
                  </div>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[340px]">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="p-2.5">Item</th>
                        <th className="p-2.5 text-right">Price</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedBill.items?.map((it: any, idx: number) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium">{it.description}</td>
                          <td className="p-2.5 text-right font-mono">₹ {Number(it.unitPrice || 0).toFixed(2)}</td>
                          <td className="p-2.5 text-center">{it.quantity}</td>
                          <td className="p-2.5 text-right font-mono font-bold">₹ {Number(it.totalPrice || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end">
                  <div className="w-full sm:w-56 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal:</span>
                      <span>₹ {Number(selectedBill.subtotal || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({Number(selectedBill.discount || 0)}%):</span>
                      <span>- ₹ {(Number(selectedBill.subtotal || 0) * (Number(selectedBill.discount || 0) / 100)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Tax ({Number(selectedBill.tax || 0)}%):</span>
                      <span>₹ {((Math.max(0, Number(selectedBill.subtotal || 0) - Number(selectedBill.subtotal || 0) * (Number(selectedBill.discount || 0) / 100))) * (Number(selectedBill.tax || 0) / 100)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 font-bold text-sm">
                      <span>Grand Total:</span>
                      <span className="text-emerald-600 font-black">₹ {Number(selectedBill.total || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <Button
                    onClick={() => downloadBillPdf(selectedBill.id, selectedBill.billNumber)}
                    disabled={downloadingBillId === selectedBill.id}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {downloadingBillId === selectedBill.id ? 'Downloading...' : 'Download Invoice PDF'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Book Appointment Modal ── */}
      <Dialog open={isBookOpen} onOpenChange={setIsBookOpen}>
        <DialogContent className="sm:max-w-[460px] max-h-[90dvh] overflow-y-auto p-0 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <DialogHeader className="bg-gradient-to-r from-[#064e3b] to-[#047857] p-5 sm:p-6 pr-10 text-white text-left">
            <DialogTitle className="text-lg font-bold">Book Medical Consultation</DialogTitle>
            <p className="text-xs text-emerald-100 mt-1">Schedule an outpatient consultation with a hospital specialist</p>
          </DialogHeader>

          <form onSubmit={handleBook} className="p-4 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Specialist / Doctor <span className="text-red-500">*</span></Label>
              <Select 
                value={bookData.doctorId} 
                onValueChange={v => setBookData({ ...bookData, doctorId: v || '' })}
              >
                <SelectTrigger className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs sm:text-sm h-10">
                  <SelectValue placeholder="Choose a doctor" />
                </SelectTrigger>
                <SelectContent className="dark:bg-[#0b1121] dark:border-slate-800">
                  {doctors.map(d => (
                    <SelectItem key={d.id} value={d.id} className="text-xs">
                      Dr. {d.name} ({d.specialization})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date <span className="text-red-500">*</span></Label>
                <Input 
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={bookData.date}
                  onChange={e => setBookData({ ...bookData, date: e.target.value })}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs h-10"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Time Slot <span className="text-red-500">*</span></Label>
                <Input 
                  type="time"
                  value={bookData.time}
                  onChange={e => setBookData({ ...bookData, time: e.target.value })}
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs h-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Symptoms / Reason for Visit</Label>
              <Input 
                value={bookData.reason}
                onChange={e => setBookData({ ...bookData, reason: e.target.value })}
                placeholder="e.g. Regular checkup, viral fever, knee pain"
                className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900 text-xs h-10"
              />
            </div>

            <Button
              type="submit"
              disabled={bookingLoading}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs mt-2"
            >
              {bookingLoading ? <><Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> Booking Appointment…</> : 'Confirm Appointment'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
