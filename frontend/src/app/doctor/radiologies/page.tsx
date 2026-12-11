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
  Activity, 
  Phone, 
  MapPin, 
  Star,
  FileText,
  Loader2
} from 'lucide-react';

export default function DoctorRadiologies() {
  const [radiologies, setRadiologies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // History modal state
  const [historyRadiology, setHistoryRadiology] = useState<any | null>(null);
  const [historyPrescriptions, setHistoryPrescriptions] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchRadiologies = async () => {
    try {
      const res = await fetch('/api/doctor/radiologies', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setRadiologies(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load radiologies');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (radiology: any) => {
    setHistoryRadiology(radiology);
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/doctor/radiologies/${radiology.id}/prescriptions`, {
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

  const viewReport = (url: string) => {
    window.open(url, '_blank');
  };

  const downloadReport = async (url: string, filename: string) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Radiology report downloaded');
    } catch (e) {
      toast.error('Failed to download radiology report');
    }
  };

  useEffect(() => {
    fetchRadiologies();
  }, []);

  const toggleShortlist = async (id: string, isShortlisted: boolean, name: string) => {
    if (isShortlisted) {
      const confirmRemove = window.confirm(`Are you sure you want to remove "${name}" from your shortlist?`);
      if (!confirmRemove) return;
    }

    try {
      const res = await fetch(`/api/doctor/radiologies/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success(isShortlisted ? `Removed "${name}" from shortlist` : `Added "${name}" to shortlist`);
        fetchRadiologies();
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filteredRadiologies = radiologies.filter(r => 
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (r.address && r.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* ── Top Header / Search ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Activity className="w-6 h-6 text-emerald-500" /> Radiology & Imaging Centers
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {filteredRadiologies.length} Imaging Centers
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Shortlist preferred radiology centers (X-Ray, MRI, CT Scan, Ultrasound) and access scans
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search imaging center…" 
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
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading radiologies…</span>
          </div>
        ) : filteredRadiologies.length === 0 ? (
          <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <Activity className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">No radiology centers found</p>
            <p className="text-xs mt-1">Try a different name or search term</p>
          </div>
        ) : (
          filteredRadiologies.map((rad) => (
            <div 
              key={rad.id}
              className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">{rad.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" /> {rad.phone || 'N/A'}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant={rad.isShortlisted ? 'default' : 'outline'}
                  onClick={() => toggleShortlist(rad.id, rad.isShortlisted, rad.name)}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold shrink-0 ${
                    rad.isShortlisted 
                      ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 mr-1 ${rad.isShortlisted ? 'fill-white' : ''}`} />
                  {rad.isShortlisted ? 'Shortlisted' : 'Shortlist'}
                </Button>
              </div>

              {rad.address && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{rad.address}</span>
                </p>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchHistory(rad)}
                className="w-full h-9 rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs flex items-center justify-center gap-1.5"
              >
                <History className="w-3.5 h-3.5 text-emerald-500" /> View Imaging Orders & Scans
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
              <Activity className="w-4 h-4 text-emerald-500" />
              Connected Radiology Centers Directory
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                Loading connected radiologies…
              </div>
            ) : filteredRadiologies.length === 0 ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500">
                <Activity className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No radiologies found</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">There are no radiology centers matching your search criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Imaging Center</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Contact Phone</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Location / Address</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-center">Shortlist</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredRadiologies.map((rad) => (
                      <TableRow key={rad.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                              <Activity className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white text-sm">{rad.name}</div>
                              <div className="text-xs text-slate-400 font-medium">Imaging Partner</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-600 dark:text-slate-300 text-sm font-medium">
                          {rad.phone || 'N/A'}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-slate-500 dark:text-slate-400 text-sm max-w-xs truncate">
                          {rad.address || 'Address not listed'}
                        </TableCell>
                        <TableCell className="px-6 py-4 text-center">
                          <Button
                            size="sm"
                            variant={rad.isShortlisted ? 'default' : 'outline'}
                            onClick={() => toggleShortlist(rad.id, rad.isShortlisted, rad.name)}
                            className={`h-8 px-3 rounded-lg text-xs font-semibold ${
                              rad.isShortlisted 
                                ? 'bg-amber-500 hover:bg-amber-600 text-white' 
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 mr-1 ${rad.isShortlisted ? 'fill-white' : ''}`} />
                            {rad.isShortlisted ? 'Shortlisted' : 'Shortlist'}
                          </Button>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchHistory(rad)}
                            className="rounded-xl border-slate-200 dark:border-slate-800 text-xs font-semibold h-8 px-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            <History className="w-3.5 h-3.5 mr-1 text-emerald-500" /> Imaging Scans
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

      {/* ── Test History & Reports Dialog ── */}
      <Dialog open={!!historyRadiology} onOpenChange={(open) => !open && setHistoryRadiology(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[85dvh] flex flex-col p-0 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <DialogHeader className="p-6 bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-5 h-5 text-emerald-500" />
              Radiology Orders & Scans - {historyRadiology?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              Live fulfillment status and downloadable patient radiology imaging scans
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {historyLoading ? (
              <div className="flex h-48 items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                <span className="text-xs text-slate-500 dark:text-slate-400">Loading scan orders…</span>
              </div>
            ) : historyPrescriptions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="font-semibold text-sm">No radiology orders routed yet</p>
                <p className="text-xs mt-1">Imaging orders assigned to this radiology center will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {historyPrescriptions.map((p) => {
                  const routing = p.radiologyRoutings?.[0];
                  const isCompleted = routing?.status === 'COMPLETED';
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
                            isCompleted 
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' 
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                          }`}>
                            {isCompleted ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {routing?.status || 'PENDING'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Patient: <strong className="text-slate-700 dark:text-slate-200">{p.appointment?.patient?.name}</strong> • {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                        {routing?.notes && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-0.5">
                            Radiologist Remark: {routing.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {routing?.reportUrl ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => viewReport(routing.reportUrl)}
                              className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View Scan
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => downloadReport(routing.reportUrl, `scan-${p.prescriptionNumber || p.id.slice(0, 8)}.pdf`)}
                              className="h-8 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                            >
                              <Download className="w-3.5 h-3.5 mr-1" /> Download
                            </Button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 italic font-medium">Awaiting imaging scans</span>
                        )}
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
