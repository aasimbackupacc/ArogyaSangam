'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { 
  CheckCircle, 
  Download, 
  Eye, 
  Search, 
  RefreshCw, 
  Calendar, 
  FlaskConical, 
  FileCheck2, 
  Stethoscope, 
  User,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

export default function CompletedLabReportsPage() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/laboratory/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Only prescriptions that have labReports uploaded
        setPrescriptions(data.filter((p: any) => p.labReports && p.labReports.length > 0));
      }
    } catch (e) {
      toast.error('Failed to load completed reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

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
      a.download = `lab-report-${prescriptionNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription & Report PDF downloaded');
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

  const filtered = prescriptions.filter(p => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const pName = p.patient?.name?.toLowerCase() || '';
    const phone = p.patient?.phone || '';
    const doc = p.doctor?.name?.toLowerCase() || '';
    const tests = p.tests?.map((t: any) => t.testName || t.name).join(' ').toLowerCase() || '';
    return pName.includes(q) || phone.includes(q) || doc.includes(q) || tests.includes(q);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link 
              href="/laboratory" 
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Queue
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Completed Diagnostic Reports
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Archived and verified clinical test reports uploaded by this laboratory.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search completed reports..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
          />
        </div>
      </div>

      <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-3"></div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading completed reports…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center px-4">
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-100 dark:border-emerald-900/50">
              <FileCheck2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Completed Reports</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-sm mx-auto mt-1">
              {searchQuery ? 'No reports matched your query.' : 'Uploaded test reports will appear in this archive once submitted.'}
            </p>
          </div>
        ) : (
          <div>
            {/* Mobile Cards (< md) */}
            <div className="md:hidden p-3 space-y-3">
              {filtered.map((p) => {
                const report = p.labReports?.[0];
                return (
                  <div key={p.id} className="p-3.5 sm:p-4 bg-slate-50/60 dark:bg-slate-900/50 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{p.patient?.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{p.patient?.phone}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 max-w-[140px] shrink-0">
                        <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{report?.fileName || 'Verified'}</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-600 dark:text-slate-300">
                      <span>Doctor: <strong>Dr. {p.doctor?.name}</strong></span>
                      <span className="text-slate-400">{report?.createdAt ? new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    {p.tests && p.tests.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {p.tests.map((t: any, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-[10px] bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                            {t.testName || t.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => viewPdf(p.id)}
                        className="flex-1 h-9 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" /> View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id)}
                        className="flex-1 h-9 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-xl"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" /> Download
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                  <TableRow>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Uploaded Date</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Patient Details</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Doctor</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Diagnostic Tests</TableHead>
                    <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5">Report File</TableHead>
                    <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-400 py-3.5 pr-6">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filtered.map((p) => {
                    const report = p.labReports?.[0];
                    return (
                      <TableRow key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                        <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-medium py-4">
                          {report?.createdAt ? new Date(report.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="font-bold text-sm text-slate-900 dark:text-white">{p.patient?.name}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{p.patient?.phone}</div>
                        </TableCell>
                        <TableCell className="py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                          Dr. {p.doctor?.name}
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {p.tests?.map((t: any, idx: number) => (
                              <Badge key={idx} variant="outline" className="text-[11px] bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                                {t.testName || t.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 max-w-[180px]">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span className="truncate">{report?.fileName || 'Report Verified'}</span>
                          </span>
                        </TableCell>
                        <TableCell className="py-4 text-right pr-6">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => viewPdf(p.id)} 
                              className="h-8 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-lg"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id)} 
                              className="h-8 border-slate-200 dark:border-slate-800 text-xs font-semibold rounded-lg"
                            >
                              <Download className="w-3.5 h-3.5 mr-1" /> Download
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
