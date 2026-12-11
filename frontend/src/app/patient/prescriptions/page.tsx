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
  User, 
  Stethoscope, 
  Pill, 
  FlaskConical, 
  ChevronDown, 
  ChevronUp,
  FileText,
  Activity,
  AlertCircle,
  Eye,
  Loader2
} from 'lucide-react';

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCards, setExpandedCards] = useState<{ [key: string]: boolean }>({});

  const fetchPrescriptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const res = await fetch('/api/patient/prescriptions', { headers });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      } else {
        toast.error('Failed to fetch prescriptions');
      }
    } catch (e) {
      toast.error('Network error while loading prescriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const downloadPrescription = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionNum || prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription PDF downloaded');
    } catch (e) {
      toast.error('Failed to download PDF');
    }
  };

  const viewPrescription = async (prescriptionId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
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

  const filteredPrescriptions = prescriptions.filter((pres: any) => {
    const doctorName = pres.doctor?.name?.toLowerCase() || '';
    const specialization = pres.doctor?.specialization?.toLowerCase() || '';
    const diagnosis = pres.diagnosisNotes?.toLowerCase() || '';
    const presNum = pres.prescriptionNumber?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();
    
    return doctorName.includes(query) || 
           specialization.includes(query) || 
           diagnosis.includes(query) || 
           presNum.includes(query);
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading prescriptions…</span>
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
              <FileText className="w-6 h-6 text-emerald-500 shrink-0" /> My Prescriptions
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
              {filteredPrescriptions.length} Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access, view dosage instructions, and download stamped clinical prescriptions
          </p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            className="pl-9 bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-10 text-xs sm:text-sm rounded-xl focus-visible:ring-emerald-500"
            placeholder="Search by doctor, diagnosis, ID…" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* ── Main Content: Cards List ── */}
      {filteredPrescriptions.length === 0 ? (
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] rounded-2xl p-6 sm:p-12 text-center">
          <AlertCircle className="w-10 h-10 mx-auto mb-2 text-slate-400 opacity-30" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">No Prescriptions Found</h3>
          <p className="text-xs text-slate-400 mt-1">
            {searchQuery ? "No prescriptions match your search criteria. Try a different query." : "Prescriptions issued by your consulting doctor will be safely archived here."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredPrescriptions.map((pres: any) => {
            const isExpanded = !!expandedCards[pres.id];
            const formattedDate = pres.appointment?.date ? format(new Date(pres.appointment.date), 'dd MMM yyyy') : format(new Date(pres.createdAt), 'dd MMM yyyy');
            
            return (
              <Card 
                key={pres.id} 
                className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden hover:border-emerald-500/40 transition-all"
              >
                {/* Card Header Section */}
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40">
                  <div className="flex items-start gap-3.5">
                    <div className="h-10 w-10 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center shrink-0">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Dr. {pres.doctor?.name || 'Physician'}</h2>
                        <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-full px-2 py-0.5">
                          {pres.doctor?.specialization || 'Clinical Specialist'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                          <Calendar className="w-3.5 h-3.5 text-emerald-500" /> {formattedDate}
                        </span>
                        <span>•</span>
                        <span className="text-slate-400">ID: #{pres.prescriptionNumber || pres.id.slice(0, 8)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap w-full md:w-auto md:justify-end">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => toggleExpand(pres.id)}
                      className="h-9 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      {isExpanded ? (
                        <>Hide Details <ChevronUp className="w-3.5 h-3.5 ml-1" /></>
                      ) : (
                        <>View Details <ChevronDown className="w-3.5 h-3.5 ml-1" /></>
                      )}
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                      onClick={() => viewPrescription(pres.id)}
                      className="h-9 text-xs rounded-xl border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" /> View PDF
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => downloadPrescription(pres.id, pres.prescriptionNumber)}
                      className="h-9 text-xs rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" /> Download
                    </Button>
                  </div>
                </div>

                {/* Quick Info Summary */}
                <div className="px-4 py-3 sm:px-6 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/20 dark:bg-slate-900/20 flex flex-wrap gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="text-slate-400">Primary Diagnosis:</span>{' '}
                    <span className="text-slate-800 dark:text-white font-bold">{pres.diagnosisNotes || 'General Checkup'}</span>
                  </div>
                  {pres.medicines?.length > 0 && (
                    <div>
                      <span className="text-slate-400">Medicines:</span>{' '}
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{pres.medicines.length} prescribed</span>
                    </div>
                  )}
                  {pres.tests?.length > 0 && (
                    <div>
                      <span className="text-slate-400">Lab Orders:</span>{' '}
                      <span className="text-slate-800 dark:text-white font-semibold">{pres.tests.length} investigations</span>
                    </div>
                  )}
                  {pres.followUpDate && (
                    <div>
                      <span className="text-slate-400">Next Follow-up:</span>{' '}
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">{format(new Date(pres.followUpDate), 'dd MMM yyyy')}</span>
                    </div>
                  )}
                </div>

                {/* Detailed Collapse Section */}
                {isExpanded && (
                  <div className="p-4 sm:p-6 space-y-4 bg-slate-50/10 dark:bg-slate-900/10">
                    {/* Complaints & Notes */}
                    {(pres.chiefComplaints || pres.clinicalNotes || pres.advice) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                        {pres.chiefComplaints && (
                          <div className="space-y-0.5">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Chief Complaints</h4>
                            <p className="text-slate-800 dark:text-slate-200 font-medium">{pres.chiefComplaints}</p>
                          </div>
                        )}
                        {pres.advice && (
                          <div className="space-y-0.5">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Clinical Advice</h4>
                            <p className="text-slate-800 dark:text-slate-200 font-medium">{pres.advice}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Prescribed Medicines */}
                    {pres.medicines?.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-emerald-500" /> Prescribed Medications
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {pres.medicines.map((med: any, idx: number) => (
                            <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{med.medicineName}</span>
                                {med.strength && <span className="text-[11px] text-slate-400 font-semibold">{med.strength}</span>}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1.5 text-slate-600 dark:text-slate-400 text-[11px]">
                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{med.dosage}</span>
                                <span>•</span>
                                <span>{med.timing}</span>
                                <span>•</span>
                                <span>{med.duration}</span>
                              </div>
                              {med.notes && (
                                <p className="text-[11px] text-slate-400 italic mt-1">{med.notes}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tests Ordered */}
                    {pres.tests?.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                          <FlaskConical className="w-3.5 h-3.5 text-emerald-500" /> Pathology & Radiology Orders
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {pres.tests.map((test: any, idx: number) => (
                            <span key={idx} className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1 rounded-lg text-slate-700 dark:text-slate-300 font-medium">
                              {test.testName} {test.notes ? `(${test.notes})` : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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
