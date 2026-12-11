'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  CheckCircle, 
  Clock, 
  FlaskConical, 
  Download, 
  Eye, 
  Upload, 
  Search, 
  RefreshCw, 
  Calendar, 
  User, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  FileCheck2,
  Stethoscope,
  TrendingUp,
  X
} from 'lucide-react';

export default function LaboratoryDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Upload state
  const [uploadPrescription, setUploadPrescription] = useState<any | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('/api/laboratory/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      } else {
        toast.error('Failed to load lab tests');
      }
    } catch (error) {
      toast.error('Network error loading lab tests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchPrescriptions();
  };

  const handleUploadSubmit = async () => {
    if (!uploadPrescription || !file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`/api/laboratory/prescriptions/${uploadPrescription.id}/report`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (res.ok) {
        toast.success('Lab diagnostic report uploaded successfully');
        setUploadPrescription(null);
        setFile(null);
        fetchPrescriptions();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to upload report');
      }
    } catch (error) {
      toast.error('Network error during report upload');
    } finally {
      setUploading(false);
    }
  };

  const downloadPdf = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/laboratory/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription PDF downloaded');
    } catch (e) {
      toast.error('Failed to download PDF');
    }
  };

  const viewPdf = async (prescriptionId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/laboratory/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (e) {
      toast.error('Failed to view PDF');
    }
  };

  // Metrics
  const totalTests = prescriptions.length;
  const pendingCount = prescriptions.filter(p => !p.labReports || p.labReports.length === 0).length;
  const completedCount = prescriptions.filter(p => p.labReports && p.labReports.length > 0).length;
  const todayCount = prescriptions.filter(p => {
    const today = new Date().toISOString().split('T')[0];
    return p.createdAt && p.createdAt.startsWith(today);
  }).length;

  // Filtered List
  const filteredPrescriptions = prescriptions.filter(p => {
    const hasReport = p.labReports && p.labReports.length > 0;
    if (filterTab === 'pending' && hasReport) return false;
    if (filterTab === 'completed' && !hasReport) return false;

    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const patientName = p.patient?.name?.toLowerCase() || '';
    const patientPhone = p.patient?.phone || '';
    const doctorName = p.doctor?.name?.toLowerCase() || '';
    const tests = p.tests?.map((t: any) => t.testName || t.name).join(' ').toLowerCase() || '';

    return patientName.includes(query) || patientPhone.includes(query) || doctorName.includes(query) || tests.includes(query);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      
      {/* Top Banner Overview matching Super Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Diagnostic Test Queue
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Process patient laboratory tests, generate reports, and upload diagnostic findings.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>

          <Button 
            onClick={handleRefresh} 
            disabled={refreshing}
            variant="outline"
            className="rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold h-10 px-4 shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Queue
          </Button>
        </div>
      </div>

      {/* 4 Animated KPI Cards matching Super Admin */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tests */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Lab Orders</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{totalTests}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +14%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">All clinical test requests</div>
        </div>

        {/* Pending Reports */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Pending Tests</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">{pendingCount}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
              In Queue
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">Awaiting report upload</div>
        </div>

        {/* Completed & Uploaded */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Reports Uploaded</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-900/50 flex items-center justify-center text-teal-600 dark:text-teal-400">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">{completedCount}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full">
              <CheckCircle className="w-3 h-3 mr-0.5" /> Ready
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">Available to patient & doctor</div>
        </div>

        {/* Today's Orders */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Today's Orders</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">{todayCount}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full">
              Today
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">Received today</div>
        </div>
      </div>

      {/* Main Content Card with Super Admin Filter Pills & Search */}
      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl shadow-sm overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Filter Pills matching Super Admin */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full md:w-auto">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial text-center ${
                filterTab === 'all'
                  ? 'bg-white dark:bg-[#0b1121] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({totalTests})
            </button>
            <button
              onClick={() => setFilterTab('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial text-center ${
                filterTab === 'pending'
                  ? 'bg-white dark:bg-[#0b1121] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilterTab('completed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial text-center ${
                filterTab === 'completed'
                  ? 'bg-white dark:bg-[#0b1121] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter by patient, phone, doctor..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-3"></div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading laboratory test queue…</p>
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-100 dark:border-emerald-900/50">
              <FlaskConical className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Laboratory Orders Found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-sm mx-auto mt-1">
              {searchQuery ? 'No test orders match your search criteria.' : 'There are currently no prescriptions routed to this diagnostic laboratory.'}
            </p>
          </div>
        ) : (
          <div>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                  <TableRow>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Date & Time</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Patient Details</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Doctor</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Ordered Tests</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Status</TableHead>
                    <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5 pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredPrescriptions.map((p) => {
                    const isUploaded = p.labReports && p.labReports.length > 0;
                    return (
                      <TableRow key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                        <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-medium py-4">
                          {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                            {new Date(p.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-100 dark:border-emerald-800 shrink-0">
                              {p.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                                {p.patient?.name || 'Unknown Patient'}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {p.patient?.phone || 'No Phone'}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <div className="flex items-center gap-1.5">
                            <Stethoscope className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Dr. {p.doctor?.name || 'Consultant'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {p.tests && p.tests.length > 0 ? (
                              p.tests.map((t: any, idx: number) => (
                                <Badge key={idx} variant="outline" className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] py-0.5">
                                  {t.testName || t.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">Diagnostic Tests</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          {isUploaded ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              Report Ready
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              Pending
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="py-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => viewPdf(p.id)} 
                              className="h-8 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 rounded-lg px-2.5"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1 text-slate-500 dark:text-slate-400" /> View Rx
                            </Button>

                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id)} 
                              className="h-8 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 rounded-lg px-2.5"
                            >
                              <Download className="w-3.5 h-3.5 mr-1 text-slate-500 dark:text-slate-400" /> PDF
                            </Button>

                            <Button 
                              size="sm" 
                              onClick={() => {
                                setUploadPrescription(p);
                                setFile(null);
                              }} 
                              className={`h-8 font-bold text-xs rounded-lg px-3 transition-all ${
                                isUploaded 
                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700' 
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-950/20'
                              }`}
                            >
                              <Upload className="w-3.5 h-3.5 mr-1" />
                              {isUploaded ? 'Re-upload' : 'Upload Report'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View (< md) */}
            <div className="md:hidden p-3 space-y-3">
              {filteredPrescriptions.map((p) => {
                const isUploaded = p.labReports && p.labReports.length > 0;
                return (
                  <div key={p.id} className="p-3.5 sm:p-4 bg-slate-50/60 dark:bg-slate-900/50 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-100 dark:border-emerald-800 shrink-0">
                          {p.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {p.patient?.name || 'Unknown Patient'}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {p.patient?.phone || 'No Phone'}
                          </div>
                        </div>
                      </div>

                      {isUploaded ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
                          <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Pending
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-1 pt-1">
                      <span>Doctor: <strong>Dr. {p.doctor?.name}</strong></span>
                      <span className="text-slate-400">{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    </div>

                    {p.tests && p.tests.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {p.tests.map((t: any, idx: number) => (
                          <span key={idx} className="text-[10px] font-medium bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                            {t.testName || t.name}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => viewPdf(p.id)} 
                        className="flex-1 min-w-[90px] h-9 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> View Rx
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id)} 
                        className="h-9 px-3 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" /> PDF
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setUploadPrescription(p);
                          setFile(null);
                        }} 
                        className="flex-1 min-w-[100px] h-9 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm"
                      >
                        <Upload className="w-3.5 h-3.5 mr-1" />
                        {isUploaded ? 'Re-upload' : 'Upload'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Upload Diagnostic Report Modal */}
      <Dialog open={!!uploadPrescription} onOpenChange={(open) => { if (!open) setUploadPrescription(null); }}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-3xl p-4 sm:p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <Upload className="w-4 h-4" />
              </div>
              Upload Diagnostic Report
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Upload laboratory findings for patient <strong>{uploadPrescription?.patient?.name}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-4">
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors">
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="lab-report-upload"
              />
              <label htmlFor="lab-report-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-2.5 w-full">
                <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center shadow-inner border border-emerald-200 dark:border-emerald-800">
                  <FlaskConical className="w-6 h-6" />
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 text-center px-2 break-all">
                  {file ? file.name : "Click to select report file"}
                </div>
                <div className="text-[11px] text-slate-400 dark:text-slate-500">
                  {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Ready to upload` : "Supports PDF, PNG, JPG (up to 10MB)"}
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
            <Button
              variant="outline"
              onClick={() => { setUploadPrescription(null); setFile(null); }}
              className="h-10 text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadSubmit}
              className="h-10 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-950/20"
              disabled={!file || uploading}
            >
              {uploading ? 'Uploading Report…' : 'Submit & Verify Report'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
