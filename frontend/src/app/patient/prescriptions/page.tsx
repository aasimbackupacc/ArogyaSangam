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
  Eye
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
      a.download = `prescription-${prescriptionNum}.pdf`;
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
      <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        <p className="text-slate-500 font-medium animate-pulse">Loading your prescriptions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 px-4 pb-12">
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <FileText className="w-8 h-8 text-teal-600" />
            My Prescriptions
          </h1>
          <p className="text-slate-500 mt-1">View, track, and download prescriptions issued by your doctors.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            className="pl-10 pr-4 py-2 border-slate-200 focus:border-teal-400 focus:ring-teal-400/20 bg-white/80 backdrop-blur-sm shadow-inner rounded-xl"
            placeholder="Search by doctor, diagnosis..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Main Content */}
      {filteredPrescriptions.length === 0 ? (
        <Card className="border-0 shadow-lg shadow-slate-200/50 bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center">
          <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
            <div className="h-16 w-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shadow-inner mb-4">
              <AlertCircle className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No prescriptions found</h3>
            <p className="text-slate-500 mt-2 text-sm">
              {searchQuery ? "No prescriptions match your search criteria. Try a different query." : "You don't have any prescriptions registered yet. They will appear here when completed by your doctor."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredPrescriptions.map((pres: any) => {
            const isExpanded = !!expandedCards[pres.id];
            const formattedDate = pres.appointment?.date ? format(new Date(pres.appointment.date), 'MMM dd, yyyy') : format(new Date(pres.createdAt), 'MMM dd, yyyy');
            
            return (
              <Card 
                key={pres.id} 
                className="border-0 shadow-md shadow-slate-200/40 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300 rounded-2xl bg-white overflow-hidden"
              >
                {/* Card Header Section */}
                <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 bg-gradient-to-r from-teal-50/20 via-white to-transparent">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-teal-100/60 text-teal-700 rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-bold text-slate-800">Dr. {pres.doctor?.name}</h2>
                        <span className="text-xs px-2 py-0.5 font-semibold text-teal-800 bg-teal-50 border border-teal-100 rounded-full">
                          {pres.doctor?.specialization}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {formattedDate}</span>
                        <span>•</span>
                        <span className="text-slate-400">ID: {pres.prescriptionNumber}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto self-stretch md:self-auto">
                    <Button 
                      variant="outline" 
                      onClick={() => toggleExpand(pres.id)}
                      className="flex-1 md:flex-initial gap-2 text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50 rounded-xl"
                    >
                      {isExpanded ? (
                        <>Hide Details <ChevronUp className="w-4 h-4" /></>
                      ) : (
                        <>View Details <ChevronDown className="w-4 h-4" /></>
                      )}
                    </Button>
                    <Button 
                      onClick={() => viewPrescription(pres.id)}
                      className="flex-1 md:flex-initial bg-indigo-600 hover:bg-indigo-700 text-white gap-2 font-semibold shadow-md rounded-xl transition-all hover:scale-105 active:scale-95"
                    >
                      <Eye className="w-4 h-4" /> View PDF
                    </Button>
                    <Button 
                      onClick={() => downloadPrescription(pres.id, pres.prescriptionNumber)}
                      className="flex-1 md:flex-initial bg-teal-600 hover:bg-teal-700 text-white gap-2 font-semibold shadow-md rounded-xl transition-all hover:scale-105 active:scale-95"
                    >
                      <Download className="w-4 h-4" /> Download PDF
                    </Button>
                  </div>
                </div>

                {/* Quick Info Summary */}
                <div className="px-6 py-4 md:px-8 border-b border-slate-50 bg-slate-50/30 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  <div>
                    <span className="text-slate-400 font-medium">Diagnosis:</span>{' '}
                    <span className="text-slate-800 font-semibold">{pres.diagnosisNotes || 'General Checkup'}</span>
                  </div>
                  {pres.medicines?.length > 0 && (
                    <div>
                      <span className="text-slate-400 font-medium">Medicines:</span>{' '}
                      <span className="text-slate-800 font-semibold">{pres.medicines.length} prescribed</span>
                    </div>
                  )}
                  {pres.tests?.length > 0 && (
                    <div>
                      <span className="text-slate-400 font-medium">Lab Tests:</span>{' '}
                      <span className="text-slate-800 font-semibold">{pres.tests.length} ordered</span>
                    </div>
                  )}
                  {pres.followUpDate && (
                    <div>
                      <span className="text-slate-400 font-medium">Follow-up:</span>{' '}
                      <span className="text-teal-700 font-semibold">{format(new Date(pres.followUpDate), 'MMM dd, yyyy')}</span>
                    </div>
                  )}
                </div>

                {/* Detailed Collapse Section */}
                {isExpanded && (
                  <div className="p-6 md:p-8 space-y-6 bg-slate-50/10 transition-all duration-300 animate-in fade-in slide-in-from-top-2">
                    {/* Complaints & Notes */}
                    {(pres.chiefComplaints || pres.clinicalNotes || pres.advice) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                        {pres.chiefComplaints && (
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chief Complaints</h4>
                            <p className="text-slate-700 font-medium text-sm leading-relaxed">{pres.chiefComplaints}</p>
                          </div>
                        )}
                        {(pres.clinicalNotes || pres.advice) && (
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Advice & Instructions</h4>
                            <p className="text-slate-700 font-medium text-sm leading-relaxed">{pres.advice || pres.clinicalNotes}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Medicines List */}
                    {pres.medicines && pres.medicines.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase flex items-center gap-2">
                          <Pill className="w-4 h-4 text-teal-600" />
                          Prescribed Medicines
                        </h3>
                        <div className="overflow-hidden border border-slate-100 rounded-2xl shadow-sm bg-white">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-slate-50 text-slate-600 text-xs font-bold border-b border-slate-100">
                                  <th className="p-4">Medicine</th>
                                  <th className="p-4">Strength</th>
                                  <th className="p-4">Dose Pattern</th>
                                  <th className="p-4">Route</th>
                                  <th className="p-4">Timing</th>
                                  <th className="p-4">Duration</th>
                                  <th className="p-4">Instructions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50 text-sm">
                                {pres.medicines.map((med: any) => (
                                  <tr key={med.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4 font-semibold text-slate-800">{med.medicineName}</td>
                                    <td className="p-4 text-slate-600">{med.strength || '-'}</td>
                                    <td className="p-4 font-medium text-slate-700">{med.dosage}</td>
                                    <td className="p-4">
                                      <span className="inline-flex px-2 py-0.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 rounded-md">
                                        {med.route || 'Oral'}
                                      </span>
                                    </td>
                                    <td className="p-4 text-slate-600">{med.timing || '-'}</td>
                                    <td className="p-4 text-slate-600 font-medium">{med.duration}</td>
                                    <td className="p-4 text-slate-500 text-xs italic">{med.notes || '-'}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Tests List */}
                    {pres.tests && pres.tests.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800 tracking-wide uppercase flex items-center gap-2">
                          <FlaskConical className="w-4 h-4 text-teal-600" />
                          Recommended Lab Tests
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {pres.tests.map((test: any) => (
                            <div key={test.id} className="p-4 border border-slate-100 rounded-2xl bg-white shadow-sm flex items-start gap-3">
                              <div className="p-2 bg-teal-50 text-teal-700 rounded-xl shrink-0 mt-0.5">
                                <FlaskConical className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-slate-800 text-sm">{test.testName}</h4>
                                {test.notes && <p className="text-slate-500 text-xs mt-1 italic">Instructions: {test.notes}</p>}
                              </div>
                            </div>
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
