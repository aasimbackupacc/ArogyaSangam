'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  CheckCircle, 
  Clock, 
  Pill, 
  Download, 
  Eye, 
  Search, 
  RefreshCw, 
  Calendar, 
  PackageCheck,
  Stethoscope,
  TrendingUp,
  CheckSquare,
  Square
} from 'lucide-react';

export default function PharmacyDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'dispensed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Dispense modal state
  const [dispensePrescription, setDispensePrescription] = useState<any | null>(null);
  const [selectedMedicineIds, setSelectedMedicineIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('/api/pharmacy/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      } else {
        setPrescriptions([]);
      }
    } catch (error) {
      toast.error('Network error loading prescriptions');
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

  const handleDispenseSubmit = async () => {
    if (!dispensePrescription) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/pharmacy/prescriptions/${dispensePrescription.id}/dispense`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ dispensedMedicineIds: selectedMedicineIds })
      });
      if (res.ok) {
        toast.success('Prescription marked as dispensed successfully');
        setDispensePrescription(null);
        setSelectedMedicineIds([]);
        fetchPrescriptions();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to update prescription');
      }
    } catch (error) {
      toast.error('Network error during dispensing');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPdf = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pharmacy/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pharmacy-rx-${prescriptionNum}.pdf`;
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
      const res = await fetch(`/api/pharmacy/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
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
  const totalOrders = prescriptions.length;
  const pendingCount = prescriptions.filter(p => !p.isDispensed).length;
  const dispensedCount = prescriptions.filter(p => p.isDispensed).length;
  const todayCount = prescriptions.filter(p => {
    const today = new Date().toISOString().split('T')[0];
    return p.createdAt && p.createdAt.startsWith(today);
  }).length;

  // Filtered List
  const filteredPrescriptions = prescriptions.filter(p => {
    if (filterTab === 'pending' && p.isDispensed) return false;
    if (filterTab === 'dispensed' && !p.isDispensed) return false;

    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const patientName = p.patient?.name?.toLowerCase() || '';
    const patientPhone = p.patient?.phone || '';
    const doctorName = p.doctor?.name?.toLowerCase() || '';
    const medicines = p.medicines?.map((m: any) => m.medicineName || m.name).join(' ').toLowerCase() || '';

    return patientName.includes(query) || patientPhone.includes(query) || doctorName.includes(query) || medicines.includes(query);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      
      {/* Top Banner Overview matching Super Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Pharmacy Dispensing Desk
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Process doctor prescriptions, verify item dosages, and record medicine dispensation.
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
        {/* Total Prescriptions */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Total Rx Orders</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Pill className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{totalOrders}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +12%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">All clinical prescriptions</div>
        </div>

        {/* Pending Dispense */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Pending Dispense</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">{pendingCount}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
              Awaiting
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">Ready for medication packaging</div>
        </div>

        {/* Dispensed */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Medicines Dispensed</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-900/50 flex items-center justify-center text-teal-600 dark:text-teal-400">
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">{dispensedCount}</div>
            <span className="inline-flex items-center text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full">
              <CheckCircle className="w-3 h-3 mr-0.5" /> Fulfilled
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">Delivered to patient</div>
        </div>

        {/* Today's Prescriptions */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Today's Queue</span>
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
              All ({totalOrders})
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
              onClick={() => setFilterTab('dispensed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex-1 sm:flex-initial text-center ${
                filterTab === 'dispensed'
                  ? 'bg-white dark:bg-[#0b1121] text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Dispensed ({dispensedCount})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter by patient, medicine, doctor..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-3"></div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading pharmacy prescription queue…</p>
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-100 dark:border-emerald-900/50">
              <Pill className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Prescriptions Found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-sm mx-auto mt-1">
              {searchQuery ? 'No prescriptions matched your query.' : 'There are currently no prescriptions routed to this pharmacy.'}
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
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Prescribed Medicines</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Status</TableHead>
                    <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5 pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredPrescriptions.map((p) => {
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
                            {p.medicines && p.medicines.length > 0 ? (
                              p.medicines.map((m: any, idx: number) => (
                                <Badge key={idx} variant="outline" className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] py-0.5">
                                  {m.medicineName || m.name} ({m.dosage})
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">Prescription Medicines</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          {p.isDispensed ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              Dispensed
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

                            {!p.isDispensed ? (
                              <Button 
                                size="sm" 
                                onClick={() => {
                                  setDispensePrescription(p);
                                  setSelectedMedicineIds(p.medicines ? p.medicines.map((m: any) => m.id) : []);
                                }} 
                                className="h-8 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg px-3 shadow-sm shadow-emerald-950/20"
                              >
                                <PackageCheck className="w-3.5 h-3.5 mr-1" />
                                Dispense
                              </Button>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  setDispensePrescription(p);
                                  setSelectedMedicineIds(p.medicines ? p.medicines.map((m: any) => m.id) : []);
                                }} 
                                className="h-8 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-3"
                              >
                                Re-check
                              </Button>
                            )}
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

                      {p.isDispensed ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Dispensed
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

                    {p.medicines && p.medicines.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {p.medicines.map((m: any, idx: number) => (
                          <span key={idx} className="text-[10px] font-medium bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                            {m.medicineName || m.name} ({m.dosage})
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
                      {!p.isDispensed ? (
                        <Button 
                          size="sm" 
                          onClick={() => {
                            setDispensePrescription(p);
                            setSelectedMedicineIds(p.medicines ? p.medicines.map((m: any) => m.id) : []);
                          }} 
                          className="flex-1 min-w-[100px] h-9 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm"
                        >
                          <PackageCheck className="w-3.5 h-3.5 mr-1" />
                          Dispense
                        </Button>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => {
                            setDispensePrescription(p);
                            setSelectedMedicineIds(p.medicines ? p.medicines.map((m: any) => m.id) : []);
                          }} 
                          className="flex-1 min-w-[80px] h-9 border-slate-200 dark:border-slate-800 text-xs rounded-xl"
                        >
                          Edit
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Dispense Medicines Modal Dialog */}
      <Dialog open={!!dispensePrescription} onOpenChange={(open) => { if (!open) setDispensePrescription(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-3xl p-4 sm:p-6 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <Pill className="w-4 h-4" />
              </div>
              Dispense Prescribed Medications
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Select available medicines to dispense for <strong>{dispensePrescription?.patient?.name}</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
              <span>{dispensePrescription?.medicines?.length || 0} Prescribed Items</span>
              <button 
                type="button" 
                onClick={() => {
                  if (selectedMedicineIds.length === (dispensePrescription?.medicines?.length || 0)) {
                    setSelectedMedicineIds([]);
                  } else {
                    setSelectedMedicineIds(dispensePrescription?.medicines?.map((m: any) => m.id) || []);
                  }
                }}
                className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
              >
                {selectedMedicineIds.length === (dispensePrescription?.medicines?.length || 0) ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {dispensePrescription?.medicines?.map((med: any) => {
                const isSelected = selectedMedicineIds.includes(med.id);
                return (
                  <div
                    key={med.id}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedMedicineIds(selectedMedicineIds.filter(id => id !== med.id));
                      } else {
                        setSelectedMedicineIds([...selectedMedicineIds, med.id]);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                        : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="pt-0.5">
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {med.medicineName || med.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>Dosage: <strong>{med.dosage}</strong></span>
                        <span>Duration: <strong>{med.duration} Days</strong></span>
                        <span>Timing: <strong>{med.timing}</strong></span>
                      </div>
                      {med.notes && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-1 bg-white/50 dark:bg-slate-800/50 px-2 py-0.5 rounded-md inline-block">
                          Note: {med.notes}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 dark:border-slate-800 pt-4">
            <Button
              variant="outline"
              onClick={() => { setDispensePrescription(null); setSelectedMedicineIds([]); }}
              className="h-10 text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDispenseSubmit}
              className="h-10 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-950/20"
              disabled={submitting || selectedMedicineIds.length === 0}
            >
              {submitting ? 'Confirming Dispense…' : `Confirm Dispense (${selectedMedicineIds.length} items)`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
