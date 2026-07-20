'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Globe, FileText, Building2, Stethoscope, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function ExternalRecordsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExternalRecords = async () => {
    try {
      // In a real app, this triggers a call to /api/phr/records 
      // which uses the user's ABHA to fetch records linked from other HIPs.
      // We will mock the external parsed FHIR data for sandbox demo.
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));

      setRecords([
        {
          id: '1',
          title: 'Prescription Record - RX-9992',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          hospital: 'Apollo Hospitals, Delhi',
          doctor: 'Dr. Ramesh Kumar',
          notes: [
            { title: 'Chief Complaints', text: 'Patient reported severe headache and mild fever for 2 days.' },
            { title: 'Advice', text: 'Rest for 3 days. Drink plenty of fluids.' }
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
      <div className="flex h-64 items-center justify-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
        <span className="text-slate-500 font-medium">Fetching national health records…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-teal-100 p-2.5 rounded-xl">
          <Globe className="w-6 h-6 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">External Health Records (ABDM)</h1>
          <p className="text-slate-500">View medical records linked to your ABHA from other hospitals across India.</p>
        </div>
      </div>

      {records.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Globe className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No External Records Found</h3>
            <p className="text-slate-500">You do not have any records linked from other hospitals yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {records.map((record) => (
            <Card key={record.id} className="overflow-hidden border-teal-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-gradient-to-r from-teal-500 to-emerald-600 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3 text-white">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{record.title}</h3>
                    <div className="flex items-center gap-2 mt-1 text-teal-50 text-sm">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(record.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-x-8 gap-y-4 mb-6 pb-6 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-700 font-medium">{record.hospital}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-700 font-medium">{record.doctor}</span>
                  </div>
                </div>

                <div className="space-y-6">
                  {record.notes.map((note: any, idx: number) => (
                    <div key={idx}>
                      <h4 className="text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-2">{note.title}</h4>
                      <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                        {note.text}
                      </p>
                    </div>
                  ))}

                  {record.medications && record.medications.length > 0 && (
                    <div>
                      <h4 className="text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-2">Medications</h4>
                      <ul className="space-y-2">
                        {record.medications.map((med: string, idx: number) => (
                          <li key={idx} className="flex items-center gap-3 text-slate-700 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-100">
                            <div className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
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
