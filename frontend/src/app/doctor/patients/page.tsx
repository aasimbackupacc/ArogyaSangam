'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Search, 
  Stethoscope, 
  Phone, 
  Droplets, 
  MapPin, 
  CalendarDays, 
  User, 
  UserPlus,
  Loader2, 
  X, 
  FileText,
  Users,
  ChevronRight,
  ShieldCheck,
  KeyRound,
  Copy,
  Activity,
  Bed,
  Clock
} from 'lucide-react';

// ─── Helpers ────────────────────────────────────────────────────────────────

const calcAge = (dob?: string | null) => {
  if (!dob) return '-';
  const b = new Date(dob);
  if (isNaN(b.getTime())) return '-';
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age >= 0 ? `${age} yrs` : '-';
};

const formatDob = (dob?: string | null) => {
  if (!dob) return '-';
  const d = new Date(dob);
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

const formatBloodGroup = (bg?: string | null) =>
  bg ? bg.replace('_POSITIVE', ' +').replace('_NEGATIVE', ' -') : '-';

const buildAddress = (p: any) => {
  const parts = [p.addressLine1, p.addressLine2, p.city, p.district, p.state, p.postalCode, p.country].filter(Boolean);
  return parts.length ? parts.join(', ') : null;
};

const buildShortAddress = (p: any) => {
  const parts = [p.city, p.district, p.state].filter(Boolean);
  if (parts.length) return parts.join(', ');
  return p.addressLine1 || '-';
};

const getInitials = (name: string) =>
  name?.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase() || 'PT';

// ─── Avatar Component ───────────────────────────────────────────────────────

function Avatar({ p, cls }: { p: any; cls: string }) {
  return p.profileImage ? (
    <img src={p.profileImage} alt={p.name} className={`${cls} rounded-full object-cover border-2 border-emerald-500/20 shadow-md`} />
  ) : (
    <div className={`${cls} rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-md border-2 border-white/20 shrink-0`}>
      {getInitials(p.name)}
    </div>
  );
}

// ─── Patients Directory Page ────────────────────────────────────────────────

export default function DoctorPatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [consultingId, setConsultingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<any | null>(null);
  const [requestingHI, setRequestingHI] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdPatientPin, setCreatedPatientPin] = useState<{ name: string; phone: string; pin: string } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/doctor/patients', { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      if (res.ok) setPatients(await res.json());
    } catch { 
      toast.error('Failed to fetch patients'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchPatients(); 
  }, []);

  const handleConsult = async (patientId: string) => {
    try {
      setConsultingId(patientId);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/patients/${patientId}/walkin`, {
        method: 'POST', 
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const appt = await res.json();
        router.push(`/doctor/consultation/${appt.id}`);
      } else { 
        toast.error('Failed to start consultation'); 
        setConsultingId(null); 
      }
    } catch { 
      toast.error('Network Error'); 
      setConsultingId(null); 
    }
  };

  const handleRequestHistory = async (patient: any) => {
    if (!patient.abhaNumber) {
      toast.error('Patient does not have a linked ABHA number.');
      return;
    }
    
    setRequestingHI(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/abdm/hiu/request-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ 
          patientAbha: patient.abhaNumber, 
          doctorId: 'current_doctor',
          purpose: 'Consultation' 
        }),
      });
      
      if (res.ok) {
        toast.success("Consent request sent to patient's ABHA app.");
      } else {
        toast.error('Failed to initiate consent request.');
      }
    } catch (e) {
      toast.error('Network Error during HI Request.');
    } finally {
      setRequestingHI(false);
    }
  };

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast.error('Patient name and phone number are required.');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      };
      const res = await fetch('/api/doctor/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const created = await res.json();
        const generatedPin = created?.user?.loginPin || created?.pin || '';
        const pinText = generatedPin ? ` Login PIN: ${generatedPin}` : '';
        toast.success(`Patient ${created.name || payload.name} added to registry.${pinText}`);
        setFormData({
          name: '',
          phone: '',
        });
        if (generatedPin) {
          setCreatedPatientPin({
            name: created.name || payload.name,
            phone: created.phone || payload.phone,
            pin: generatedPin,
          });
        } else {
          setAddDialogOpen(false);
        }
        fetchPatients();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to add patient.');
      }
    } catch {
      toast.error('Network error while adding patient.');
    } finally {
      setSubmitting(false);
    }
  };


  const filtered = patients.filter((p: any) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.phone.includes(searchQuery)
  );

  if (loading) return (
    <div className="flex h-64 items-center justify-center gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
      <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading patient directory…</span>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── Top Header / Search ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Patient Records</h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {filtered.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete registry of patients across appointments, OPD, and wards
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name or phone…" 
              className="pl-9 bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-10 text-xs sm:text-sm rounded-xl focus-visible:ring-emerald-500" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
            />
          </div>
          <Button
            onClick={() => setAddDialogOpen(true)}
            className="h-10 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-emerald-600/20 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Patient
          </Button>
        </div>
      </div>

      {/* ── Mobile Card Grid (< md) ── */}
      <div className="block md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-sm">No patients found</p>
            <p className="text-xs mt-1">Try searching with a different name or phone number</p>
          </div>
        ) : (
          filtered.map((p: any) => (
            <div 
              key={p.id}
              onClick={() => setSelected(p)}
              className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col gap-3 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar p={p} cls="h-11 w-11 text-sm" />
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">{p.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" /> {p.phone}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
              </div>

              <div className="flex items-center gap-2 flex-wrap text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-medium">
                  {calcAge(p.dob)}
                </span>
                <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-medium capitalize">
                  {p.gender?.toLowerCase() || '-'}
                </span>
                {p.bloodGroup && (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 px-2 py-0.5 rounded-md font-bold text-[11px] border border-red-200 dark:border-red-900/60">
                    <Droplets className="w-3 h-3" /> {formatBloodGroup(p.bloodGroup)}
                  </span>
                )}
                {p.abhaNumber && (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 px-2 py-0.5 rounded-md font-semibold text-[11px] border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3" /> ABHA
                  </span>
                )}
              </div>

              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  handleConsult(p.id);
                }}
                disabled={consultingId === p.id}
                className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 mt-1 shadow-sm shadow-emerald-600/20"
              >
                {consultingId === p.id ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Preparing Room…</>
                ) : (
                  <><Stethoscope className="h-4 w-4" /> Start Consultation</>
                )}
              </Button>
            </div>
          ))
        )}
      </div>

      {/* ── Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" />
              Patient Registry
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                    <TableHead className="w-16 pl-6 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Photo</TableHead>
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Patient Name</TableHead>
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Phone</TableHead>
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Age / Gender</TableHead>
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Blood Group</TableHead>
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">City / State</TableHead>
                    <TableHead className="text-right pr-6 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center h-40 text-slate-400 dark:text-slate-500">
                        <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        {searchQuery ? 'No patients matching your search query.' : 'No patients available.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((p: any) => (
                      <TableRow
                        key={p.id}
                        onClick={() => setSelected(p)}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60 last:border-0 cursor-pointer"
                      >
                        <TableCell className="pl-6 py-3.5">
                          <Avatar p={p} cls="h-10 w-10 text-xs" />
                        </TableCell>
                        <TableCell>
                          <p className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-sm">
                            {p.name}
                          </p>
                          {p.abhaNumber ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                              <ShieldCheck className="w-3 h-3" /> ABHA: {p.abhaNumber}
                            </span>
                          ) : (
                            <p className="text-xs text-slate-400">UID: #{p.id.slice(0, 6)}</p>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                          {p.phone}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300 text-sm">
                          <span className="font-semibold">{calcAge(p.dob)}</span>
                          <span className="text-slate-400 mx-1.5">•</span>
                          <span className="capitalize">{p.gender?.toLowerCase() || '-'}</span>
                        </TableCell>
                        <TableCell>
                          {p.bloodGroup ? (
                            <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400 border border-red-100 dark:border-red-900/60 rounded-full px-2.5 py-0.5 text-xs font-bold">
                              <Droplets className="h-3 w-3" />{formatBloodGroup(p.bloodGroup)}
                            </span>
                          ) : <span className="text-slate-400 text-sm">-</span>}
                        </TableCell>
                        <TableCell className="max-w-[180px] truncate text-slate-500 dark:text-slate-400 text-sm">
                          {buildShortAddress(p)}
                        </TableCell>
                        <TableCell className="text-right pr-6" onClick={(e) => e.stopPropagation()}>
                          <Button
                            onClick={() => handleConsult(p.id)}
                            disabled={consultingId === p.id}
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs h-8 px-3.5 shadow-sm shadow-emerald-600/20"
                          >
                            {consultingId === p.id ? (
                              <><Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> Loading…</>
                            ) : (
                              <><Stethoscope className="h-3.5 w-3.5 mr-1" /> Consult</>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Add Patient Modal ── */}
      <Dialog
        open={addDialogOpen}
        onOpenChange={(open) => {
          setAddDialogOpen(open);
          if (!open) {
            setCreatedPatientPin(null);
            setFormData({ name: '', phone: '' });
          }
        }}
      >
        <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              {createdPatientPin ? 'Patient Registered' : 'Add New Patient'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              {createdPatientPin
                ? 'Patient can use this mobile number and 4-digit PIN to log in anytime.'
                : 'Enter only patient name and mobile number. A unique 4-digit login PIN will be generated automatically.'}
            </DialogDescription>
          </DialogHeader>

          {createdPatientPin ? (
            <div className="space-y-4 pt-1">
              <div className="bg-emerald-50/90 dark:bg-emerald-950/40 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-800/70 text-center space-y-2">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                  Generated 4-Digit Login PIN
                </p>
                <div className="text-3xl font-black font-mono tracking-[0.35em] text-slate-900 dark:text-white">
                  {createdPatientPin.pin}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {createdPatientPin.name} • {createdPatientPin.phone}
                </p>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(createdPatientPin.pin);
                    toast.success('Patient PIN copied!');
                  }}
                  className="rounded-xl border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-semibold h-9"
                >
                  <Copy className="w-3.5 h-3.5 mr-1" /> Copy PIN
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setCreatedPatientPin(null);
                    setAddDialogOpen(false);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl px-5 h-9"
                >
                  Done
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleCreatePatient} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name *</Label>
                <Input
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Phone Number *</Label>
                <Input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>

              <DialogFooter className="gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAddDialogOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl px-4 h-9 flex items-center gap-2"
                >
                  {submitting ? (
                    <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…</>
                  ) : (
                    <><UserPlus className="w-3.5 h-3.5" /> Add Patient</>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Patient Detail Modal ── */}
      <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
        {selected && (
          <DialogContent
            showCloseButton={false}
            className="sm:max-w-[560px] p-0 gap-0 overflow-hidden max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-[#0b1121]"
          >
            {/* Top Emerald Header */}
            <div className="relative bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#059669] px-6 pt-6 pb-10 text-white">
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4">
                <Avatar p={selected} cls="h-16 w-16 text-lg shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg font-bold leading-snug truncate">{selected.name}</h2>
                  <p className="text-emerald-100 text-xs sm:text-sm mt-0.5">{selected.phone} • UID #{selected.id.slice(0, 8)}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {selected.gender && (
                      <span className="bg-white/20 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize">
                        {selected.gender.toLowerCase()}
                      </span>
                    )}
                    {selected.bloodGroup && (
                      <span className="bg-white/20 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        {formatBloodGroup(selected.bloodGroup)}
                      </span>
                    )}
                    {selected.abhaNumber && (
                      <span className="bg-white/20 text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> ABHA Linked
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0b1121] rounded-t-3xl -mt-5 px-4 sm:px-6 pt-5 pb-6 space-y-3.5">
              {/* Patient Login PIN Card */}
              <div className="bg-emerald-50/80 dark:bg-emerald-950/40 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-800/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wide">
                      Patient Login PIN
                    </p>
                    {selected.user?.loginPin ? (
                      <p className="text-slate-900 dark:text-white font-black text-xl font-mono tracking-[0.25em] mt-0.5">
                        {selected.user.loginPin}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Not available (only patient can set/reset PIN)
                      </p>
                    )}
                  </div>
                </div>

                {selected.user?.loginPin ? (
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard?.writeText(selected.user.loginPin);
                        toast.success('Patient PIN copied!');
                      }}
                      className="h-8 rounded-xl border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      <Copy className="w-3.5 h-3.5 mr-1" /> Copy PIN
                    </Button>
                  </div>
                ) : null}
              </div>

              {/* Demographics & Contact Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3 border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                    <CalendarDays className="h-3 w-3 text-emerald-500" /> Date of Birth
                  </p>
                  <p className="text-slate-800 dark:text-white font-bold text-xs">{formatDob(selected.dob)}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3 border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                    <User className="h-3 w-3 text-emerald-500" /> Age / Gender
                  </p>
                  <p className="text-slate-800 dark:text-white font-bold text-xs capitalize">
                    {calcAge(selected.dob)} • {selected.gender?.toLowerCase() || '-'}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3 border border-slate-100 dark:border-slate-800 col-span-2 sm:col-span-1">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1">
                    <Droplets className="h-3 w-3 text-rose-500" /> Blood Group
                  </p>
                  <p className="text-slate-800 dark:text-white font-bold text-xs">{formatBloodGroup(selected.bloodGroup)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Mobile (Login ID)</p>
                    <p className="text-slate-800 dark:text-white font-bold text-sm mt-0.5">{selected.phone}</p>
                  </div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Registered On</p>
                    <p className="text-slate-800 dark:text-white font-bold text-sm mt-0.5">{formatDob(selected.createdAt)}</p>
                  </div>
                </div>
              </div>

              {selected.abhaNumber && (
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">ABHA ID / Address</p>
                      <p className="text-slate-800 dark:text-white font-bold text-xs mt-0.5">
                        {selected.abhaNumber}{selected.abhaAddress ? ` • ${selected.abhaAddress}` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {buildAddress(selected) && (
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Registered Address</p>
                    <p className="text-slate-800 dark:text-white font-medium text-xs sm:text-sm mt-0.5 leading-relaxed">{buildAddress(selected)}</p>
                  </div>
                </div>
              )}

              {/* Clinical Activity Summary */}
              {selected._count && (
                <div className="grid grid-cols-4 gap-2">
                  <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 text-center">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">{selected._count.appointments ?? 0}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Appts</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 text-center">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">{selected._count.opdVisits ?? 0}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">OPD</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 text-center">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">{selected._count.prescriptions ?? 0}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">Rx</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-900/80 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 text-center">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">{selected._count.bedAllocations ?? 0}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">IPD</p>
                  </div>
                </div>
              )}

              {/* Active IPD Bed if admitted */}
              {selected.bedAllocations?.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-1.5">
                    <Bed className="h-3.5 w-3.5 text-emerald-500" /> Ward / IPD History
                  </p>
                  {selected.bedAllocations.slice(0, 2).map((alloc: any) => (
                    <div key={alloc.id} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {alloc.bed?.room?.name || 'Ward'} • Bed {alloc.bed?.bedNumber || '-'}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                        {alloc.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Recent Appointments & Prescriptions */}
              {selected.appointments?.length > 0 && (
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 space-y-2">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-emerald-500" /> Recent Visits & Prescriptions
                  </p>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {selected.appointments.map((apt: any) => (
                      <div key={apt.id} className="bg-white dark:bg-slate-950 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-800 dark:text-white">
                            {formatDob(apt.date)} {apt.timeSlot ? `• ${apt.timeSlot}` : ''}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {apt.status}
                          </span>
                        </div>
                        {apt.reason && (
                          <p className="text-slate-500 dark:text-slate-400 truncate">Reason: {apt.reason}</p>
                        )}
                        {apt.prescription && (
                          <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                            Rx #{apt.prescription.prescriptionNumber || apt.prescription.id.slice(0, 6)}
                            {apt.prescription.diagnosisNotes ? ` — ${apt.prescription.diagnosisNotes}` : ''}
                            {apt.prescription.medicines?.length ? ` (${apt.prescription.medicines.length} meds)` : ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
                {selected.abhaNumber && (
                  <Button
                    onClick={() => handleRequestHistory(selected)}
                    disabled={requestingHI}
                    variant="outline"
                    className="w-full h-11 border-emerald-300 dark:border-emerald-700/80 bg-emerald-50/50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 font-semibold rounded-2xl flex items-center justify-center gap-2 text-xs"
                  >
                    {requestingHI ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Requesting Consent…</>
                    ) : (
                      <><FileText className="h-4 w-4" /> Request ABDM Health Records</>
                    )}
                  </Button>
                )}

                <Button
                  onClick={() => { setSelected(null); handleConsult(selected.id); }}
                  disabled={consultingId === selected.id}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 text-sm"
                >
                  {consultingId === selected.id ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Preparing Consultation…</>
                  ) : (
                    <><Stethoscope className="h-4 w-4" /> Start Consultation</>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
