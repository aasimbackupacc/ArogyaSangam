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
import { HeartPulse, Thermometer, Activity, Weight, Droplets, Stethoscope, Pill, FlaskConical, StethoscopeIcon, Calendar, Trash2, Edit } from 'lucide-react';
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
      const res = await fetch(`http://localhost:3001/doctor/appointments/${params.appointmentId}`, {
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

        const histRes = await fetch(`http://localhost:3001/doctor/patients/${apt.patientId}/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (histRes.ok) setHistory(await histRes.json());
      }
      
      const pRes = await fetch('http://localhost:3001/doctor/pharmacies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (pRes.ok) {
        const pData = await pRes.json();
        setPharmacies(pData.filter((p: any) => p.isShortlisted));
      }

      const lRes = await fetch('http://localhost:3001/doctor/laboratories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (lRes.ok) {
        const lData = await lRes.json();
        setLaboratories(lData.filter((l: any) => l.isShortlisted));
      }

      const rRes = await fetch('http://localhost:3001/doctor/radiologies', {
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
        const res = await fetch(`http://localhost:3001/doctor/appointments/${params.appointmentId}/prescription/draft`, {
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
      const res = await fetch(`http://localhost:3001/doctor/appointments/${id}`, {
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
      await fetch(`http://localhost:3001/doctor/appointments/${id}/reopen`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.error(e);
    }
    router.push(`/doctor/consultation/${id}`);
    setActiveTab('prescription');
  };

  const completeConsultation = async () => {
    if (!diagnosis) {
      toast.error('Diagnosis is required');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/doctor/appointments/${params.appointmentId}/prescription`, {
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
          routedPharmacyTenantIds,
          routedLabTenantIds,
          routedRadiologyTenantIds,
          medicines, 
          tests 
        })
      });
      if (res.ok) {
        const pres = await res.json();
        toast.success('Consultation Completed!');
        
        // Fetch PDF securely with token (added cache-buster to ensure fresh layout)
        const pdfRes = await fetch(`http://localhost:3001/doctor/prescriptions/${pres.id}/pdf?t=${Date.now()}`, {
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
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full gap-8 max-w-7xl mx-auto pb-12 px-4 sm:px-6 lg:px-8 mt-6">
      
      <div className="shrink-0 bg-gradient-to-r from-indigo-50/50 via-white to-indigo-50/30 border border-indigo-100 rounded-2xl shadow-sm p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-5 text-indigo-900 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
          <Stethoscope className="w-80 h-80" />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center shadow-inner">
              <span className="text-2xl font-bold">{appointment.patient.name.charAt(0)}</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                {appointment.patient.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500 mt-1">
                <span>Age: {appointment.patient.age || 'N/A'}</span>
                <span className="text-slate-300">•</span>
                <span>Gender: {appointment.patient.gender || 'N/A'}</span>
                <span className="text-slate-300">•</span>
                <span>Mobile: {appointment.patient.phone || 'N/A'}</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <span>Date: {new Date(appointment.date).toLocaleString()}</span>
                <span className="text-slate-300">•</span>
                <span>Dept: {appointment.doctor?.specialization || 'N/A'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-white p-3 rounded-xl border border-indigo-50 shadow-sm w-full md:w-max hidden">
            {/* Removed OPD and Type per user request */}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 p-1 bg-slate-100/80 backdrop-blur-sm rounded-xl mb-6">
          <TabsTrigger value="history" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-300">Medical History</TabsTrigger>
          <TabsTrigger value="prescription" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-300">Prescription Builder</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Past Consultations</CardTitle></CardHeader>
            <CardContent>
              {history.length === 0 ? <p className="text-slate-500">No past history found.</p> : (
                <div className="space-y-4">
                  {history.map((h: any) => (
                    <div 
                      key={h.id} 
                      className="p-4 border rounded-lg cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all duration-200 bg-white group"
                      onClick={() => editPrescription(h.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <p className="font-bold group-hover:text-indigo-700 transition-colors">{new Date(h.date).toLocaleDateString()} - Dr. {h.doctor.name}</p>
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${h.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {h.status === 'COMPLETED' ? 'Completed' : 'Incomplete (Draft)'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={(e) => { e.stopPropagation(); editPrescription(h.id); }} 
                            className="text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 w-8 h-8 rounded-full"
                            title="Edit Prescription"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={(e) => { e.stopPropagation(); deleteHistory(h.id); }} 
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 w-8 h-8 rounded-full"
                            title="Delete History"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      {h.prescription ? (
                        <div className="mt-4 space-y-4 text-sm text-slate-700 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                          
                          {/* Primary Diagnosis */}
                          <div>
                            <p className="font-bold text-slate-900 mb-1">Primary Diagnosis:</p>
                            <p>{h.prescription.diagnosisNotes || h.prescription.diagnosis || 'None'}</p>
                          </div>

                          {/* Chief Complaints & Advice */}
                          {(h.prescription.chiefComplaints || h.prescription.advice || h.prescription.clinicalNotes) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                              {h.prescription.chiefComplaints && (
                                <div>
                                  <p className="font-bold text-slate-900 mb-1">Chief Complaints:</p>
                                  <p>{h.prescription.chiefComplaints}</p>
                                </div>
                              )}
                              {(h.prescription.advice || h.prescription.clinicalNotes) && (
                                <div>
                                  <p className="font-bold text-slate-900 mb-1">Advice & Notes:</p>
                                  <p>{h.prescription.advice || h.prescription.clinicalNotes}</p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Vitals */}
                          {h.vitals && (
                            <div className="pt-2 border-t border-slate-200">
                              <p className="font-bold text-slate-900 mb-1">Vitals:</p>
                              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                                {h.vitals.bloodPressure && <span>BP: {h.vitals.bloodPressure}</span>}
                                {h.vitals.pulseRate && <span>Pulse: {h.vitals.pulseRate}</span>}
                                {h.vitals.temperature && <span>Temp: {h.vitals.temperature}°F</span>}
                                {h.vitals.spo2 && <span>SPO2: {h.vitals.spo2}%</span>}
                                {h.vitals.weight && <span>Weight: {h.vitals.weight}kg</span>}
                                {h.vitals.sugarLevel && <span>Sugar: {h.vitals.sugarLevel}</span>}
                              </div>
                            </div>
                          )}

                          {/* Medicines */}
                          {h.prescription.medicines && h.prescription.medicines.length > 0 && (
                            <div className="pt-2 border-t border-slate-200">
                              <p className="font-bold text-slate-900 mb-1">Medicines:</p>
                              <ul className="list-disc pl-5 space-y-1">
                                {h.prescription.medicines.map((m: any, i: number) => (
                                  <li key={i}>{m.medicineName || m.name} <span className="text-slate-500">({m.dosage}, {m.duration})</span> - {m.timing}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Tests */}
                          {h.prescription.tests && h.prescription.tests.length > 0 && (
                            <div className="pt-2 border-t border-slate-200">
                              <p className="font-bold text-slate-900 mb-1">Lab Tests:</p>
                              <ul className="list-disc pl-5 space-y-1">
                                {h.prescription.tests.map((t: any, i: number) => (
                                  <li key={i}>{t.testName} <span className="text-slate-500">{t.notes ? `- ${t.notes}` : ''}</span></li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Follow-up */}
                          {h.prescription.followUpDate && (
                            <div className="pt-2 border-t border-slate-200 text-indigo-700 font-medium flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              Follow-up Date: {new Date(h.prescription.followUpDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ) : <p className="text-sm text-slate-500 mt-2">No prescription attached.</p>}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prescription" className="mt-0 outline-none space-y-6">
          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                <Stethoscope className="w-5 h-5 text-indigo-500" />
                Primary Diagnosis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-2">
                <Label className="text-slate-600">Primary Diagnosis <span className="text-red-500">*</span></Label>
                <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 shadow-inner" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="e.g. Viral Fever" />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                  <Activity className="w-5 h-5 text-rose-500" />
                  Clinical Findings & Vitals
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><HeartPulse className="w-4 h-4" /> BP (mmHg)</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.bloodPressure} onChange={e => setVitals({...vitals, bloodPressure: e.target.value})} placeholder="e.g. 120/80" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Activity className="w-4 h-4" /> Pulse (bpm)</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.pulseRate} onChange={e => setVitals({...vitals, pulseRate: e.target.value})} placeholder="e.g. 72" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Thermometer className="w-4 h-4" /> Temp (°F)</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.temperature} onChange={e => setVitals({...vitals, temperature: e.target.value})} placeholder="e.g. 98.6" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Activity className="w-4 h-4" /> SPO2 (%)</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.spo2} onChange={e => setVitals({...vitals, spo2: e.target.value})} placeholder="e.g. 98" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Weight className="w-4 h-4" /> Weight (kg)</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.weight} onChange={e => setVitals({...vitals, weight: e.target.value})} placeholder="e.g. 70" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Droplets className="w-4 h-4 text-blue-500" /> Sugar Level</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.sugarLevel} onChange={e => setVitals({...vitals, sugarLevel: e.target.value})} placeholder="e.g. 110 mg/dL" />
                  </div>
                  <div className="space-y-2 group">
                    <Label className="flex items-center gap-1.5 text-slate-600 group-hover:text-indigo-600 transition-colors"><Activity className="w-4 h-4" /> Resp Rate</Label>
                    <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 focus:ring-indigo-400/20 transition-all" value={vitals.respiratoryRate} onChange={e => setVitals({...vitals, respiratoryRate: e.target.value})} placeholder="e.g. 16" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                  <StethoscopeIcon className="w-5 h-5 text-indigo-500" />
                  Chief Complaints & Advice
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                <div className="space-y-2">
                  <Label className="text-slate-600">Chief Complaints (Optional)</Label>
                  <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400" value={chiefComplaints} onChange={e => setChiefComplaints(e.target.value)} placeholder="e.g. Fever for 3 days, headache" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-600">Advice / Notes (Optional)</Label>
                  <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400" value={advice} onChange={e => setAdvice(e.target.value)} placeholder="e.g. Drink plenty of fluids, rest" />
                </div>
              </CardContent>
            </Card>
          </div>


          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                <Pill className="w-5 h-5 text-purple-500" />
                Medicines
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  onClick={() => setShowPharmacyShare(!showPharmacyShare)}
                >
                  Select Pharmacies
                </Button>
                {showPharmacyShare && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg z-50 p-4">
                    <h4 className="font-semibold text-sm mb-3">Select Pharmacies</h4>
                    {pharmacies.length === 0 ? (
                      <p className="text-sm text-slate-500">No shortlisted pharmacies.</p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {pharmacies.map(p => (
                          <label key={p.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1 rounded">
                            <input 
                              type="checkbox" 
                              checked={routedPharmacyTenantIds.includes(p.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) {
                                  nextIds = [...routedPharmacyTenantIds, p.id];
                                } else {
                                  nextIds = routedPharmacyTenantIds.filter(id => id !== p.id);
                                }
                                setRoutedPharmacyTenantIds(nextIds);
                                localStorage.setItem('defaultPharmacyTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300"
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
            <CardContent className="p-6">
              <datalist id="medicine-list">
                {apiMedicines.map((med, idx) => <option key={idx} value={med} />)}
              </datalist>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-end mb-8 bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                
                <div className="space-y-2 col-span-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Medicine Name <span className="text-red-500">*</span></Label>
                  <Input list="medicine-list" className="bg-white border-indigo-200 focus:border-indigo-400 focus:ring-indigo-400/20" value={currentMed.name} onChange={e => setCurrentMed({...currentMed, name: e.target.value})} placeholder="e.g. Paracetamol" />
                </div>
                <div className="space-y-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Strength</Label>
                  <Input className="bg-white border-indigo-200 focus:border-indigo-400 focus:ring-indigo-400/20" value={currentMed.strength} onChange={e => setCurrentMed({...currentMed, strength: e.target.value})} placeholder="e.g. 500mg" />
                </div>
                <div className="space-y-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Route <span className="text-red-500">*</span></Label>
                  <select className="flex h-10 w-full rounded-md border border-indigo-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/20 focus:border-indigo-400" value={currentMed.route} onChange={e => setCurrentMed({...currentMed, route: e.target.value})}>
                    <option value="">Select Route</option>
                    <option value="Oral">Oral</option>
                    <option value="IV">IV</option>
                    <option value="IM">IM</option>
                    <option value="Subcutaneous">Subcutaneous</option>
                    <option value="Topical">Topical</option>
                    <option value="Drops">Drops</option>
                  </select>
                </div>
                <div className="space-y-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Dose Pattern <span className="text-red-500">*</span></Label>
                  <div className="grid grid-cols-3 gap-2 h-10">
                    <button
                      type="button"
                      className={`rounded-md text-xs font-semibold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[0] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300'}`}
                      onClick={() => {
                        const parts = (currentMed.dosage || '0-0-0').split('-');
                        while(parts.length < 3) parts.push('0');
                        parts[0] = parts[0] === '1' ? '0' : '1';
                        setCurrentMed({...currentMed, dosage: parts.join('-')});
                      }}
                    >Morning</button>
                    <button
                      type="button"
                      className={`rounded-md text-xs font-semibold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[1] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300'}`}
                      onClick={() => {
                        const parts = (currentMed.dosage || '0-0-0').split('-');
                        while(parts.length < 3) parts.push('0');
                        parts[1] = parts[1] === '1' ? '0' : '1';
                        setCurrentMed({...currentMed, dosage: parts.join('-')});
                      }}
                    >Afternoon</button>
                    <button
                      type="button"
                      className={`rounded-md text-xs font-semibold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[2] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300'}`}
                      onClick={() => {
                        const parts = (currentMed.dosage || '0-0-0').split('-');
                        while(parts.length < 3) parts.push('0');
                        parts[2] = parts[2] === '1' ? '0' : '1';
                        setCurrentMed({...currentMed, dosage: parts.join('-')});
                      }}
                    >Evening</button>
                  </div>
                </div>
                <div className="space-y-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Timing <span className="text-red-500">*</span></Label>
                  <select className="flex h-10 w-full rounded-md border border-indigo-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/20 focus:border-indigo-400" value={currentMed.timing} onChange={e => setCurrentMed({...currentMed, timing: e.target.value})}>
                    <option value="">Select Timing</option>
                    <option value="Before Food">Before Food</option>
                    <option value="After Food">After Food</option>
                    <option value="Empty Stomach">Empty Stomach</option>
                    <option value="Any Time">Any Time</option>
                  </select>
                </div>
                <div className="space-y-2 relative z-10">
                  <Label className="text-indigo-900 font-medium">Duration <span className="text-red-500">*</span></Label>
                  <Input className="bg-white border-indigo-200 focus:border-indigo-400 focus:ring-indigo-400/20" value={currentMed.duration} onChange={e => setCurrentMed({...currentMed, duration: e.target.value})} placeholder="e.g. 5 days" />
                </div>
                <div className="space-y-2 col-span-3 md:col-span-1 relative z-10">
                  <Label className="text-indigo-900 font-medium">Special Instructions</Label>
                  <Input className="bg-white border-indigo-200 focus:border-indigo-400 focus:ring-indigo-400/20" value={currentMed.notes} onChange={e => setCurrentMed({...currentMed, notes: e.target.value})} placeholder="e.g. Take with warm water" />
                </div>
                <div className="col-span-full md:col-span-4 mt-2 relative z-10">
                  <Button onClick={addMedicine} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-all">Add Medicine</Button>
                </div>
              </div>

              {medicines.length > 0 && (
                <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow className="hover:bg-slate-50">
                        <TableHead className="font-semibold text-slate-700">Medicine</TableHead>
                        <TableHead className="font-semibold text-slate-700">Strength</TableHead>
                        <TableHead className="font-semibold text-slate-700">Dose & Timing</TableHead>
                        <TableHead className="font-semibold text-slate-700">Route</TableHead>
                        <TableHead className="font-semibold text-slate-700">Duration</TableHead>
                        <TableHead className="font-semibold text-slate-700">Instructions</TableHead>
                        <TableHead className="text-right font-semibold text-slate-700">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {medicines.map((med, i) => (
                        <TableRow key={i} className="group transition-colors hover:bg-slate-50/80">
                          <TableCell className="font-medium text-slate-900">{med.name}</TableCell>
                          <TableCell className="text-slate-600">{med.strength || '-'}</TableCell>
                          <TableCell>
                            <div className="font-medium text-slate-700">{med.dosage}</div>
                            <div className="text-xs text-slate-500">{med.timing}</div>
                          </TableCell>
                          <TableCell className="text-slate-600">
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                              {med.route}
                            </span>
                          </TableCell>
                          <TableCell className="text-slate-600">{med.duration}</TableCell>
                          <TableCell className="text-slate-500 text-sm max-w-[200px] truncate">{med.notes || '-'}</TableCell>
                          <TableCell className="text-right flex items-center justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => editMedicine(i)} className="text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50">Edit</Button>
                            <Button variant="ghost" size="sm" onClick={() => removeMedicine(i)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                <FlaskConical className="w-5 h-5 text-teal-500" />
                Lab Tests & Investigations
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  onClick={() => setShowLabShare(!showLabShare)}
                >
                  Select Laboratories
                </Button>
                {showLabShare && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg z-50 p-4">
                    <h4 className="font-semibold text-sm mb-3">Select Laboratories</h4>
                    {laboratories.length === 0 ? (
                      <p className="text-sm text-slate-500">No shortlisted laboratories.</p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {laboratories.map(l => (
                          <label key={l.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1 rounded">
                            <input 
                              type="checkbox" 
                              checked={routedLabTenantIds.includes(l.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) {
                                  nextIds = [...routedLabTenantIds, l.id];
                                } else {
                                  nextIds = routedLabTenantIds.filter(id => id !== l.id);
                                }
                                setRoutedLabTenantIds(nextIds);
                                localStorage.setItem('defaultLabTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300"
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
            <CardContent className="p-6">
              <div className="mb-8">
                <Label className="text-sm font-bold mb-4 block text-slate-800 tracking-wide uppercase">Common Lab Tests</Label>
                <div className="flex flex-wrap gap-3">
                  {commonLabTests.map(testName => {
                    const isSelected = tests.some(t => t.name === testName);
                    return (
                      <label 
                        key={testName} 
                        className={`flex items-center space-x-2 text-sm cursor-pointer py-2 px-4 rounded-full border transition-all duration-200 select-none shadow-sm hover:shadow-md
                          ${isSelected ? 'bg-teal-50 border-teal-500 text-teal-800 ring-1 ring-teal-500' : 'bg-white border-slate-200 text-slate-600 hover:border-teal-300 hover:bg-teal-50/30'}`}
                      >
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => toggleTest(testName)}
                          className="hidden"
                        />
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-teal-500 border-teal-500' : 'border-slate-300 bg-white'}`}>
                          {isSelected && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <span className="font-medium">{testName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl shadow-sm mb-6">
                <Label className="text-sm font-bold mb-4 block text-slate-800 tracking-wide uppercase">Add Custom Test</Label>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="space-y-2 col-span-2">
                    <Label className="text-slate-600">Test Name</Label>
                    <Input className="bg-white border-slate-200 focus:border-teal-400 focus:ring-teal-400/20" value={currentTest.name} onChange={e => setCurrentTest({...currentTest, name: e.target.value})} placeholder="e.g. Specific Allergen Panel" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-600">Notes (Optional)</Label>
                    <Input className="bg-white border-slate-200 focus:border-teal-400 focus:ring-teal-400/20" value={currentTest.notes} onChange={e => setCurrentTest({...currentTest, notes: e.target.value})} placeholder="e.g. Fasting 12 hrs" />
                  </div>
                  <Button onClick={addTest} className="bg-teal-600 hover:bg-teal-700 text-white shadow-md">Add Test</Button>
                </div>
              </div>

              {tests.length > 0 && (
                <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow className="hover:bg-slate-50">
                        <TableHead className="font-semibold text-slate-700">Selected Test Name</TableHead>
                        <TableHead className="font-semibold text-slate-700">Notes</TableHead>
                        <TableHead className="text-right font-semibold text-slate-700">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tests.map((test, i) => (
                        <TableRow key={i} className="group transition-colors hover:bg-slate-50/80">
                          <TableCell className="font-medium text-slate-900">{test.name}</TableCell>
                          <TableCell className="text-slate-600">{test.notes || '-'}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm" onClick={() => removeTest(i)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50">Remove</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                <Activity className="w-5 h-5 text-blue-500" />
                Radiology Scans
              </CardTitle>
              <div className="relative">
                <Button 
                  variant="outline" 
                  onClick={() => setShowRadiologyShare(!showRadiologyShare)}
                >
                  Select Radiologies
                </Button>
                {showRadiologyShare && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-lg shadow-lg z-50 p-4">
                    <h4 className="font-semibold text-sm mb-3">Select Radiologies</h4>
                    {radiologies.length === 0 ? (
                      <p className="text-sm text-slate-500">No shortlisted radiologies.</p>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {radiologies.map(r => (
                          <label key={r.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1 rounded">
                            <input 
                              type="checkbox" 
                              checked={routedRadiologyTenantIds.includes(r.id)}
                              onChange={(e) => {
                                let nextIds;
                                if (e.target.checked) {
                                  nextIds = [...routedRadiologyTenantIds, r.id];
                                } else {
                                  nextIds = routedRadiologyTenantIds.filter(id => id !== r.id);
                                }
                                setRoutedRadiologyTenantIds(nextIds);
                                localStorage.setItem('defaultRadiologyTenantIds', JSON.stringify(nextIds));
                              }}
                              className="rounded border-slate-300"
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
            <CardContent className="p-6">
              <div className="mb-0">
                <Label className="text-sm font-bold mb-4 block text-slate-800 tracking-wide uppercase">Common Radiology Scans</Label>
                <div className="flex flex-wrap gap-3">
                  {commonRadiologyScans.map(testName => {
                    const isSelected = tests.some(t => t.name === testName);
                    return (
                      <label 
                        key={testName} 
                        className={`flex items-center space-x-2 text-sm cursor-pointer py-2 px-4 rounded-full border transition-all duration-200 select-none shadow-sm hover:shadow-md
                          ${isSelected ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/30'}`}
                      >
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => toggleTest(testName)}
                          className="hidden"
                        />
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-slate-300 bg-white'}`}>
                          {isSelected && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <span className="font-medium">{testName}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden transition-all duration-300">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                <Calendar className="w-5 h-5 text-orange-500" />
                Follow-up Date
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-slate-600">Follow-up Date</Label>
                  <Input className="bg-slate-50/50 border-slate-200 focus:border-indigo-400 shadow-inner" type="date" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Bottom Actions & Signature */}
      <div className="mt-8 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-end gap-8">
        
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          {saveStatus && (
            <span className={`text-sm font-semibold px-4 py-2 rounded-lg border ${
              saveStatus === 'Saving...' ? 'bg-amber-50 text-amber-600 border-amber-200' : 
              saveStatus === 'Saved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
              'bg-slate-50 text-slate-600 border-slate-200'
            }`}>
              {saveStatus}
            </span>
          )}
          <Button onClick={completeConsultation} className="bg-indigo-600 text-white hover:bg-indigo-700 shadow-md font-bold w-full sm:w-auto h-14 px-10 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 text-lg">
            Complete & Generate PDF
          </Button>
          <Button variant="ghost" onClick={() => router.back()} className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 w-full sm:w-auto h-14 px-6 rounded-xl text-base">
            Cancel Consultation
          </Button>
        </div>

        <div className="border border-indigo-100 p-6 rounded-2xl bg-gradient-to-b from-white to-indigo-50 shadow-lg w-full md:w-80 shrink-0 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-100 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          {appointment?.doctor?.signatureUrl ? (
            <img src={appointment.doctor.signatureUrl} alt="Doctor Signature" className="h-16 object-contain mb-2 relative z-10 filter drop-shadow-sm" />
          ) : (
            <div className="h-16 flex items-center justify-center text-indigo-300 italic mb-2 relative z-10">No Signature Uploaded</div>
          )}
          <h3 className="font-bold text-lg text-slate-800 relative z-10">Dr. {appointment?.doctor?.name}</h3>
          <p className="text-sm text-indigo-600 font-medium relative z-10">{appointment?.doctor?.specialization}</p>
          <p className="text-xs text-slate-500 relative z-10 mt-1">{appointment?.doctor?.qualification}</p>
          <p className="text-xs font-bold text-slate-400 mt-2 bg-white px-3 py-1 rounded-full shadow-sm relative z-10">Reg No: {appointment?.doctor?.registrationNumber || 'N/A'}</p>
        </div>
      </div>
    </div>
  );
}
