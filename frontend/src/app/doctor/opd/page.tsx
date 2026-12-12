'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarPicker } from '@/components/ui/calendar';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { addDays, format, isSameDay } from 'date-fns';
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
  Clock,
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
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'APPOINTMENT' | 'WALK_IN'>('ALL');
  const searchRef = useRef<HTMLDivElement>(null);

  const fetchOpdPatients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await fetch(`/api/doctor/opd-patients?date=${dateStr}`, { 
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
  }, [selectedDate]);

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
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const res = await fetch(`/api/doctor/opd-patients/${patientId}/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ date: dateStr }),
      });
      if (res.ok) {
        toast.success('Walk-in patient added to OPD queue');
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

  const handleConsult = async (patient: any) => {
    try {
      setConsultingId(patient.id);
      if (patient.appointmentId) {
        router.push(`/doctor/consultation/${patient.appointmentId}`);
        return;
      }
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/doctor/patients/${patient.id}/walkin`, {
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

  const appointmentCount = patients.filter(p => p.opdType === 'APPOINTMENT').length;
  const walkinCount = patients.filter(p => p.opdType !== 'APPOINTMENT').length;
  const filteredPatients = patients.filter(p => {
    if (typeFilter === 'APPOINTMENT') return p.opdType === 'APPOINTMENT';
    if (typeFilter === 'WALK_IN') return p.opdType !== 'APPOINTMENT';
    return true;
  });

  return (
    <div className="space-y-6">

      {/* ── Top Hero / Filter Bar ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">OPD Patient Queue</h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {filteredPatients.length} Patients
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-semibold px-2.5 py-0.5 rounded-full">
              {format(selectedDate, 'dd MMM yyyy')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Showing appointments &amp; walk-in OPD patients for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative" ref={searchRef}>
          {/* Live Search by Phone */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search patient by phone to add walk-in…" 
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
                          Add Walk-in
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

      {/* ── Main Calendar + Queue Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_284px] gap-5 items-start">
        {/* Right Column on Desktop: Polished Compact Calendar Picker */}
        <Card className="order-1 lg:order-2 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm overflow-hidden p-0 gap-0 h-fit w-full lg:w-[284px]">
          <div className="px-4 py-3 bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white dark:from-emerald-950/40 dark:via-slate-900 dark:to-[#0b1121] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white leading-none">OPD Calendar</p>
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 mt-1 truncate">
                  {format(selectedDate, 'EEE, dd MMM yyyy')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(new Date())}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all shadow-2xs shrink-0"
            >
              Today
            </button>
          </div>

          <div className="px-3.5 py-3">
            <CalendarPicker
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="w-full p-0 [--cell-size:2rem] [--cell-radius:0.65rem] bg-transparent"
              classNames={{
                root: 'w-full',
                months: 'w-full',
                month: 'flex w-full flex-col gap-2.5',
                nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between',
                button_previous: 'h-7 w-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 dark:hover:bg-emerald-950/60 p-0 flex items-center justify-center transition-colors',
                button_next: 'h-7 w-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 dark:hover:bg-emerald-950/60 p-0 flex items-center justify-center transition-colors',
                month_caption: 'flex h-7 w-full items-center justify-center px-8',
                caption_label: 'text-sm font-bold text-slate-800 dark:text-white tracking-tight',
                weekdays: 'flex w-full',
                weekday: 'flex-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 py-1 text-center',
                week: 'mt-1 flex w-full gap-0.5',
                day: 'relative flex-1 aspect-square p-0 text-center flex items-center justify-center rounded-xl',
                today: 'bg-transparent [&:not([data-selected=true])>button]:bg-emerald-50 [&:not([data-selected=true])>button]:text-emerald-700 [&:not([data-selected=true])>button]:font-bold [&:not([data-selected=true])>button]:ring-1 [&:not([data-selected=true])>button]:ring-emerald-300 dark:[&:not([data-selected=true])>button]:bg-emerald-950/60 dark:[&:not([data-selected=true])>button]:text-emerald-300 dark:[&:not([data-selected=true])>button]:ring-emerald-800',
                outside: 'text-slate-300 dark:text-slate-600 opacity-60',
              }}
            />
          </div>

          <div className="px-3.5 pb-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40 grid grid-cols-3 gap-1.5">
            {[
              { label: 'Yesterday', date: addDays(new Date(), -1) },
              { label: 'Today', date: new Date() },
              { label: 'Tomorrow', date: addDays(new Date(), 1) },
            ].map((item) => {
              const active = isSameDay(selectedDate, item.date);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setSelectedDate(item.date)}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 hover:text-emerald-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Left Column on Desktop: Filter Tabs + OPD Queue */}
        <div className="order-2 lg:order-1 min-w-0 space-y-4">
          {/* Type Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0b1121] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { key: 'ALL' as const, label: `All (${patients.length})` },
                { key: 'APPOINTMENT' as const, label: `Appointments (${appointmentCount})` },
                { key: 'WALK_IN' as const, label: `Walk-in (${walkinCount})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    typeFilter === tab.key
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />}
          </div>

          {/* ── Content: Mobile Card Grid (< md) ── */}
          <div className="block md:hidden space-y-3">
            {loading ? (
              <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-emerald-500 mx-auto mb-2" />
                <p className="text-slate-500 dark:text-slate-400 font-medium text-xs">Loading OPD patients…</p>
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
                <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="font-semibold text-sm">No OPD patients for {format(selectedDate, 'dd MMM yyyy')}</p>
                <p className="text-xs mt-1">Select another date on the calendar or add a walk-in patient above.</p>
              </div>
            ) : (
              filteredPatients.map((p: any) => (
                <div 
                  key={p.id}
                  className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-3" onClick={() => setSelected(p)}>
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar p={p} cls="h-11 w-11 text-sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">{p.name}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            p.opdType === 'APPOINTMENT'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                          }`}>
                            {p.opdType === 'APPOINTMENT' ? 'Appointment' : 'Walk-in'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" /> {p.phone}
                          {p.timeSlot && (
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 ml-1">
                              • <Clock className="w-3 h-3" /> {p.timeSlot}
                            </span>
                          )}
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
                    onClick={() => handleConsult(p)}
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
              <CardHeader className="p-5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500" />
                  Outpatient Queue — {format(selectedDate, 'dd MMM yyyy')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                        <TableHead className="w-16 pl-6 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Photo</TableHead>
                        <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Patient Name</TableHead>
                        <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Visit Type</TableHead>
                        <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Phone</TableHead>
                        <TableHead className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Age / Gender</TableHead>
                        <TableHead className="text-right pr-6 text-slate-500 dark:text-slate-400 font-bold text-xs uppercase">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center h-40">
                            <Loader2 className="h-7 w-7 animate-spin text-emerald-500 mx-auto mb-2" />
                            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Loading OPD queue…</p>
                          </TableCell>
                        </TableRow>
                      ) : filteredPatients.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center h-40 text-slate-400 dark:text-slate-500">
                            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            No appointments or walk-in patients for {format(selectedDate, 'dd MMM yyyy')}.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredPatients.map((p: any) => (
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
                            <TableCell>
                              <div className="flex flex-col items-start gap-1">
                                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${
                                  p.opdType === 'APPOINTMENT'
                                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60'
                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                                }`}>
                                  {p.opdType === 'APPOINTMENT' ? 'Appointment' : 'Walk-in'}
                                </span>
                                {p.timeSlot && (
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {p.timeSlot}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300 text-sm font-medium">
                              {p.phone}
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-300 text-sm">
                              <span className="font-semibold">{calcAge(p.dob)}</span>
                              <span className="text-slate-400 mx-1.5">•</span>
                              <span className="capitalize">{p.gender?.toLowerCase() || '-'}</span>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <Button
                                onClick={() => handleConsult(p)}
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
        </div>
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
                  onClick={() => { const p = selected; setSelected(null); handleConsult(p); }}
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
