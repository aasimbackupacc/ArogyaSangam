'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { 
  Download, 
  Search, 
  Calendar, 
  Stethoscope, 
  FlaskConical, 
  AlertCircle,
  CheckCircle,
  Eye,
  Building,
  Loader2
} from 'lucide-react';

export default function PatientLabReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const res = await fetch('/api/patient/lab-reports', { headers });
      if (res.ok) {
        setReports(await res.json());
      } else {
        toast.error('Failed to fetch lab reports');
      }
    } catch (e) {
      toast.error('Network error while loading reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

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

  const filteredReports = reports.filter((rep: any) => {
    const doctorName = rep.prescription?.doctor?.name?.toLowerCase() || '';
    const labName = rep.labTenant?.name?.toLowerCase() || '';
    const fileName = rep.fileName?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    
    return doctorName.includes(query) || labName.includes(query) || fileName.includes(query);
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading diagnostic test reports…</span>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Header and Search Bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <FlaskConical className="w-6 h-6 text-emerald-500 shrink-0" /> Diagnostic Test Reports
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
              {filteredReports.length} Reports
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access verified test investigations from connected pathology labs and imaging centers
          </p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            className="pl-9 bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-10 text-xs sm:text-sm rounded-xl focus-visible:ring-emerald-500"
            placeholder="Search by lab or test name…" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Reports List ── */}
      {filteredReports.length === 0 ? (
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl p-6 sm:p-12 text-center">
          <AlertCircle className="w-10 h-10 mx-auto mb-2 text-slate-400 opacity-30" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">No Lab Reports Found</h3>
          <p className="text-xs text-slate-400 mt-1">
            {searchQuery ? "No reports match your search criteria. Try a different query." : "Uploaded lab reports from partner diagnostics will be securely archived here."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredReports.map((rep: any) => {
            const formattedDate = rep.uploadedAt ? format(new Date(rep.uploadedAt), 'dd MMM yyyy') : format(new Date(), 'dd MMM yyyy');
            const prescription = rep.prescription;
            
            return (
              <Card 
                key={rep.id} 
                className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden hover:border-emerald-500/40 transition-all"
              >
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                      <FlaskConical className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white break-all">{rep.fileName || 'Lab Investigation Report'}</h2>
                        <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-full px-2 py-0.5 flex items-center gap-1 shrink-0">
                          <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Verified Report
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-emerald-500" /> Uploaded {formattedDate}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Building className="w-3.5 h-3.5 text-slate-400" /> {rep.labTenant?.name || 'Hospital Diagnostic Center'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto md:justify-end shrink-0">
                    {rep.fileUrl && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => viewReport(rep.fileUrl)}
                          className="h-9 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" /> View Report
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => downloadReport(rep.fileUrl, rep.fileName || 'lab-report.pdf')}
                          className="h-9 text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {prescription && (
                  <div className="p-4 sm:p-5 bg-slate-50/10 dark:bg-slate-900/10 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Stethoscope className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-slate-400">Prescribing Doctor:</span>
                        <span className="font-bold text-slate-800 dark:text-white">Dr. {prescription.doctor?.name}</span>
                        <span className="text-[10px] text-slate-400">({prescription.doctor?.specialization})</span>
                      </div>
                      {prescription.tests?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {prescription.tests.map((test: any, idx: number) => (
                            <span key={idx} className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 dark:text-slate-300">
                              {test.testName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
