'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { HeartPulse, Thermometer, Activity, Weight, Droplets, Stethoscope, Pill, FlaskConical, StethoscopeIcon, Calendar, Trash2, Edit, Eye, Clock } from 'lucide-react';
import { commonMedicinesList } from '@/lib/medicines';

export default function ConsultationPage(props: { params: Promise<{ appointmentId: string }> }) {
  const params = use(props.params);
  const router = useRouter();
  const [appointment, setAppointment] = useState<any>(null);
  const [history, setHistory] = useState([]);
  
  // Prescription State
  const [opdNumber, setOpdNumber] = useState(`OPD-${Date.now().toString().slice(-6)}`);
  const [consultationType, setConsultationType] = useState('New');
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  
  const [vitals, setVitals] = useState({
    bloodPressure: '',
    pulseRate: '',
    temperature: '',
    weight: '',
    spo2: '',
    sugarLevel: '',
    respiratoryRate: '',
  });
  
  const [pharmacies, setPharmacies] = useState<{id: string, name: string}[]>([]);
  const [laboratories, setLaboratories] = useState<{id: string, name: string}[]>([]);
  const [radiologies, setRadiologies] = useState<{id: string, name: string}[]>([]);
  const [routedPharmacyTenantIds, setRoutedPharmacyTenantIds] = useState<string[]>([]);
  const [routedLabTenantIds, setRoutedLabTenantIds] = useState<string[]>([]);
  const [routedRadiologyTenantIds, setRoutedRadiologyTenantIds] = useState<string[]>([]);
  
  const [showPharmacyShare, setShowPharmacyShare] = useState(false);
  const [showLabShare, setShowLabShare] = useState(false);
  const [showRadiologyShare, setShowRadiologyShare] = useState(false);
  
  const [tests, setTests] = useState<{name: string, notes: string}[]>([]);
  const [currentTest, setCurrentTest] = useState({ name: '', notes: '' });

  const [medicines, setMedicines] = useState<{name: string, strength: string, dosage: string, route: string, timing: string, duration: string, notes: string}[]>([]);
  const [currentMed, setCurrentMed] = useState({ name: '', strength: '', dosage: '', route: '', timing: '', duration: '', notes: '' });

  const [apiMedicines, setApiMedicines] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<'' | 'Saving...' | 'Saved'>('');
  const [activeTab, setActiveTab] = useState('prescription');
  const [openingPdfId, setOpeningPdfId] = useState<string | null>(null);

  useEffect(() => {
    if (currentMed.name.length >= 2) {
      const q = currentMed.name.toLowerCase();
      const localMatches = commonMedicinesList.filter(m => m.toLowerCase().includes(q)).slice(0, 10);
      setApiMedicines(localMatches);

      const delayDebounceFn = setTimeout(() => {
        fetch(`https://clinicaltables.nlm.nih.gov/api/rxterms/v3/search?terms=${currentMed.name}`)
          .then(res => res.json())
          .then(data => {
            if (data[1]) {
              const apiMatches = data[1].slice(0, 10);
              setApiMedicines(prev => Array.from(new Set([...prev, ...apiMatches])).slice(0, 15));
            }
          })
          .catch(() => {});
      }, 400);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setApiMedicines([]);
    }
  }, [currentMed.name]);

  const fetchDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/appointments/${params.appointmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const apt = await res.json();
        setAppointment(apt);
        
        // Pre-populate data if there's a draft
        if (apt.opdNumber) setOpdNumber(apt.opdNumber);
        if (apt.consultationType) setConsultationType(apt.consultationType);
        
        if (apt.vitals) {
          setVitals({
            bloodPressure: apt.vitals.bloodPressure || '',
            pulseRate: apt.vitals.pulseRate?.toString() || '',
            temperature: apt.vitals.temperature?.toString() || '',
            weight: apt.vitals.weight?.toString() || '',
            spo2: apt.vitals.spo2?.toString() || '',
            sugarLevel: apt.vitals.sugarLevel || '',
            respiratoryRate: apt.vitals.respiratoryRate?.toString() || '',
          });
        }
        
        if (apt.prescription) {
          setChiefComplaints(apt.prescription.chiefComplaints || '');
          setDiagnosis(apt.prescription.diagnosisNotes || '');
          setNotes(apt.prescription.clinicalNotes || '');
          setAdvice(apt.prescription.advice || '');
          if (apt.prescription.followUpDate) {
            setFollowUpDate(new Date(apt.prescription.followUpDate).toISOString().split('T')[0]);
          }
          if (apt.prescription.medicines && apt.prescription.medicines.length > 0) {
            setMedicines(apt.prescription.medicines.map((m: any) => ({
              name: m.medicineName,
              strength: m.strength || '',
              dosage: m.dosage,
              route: m.route,
              timing: m.timing,
              duration: m.duration,
              notes: m.notes || ''
            })));
          }
          if (apt.prescription.tests && apt.prescription.tests.length > 0) {
            setTests(apt.prescription.tests.map((t: any) => ({
              name: t.testName,
              notes: t.notes || ''
            })));
          }
        }

        const histRes = await fetch(`/api/doctor/patients/${apt.patientId}/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (histRes.ok) setHistory(await histRes.json());
      }
      
      const pRes = await fetch('/api/doctor/pharmacies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (pRes.ok) {
        const pData = await pRes.json();
        setPharmacies(pData.filter((p: any) => p.isShortlisted));
      }

      const lRes = await fetch('/api/doctor/laboratories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (lRes.ok) {
        const lData = await lRes.json();
        setLaboratories(lData.filter((l: any) => l.isShortlisted));
      }

      const rRes = await fetch('/api/doctor/radiologies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (rRes.ok) {
        const rData = await rRes.json();
        setRadiologies(rData.filter((r: any) => r.isShortlisted));
      }
    } catch (e) {
      toast.error('Failed to load consultation data');
    }
  };

  useEffect(() => {
    fetchDetails();

    const storedPharmacies = localStorage.getItem('defaultPharmacyTenantIds');
    if (storedPharmacies) {
      try {
        setRoutedPharmacyTenantIds(JSON.parse(storedPharmacies));
      } catch (e) {}
    }
    const storedLabs = localStorage.getItem('defaultLabTenantIds');
    if (storedLabs) {
      try {
        setRoutedLabTenantIds(JSON.parse(storedLabs));
      } catch (e) {}
    }
    const storedRadiologies = localStorage.getItem('defaultRadiologyTenantIds');
    if (storedRadiologies) {
      try {
        setRoutedRadiologyTenantIds(JSON.parse(storedRadiologies));
      } catch (e) {}
    }
  }, [params.appointmentId]);

  // Auto-save logic
  useEffect(() => {
    if (!appointment) return; // Don't auto-save before initial load
    
    // Check if the appointment status is already COMPLETED
    if (appointment.status === 'COMPLETED') return;

    const timer = setTimeout(async () => {
      setSaveStatus('Saving...');
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/doctor/appointments/${params.appointmentId}/prescription/draft`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({
            opdNumber,
            consultationType,
            vitals,
            chiefComplaints, 
            diagnosis, 
            notes, 
            advice, 
            followUpDate: followUpDate || null, 
            routedPharmacyTenantIds,
            routedLabTenantIds,
            routedRadiologyTenantIds,
            medicines, 
            tests 
          })
        });
        if (res.ok) {
          setSaveStatus('Saved');
        } else {
          setSaveStatus('');
        }
      } catch (err) {
        setSaveStatus('');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [
    opdNumber, consultationType, vitals, chiefComplaints, diagnosis, 
    notes, advice, followUpDate, routedPharmacyTenantIds, routedLabTenantIds, routedRadiologyTenantIds,
    medicines, tests, appointment
  ]);

  const addMedicine = () => {
    if (!currentMed.name || !currentMed.dosage || !currentMed.route || !currentMed.timing || !currentMed.duration) {
      toast.error('Please fill all mandatory medicine fields (Name, Route, Dose Pattern, Timing, Duration)');
      return;
    }
    setMedicines([...medicines, currentMed]);
    setCurrentMed({ name: '', strength: '', dosage: '', route: '', timing: '', duration: '', notes: '' });
  };

  const removeMedicine = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const editMedicine = (index: number) => {
    setCurrentMed(medicines[index]);
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const addTest = () => {
    if (!currentTest.name) {
      toast.error('Please enter a test name');
      return;
    }
    setTests([...tests, currentTest]);
    setCurrentTest({ name: '', notes: '' });
  };

  const removeTest = (index: number) => {
    setTests(tests.filter((_, i) => i !== index));
  };

  const toggleTest = (testName: string) => {
    const existingIndex = tests.findIndex(t => t.name === testName);
    if (existingIndex >= 0) {
      setTests(tests.filter((_, i) => i !== existingIndex));
    } else {
      setTests([...tests, { name: testName, notes: '' }]);
    }
  };

  const commonLabTests = [
    'CBC', 'Blood Sugar (FBS, PPBS, RBS)', 'HbA1c', 'Lipid Profile', 
    'LFT', 'KFT', 'Thyroid Profile (T3, T4, TSH)', 'Urine Routine', 
    'Urine Culture', 'Stool Routine', 'HIV', 'HBsAg', 'HCV', 
    'Dengue Test', 'CRP', 'Blood Culture', 'Troponin', 'PSA'
  ];

  const commonRadiologyScans = [
    'X-Ray', 'Ultrasound (USG)', 'CT Scan', 'MRI', 'Mammography', 
    'PET Scan', 'ECG', '2D Echo', 'TMT', 'DEXA Scan', 'Endoscopy', 
    'Colonoscopy', 'Doppler Study'
  ];

  const deleteHistory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this consultation history?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/appointments/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('History deleted successfully');
        fetchDetails(); // Refresh the list
      } else {
        toast.error('Failed to delete history');
      }
    } catch (e) {
      toast.error('Network Error');
    }
  };

  const editPrescription = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/doctor/appointments/${id}/reopen`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.error(e);
    }
    router.push(`/doctor/consultation/${id}`);
    setActiveTab('prescription');
  };

  const openPrescriptionPdf = async (prescriptionId: string) => {
    setOpeningPdfId(prescriptionId);
    const previewTab = window.open('', '_blank');
    try {
      const token = localStorage.getItem('token');
      const pdfRes = await fetch(`/api/doctor/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (pdfRes.ok) {
        const blob = await pdfRes.blob();
        const url = window.URL.createObjectURL(blob);
        if (previewTab) {
          previewTab.location.href = url;
        } else {
          window.open(url, '_blank');
        }
      } else {
        previewTab?.close();
        toast.error('Failed to load prescription PDF');
      }
    } catch {
      previewTab?.close();
      toast.error('Network error loading prescription PDF');
    } finally {
      setOpeningPdfId(null);
    }
  };

  const completeConsultation = async () => {
    if (!diagnosis) {
      toast.error('Diagnosis is required');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/appointments/${params.appointmentId}/prescription`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          opdNumber,
          consultationType,
          vitals,
          chiefComplaints, 
          diagnosis, 
          notes, 
          advice, 
          followUpDate: followUpDate || null, 
          routedPharmacyTenantIds: routedPharmacyTenantIds.filter(id => pharmacies.some(p => p.id === id)),
          routedLabTenantIds: routedLabTenantIds.filter(id => laboratories.some(l => l.id === id)),
          routedRadiologyTenantIds: routedRadiologyTenantIds.filter(id => radiologies.some(r => r.id === id)),
          medicines, 
          tests 
        })
      });
      if (res.ok) {
        const pres = await res.json();
        toast.success('Consultation Completed!');
        
        // Fetch PDF securely with token (added cache-buster to ensure fresh layout)
        const pdfRes = await fetch(`/api/doctor/prescriptions/${pres.id}/pdf?t=${Date.now()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (pdfRes.ok) {
          const blob = await pdfRes.blob();
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
        } else {
          toast.error('Failed to generate PDF');
        }
        
        router.push('/doctor');
      } else {
        toast.error('Failed to complete consultation');
      }
    } catch (e) {
      toast.error('Network Error');
    }
  };

  if (!appointment) return (
    <div className="flex h-screen items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full gap-5 sm:gap-6 max-w-7xl mx-auto pb-12">
      
      {/* ── Patient Profile Banner ── */}
      <div className="shrink-0 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 sm:p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5 text-emerald-900 dark:text-emerald-400 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
          <Stethoscope className="w-72 h-72" />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md font-bold text-xl shrink-0">
              {appointment.patient.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {appointment.patient.name}
                </h1>
                <span className="text-[11px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Live Consultation
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                <span>Age: {appointment.patient.age || 'N/A'}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="capitalize">Gender: {appointment.patient.gender?.toLowerCase() || 'N/A'}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>Mobile: {appointment.patient.phone || 'N/A'}</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>Scheduled: {new Date(appointment.date).toLocaleString()}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>Specialization: {appointment.doctor?.specialization || 'Clinical'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            {saveStatus && (
              <span className={`text-xs font-semibold px-3 py-1 rounded-lg border ${
                saveStatus === 'Saving...' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-800' : 
                saveStatus === 'Saved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' :
                'bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-400 border-slate-200 dark:border-slate-800'
              }`}>
                {saveStatus}
              </span>
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl mb-6">
          <TabsTrigger value="prescription" className="rounded-lg text-[11px] sm:text-sm py-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-[#064e3b] dark:data-[state=active]:text-white data-[state=active]:shadow-sm transition-all whitespace-normal text-center">
            Prescription & EMR
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg text-[11px] sm:text-sm py-2 font-bold data-[state=active]:bg-white dark:data-[state=active]:bg-[#064e3b] dark:data-[state=active]:text-white data-[state=active]:shadow-sm transition-all whitespace-normal text-center">
            Medical History ({history.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="mt-4">
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-5">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Past Consultations & Clinical Records</CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {history.length === 0 ? (
                <p className="text-slate-400 dark:text-slate-500 text-sm text-center py-8">No previous consultation history found for this patient.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((h: any) => {
                    const visitDate = new Date(h.date);
                    const formattedDate = format(visitDate, 'dd/MMM/yyyy').toLowerCase();
                    const formattedTime = h.timeSlot || format(visitDate, 'hh:mm a');
                    const patientDisplayName = h.patient?.name || appointment?.patient?.name || 'Patient';

                    return (
                      <div 
                        key={h.id} 
                        className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition-all bg-white dark:bg-slate-900/40 group"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                                {patientDisplayName}
                              </p>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                h.status === 'COMPLETED' 
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400' 
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                              }`}>
                                {h.status === 'COMPLETED' ? 'Completed' : 'Draft'}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                {formattedDate}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                {formattedTime}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (h.prescription?.id) {
                                  openPrescriptionPdf(h.prescription.id);
                                }
                              }}
                              disabled={!h.prescription?.id || openingPdfId === h.prescription?.id}
                              className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-800 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 disabled:opacity-50"
                              title={h.prescription ? 'View Printed Prescription' : 'No prescription attached'}
                            >
                              <Eye className="w-3.5 h-3.5 mr-1.5" />
                              {openingPdfId === h.prescription?.id ? 'Opening...' : 'View Prescription'}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={(e) => { e.stopPropagation(); editPrescription(h.id); }} 
                              className="text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 w-8 h-8 rounded-full"
                              title="Edit Prescription"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={(e) => { e.stopPropagation(); deleteHistory(h.id); }} 
                              className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-slate-800 w-8 h-8 rounded-full"
                              title="Delete History"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescription" className="mt-0 outline-none space-y-6">
          {/* Primary Diagnosis */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                <Stethoscope className="w-4 h-4 text-emerald-500" />
                Primary Diagnosis & Chief Concern
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">
                  Primary Clinical Diagnosis <span className="text-red-500">*</span>
                </Label>
                <Input 
                  className="bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white text-xs sm:text-sm rounded-xl focus:border-emerald-500" 
                  value={diagnosis} 
                  onChange={e => setDiagnosis(e.target.value)} 
                  placeholder="e.g. Acute Viral Bronchitis, Type 2 Diabetes Follow-up" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Vitals and Complaints Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Vitals */}
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                  <Activity className="w-4 h-4 text-emerald-500" />
                  Clinical Findings & Vitals
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <HeartPulse className="w-3.5 h-3.5 text-rose-500" /> BP (mmHg)
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.bloodPressure} onChange={e => setVitals({...vitals, bloodPressure: e.target.value})} placeholder="120/80" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-emerald-500" /> Pulse (bpm)
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.pulseRate} onChange={e => setVitals({...vitals, pulseRate: e.target.value})} placeholder="72" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-amber-500" /> Temp (°F)
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.temperature} onChange={e => setVitals({...vitals, temperature: e.target.value})} placeholder="98.6" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-cyan-500" /> SPO2 (%)
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.spo2} onChange={e => setVitals({...vitals, spo2: e.target.value})} placeholder="99" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Weight className="w-3.5 h-3.5 text-indigo-500" /> Weight (kg)
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.weight} onChange={e => setVitals({...vitals, weight: e.target.value})} placeholder="70" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-blue-500" /> Blood Sugar
                    </Label>
                    <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={vitals.sugarLevel} onChange={e => setVitals({...vitals, sugarLevel: e.target.value})} placeholder="105 mg/dL" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Complaints and Advice */}
            <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                  <StethoscopeIcon className="w-4 h-4 text-emerald-500" />
                  Chief Complaints & Clinical Advice
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Chief Symptoms / Complaints</Label>
                  <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={chiefComplaints} onChange={e => setChiefComplaints(e.target.value)} placeholder="e.g. Cough, sore throat, mild fever" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Dietary & General Medical Advice</Label>
                  <Input className="h-9 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white" value={advice} onChange={e => setAdvice(e.target.value)} placeholder="e.g. Adequate hydration, warm saline gargles" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Medicines Prescription */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl !overflow-visible">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                <Pill className="w-4 h-4 text-emerald-500" />
                Medications ({medicines.length})
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowPharmacyShare(!showPharmacyShare)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 text-xs h-8"
                >
                  Route Pharmacy ({routedPharmacyTenantIds.length})
                </Button>
                {showPharmacyShare && (
                  <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-3">
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white mb-2">Shortlisted Pharmacies</h4>
                    {pharmacies.length === 0 ? (
                      <p className="text-xs text-slate-400">No shortlisted pharmacies.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {pharmacies.map(p => (
                          <label key={p.id} className="flex items-center space-x-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-slate-200">
                            <input 
                              type="checkbox" 
                              checked={routedPharmacyTenantIds.includes(p.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) nextIds = [...routedPharmacyTenantIds, p.id];
                                else nextIds = routedPharmacyTenantIds.filter(id => id !== p.id);
                                setRoutedPharmacyTenantIds(nextIds);
                                localStorage.setItem('defaultPharmacyTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300 dark:border-slate-700 accent-emerald-600"
                            />
                            <span>{p.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-4">
              <datalist id="medicine-list">
                {apiMedicines.map((med, idx) => <option key={idx} value={med} />)}
              </datalist>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900/60 p-3.5 sm:p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="space-y-1 col-span-1 md:col-span-2">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Medicine Name <span className="text-red-500">*</span></Label>
                  <Input list="medicine-list" className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white h-9 text-xs rounded-xl" value={currentMed.name} onChange={e => setCurrentMed({...currentMed, name: e.target.value})} placeholder="e.g. Paracetamol, Amoxicillin" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Strength</Label>
                  <Input className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white h-9 text-xs rounded-xl" value={currentMed.strength} onChange={e => setCurrentMed({...currentMed, strength: e.target.value})} placeholder="e.g. 500mg, 10ml" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Route <span className="text-red-500">*</span></Label>
                  <select className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-3 text-xs focus:border-emerald-500 outline-none" value={currentMed.route} onChange={e => setCurrentMed({...currentMed, route: e.target.value})}>
                    <option value="">Select Route</option>
                    <option value="Oral">Oral</option>
                    <option value="IV">IV</option>
                    <option value="IM">IM</option>
                    <option value="Subcutaneous">Subcutaneous</option>
                    <option value="Topical">Topical</option>
                    <option value="Drops">Drops</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Dose Pattern <span className="text-red-500">*</span></Label>
                  <div className="grid grid-cols-3 gap-1.5 h-9">
                    {['Morning', 'Afternoon', 'Evening'].map((period, idx) => {
                      const parts = (currentMed.dosage || '0-0-0').split('-');
                      while(parts.length < 3) parts.push('0');
                      const active = parts[idx] === '1';
                      return (
                        <button
                          key={period}
                          type="button"
                          className={`rounded-lg text-[10px] font-semibold transition-all border ${
                            active 
                              ? 'bg-emerald-600 text-white border-emerald-600' 
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                          }`}
                          onClick={() => {
                            parts[idx] = active ? '0' : '1';
                            setCurrentMed({...currentMed, dosage: parts.join('-')});
                          }}
                        >
                          {period}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Timing <span className="text-red-500">*</span></Label>
                  <select className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-3 text-xs focus:border-emerald-500 outline-none" value={currentMed.timing} onChange={e => setCurrentMed({...currentMed, timing: e.target.value})}>
                    <option value="">Select Timing</option>
                    <option value="Before Food">Before Food</option>
                    <option value="After Food">After Food</option>
                    <option value="Empty Stomach">Empty Stomach</option>
                    <option value="Any Time">Any Time</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Duration <span className="text-red-500">*</span></Label>
                  <Input className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white h-9 text-xs rounded-xl" value={currentMed.duration} onChange={e => setCurrentMed({...currentMed, duration: e.target.value})} placeholder="e.g. 5 days" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Special Instructions</Label>
                  <Input className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white h-9 text-xs rounded-xl" value={currentMed.notes} onChange={e => setCurrentMed({...currentMed, notes: e.target.value})} placeholder="e.g. With warm water" />
                </div>
                <div className="col-span-full mt-2">
                  <Button onClick={addMedicine} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-9">
                    Add Medicine to List
                  </Button>
                </div>
              </div>

              {medicines.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-900/70">
                      <TableRow>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Medicine</TableHead>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Strength</TableHead>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Pattern & Timing</TableHead>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Duration</TableHead>
                        <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-400">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {medicines.map((med, i) => (
                        <TableRow key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <TableCell className="font-bold text-slate-900 dark:text-white text-xs">{med.name}</TableCell>
                          <TableCell className="text-slate-600 dark:text-slate-400 text-xs">{med.strength || '-'}</TableCell>
                          <TableCell className="text-xs">
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">{med.dosage}</span>
                            <span className="text-slate-400 ml-1.5">• {med.timing}</span>
                          </TableCell>
                          <TableCell className="text-slate-600 dark:text-slate-400 text-xs">{med.duration}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" onClick={() => removeMedicine(i)} className="text-rose-500 hover:text-rose-700 h-7 text-xs">
                              Remove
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

          {/* Lab Tests */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl !overflow-visible">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                <FlaskConical className="w-4 h-4 text-emerald-500" />
                Lab Investigations ({tests.length})
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowLabShare(!showLabShare)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 text-xs h-8"
                >
                  Route Lab ({routedLabTenantIds.length})
                </Button>
                {showLabShare && (
                  <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-3">
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white mb-2">Shortlisted Laboratories</h4>
                    {laboratories.length === 0 ? (
                      <p className="text-xs text-slate-400">No shortlisted labs.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {laboratories.map(l => (
                          <label key={l.id} className="flex items-center space-x-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-slate-200">
                            <input 
                              type="checkbox" 
                              checked={routedLabTenantIds.includes(l.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) nextIds = [...routedLabTenantIds, l.id];
                                else nextIds = routedLabTenantIds.filter(id => id !== l.id);
                                setRoutedLabTenantIds(nextIds);
                                localStorage.setItem('defaultLabTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300 dark:border-slate-700 accent-emerald-600"
                            />
                            <span>{l.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div>
                <Label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2.5 block">Quick Select Lab Tests</Label>
                <div className="flex flex-wrap gap-2">
                  {commonLabTests.map(testName => {
                    const isSelected = tests.some(t => t.name === testName);
                    return (
                      <button
                        key={testName}
                        type="button"
                        onClick={() => toggleTest(testName)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                          isSelected 
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}{testName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 w-full space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Custom Test Name</Label>
                  <Input className="h-9 text-xs rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white" value={currentTest.name} onChange={e => setCurrentTest({...currentTest, name: e.target.value})} placeholder="e.g. Total IgE, Anti-TPO" />
                </div>
                <div className="w-full sm:w-48 space-y-1">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Instructions</Label>
                  <Input className="h-9 text-xs rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 dark:text-white" value={currentTest.notes} onChange={e => setCurrentTest({...currentTest, notes: e.target.value})} placeholder="Fasting, Spot urine" />
                </div>
                <Button onClick={addTest} className="w-full sm:w-auto h-9 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl px-4">
                  Add Test
                </Button>
              </div>

              {tests.length > 0 && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-900/70">
                      <TableRow>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Test / Investigation Name</TableHead>
                        <TableHead className="text-xs font-bold text-slate-600 dark:text-slate-400">Clinical Remark</TableHead>
                        <TableHead className="text-right text-xs font-bold text-slate-600 dark:text-slate-400">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {tests.map((test, i) => (
                        <TableRow key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <TableCell className="font-bold text-slate-900 dark:text-white text-xs">{test.name}</TableCell>
                          <TableCell className="text-slate-500 dark:text-slate-400 text-xs">{test.notes || '-'}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" onClick={() => removeTest(i)} className="text-rose-500 hover:text-rose-700 h-7 text-xs">
                              Remove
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

          {/* Radiology Scans */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl !overflow-visible">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 rounded-t-2xl">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                <Activity className="w-4 h-4 text-emerald-500" />
                Radiology Scans
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowRadiologyShare(!showRadiologyShare)}
                  className="rounded-xl border-slate-200 dark:border-slate-800 text-xs h-8"
                >
                  Route Radiology ({routedRadiologyTenantIds.length})
                </Button>
                {showRadiologyShare && (
                  <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-3">
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white mb-2">Shortlisted Radiology Centers</h4>
                    {radiologies.length === 0 ? (
                      <p className="text-xs text-slate-400">No shortlisted radiologies.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {radiologies.map(r => (
                          <label key={r.id} className="flex items-center space-x-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-1.5 rounded-lg text-slate-700 dark:text-slate-200">
                            <input 
                              type="checkbox" 
                              checked={routedRadiologyTenantIds.includes(r.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) nextIds = [...routedRadiologyTenantIds, r.id];
                                else nextIds = routedRadiologyTenantIds.filter(id => id !== r.id);
                                setRoutedRadiologyTenantIds(nextIds);
                                localStorage.setItem('defaultRadiologyTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300 dark:border-slate-700 accent-emerald-600"
                            />
                            <span>{r.name}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <Label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2.5 block">Common Imaging Scans</Label>
              <div className="flex flex-wrap gap-2">
                {commonRadiologyScans.map(testName => {
                  const isSelected = tests.some(t => t.name === testName);
                  return (
                    <button
                      key={testName}
                      type="button"
                      onClick={() => toggleTest(testName)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                        isSelected 
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300' 
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-300'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{testName}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Follow-up Date */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3.5">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
                <Calendar className="w-4 h-4 text-emerald-500" />
                Follow-up Scheduling
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <div className="max-w-xs space-y-1">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Next Recommended Visit Date</Label>
                <Input 
                  className="bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-9 text-xs rounded-xl" 
                  type="date" 
                  value={followUpDate} 
                  onChange={e => setFollowUpDate(e.target.value)} 
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Actions & Signature */}
      <div className="mt-4 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center md:items-end gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <Button 
            onClick={completeConsultation} 
            className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-md font-bold w-full sm:w-auto h-12 px-8 rounded-xl text-sm"
          >
            Complete Consultation & Print PDF
          </Button>
          <Button 
            variant="ghost" 
            onClick={() => router.back()} 
            className="text-slate-500 hover:text-slate-800 dark:hover:text-white w-full sm:w-auto h-12 px-5 rounded-xl text-sm"
          >
            Cancel & Return
          </Button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-2xl bg-white dark:bg-[#0b1121] shadow-sm w-full md:w-72 shrink-0 flex flex-col items-center">
          {appointment?.doctor?.signatureUrl ? (
            <img src={appointment.doctor.signatureUrl} alt="Doctor Signature" className="h-12 object-contain mb-1.5 filter drop-shadow-sm" />
          ) : (
            <div className="h-12 flex items-center justify-center text-slate-400 text-xs italic mb-1.5">No Signature Uploaded</div>
          )}
          <h3 className="font-bold text-sm text-slate-800 dark:text-white">Dr. {appointment?.doctor?.name}</h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{appointment?.doctor?.specialization}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{appointment?.doctor?.qualification}</p>
        </div>
      </div>
    </div>
  );
}
