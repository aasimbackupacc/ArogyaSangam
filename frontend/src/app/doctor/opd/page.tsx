'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  Search, 
  Stethoscope, 
  Phone, 
  MapPin, 
  CalendarDays, 
  User, 
  Loader2, 
  X, 
  UserPlus,
  Users,
  Calendar,
  Sparkles,
  ChevronRight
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

// ─── OPD Page ───────────────────────────────────────────────────────────────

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
      const res = await fetch(`/api/doctor/opd-patients${query}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      if (res.ok) setPatients(await res.json());
    } catch { 
      toast.error('Failed to fetch OPD patients'); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    fetchOpdPatients(); 
  }, [dateFilter]);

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
    }, 400);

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
        toast.success('Patient added to your OPD queue');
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

  if (loading) return (
    <div className="flex h-64 items-center justify-center gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
      <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading OPD patient roster…</span>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* ── Top Hero / Filter Bar ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">OPD Patient Queue</h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {patients.length} Live
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time outpatient consultation list and direct intake search
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative" ref={searchRef}>
          {/* Date Filter */}
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <Input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-0 h-8 p-0 text-xs sm:text-sm focus-visible:ring-0 dark:text-white flex-1 min-w-0 sm:w-36"
            />
            {dateFilter && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setDateFilter('')} 
                className="h-6 px-1.5 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                Clear
              </Button>
            )}
          </div>
          
          {/* Live Search by Phone */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search patient by phone…" 
              className="pl-9 bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 dark:text-white h-10 text-xs sm:text-sm rounded-xl focus-visible:ring-emerald-500" 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
            )}
            
            {/* Search Dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#0b1121] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50 max-h-96 overflow-y-auto">
                <div className="p-3 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Search Results</span>
                  <button onClick={() => setShowDropdown(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {searchResults.length === 0 && !isSearching ? (
                  <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">No matching registered patient found</div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {searchResults.map((p) => (
                      <div key={p.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between gap-2 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar p={p} cls="h-9 w-9 text-xs shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{p.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{p.phone}</p>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs shrink-0"
                          onClick={() => handleAddToOpd(p.id)}
                        >
                          <UserPlus className="h-3.5 w-3.5 mr-1" />
                          Add to Queue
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

      {/* ── Content: Mobile Card Grid (< md) ── */}
      <div className="block md:hidden space-y-3">
        {patients.length === 0 ? (
          <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-sm">No OPD patients in queue</p>
            <p className="text-xs mt-1">Use the search box above to add patients to your daily queue</p>
          </div>
        ) : (
          patients.map((p: any) => (
            <div 
              key={p.id}
              className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-3" onClick={() => setSelected(p)}>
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
                <span className="truncate max-w-[150px] text-slate-400 text-[11px]">
                  {buildShortAddress(p)}
                </span>
              </div>

              <Button
                onClick={() => handleConsult(p.id)}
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

      {/* ── Content: Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-500" />
              Active Outpatient Queue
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
                    <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">City / Location</TableHead>
                    <TableHead className="text-right pr-6 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center h-40 text-slate-400 dark:text-slate-500">
                        <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        No OPD patients currently queued for consultation.
                      </TableCell>
                    </TableRow>
                  ) : (
                    patients.map((p: any) => (
                      <TableRow
                        key={p.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60 last:border-0"
                      >
                        <TableCell className="pl-6 py-3.5 cursor-pointer" onClick={() => setSelected(p)}>
                          <Avatar p={p} cls="h-10 w-10 text-xs" />
                        </TableCell>
                        <TableCell className="cursor-pointer" onClick={() => setSelected(p)}>
                          <p className="font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-sm">
                            {p.name}
                          </p>
                          <p className="text-xs text-slate-400">UID: #{p.id.slice(0, 6)}</p>
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                          {p.phone}
                        </TableCell>
                        <TableCell className="text-slate-600 dark:text-slate-300 text-sm">
                          <span className="font-semibold">{calcAge(p.dob)}</span>
                          <span className="text-slate-400 mx-1.5">•</span>
                          <span className="capitalize">{p.gender?.toLowerCase() || '-'}</span>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate text-slate-500 dark:text-slate-400 text-sm">
                          {buildShortAddress(p)}
                        </TableCell>
                        <TableCell className="text-right pr-6">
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

      {/* ── Patient Detail Modal ── */}
      <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
        {selected && (
          <DialogContent
            showCloseButton={false}
            className="sm:max-w-[460px] p-0 gap-0 overflow-hidden max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-[#0b1121]"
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
                  <p className="text-emerald-100 text-xs sm:text-sm mt-0.5">{selected.phone}</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#0b1121] rounded-t-3xl -mt-5 px-4 sm:px-6 pt-5 pb-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-emerald-500" /> Date of Birth
                  </p>
                  <p className="text-slate-800 dark:text-white font-bold text-sm">{formatDob(selected.dob)}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-emerald-500" /> Age
                  </p>
                  <p className="text-slate-800 dark:text-white font-bold text-sm">{calcAge(selected.dob)}</p>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Contact Number</p>
                  <p className="text-slate-800 dark:text-white font-bold text-sm mt-0.5">{selected.phone}</p>
                </div>
              </div>

              {buildAddress(selected) && (
                <div className="bg-slate-50 dark:bg-slate-900/80 rounded-2xl p-3.5 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">Registered Address</p>
                    <p className="text-slate-800 dark:text-white font-medium text-xs sm:text-sm mt-0.5 leading-relaxed">{buildAddress(selected)}</p>
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                <Button
                  onClick={() => { setSelected(null); handleConsult(selected.id); }}
                  disabled={consultingId === selected.id}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 text-sm"
                >
                  {consultingId === selected.id ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Preparing Consultation…</>
                  ) : (
                    <><Stethoscope className="h-4 w-4" /> Start Consultation Now</>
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
