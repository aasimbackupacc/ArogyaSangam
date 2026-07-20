'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Search, Stethoscope, Plus, Phone, Droplets, MapPin, CalendarDays, User, Loader2, X, FileText } from 'lucide-react';

// ─── helpers ────────────────────────────────────────────────────────────────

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

// ─── Avatar ──────────────────────────────────────────────────────────────────

function Avatar({ p, cls }: { p: any; cls: string }) {
  return p.profileImage ? (
    <img src={p.profileImage} alt={p.name} className={`${cls} rounded-full object-cover border-2 border-white shadow-lg`} />
  ) : (
    <div className={`${cls} rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white font-bold shadow-lg border-2 border-white shrink-0`}>
      {getInitials(p.name)}
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function DoctorPatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [consultingId, setConsultingId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', dateOfBirth: '', gender: '', address: '', bloodGroup: '' });
  const [selected, setSelected] = useState<any | null>(null);
  const [requestingHI, setRequestingHI] = useState(false);

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/doctor/patients', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setPatients(await res.json());
    } catch { toast.error('Failed to fetch patients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPatients(); }, []);

  const handleConsult = async (patientId: string) => {
    try {
      setConsultingId(patientId);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/patients/${patientId}/walkin`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const appt = await res.json();
        router.push(`/doctor/consultation/${appt.id}`);
      } else { toast.error('Failed to start consultation'); setConsultingId(null); }
    } catch { toast.error('Network Error'); setConsultingId(null); }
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
          doctorId: 'current_doctor', // In real app, derived from token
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/doctor/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success('Patient created successfully');
        setIsOpen(false);
        setFormData({ name: '', phone: '', dateOfBirth: '', gender: '', address: '', bloodGroup: '' });
        fetchPatients();
      } else { const e2 = await res.json(); toast.error(e2.message || 'Failed to create patient'); }
    } catch { toast.error('Network Error'); }
  };

  const filtered = patients.filter((p: any) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.phone.includes(searchQuery)
  );

  if (loading) return (
    <div className="flex h-64 items-center justify-center gap-2">
      <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
      <span className="text-slate-500 font-medium">Loading patients…</span>
    </div>
  );

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">All Patients</h1>
          <p className="text-slate-500 mt-1">View and search through the patient directory</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search by name or phone..." className="pl-9 bg-white" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>

          {/* Add Patient */}
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger className="inline-flex shrink-0 items-center justify-center rounded-lg text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white h-10 px-4 transition-colors">
              <Plus className="w-4 h-4 mr-2" /> Add Patient
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-2xl">
              <DialogHeader><DialogTitle>Add New Patient</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 pt-4">
                <div className="space-y-2"><Label>Full Name</Label><Input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" /></div>
                <div className="space-y-2"><Label>Phone Number</Label><Input required value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="10-digit number" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Date of Birth</Label><Input required type="date" value={formData.dateOfBirth} onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} /></div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select required value={formData.gender} onValueChange={v => setFormData({ ...formData, gender: v || '' })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent><SelectItem value="MALE">Male</SelectItem><SelectItem value="FEMALE">Female</SelectItem><SelectItem value="OTHER">Other</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={formData.bloodGroup} onValueChange={v => setFormData({ ...formData, bloodGroup: v || '' })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {['A_POSITIVE','A_NEGATIVE','B_POSITIVE','B_NEGATIVE','O_POSITIVE','O_NEGATIVE','AB_POSITIVE','AB_NEGATIVE'].map(bg => (
                        <SelectItem key={bg} value={bg}>{formatBloodGroup(bg)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Address</Label><Input value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Full address" /></div>
                <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white">Create Patient</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* ── Table ── */}
      <Card className="glass-card">
        <CardHeader><CardTitle>Patient Directory</CardTitle></CardHeader>
        <CardContent>
          <div className="rounded-xl border bg-white overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70 border-b border-slate-100">
                  <TableHead className="w-16 pl-5">Photo</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead>Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center h-32 text-slate-400">
                      {searchQuery ? 'No patients found.' : 'No patients available.'}
                    </TableCell>
                  </TableRow>
                ) : filtered.map((p: any) => (
                  <TableRow
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className="cursor-pointer hover:bg-teal-50/50 transition-colors group border-b border-slate-50 last:border-0"
                  >
                    <TableCell className="pl-5 py-3">
                      <Avatar p={p} cls="h-11 w-11 text-sm" />
                    </TableCell>
                    <TableCell className="font-semibold text-slate-800 group-hover:text-teal-700 transition-colors">{p.name}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{p.phone}</TableCell>
                    <TableCell className="text-slate-600 text-sm font-medium">{calcAge(p.dob)}</TableCell>
                    <TableCell className="capitalize text-slate-500 text-sm">{p.gender?.toLowerCase() || '-'}</TableCell>
                    <TableCell>
                      {p.bloodGroup ? (
                        <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 rounded-full px-2.5 py-0.5 text-xs font-bold">
                          <Droplets className="h-3 w-3" />{formatBloodGroup(p.bloodGroup)}
                        </span>
                      ) : <span className="text-slate-400 text-sm">-</span>}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-slate-400 text-sm">{buildShortAddress(p)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ── Patient Detail Modal ── */}
      <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
        {selected && (
          <DialogContent
            showCloseButton={false}
            className="sm:max-w-[460px] p-0 gap-0 overflow-hidden rounded-3xl border border-slate-200 shadow-2xl"
          >
            {/* Top teal header */}
            <div className="relative bg-gradient-to-br from-teal-600 via-teal-600 to-emerald-700 px-6 pt-6 pb-10">
              {/* Close btn */}
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center"
              >
                <X className="h-4 w-4 text-white" />
              </button>

              {/* Avatar + identity */}
              <div className="flex items-center gap-4">
                <Avatar p={selected} cls="h-[72px] w-[72px] text-xl shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-white leading-snug">{selected.name}</h2>
                  <p className="text-teal-100 text-sm mt-0.5">{selected.phone}</p>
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
                  </div>
                </div>
              </div>
            </div>

            {/* White body — overlaps header slightly */}
            <div className="bg-white rounded-t-3xl -mt-5 px-6 pt-5 pb-6 space-y-3">

              {/* Stats row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-teal-500" /> Date of Birth
                  </p>
                  <p className="text-slate-800 font-bold text-sm">{formatDob(selected.dob)}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-teal-500" /> Age
                  </p>
                  <p className="text-slate-800 font-bold text-sm">{calcAge(selected.dob)}</p>
                </div>
              </div>

              {/* Contact */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Phone</p>
                  <p className="text-slate-800 font-bold text-sm mt-0.5">{selected.phone}</p>
                </div>
              </div>

              {/* Address */}
              {buildAddress(selected) && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4 text-teal-600" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Address</p>
                    <p className="text-slate-800 font-semibold text-sm mt-0.5 leading-relaxed">{buildAddress(selected)}</p>
                  </div>
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-slate-100 pt-3 space-y-3">
                {selected.abhaNumber && (
                  <Button
                    onClick={() => handleRequestHistory(selected)}
                    disabled={requestingHI}
                    className="w-full h-12 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all text-sm border border-emerald-200"
                  >
                    {requestingHI ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Requesting Consent…</>
                    ) : (
                      <><FileText className="h-4 w-4" /> Request ABDM History</>
                    )}
                  </Button>
                )}

                <Button
                  onClick={() => { setSelected(null); handleConsult(selected.id); }}
                  disabled={consultingId === selected.id}
                  className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-teal-600/20 transition-all text-sm"
                >
                  {consultingId === selected.id ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Starting Consultation…</>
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
