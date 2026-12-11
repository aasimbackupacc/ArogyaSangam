'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  HeartPulse, 
  Thermometer, 
  Activity, 
  Weight, 
  Pill, 
  FlaskConical, 
  Calendar, 
  Trash2, 
  User, 
  Home, 
  Clipboard, 
  FileText, 
  ArrowLeft,
  CheckCircle,
  Plus
} from 'lucide-react';
import { commonMedicinesList } from '@/lib/medicines';
import { format } from 'date-fns';

interface CaseFileProps {
  basePath: string;
}

export function IpdCaseFile({ basePath }: CaseFileProps) {
  const router = useRouter();
  const { admissionId } = useParams();
  const [admission, setAdmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('');

  // Form States - Progress Note
  const [newNote, setNewNote] = useState('');

  // Form States - Vitals
  const [newVitals, setNewVitals] = useState({
    bloodPressure: '',
    pulseRate: '',
    temperature: '',
    weight: '',
    spo2: '',
    sugarLevel: '',
    respiratoryRate: '',
  });

  // Form States - Discharge Summary
  const [dischargeData, setDischargeData] = useState({
    dischargeDiagnosis: '',
    treatmentSummary: '',
    homeMedicines: '',
    followUpAdvice: '',
  });

  // Form States - Prescription
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState<any[]>([]);
  const [currentMed, setCurrentMed] = useState({
    name: '',
    strength: '',
    dosage: '0-0-0',
    route: '',
    timing: '',
    duration: '',
    notes: '',
  });
  const [tests, setTests] = useState<any[]>([]);
  const [currentTest, setCurrentTest] = useState({ name: '', notes: '' });

  // Routing Lists
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [laboratories, setLaboratories] = useState<any[]>([]);
  const [radiologies, setRadiologies] = useState<any[]>([]);
  const [routedPharmacyIds, setRoutedPharmacyIds] = useState<string[]>([]);
  const [routedLabIds, setRoutedLabIds] = useState<string[]>([]);
  const [routedRadiologyIds, setRoutedRadiologyIds] = useState<string[]>([]);
  const [apiMedicines, setApiMedicines] = useState<string[]>([]);

  // Share Overlays
  const [showPharmacyShare, setShowPharmacyShare] = useState(false);
  const [showLabShare, setShowLabShare] = useState(false);
  const [showRadiologyShare, setShowRadiologyShare] = useState(false);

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

  const fetchAdmissionDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/ipd/admissions/${admissionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAdmission(data);
        if (data.status === 'DISCHARGE_RECOMMENDED') {
          setDischargeData({
            dischargeDiagnosis: data.dischargeDiagnosis || '',
            treatmentSummary: data.treatmentSummary || '',
            homeMedicines: data.homeMedicines || '',
            followUpAdvice: data.followUpAdvice || '',
          });
        }
      } else {
        toast.error('Failed to load case file details');
        router.push(basePath);
      }
    } catch (e) {
      toast.error('Network error loading case file');
    } finally {
      setLoading(false);
    }
  };

  const fetchShortlists = async () => {
    try {
      const token = localStorage.getItem('token');
      const [pharmRes, labRes, radRes] = await Promise.all([
        fetch('/api/doctor/pharmacies', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch('/api/doctor/laboratories', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch('/api/doctor/radiologies', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
      ]);
      if (pharmRes && pharmRes.ok) {
        const pData = await pharmRes.json();
        setPharmacies(pData.filter((p: any) => p.isShortlisted));
      }
      if (labRes && labRes.ok) {
        const lData = await labRes.json();
        setLaboratories(lData.filter((l: any) => l.isShortlisted));
      }
      if (radRes && radRes.ok) {
        const rData = await radRes.json();
        setRadiologies(rData.filter((r: any) => r.isShortlisted));
      }
    } catch (e) {
      console.error('Error fetching shortlist settings');
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    setRole(user?.role || '');

    fetchAdmissionDetails();
    if (user?.role === 'DOCTOR') {
      fetchShortlists();
    }
  }, [admissionId]);

  const handleAddProgressNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/ipd/admissions/${admissionId}/progress-note`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ note: newNote }),
      });
      if (res.ok) {
        toast.success('Rounds progress note added successfully');
        setNewNote('');
        fetchAdmissionDetails();
      } else {
        toast.error('Failed to save progress note');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleAddVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/ipd/admissions/${admissionId}/vitals`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(newVitals),
      });
      if (res.ok) {
        toast.success('Vitals logged successfully');
        setNewVitals({
          bloodPressure: '',
          pulseRate: '',
          temperature: '',
          weight: '',
          spo2: '',
          sugarLevel: '',
          respiratoryRate: '',
        });
        fetchAdmissionDetails();
      } else {
        toast.error('Failed to log vitals');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleAddMedicine = () => {
    if (!currentMed.name || !currentMed.dosage || !currentMed.route || !currentMed.timing || !currentMed.duration) {
      toast.error('Please fill all mandatory medicine fields (Name, Route, Dose Pattern, Timing, Duration)');
      return;
    }
    setMedicines([...medicines, currentMed]);
    setCurrentMed({
      name: '',
      strength: '',
      dosage: '0-0-0',
      route: '',
      timing: '',
      duration: '',
      notes: '',
    });
  };

  const removeMedicine = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const editMedicine = (index: number) => {
    const med = medicines[index];
    setCurrentMed(med);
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

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis) {
      return toast.error('Primary Diagnosis is required');
    }
    if (medicines.length === 0 && tests.length === 0) {
      return toast.error('Please add at least one medicine or test before saving');
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/ipd/admissions/${admissionId}/prescription`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          chiefComplaints,
          diagnosis,
          notes,
          advice,
          medicines,
          tests,
          routedPharmacyTenantIds: routedPharmacyIds,
          routedLabTenantIds: routedLabIds,
          routedRadiologyTenantIds: routedRadiologyIds
        }),
      });
      if (res.ok) {
        toast.success('Prescription and Orders issued successfully!');
        setChiefComplaints('');
        setDiagnosis('');
        setNotes('');
        setAdvice('');
        setMedicines([]);
        setTests([]);
        setRoutedPharmacyIds([]);
        setRoutedLabIds([]);
        setRoutedRadiologyIds([]);
        fetchAdmissionDetails();
      } else {
        toast.error('Failed to submit prescription');
      }
    } catch (e) {
      toast.error('Network error creating prescription');
    }
  };

  const handleRecommendDischarge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dischargeData.dischargeDiagnosis.trim() || !dischargeData.treatmentSummary.trim()) {
      return toast.error('Please fill in the Diagnosis and Treatment Summary');
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/ipd/admissions/${admissionId}/recommend-discharge`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(dischargeData),
      });
      if (res.ok) {
        toast.success('Discharge summary sent to Billing Desk!');
        fetchAdmissionDetails();
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || 'Failed to recommend discharge');
      }
    } catch (e) {
      toast.error('Network error recommending discharge');
    }
  };

  const handleFinalizeDischarge = async () => {
    if (!confirm('Are you sure you want to finalize patient discharge and release the bed?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/room/bed/${admission.bedId || admission.bed?.id}/discharge/${admission.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Patient discharged and bed released successfully!');
        fetchAdmissionDetails();
      } else {
        toast.error('Failed to finalize discharge');
      }
    } catch (e) {
      toast.error('Network error finalizing discharge');
    }
  };

  const downloadPrescription = async (prescId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/prescriptions/${prescId}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Prescription-${prescId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        toast.error('Error generating prescription PDF');
      }
    } catch (e) {
      toast.error('Download error');
    }
  };

  const getAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    return new Date().getFullYear() - new Date(dobString).getFullYear();
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-semibold animate-pulse">Loading patient case file...</div>;
  if (!admission) return <div className="p-8 text-center text-rose-500 font-bold">Admission record not found.</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Button 
        variant="ghost" 
        onClick={() => router.push(basePath)}
        className="text-slate-500 hover:text-slate-900 -ml-2"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to IPD Patients
      </Button>

      {/* Patient Banner */}
      <Card className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-none shadow-xl rounded-3xl overflow-hidden relative">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-12 -translate-y-12">
          <Activity className="w-[300px] h-[300px]" />
        </div>
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">{admission.patient.name}</h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300 mt-2 font-medium">
                <span>{admission.patient.gender}</span>
                <span>•</span>
                <span>{getAge(admission.patient.dob)} Years Old</span>
                <span>•</span>
                <span>{admission.patient.phone}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 border-t border-white/10 md:border-t-0 pt-4 md:pt-0">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2.5 rounded-2xl">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Bed Allocation</div>
              <div className="text-sm font-bold text-indigo-300 mt-0.5">Bed {admission.bed.bedNumber} ({admission.bed.room.type.replace('_', ' ')})</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-2.5 rounded-2xl">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Admitted At</div>
              <div className="text-sm font-bold text-slate-200 mt-0.5">{format(new Date(admission.admittedAt), 'dd MMM yyyy')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs Layout */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-2xl border border-slate-200/80 shadow-inner flex flex-wrap h-auto gap-1 max-w-full">
          <TabsTrigger value="overview" className="rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-xs font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Home className="w-4 h-4 mr-1.5 sm:mr-2 shrink-0" /> Overview & Discharge
          </TabsTrigger>
          <TabsTrigger value="rounds" className="rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-xs font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Clipboard className="w-4 h-4 mr-1.5 sm:mr-2 shrink-0" /> Ward Rounds Logs
          </TabsTrigger>
          <TabsTrigger value="vitals" className="rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-xs font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <HeartPulse className="w-4 h-4 mr-1.5 sm:mr-2 shrink-0" /> Vitals History
          </TabsTrigger>
          <TabsTrigger value="prescriptions" className="rounded-xl px-3 sm:px-5 py-2 sm:py-2.5 text-xs font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">
            <Pill className="w-4 h-4 mr-1.5 sm:mr-2 shrink-0" /> Orders & Prescriptions
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview & Discharge */}
        <TabsContent value="overview" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="glass-card shadow-md border-slate-100">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">Admission Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Room Number</span>
                      <div className="font-semibold text-slate-700 mt-0.5">{admission.bed.room.roomNumber} (Floor {admission.bed.room.floor})</div>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Bed Charge</span>
                      <div className="font-semibold text-slate-700 mt-0.5">₹ {admission.bed.pricePerDay || 0} / Day</div>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Attending Doctor</span>
                      <div className="font-semibold text-slate-700 mt-0.5">
                        {admission.doctor ? `Dr. ${admission.doctor.name} (${admission.doctor.specialization})` : 'Not Assigned'}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Admitted Date & Time</span>
                      <div className="font-semibold text-slate-700 mt-0.5">{format(new Date(admission.admittedAt), 'dd MMM yyyy, hh:mm a')}</div>
                    </div>
                  </div>
                  {admission.notes && (
                    <div className="pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Admitting Diagnosis / Notes</span>
                      <div className="bg-slate-50 p-4 rounded-xl text-sm text-slate-600 font-medium mt-1.5 border border-slate-100">{admission.notes}</div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Patient Vitals Summary */}
              <Card className="glass-card shadow-md border-slate-100">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">Patient Vitals Profile (Latest)</CardTitle>
                </CardHeader>
                <CardContent>
                  {admission.vitals && admission.vitals.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-sky-50 border border-sky-100 p-3 rounded-xl text-center">
                        <Thermometer className="w-5 h-5 text-sky-600 mx-auto mb-1" />
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Temp</span>
                        <div className="font-extrabold text-slate-700 text-sm mt-0.5">{admission.vitals[0].temperature || '--'} °F</div>
                      </div>
                      <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl text-center">
                        <HeartPulse className="w-5 h-5 text-rose-600 mx-auto mb-1" />
                        <span className="text-[10px] text-slate-400 font-bold uppercase">BP</span>
                        <div className="font-extrabold text-slate-700 text-sm mt-0.5">{admission.vitals[0].bloodPressure || '--'}</div>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-center">
                        <Activity className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Pulse</span>
                        <div className="font-extrabold text-slate-700 text-sm mt-0.5">{admission.vitals[0].pulseRate || '--'} bpm</div>
                      </div>
                      <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl text-center">
                        <Weight className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Weight</span>
                        <div className="font-extrabold text-slate-700 text-sm mt-0.5">{admission.vitals[0].weight || '--'} kg</div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-slate-400 text-sm font-medium">No vitals logs recorded yet.</div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Discharge Summary Form / Display */}
            <div>
              {admission.status === 'DISCHARGED' ? (
                <Card className="border-emerald-200 bg-emerald-50/50 shadow-md">
                  <CardHeader className="bg-emerald-100/60 border-b border-emerald-200/60">
                    <CardTitle className="text-emerald-800 text-lg font-bold flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-600" /> Patient Discharged
                    </CardTitle>
                    <CardDescription className="text-emerald-700">
                      Discharged on {admission.dischargedAt ? format(new Date(admission.dischargedAt), 'dd MMM yyyy, hh:mm a') : 'Completed'} • Bed {admission.bed.bedNumber} is now Available.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4 text-slate-700 text-sm">
                    {admission.dischargeDiagnosis && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Discharge Diagnosis</span>
                        <div className="mt-1 font-semibold">{admission.dischargeDiagnosis}</div>
                      </div>
                    )}
                    {admission.treatmentSummary && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Treatment Summary</span>
                        <div className="mt-1 font-semibold">{admission.treatmentSummary}</div>
                      </div>
                    )}
                    {admission.homeMedicines && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Home Medications</span>
                        <div className="mt-1 font-semibold bg-white border border-emerald-200 p-3 rounded-lg">{admission.homeMedicines}</div>
                      </div>
                    )}
                    {admission.followUpAdvice && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Follow-up & Warning Signs</span>
                        <div className="mt-1 font-semibold">{admission.followUpAdvice}</div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : admission.status === 'DISCHARGE_RECOMMENDED' ? (
                <Card className="border-amber-200 bg-amber-50/50 shadow-md">
                  <CardHeader className="bg-amber-100/50 border-b border-amber-200/50">
                    <CardTitle className="text-amber-800 text-lg font-bold flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-amber-600" /> Discharge Recommended
                    </CardTitle>
                    <CardDescription className="text-amber-700">Discharge summary has been successfully submitted to the billing desk. Completing the bill will discharge the patient and free the bed.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 space-y-4 text-slate-700 text-sm">
                    <Button
                      type="button"
                      onClick={() => router.push(`${role === 'DOCTOR' ? '/doctor/billing' : '/admin/billing'}?allocationId=${admission.id}`)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all"
                    >
                      Open Billing Desk to Make Final Bill →
                    </Button>
                    {role !== 'DOCTOR' && (
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={handleFinalizeDischarge}
                        className="w-full border-amber-300 text-amber-800 hover:bg-amber-100 font-bold text-xs py-3 rounded-xl transition-all mb-2"
                      >
                        Finalize Discharge Without Bill & Free Bed
                      </Button>
                    )}
                    <div>
                      <span className="font-bold text-slate-800 text-xs block uppercase">Discharge Diagnosis</span>
                      <div className="mt-1 font-semibold">{admission.dischargeDiagnosis}</div>
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 text-xs block uppercase">Treatment Summary</span>
                      <div className="mt-1 font-semibold">{admission.treatmentSummary}</div>
                    </div>
                    {admission.homeMedicines && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Home Medications</span>
                        <div className="mt-1 font-semibold bg-white border border-amber-200 p-3 rounded-lg">{admission.homeMedicines}</div>
                      </div>
                    )}
                    {admission.followUpAdvice && (
                      <div>
                        <span className="font-bold text-slate-800 text-xs block uppercase">Follow-up & Warning Signs</span>
                        <div className="mt-1 font-semibold">{admission.followUpAdvice}</div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-card shadow-md border-slate-100">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold text-slate-800">Discharge Summary</CardTitle>
                    <CardDescription>
                      Fill out the summary to discharge the patient and send the bill summary to the billing desk.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleRecommendDischarge} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Diagnosis at Discharge</Label>
                        <Input 
                          placeholder="e.g. Acute Appendicitis - Recovered" 
                          required
                          value={dischargeData.dischargeDiagnosis}
                          onChange={e => setDischargeData({ ...dischargeData, dischargeDiagnosis: e.target.value })}
                          className="rounded-xl border-slate-200"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Summary of Treatment</Label>
                        <textarea 
                          placeholder="Summary of surgeries, drugs administered, or hospital course..."
                          rows={3}
                          required
                          value={dischargeData.treatmentSummary}
                          onChange={e => setDischargeData({ ...dischargeData, treatmentSummary: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Home Medications</Label>
                        <textarea 
                          placeholder="List of prescriptions to take at home, strength, duration..."
                          rows={2}
                          value={dischargeData.homeMedicines}
                          onChange={e => setDischargeData({ ...dischargeData, homeMedicines: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Follow-up & Warnings</Label>
                        <textarea 
                          placeholder="Follow-up date, activities to avoid, warning symptoms..."
                          rows={2}
                          value={dischargeData.followUpAdvice}
                          onChange={e => setDischargeData({ ...dischargeData, followUpAdvice: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium text-sm"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3 rounded-xl shadow-sm">
                        Submit Discharge & Send to Billing Desk
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Tab 2: Ward Rounds Progress Notes */}
        <TabsContent value="rounds" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Logs Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="glass-card shadow-md border-slate-100">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">Progress Notes Timeline</CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {admission.ipdProgressNotes && admission.ipdProgressNotes.length > 0 ? (
                    <div className="relative border-l border-slate-200/80 ml-2 sm:ml-4 space-y-6 sm:space-y-8 pb-4">
                      {admission.ipdProgressNotes.map((note: any) => (
                        <div key={note.id} className="relative pl-5 sm:pl-8">
                          {/* Dot */}
                          <div className="absolute -left-[9px] top-1.5 w-4.5 h-4.5 rounded-full border-4 border-white bg-indigo-600 shadow-md"></div>
                          
                          <div className="bg-slate-50 border border-slate-100 p-3.5 sm:p-4.5 rounded-2xl">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-bold text-indigo-700">Dr. {note.doctor.name}</span>
                              <span className="text-[10px] text-slate-400 font-bold uppercase">{format(new Date(note.createdAt), 'dd MMM yyyy, hh:mm a')}</span>
                            </div>
                            <p className="text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">{note.note}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400 font-medium">
                      <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      No daily rounds logs recorded yet.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Note Logger (Only for Doctors) */}
            {role === 'DOCTOR' && (
              <div>
                <Card className="glass-card shadow-md border-slate-100">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold text-slate-800">Record Round Note</CardTitle>
                    <CardDescription>Log daily progress and round observations.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddProgressNote} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Observations / Notes</Label>
                        <textarea
                          placeholder="Log clinical status, patient complaint level, heart/lung sounds, daily plan..."
                          rows={6}
                          required
                          value={newNote}
                          onChange={e => setNewNote(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-slate-700 font-medium text-sm"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-xs font-bold py-3 rounded-xl shadow-sm">
                        Add Progress Note
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tab 3: Vitals History */}
        <TabsContent value="vitals" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Vitals History Table */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="glass-card shadow-md border-slate-100 overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">Vitals Log</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {admission.vitals && admission.vitals.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-50/50">
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Date & Time</TableHead>
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">BP</TableHead>
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Pulse</TableHead>
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Temp</TableHead>
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">SpO2</TableHead>
                          <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Weight</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-slate-100/50">
                        {admission.vitals.map((v: any) => (
                          <TableRow key={v.id} className="hover:bg-slate-50/20 transition-colors">
                            <td className="px-6 py-4 text-xs font-bold text-slate-500">
                              {format(new Date(v.createdAt), 'dd MMM yyyy, hh:mm a')}
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{v.bloodPressure || '--'}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{v.pulseRate ? `${v.pulseRate} bpm` : '--'}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{v.temperature ? `${v.temperature} °F` : '--'}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{v.spo2 ? `${v.spo2}%` : '--'}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-700">{v.weight ? `${v.weight} kg` : '--'}</td>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12 text-slate-400 font-medium p-6">
                      <HeartPulse className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      No vitals records exist.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Vitals Logger (Only for Doctors) */}
            {role === 'DOCTOR' && (
              <div>
                <Card className="glass-card shadow-md border-slate-100">
                  <CardHeader>
                    <CardTitle className="text-lg font-bold text-slate-800">Log Vitals</CardTitle>
                    <CardDescription>Record new vitals readings during rounds.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleAddVitals} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">BP (mmHg)</Label>
                          <Input 
                            placeholder="e.g. 120/80" 
                            value={newVitals.bloodPressure}
                            onChange={e => setNewVitals({ ...newVitals, bloodPressure: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Pulse (bpm)</Label>
                          <Input 
                            type="number"
                            placeholder="e.g. 72" 
                            value={newVitals.pulseRate}
                            onChange={e => setNewVitals({ ...newVitals, pulseRate: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Temp (°F)</Label>
                          <Input 
                            type="number"
                            step="0.1"
                            placeholder="e.g. 98.6" 
                            value={newVitals.temperature}
                            onChange={e => setNewVitals({ ...newVitals, temperature: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">SpO2 (%)</Label>
                          <Input 
                            type="number"
                            placeholder="e.g. 98" 
                            value={newVitals.spo2}
                            onChange={e => setNewVitals({ ...newVitals, spo2: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Weight (kg)</Label>
                          <Input 
                            type="number"
                            step="0.1"
                            placeholder="e.g. 70" 
                            value={newVitals.weight}
                            onChange={e => setNewVitals({ ...newVitals, weight: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Respiratory</Label>
                          <Input 
                            type="number"
                            placeholder="e.g. 18" 
                            value={newVitals.respiratoryRate}
                            onChange={e => setNewVitals({ ...newVitals, respiratoryRate: e.target.value })}
                            className="rounded-xl border-slate-200 text-sm font-medium"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-500 uppercase">Sugar Level</Label>
                        <Input 
                          placeholder="e.g. 110 mg/dL (Random)" 
                          value={newVitals.sugarLevel}
                          onChange={e => setNewVitals({ ...newVitals, sugarLevel: e.target.value })}
                          className="rounded-xl border-slate-200 text-sm font-medium"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-xs font-bold py-3 rounded-xl shadow-sm">
                        Log Vitals Readings
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tab 4: Orders & Daily Prescriptions */}
        <TabsContent value="prescriptions" className="space-y-6 outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Prescription History */}
            <div className={`space-y-6 ${role === 'DOCTOR' ? 'lg:col-span-4' : 'lg:col-span-12'}`}>
              <Card className="glass-card shadow-md border-slate-100">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">Historical Orders & Drugs</CardTitle>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 space-y-6">
                  {admission.prescriptions && admission.prescriptions.length > 0 ? (
                    <div className="space-y-6">
                      {admission.prescriptions.map((p: any) => (
                        <div key={p.id} className="border border-slate-100 rounded-2xl bg-slate-50 p-3.5 sm:p-4.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3 mb-3">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-indigo-700 truncate">{p.prescriptionNumber}</div>
                              <div className="text-[10px] text-slate-400 font-bold mt-0.5">{format(new Date(p.createdAt), 'dd MMM yyyy, hh:mm a')}</div>
                            </div>
                            <Button 
                              onClick={() => downloadPrescription(p.id)}
                              variant="outline" 
                              size="sm"
                              className="text-xs font-bold rounded-xl shrink-0"
                            >
                              Download PDF
                            </Button>
                          </div>

                          {p.medicines && p.medicines.length > 0 && (
                            <div className="mb-3">
                              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Prescribed Medicines</div>
                              <div className="flex flex-col gap-1.5">
                                {p.medicines.map((m: any) => (
                                  <div key={m.id} className="bg-white border border-slate-100 p-2 rounded-xl text-xs font-semibold text-slate-700 flex flex-wrap items-center justify-between gap-2">
                                    <span>{m.medicineName} {m.strength && `(${m.strength})`}</span>
                                    <span className="text-indigo-600 font-bold">{m.dosage} • {m.duration}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {p.tests && p.tests.length > 0 && (
                            <div>
                              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Diagnostic Scans & Lab Orders</div>
                              <div className="flex flex-wrap gap-1.5">
                                {p.tests.map((t: any) => (
                                  <span key={t.id} className="bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-md">
                                    {t.testName}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400 font-medium">
                      <Pill className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      No IPD prescriptions or orders recorded yet.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Prescription Creator (Only for Doctors) */}
            {role === 'DOCTOR' && (
              <div className="lg:col-span-8 space-y-6">
                
                {/* Primary Diagnosis & Notes */}
                <Card className="glass-card shadow-md border-slate-100 transition-all">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                    <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <Clipboard className="w-5 h-5 text-indigo-500" /> Primary Diagnosis & Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-slate-600">Chief Complaints (Optional)</Label>
                        <Input
                          placeholder="e.g. Abdominal pain, nausea"
                          value={chiefComplaints}
                          onChange={e => setChiefComplaints(e.target.value)}
                          className="rounded-xl border-slate-200 text-sm font-medium"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-slate-600">Primary Diagnosis <span className="text-red-500">*</span></Label>
                        <Input
                          placeholder="e.g. Viral Fever"
                          value={diagnosis}
                          onChange={e => setDiagnosis(e.target.value)}
                          className="rounded-xl border-slate-200 text-sm font-medium"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-slate-600">Advice / Notes (Optional)</Label>
                      <Input
                        placeholder="e.g. Drink plenty of fluids, rest"
                        value={advice}
                        onChange={e => setAdvice(e.target.value)}
                        className="rounded-xl border-slate-200 text-sm font-medium"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* 1. Medicines Card */}
                <Card className="glass-card shadow-md border-slate-100 transition-all !overflow-visible">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-4 sm:px-6 py-4 flex flex-wrap flex-row items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <Pill className="w-5 h-5 text-purple-500 shrink-0" /> Medicines
                    </CardTitle>
                    <div className="relative">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowPharmacyShare(!showPharmacyShare)}
                        className="rounded-xl"
                      >
                        Select Pharmacies
                      </Button>
                      {showPharmacyShare && (
                        <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-4 animate-in fade-in duration-100">
                          <h4 className="font-bold text-sm text-slate-800 mb-3">Select Pharmacies</h4>
                          {pharmacies.length === 0 ? (
                            <p className="text-xs text-slate-500 italic">No shortlisted pharmacies.</p>
                          ) : (
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {pharmacies.map(p => (
                                <label key={p.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg">
                                  <input 
                                    type="checkbox" 
                                    checked={routedPharmacyIds.includes(p.id)}
                                    onChange={(e) => {
                                      let nextIds;
                                      if (e.target.checked) {
                                        nextIds = [...routedPharmacyIds, p.id];
                                      } else {
                                        nextIds = routedPharmacyIds.filter(id => id !== p.id);
                                      }
                                      setRoutedPharmacyIds(nextIds);
                                    }}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span className="font-semibold text-slate-700">{p.name}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <datalist id="ipd-medicine-list">
                      {apiMedicines.map((med, idx) => <option key={idx} value={med} />)}
                    </datalist>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100/50 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                      
                      <div className="space-y-1.5 col-span-1 md:col-span-2 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Medicine Name <span className="text-red-500">*</span></Label>
                        <Input 
                          list="ipd-medicine-list" 
                          value={currentMed.name} 
                          onChange={e => setCurrentMed({...currentMed, name: e.target.value})} 
                          placeholder="e.g. Paracetamol"
                          className="bg-white rounded-xl border-indigo-150"
                        />
                      </div>
                      <div className="space-y-1.5 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Strength</Label>
                        <Input 
                          value={currentMed.strength} 
                          onChange={e => setCurrentMed({...currentMed, strength: e.target.value})} 
                          placeholder="e.g. 500mg"
                          className="bg-white rounded-xl border-indigo-150"
                        />
                      </div>
                      <div className="space-y-1.5 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Route <span className="text-red-500">*</span></Label>
                        <select 
                          className="flex h-10 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/20 focus:border-indigo-400" 
                          value={currentMed.route} 
                          onChange={e => setCurrentMed({...currentMed, route: e.target.value})}
                        >
                          <option value="">Select Route</option>
                          <option value="Oral">Oral</option>
                          <option value="IV">IV</option>
                          <option value="IM">IM</option>
                          <option value="Subcutaneous">Subcutaneous</option>
                          <option value="Topical">Topical</option>
                          <option value="Drops">Drops</option>
                        </select>
                      </div>
                      <div className="space-y-1.5 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Dose Pattern <span className="text-red-500">*</span></Label>
                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 h-10">
                          <button
                            type="button"
                            className={`rounded-xl px-1 text-[10px] font-bold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[0] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50'}`}
                            onClick={() => {
                              const parts = (currentMed.dosage || '0-0-0').split('-');
                              while(parts.length < 3) parts.push('0');
                              parts[0] = parts[0] === '1' ? '0' : '1';
                              setCurrentMed({...currentMed, dosage: parts.join('-')});
                            }}
                          >Morning</button>
                          <button
                            type="button"
                            className={`rounded-xl text-[10px] font-bold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[1] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50'}`}
                            onClick={() => {
                              const parts = (currentMed.dosage || '0-0-0').split('-');
                              while(parts.length < 3) parts.push('0');
                              parts[1] = parts[1] === '1' ? '0' : '1';
                              setCurrentMed({...currentMed, dosage: parts.join('-')});
                            }}
                          >Afternoon</button>
                          <button
                            type="button"
                            className={`rounded-xl text-[10px] font-bold transition-all shadow-sm flex items-center justify-center border ${(currentMed.dosage || '0-0-0').split('-')[2] === '1' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-indigo-200 hover:bg-indigo-50'}`}
                            onClick={() => {
                              const parts = (currentMed.dosage || '0-0-0').split('-');
                              while(parts.length < 3) parts.push('0');
                              parts[2] = parts[2] === '1' ? '0' : '1';
                              setCurrentMed({...currentMed, dosage: parts.join('-')});
                            }}
                          >Evening</button>
                        </div>
                      </div>
                      <div className="space-y-1.5 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Timing <span className="text-red-500">*</span></Label>
                        <select 
                          className="flex h-10 w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400/20 focus:border-indigo-400" 
                          value={currentMed.timing} 
                          onChange={e => setCurrentMed({...currentMed, timing: e.target.value})}
                        >
                          <option value="">Select Timing</option>
                          <option value="Before Food">Before Food</option>
                          <option value="After Food">After Food</option>
                          <option value="Empty Stomach">Empty Stomach</option>
                          <option value="Any Time">Any Time</option>
                        </select>
                      </div>
                      <div className="space-y-1.5 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Duration <span className="text-red-500">*</span></Label>
                        <Input 
                          value={currentMed.duration} 
                          onChange={e => setCurrentMed({...currentMed, duration: e.target.value})} 
                          placeholder="e.g. 5 days"
                          className="bg-white rounded-xl border-indigo-150"
                        />
                      </div>
                      <div className="space-y-1.5 col-span-1 md:col-span-2 relative z-10">
                        <Label className="text-indigo-900 font-semibold text-xs">Special Instructions</Label>
                        <Input 
                          value={currentMed.notes} 
                          onChange={e => setCurrentMed({...currentMed, notes: e.target.value})} 
                          placeholder="e.g. Take with warm water"
                          className="bg-white rounded-xl border-indigo-150"
                        />
                      </div>
                      <div className="col-span-full mt-2 relative z-10">
                        <Button 
                          type="button"
                          onClick={handleAddMedicine} 
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-xl shadow-sm"
                        >
                          Add Medicine
                        </Button>
                      </div>
                    </div>

                    {medicines.length > 0 && (
                      <div className="mt-6 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Medicine</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Strength</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Dose & Timing</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Route</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Duration</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3 text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {medicines.map((med, i) => (
                              <TableRow key={i} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell className="font-bold text-slate-800 text-xs p-3">{med.name}</TableCell>
                                <TableCell className="text-slate-600 text-xs p-3">{med.strength || '-'}</TableCell>
                                <TableCell className="p-3">
                                  <div className="font-bold text-slate-700 text-xs">{med.dosage}</div>
                                  <div className="text-[10px] text-slate-400 font-semibold">{med.timing}</div>
                                </TableCell>
                                <TableCell className="p-3">
                                  <span className="inline-flex px-2.5 py-1 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold">
                                    {med.route}
                                  </span>
                                </TableCell>
                                <TableCell className="text-slate-600 text-xs p-3">{med.duration}</TableCell>
                                <TableCell className="text-right p-3">
                                  <div className="flex items-center justify-end gap-1">
                                    <Button variant="ghost" size="sm" onClick={() => editMedicine(i)} className="text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 text-xs font-bold">Edit</Button>
                                    <Button variant="ghost" size="sm" onClick={() => removeMedicine(i)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 text-xs font-bold">Remove</Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 2. Lab Tests & Investigations Card */}
                <Card className="glass-card shadow-md border-slate-100 transition-all !overflow-visible">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-4 sm:px-6 py-4 flex flex-wrap flex-row items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <FlaskConical className="w-5 h-5 text-teal-500 shrink-0" /> Lab Tests & Investigations
                    </CardTitle>
                    <div className="relative">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowLabShare(!showLabShare)}
                        className="rounded-xl"
                      >
                        Select Laboratories
                      </Button>
                      {showLabShare && (
                        <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-4 animate-in fade-in duration-100">
                          <h4 className="font-bold text-sm text-slate-800 mb-3">Select Laboratories</h4>
                          {laboratories.length === 0 ? (
                            <p className="text-xs text-slate-500 italic">No shortlisted labs.</p>
                          ) : (
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {laboratories.map(l => (
                                <label key={l.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg">
                                  <input 
                                    type="checkbox" 
                                    checked={routedLabIds.includes(l.id)}
                                    onChange={(e) => {
                                      let nextIds;
                                      if (e.target.checked) {
                                        nextIds = [...routedLabIds, l.id];
                                      } else {
                                        nextIds = routedLabIds.filter(id => id !== l.id);
                                      }
                                      setRoutedLabIds(nextIds);
                                    }}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span className="font-semibold text-slate-700">{l.name}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <Label className="text-xs font-bold text-slate-400 block uppercase tracking-wider mb-3">Common Lab Tests</Label>
                      <div className="flex flex-wrap gap-2">
                        {commonLabTests.map(testName => {
                          const isSelected = tests.some(t => t.name === testName);
                          return (
                            <label
                              key={testName}
                              className={`flex items-center space-x-2 text-xs cursor-pointer py-1.5 px-3 rounded-full border transition-all select-none shadow-sm
                                ${isSelected ? 'bg-teal-50 border-teal-500 text-teal-800 ring-1 ring-teal-500' : 'bg-white border-slate-200 text-slate-600 hover:border-teal-300 hover:bg-teal-50/20'}`}
                            >
                              <input 
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleTest(testName)}
                                className="hidden"
                              />
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-teal-500 border-teal-500' : 'border-slate-300 bg-white'}`}>
                                {isSelected && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                              </div>
                              <span className="font-semibold">{testName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl shadow-inner">
                      <Label className="text-xs font-bold text-slate-800 uppercase block mb-3">Add Custom Test</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div className="space-y-1.5 sm:col-span-2">
                          <Label className="text-xs font-semibold text-slate-600">Test Name</Label>
                          <Input 
                            value={currentTest.name} 
                            onChange={e => setCurrentTest({...currentTest, name: e.target.value})} 
                            placeholder="e.g. Specific Allergen Panel"
                            className="bg-white rounded-xl"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs font-semibold text-slate-600">Notes (Optional)</Label>
                          <Input 
                            value={currentTest.notes} 
                            onChange={e => setCurrentTest({...currentTest, notes: e.target.value})} 
                            placeholder="e.g. Fasting 12 hrs"
                            className="bg-white rounded-xl"
                          />
                        </div>
                        <Button 
                          type="button"
                          onClick={addTest} 
                          className="w-full sm:col-span-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-3 rounded-xl shadow-sm"
                        >
                          Add Test
                        </Button>
                      </div>
                    </div>

                    {tests.length > 0 && (
                      <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                        <Table>
                          <TableHeader className="bg-slate-50">
                            <TableRow>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Selected Test Name</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3">Notes</TableHead>
                              <TableHead className="font-bold text-xs text-slate-700 p-3 text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {tests.map((t, idx) => (
                              <TableRow key={idx} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell className="font-bold text-slate-800 text-xs p-3">{t.name}</TableCell>
                                <TableCell className="text-slate-600 text-xs p-3">{t.notes || '-'}</TableCell>
                                <TableCell className="text-right p-3">
                                  <Button variant="ghost" size="sm" onClick={() => removeTest(idx)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 text-xs font-bold">Remove</Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 3. Radiology Scans Card */}
                <Card className="glass-card shadow-md border-slate-100 transition-all !overflow-visible">
                  <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-4 sm:px-6 py-4 flex flex-wrap flex-row items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-500 shrink-0" /> Radiology Scans
                    </CardTitle>
                    <div className="relative">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowRadiologyShare(!showRadiologyShare)}
                        className="rounded-xl"
                      >
                        Select Radiologies
                      </Button>
                      {showRadiologyShare && (
                        <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-3rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-4 animate-in fade-in duration-100">
                          <h4 className="font-bold text-sm text-slate-800 mb-3">Select Radiologies</h4>
                          {radiologies.length === 0 ? (
                            <p className="text-xs text-slate-500 italic">No shortlisted radiologies.</p>
                          ) : (
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {radiologies.map(r => (
                                <label key={r.id} className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg">
                                  <input 
                                    type="checkbox" 
                                    checked={routedRadiologyIds.includes(r.id)}
                                    onChange={(e) => {
                                      let nextIds;
                                      if (e.target.checked) {
                                        nextIds = [...routedRadiologyIds, r.id];
                                      } else {
                                        nextIds = routedRadiologyIds.filter(id => id !== r.id);
                                      }
                                      setRoutedRadiologyIds(nextIds);
                                    }}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span className="font-semibold text-slate-700">{r.name}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div>
                      <Label className="text-xs font-bold text-slate-400 block uppercase tracking-wider mb-3">Common Radiology Scans</Label>
                      <div className="flex flex-wrap gap-2">
                        {commonRadiologyScans.map(testName => {
                          const isSelected = tests.some(t => t.name === testName);
                          return (
                            <label
                              key={testName}
                              className={`flex items-center space-x-2 text-xs cursor-pointer py-1.5 px-3 rounded-full border transition-all select-none shadow-sm
                                ${isSelected ? 'bg-blue-50 border-blue-500 text-blue-800 ring-1 ring-blue-500' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50/20'}`}
                            >
                              <input 
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleTest(testName)}
                                className="hidden"
                              />
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-slate-300 bg-white'}`}>
                                {isSelected && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                              </div>
                              <span className="font-semibold">{testName}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Issue Button */}
                <Button 
                  onClick={handleAddPrescription} 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all text-sm"
                >
                  Issue Prescription & Broadcast Orders
                </Button>

              </div>
            )}

          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
