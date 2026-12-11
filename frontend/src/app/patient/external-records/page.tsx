'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Globe, FileText, Building2, Stethoscope, Clock, ShieldCheck, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function ExternalRecordsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExternalRecords = async () => {
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 600));

      setRecords([
        {
          id: '1',
          title: 'Prescription Record - RX-9992',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          hospital: 'Apollo Hospitals, Delhi',
          doctor: 'Dr. Ramesh Kumar',
          notes: [
            { title: 'Chief Complaints', text: 'Patient reported severe headache and mild fever for 2 days.' },
            { title: 'Clinical Advice', text: 'Rest for 3 days. Drink plenty of fluids.' }
          ],
          medications: [
            'Paracetamol 500mg - 1-0-1 (5 days)',
            'Vitamin C - 1-0-0 (10 days)'
          ]
        },
        {
          id: '2',
          title: 'Diagnostic Report - Complete Blood Count',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          hospital: 'Lal Path Labs',
          doctor: 'Dr. S. Singh',
          notes: [
            { title: 'Conclusion', text: 'All parameters within normal limits. Slightly low Hemoglobin.' }
          ],
          medications: []
        }
      ]);
    } catch (e) {
      toast.error('Failed to fetch external records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExternalRecords();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Fetching national health records via ABDM…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 animate-in fade-in duration-300">
      {/* Header section matching Super Admin */}
      <div className="flex items-center gap-3.5 mb-6">
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm">
          <Globe className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">External Health Records (ABDM)</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">
            View clinical records linked to your ABHA from healthcare providers and diagnostic centers across India.
          </p>
        </div>
      </div>

      {records.length === 0 ? (
        <Card className="text-center py-10 sm:py-16 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <CardContent>
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100 dark:border-emerald-900/50">
              <Globe className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">No External Records Found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mt-1">
              You do not have any external records linked from other hospitals or diagnostic networks yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {records.map((record) => (
            <Card key={record.id} className="overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl shadow-sm hover:shadow-md transition-all">
              <div className="bg-gradient-to-r from-emerald-700 via-emerald-800 to-teal-900 dark:from-emerald-950 dark:via-[#064e3b] dark:to-slate-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white border-b border-emerald-700/40">
                <div className="flex items-center gap-3">
                  <div className="bg-white/15 p-2 rounded-xl backdrop-blur-sm border border-white/20">
                    <FileText className="w-5 h-5 text-emerald-200" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base sm:text-lg leading-tight text-white">{record.title}</h3>
                    <div className="flex items-center gap-2 mt-1 text-emerald-200 text-xs font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(record.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-white/15 border border-white/20 text-emerald-100 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
                    Verified ABDM HIP
                  </span>
                </div>
              </div>
              
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-wrap gap-x-6 gap-y-3 mb-5 pb-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">{record.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <Stethoscope className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">{record.doctor}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {record.notes.map((note: any, idx: number) => (
                    <div key={idx}>
                      <h4 className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-1.5">{note.title}</h4>
                      <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                        {note.text}
                      </p>
                    </div>
                  ))}

                  {record.medications && record.medications.length > 0 && (
                    <div>
                      <h4 className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-1.5">Medications Prescribed</h4>
                      <ul className="space-y-2">
                        {record.medications.map((med: string, idx: number) => (
                          <li key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/60 px-3.5 py-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            {med}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
