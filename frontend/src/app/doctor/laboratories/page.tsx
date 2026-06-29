'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Search, Eye, Download, History, CheckCircle, Clock } from 'lucide-react';

export default function DoctorLaboratories() {
  const [laboratories, setLaboratories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // History modal state
  const [historyLab, setHistoryLab] = useState<any | null>(null);
  const [historyPrescriptions, setHistoryPrescriptions] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchLaboratories = async () => {
    try {
      const res = await fetch('http://localhost:3001/doctor/laboratories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setLaboratories(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load laboratories');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (lab: any) => {
    setHistoryLab(lab);
    setHistoryLoading(true);
    try {
      const res = await fetch(`http://localhost:3001/doctor/laboratories/${lab.id}/prescriptions`, {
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
      toast.success('Lab report downloaded');
    } catch (e) {
      toast.error('Failed to download lab report');
    }
  };

  useEffect(() => {
    fetchLaboratories();
  }, []);

  const toggleShortlist = async (id: string, isShortlisted: boolean, name: string) => {
    if (isShortlisted) {
      const confirmRemove = window.confirm(`Are you sure you want to remove "${name}" from your shortlist?`);
      if (!confirmRemove) return;
    }

    try {
      const res = await fetch(`http://localhost:3001/doctor/laboratories/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success(isShortlisted ? `Removed "${name}" from shortlist` : `Added "${name}" to shortlist`);
        fetchLaboratories();
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filteredLaboratories = laboratories.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (l.address && l.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const shortlisted = filteredLaboratories.filter(l => l.isShortlisted);
  const others = filteredLaboratories.filter(l => !l.isShortlisted);

  const renderTable = (data: any[], emptyMessage: string) => (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Laboratory Name</TableHead>
            <TableHead>Address</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">{emptyMessage}</TableCell></TableRow>
          ) : (
            data.map(l => (
              <TableRow key={l.id}>
                <TableCell className="font-medium text-slate-900">{l.name}</TableCell>
                <TableCell className="text-slate-500">{l.address || '-'}</TableCell>
                <TableCell className="text-right space-x-2 whitespace-nowrap">
                  <Button 
                    variant="outline"
                    onClick={() => fetchHistory(l)}
                    className="border-slate-200 text-slate-700 hover:bg-slate-50"
                  >
                    <History className="w-4 h-4 mr-2 text-slate-500" />
                    View History
                  </Button>
                  <Button 
                    variant={l.isShortlisted ? "default" : "outline"} 
                    onClick={() => toggleShortlist(l.id, l.isShortlisted, l.name)}
                    className={l.isShortlisted ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                  >
                    {l.isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Laboratories</h1>
        <p className="text-slate-500 mt-2">Manage your shortlisted partner laboratories</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input 
          placeholder="Search laboratories by name or address..." 
          className="pl-10 h-12 text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading laboratories...</div>
      ) : (
        <>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">My Shortlist</h2>
            {renderTable(shortlisted, searchQuery ? "No shortlisted laboratories match your search." : "You haven't shortlisted any laboratories yet.")}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">Other Available Laboratories</h2>
            {renderTable(others, searchQuery ? "No other laboratories match your search." : "No other laboratories available.")}
          </div>
        </>
      )}

      <Dialog open={!!historyLab} onOpenChange={(open) => { if (!open) { setHistoryLab(null); setHistoryPrescriptions([]); } }}>
        <DialogContent className="sm:max-w-4xl bg-white border border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 flex items-center">
              <History className="w-5 h-5 mr-2 text-indigo-600" />
              Prescription History - {historyLab?.name}
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              View prescriptions routed to this laboratory and access uploaded lab reports.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            {historyLoading ? (
              <div className="text-center py-8 text-slate-500">Loading prescription history...</div>
            ) : historyPrescriptions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 border border-dashed rounded-lg">
                No prescriptions have been routed to this laboratory yet.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-hidden max-h-[400px] overflow-y-auto">
                <Table>
                  <TableHeader className="bg-slate-50 sticky top-0 z-10">
                    <TableRow>
                      <TableHead className="py-3 px-4 font-semibold text-slate-700">Date</TableHead>
                      <TableHead className="py-3 px-4 font-semibold text-slate-700">Patient</TableHead>
                      <TableHead className="py-3 px-4 font-semibold text-slate-700">Tests</TableHead>
                      <TableHead className="py-3 px-4 font-semibold text-slate-700">Report Status</TableHead>
                      <TableHead className="text-right py-3 px-4 font-semibold text-slate-700">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historyPrescriptions.map((pr) => {
                      const report = pr.labReports && pr.labReports[0];
                      return (
                        <TableRow key={pr.id} className="hover:bg-slate-50/50 transition-colors">
                          <TableCell className="text-slate-600 text-xs py-4 px-4 whitespace-nowrap">
                            <div className="font-semibold text-slate-800">
                              {new Date(pr.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                            <div className="text-slate-400 text-[10px] mt-0.5">
                              {new Date(pr.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-4">
                            <div className="font-semibold text-slate-800 text-sm">{pr.patient.name}</div>
                            <div className="text-xs text-slate-400 mt-0.5 font-medium">{pr.patient.phone}</div>
                          </TableCell>
                          <TableCell className="max-w-[280px] py-4 px-4">
                            <div className="flex flex-wrap gap-1.5">
                              {pr.tests.map((t: any) => (
                                <span 
                                  key={t.id} 
                                  className="inline-flex items-center text-xs px-2 py-0.5 rounded-md border font-medium bg-blue-50 text-blue-700 border-blue-200"
                                >
                                  {t.testName}
                                </span>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4 px-4">
                            {report ? (
                              <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-sm">
                                <CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Uploaded
                              </span>
                            ) : (
                              <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shadow-sm animate-pulse">
                                <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" /> Pending Upload
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap space-x-1.5 py-4 px-4">
                            {report ? (
                              <>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => viewReport(report.fileUrl)}
                                  className="h-8 px-2 border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" /> View Report
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  onClick={() => downloadReport(report.fileUrl, report.fileName)}
                                  className="h-8 px-2 border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <Download className="w-3.5 h-3.5 mr-1 text-slate-500" /> PDF
                                </Button>
                              </>
                            ) : (
                              <span className="text-xs text-slate-400 font-medium italic">No report available</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button
              variant="outline"
              onClick={() => { setHistoryLab(null); setHistoryPrescriptions([]); }}
              className="h-9 text-xs border-slate-200"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
