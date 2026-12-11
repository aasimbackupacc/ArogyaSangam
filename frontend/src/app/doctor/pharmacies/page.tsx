'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  Search, 
  Eye, 
  Download, 
  History, 
  CheckCircle, 
  Clock, 
  Pill, 
  Phone, 
  MapPin, 
  Star,
  FileText,
  Loader2
} from 'lucide-react';

export default function DoctorPharmacies() {
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // History modal state
  const [historyPharmacy, setHistoryPharmacy] = useState<any | null>(null);
  const [historyPrescriptions, setHistoryPrescriptions] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchPharmacies = async () => {
    try {
      const res = await fetch('/api/doctor/pharmacies', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setPharmacies(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load pharmacies');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (pharmacy: any) => {
    setHistoryPharmacy(pharmacy);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/doctor/pharmacies/${pharmacy.id}/prescriptions`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setHistoryPrescriptions(await res.json());
      } else {
        toast.error('Failed to load prescription history');
      }
    } catch (e) {
      toast.error('Network error');
    } finally {
      setHistoryLoading(false);
    }
  };

  const viewPdf = async (prescriptionId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/prescriptions/${prescriptionId}/pdf?mode=medicines&t=${Date.now()}`, {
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

  const downloadPdf = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/prescriptions/${prescriptionId}/pdf?mode=medicines&t=${Date.now()}`, {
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

  useEffect(() => {
    fetchPharmacies();
  }, []);

  const toggleShortlist = async (id: string, isShortlisted: boolean, name: string) => {
    if (isShortlisted) {
      const confirmRemove = window.confirm(`Are you sure you want to remove "${name}" from your shortlist?`);
      if (!confirmRemove) return;
    }

    try {
      const res = await fetch(`/api/doctor/pharmacies/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success(isShortlisted ? `Removed "${name}" from shortlist` : `Added "${name}" to shortlist`);
        fetchPharmacies();
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filteredPharmacies = pharmacies.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* ── Top Header / Search ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Pill className="w-6 h-6 text-emerald-500" /> Network Pharmacies
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {filteredPharmacies.length} Available
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Shortlist preferred dispensaries and track fulfillment of prescribed medications
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search pharmacy or location…" 
            className="pl-9 bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-10 text-xs sm:text-sm rounded-xl focus-visible:ring-emerald-500" 
            value={searchQuery} 
            onChange={e => setSearchQuery(e.target.value)} 
          />
        </div>
      </div>

      {/* ── Content: Mobile Card View (< md) ── */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="flex h-40 items-center justify-center gap-2 bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading pharmacies…</span>
          </div>
        ) : filteredPharmacies.length === 0 ? (
          <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <Pill className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">No pharmacies found</p>
            <p className="text-xs mt-1">Try a different name or search term</p>
          </div>
        ) : (
          filteredPharmacies.map((pharmacy) => (
            <div 
              key={pharmacy.id}
              className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">{pharmacy.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" /> {pharmacy.phone || 'N/A'}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={pharmacy.isShortlisted ? 'default' : 'outline'}
                  onClick={() => toggleShortlist(pharmacy.id, pharmacy.isShortlisted, pharmacy.name)}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold shrink-0 ${
                    pharmacy.isShortlisted 
                      ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 mr-1 ${pharmacy.isShortlisted ? 'fill-white' : ''}`} />
                  {pharmacy.isShortlisted ? 'Shortlisted' : 'Shortlist'}
                </Button>
              </div>

              {pharmacy.address && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{pharmacy.address}</span>
                </p>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchHistory(pharmacy)}
                className="w-full h-9 rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs flex items-center justify-center gap-1.5"
              >
                <History className="w-3.5 h-3.5 text-emerald-500" /> View Routed Orders
              </Button>
            </div>
          ))
        )}
      </div>

      {/* ── Content: Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-6 py-4">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-500" />
              Connected Dispensaries Directory
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                Loading connected pharmacies…
              </div>
            ) : filteredPharmacies.length === 0 ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500">
                <Pill className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No pharmacies found</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">There are no pharmacies matching your search criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Pharmacy Name</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Contact Phone</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Location / Address</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-center">Shortlist</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredPharmacies.map((pharmacy) => (
                      <TableRow key={pharmacy.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                              <Pill className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white text-sm">{pharmacy.name}</div>
                              <div className="text-xs text-slate-400 font-medium">Network Partner</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 text-sm font-medium">
                          {pharmacy.phone || 'N/A'}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm max-w-xs truncate">
                          {pharmacy.address || 'Address not listed'}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-center">
                          <Button
                            size="sm"
                            variant={pharmacy.isShortlisted ? 'default' : 'outline'}
                            onClick={() => toggleShortlist(pharmacy.id, pharmacy.isShortlisted, pharmacy.name)}
                            className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                              pharmacy.isShortlisted 
                                ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 mr-1 ${pharmacy.isShortlisted ? 'fill-white' : ''}`} />
                            {pharmacy.isShortlisted ? 'Shortlisted' : 'Shortlist'}
                          </Button>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchHistory(pharmacy)}
                            className="rounded-xl border-slate-200 dark:border-slate-800 text-xs font-semibold h-8 px-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            <History className="w-3.5 h-3.5 mr-1 text-emerald-500" /> Prescriptions
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Prescription History Dialog ── */}
      <Dialog open={!!historyPharmacy} onOpenChange={(open) => !open && setHistoryPharmacy(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[85dvh] flex flex-col p-0 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <DialogHeader className="p-6 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-500" />
              Routed Prescriptions - {historyPharmacy?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Live status and fulfillment tracking of prescriptions routed to this dispensary
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {historyLoading ? (
              <div className="flex h-48 items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                <span className="text-xs text-slate-500 dark:text-slate-400">Loading prescription history…</span>
              </div>
            ) : historyPrescriptions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="font-semibold text-sm">No prescriptions routed yet</p>
                <p className="text-xs mt-1">Prescriptions assigned to this pharmacy will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {historyPrescriptions.map((p) => {
                  const routing = p.pharmacyRoutings?.[0];
                  const isDispensed = routing?.status === 'DISPENSED';
                  return (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">
                            #{p.prescriptionNumber || p.id.slice(0, 8)}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                            isDispensed 
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                          }`}>
                            {isDispensed ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {routing?.status || 'PENDING'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Patient: <strong className="text-slate-700 dark:text-slate-200">{p.appointment?.patient?.name}</strong> • {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                        {routing?.notes && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-0.5">
                            Note: {routing.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => viewPdf(p.id)}
                          className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View PDF
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id.slice(0, 8))}
                          className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> Download
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
