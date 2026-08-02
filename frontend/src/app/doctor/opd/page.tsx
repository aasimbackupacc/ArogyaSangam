'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Search, Stethoscope, Phone, Droplets, MapPin, CalendarDays, User, Loader2, X, FileText, UserPlus } from 'lucide-react';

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

export default function DoctorOpdPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [consultingId, setConsultingId] = useState<string | null>(null);
  const [selected, setSelected] = useState<any | null>(null);

  // Global search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchOpdPatients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const query = dateFilter ? `?date=${dateFilter}` : '';
      const res = await fetch(`/api/doctor/opd-patients${query}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setPatients(await res.json());
    } catch { toast.error('Failed to fetch OPD patients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOpdPatients(); }, [dateFilter]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 3) {
        setIsSearching(true);
        try {
          const token = localStorage.getItem('token');
          const res = await fetch(`/api/doctor/patients/search?phone=${encodeURIComponent(searchQuery)}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            setSearchResults(await res.json());
            setShowDropdown(true);
          }
        } catch (error) {
          console.error("Search error", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowDropdown(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleAddToOpd = async (patientId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/opd-patients/${patientId}/add`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Patient added to your OPD list');
        setSearchQuery('');
        setShowDropdown(false);
        fetchOpdPatients();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to add patient to OPD');
      }
    } catch (e) {
      toast.error('Network Error');
    }
  };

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

  if (loading) return (
    <div className="flex h-64 items-center justify-center gap-2">
      <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
      <span className="text-slate-500 font-medium">Loading OPD patients…</span>
    </div>
  );

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">OPD Patients</h1>
          <p className="text-slate-500 mt-1">Manage your Outpatient Department list</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-end gap-4 relative" ref={searchRef}>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Filter by Visit Date:</span>
            <Input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-white w-40"
            />
            {dateFilter && (
              <Button variant="ghost" size="sm" onClick={() => setDateFilter('')} className="text-slate-500 hover:text-slate-700">
                Clear
              </Button>
            )}
          </div>
          
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Live search by phone number..." 
              className="pl-9 bg-white" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
            
            {/* Search Dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 max-h-96 overflow-y-auto">
                {searchResults.length === 0 && !isSearching ? (
                  <div className="p-4 text-center text-sm text-slate-500">No patients found</div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {searchResults.map((p) => (
                      <div key={p.id} className="p-3 hover:bg-slate-50 flex items-center justify-between transition-colors">
                        <div className="flex items-center gap-3">
                          <Avatar p={p} cls="h-10 w-10 text-xs" />
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.phone}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-8 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                          onClick={() => handleAddToOpd(p.id)}
                        >
                          <UserPlus className="h-4 w-4 mr-1.5" />
                          Add
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <Card className="glass-card">
        <CardHeader><CardTitle>My OPD List</CardTitle></CardHeader>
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
                  <TableHead>Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center h-32 text-slate-400">
                      No OPD patients available in your list.
                    </TableCell>
                  </TableRow>
                ) : patients.map((p: any) => (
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
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center"
              >
                <X className="h-4 w-4 text-white" />
              </button>

              <div className="flex items-center gap-4">
                <Avatar p={selected} cls="h-[72px] w-[72px] text-xl shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-white leading-snug">{selected.name}</h2>
                  <p className="text-teal-100 text-sm mt-0.5">{selected.phone}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-t-3xl -mt-5 px-6 pt-5 pb-6 space-y-3">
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

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Phone</p>
                  <p className="text-slate-800 font-bold text-sm mt-0.5">{selected.phone}</p>
                </div>
              </div>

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

              <div className="border-t border-slate-100 pt-3 space-y-3">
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
