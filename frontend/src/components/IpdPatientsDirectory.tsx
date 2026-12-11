'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Search, 
  Activity, 
  BedDouble, 
  Calendar, 
  ArrowRight, 
  User, 
  Plus,
  Clock,
  ChevronRight,
  ShieldAlert,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface DirectoryProps {
  basePath: string;
  filterMineDefault?: boolean;
}

export function IpdPatientsDirectory({ basePath }: DirectoryProps) {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ACTIVE'); // 'ACTIVE' or 'DISCHARGED'
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [role, setRole] = useState('');
  const router = useRouter();

  const fetchAdmissions = async (status: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const queryDate = dateFilter ? `&date=${dateFilter}` : '';
      const url = `/api/room/ipd/admissions?status=${status}${queryDate}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAdmissions(await res.json());
      } else {
        toast.error('Failed to load IPD patients');
      }
    } catch (e) {
      toast.error('Error fetching IPD patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    setRole(user?.role || '');
    fetchAdmissions(statusFilter);
  }, [statusFilter, dateFilter]);

  const filteredAdmissions = admissions.filter((adm: any) => {
    const matchName = adm.patient?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchBed = adm.bed?.bedNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRoom = adm.bed?.room?.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchName || matchBed || matchRoom;
  });

  const getAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    return new Date().getFullYear() - new Date(dobString).getFullYear();
  };

  return (
    <div className="space-y-6">
      {/* ── Top Header Bar ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
              <Activity className="w-6 h-6 text-emerald-500 shrink-0" /> Inpatient Department (IPD)
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
              {filteredAdmissions.length} Cases
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor admitted ward patients, clinical rounds, and case histories
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Status Tabs Toggle */}
          <div className="flex w-full sm:w-auto bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === 'ACTIVE' 
                  ? 'bg-white dark:bg-[#064e3b] text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Active Admitted
            </button>
            <button
              onClick={() => setStatusFilter('DISCHARGED')}
              className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === 'DISCHARGED' 
                  ? 'bg-white dark:bg-[#064e3b] text-slate-900 dark:text-white shadow-sm' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Discharged Archive
            </button>
          </div>
          
          <Button
            onClick={() => router.push(`${basePath}/new`)}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-1.5 h-9"
          >
            <Plus className="w-4 h-4" /> New Admission
          </Button>
        </div>
      </div>

      {/* ── Search & Filter Controls ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <Input 
              placeholder="Search by patient, bed #, or room #…" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 dark:text-white rounded-xl text-xs sm:text-sm"
            />
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-[#0b1121] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <Input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent border-0 h-7 p-0 text-xs sm:text-sm focus-visible:ring-0 dark:text-white flex-1 min-w-[130px] sm:w-36"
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
        </div>

        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-xl">
          <CardContent className="p-3 sm:p-4 flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <BedDouble className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {statusFilter === 'ACTIVE' ? 'Active Inpatients' : 'Total Discharged'}
              </div>
              <div className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white">
                {filteredAdmissions.length} Patients
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Content: Mobile Card View (< md) ── */}
      <div className="block md:hidden space-y-3">
        {loading ? (
          <div className="flex h-40 items-center justify-center gap-2 bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading admissions…</span>
          </div>
        ) : filteredAdmissions.length === 0 ? (
          <div className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 dark:text-slate-500">
            <BedDouble className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">No IPD patients found</p>
            <p className="text-xs mt-1">No admitted records match your current filter</p>
          </div>
        ) : (
          filteredAdmissions.map((adm: any) => (
            <div 
              key={adm.id}
              className="bg-white dark:bg-[#0b1121] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-emerald-500/40 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{adm.patient?.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {adm.patient?.gender} • {getAge(adm.patient?.dob)} yrs • {adm.patient?.phone}
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  adm.status === 'DISCHARGE_RECOMMENDED'
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                    : adm.status === 'DISCHARGED'
                    ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                }`}>
                  {adm.status === 'DISCHARGE_RECOMMENDED' ? 'Discharge Rec.' : adm.status === 'DISCHARGED' ? 'Discharged' : 'Admitted'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Bed / Ward</p>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">Bed {adm.bed?.bedNumber}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Room {adm.bed?.room?.roomNumber}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Admitted</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {format(new Date(adm.admittedAt), 'dd MMM yyyy')}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {adm.doctor ? `Dr. ${adm.doctor.name}` : 'No Doctor'}
                  </p>
                </div>
              </div>

              <Button
                onClick={() => router.push(`${basePath}/${adm.id}`)}
                className="w-full h-10 bg-slate-900 dark:bg-slate-800 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                Open Case File <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))
        )}
      </div>

      {/* ── Content: Desktop Table (md+) ── */}
      <div className="hidden md:block">
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 px-6 py-4">
            <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              {statusFilter === 'ACTIVE' ? 'Active Inpatient Roster' : 'Discharge Archives'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500 font-medium flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                Loading IPD Roster…
              </div>
            ) : filteredAdmissions.length === 0 ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500">
                <BedDouble className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-700 dark:text-slate-300">No patients found</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">There are no bed allocations matching your status selection.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Patient</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Bed & Ward</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Attending Doctor</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Admitted Date</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs">Status</TableHead>
                      <TableHead className="px-6 py-3.5 font-bold text-slate-500 dark:text-slate-400 uppercase text-xs text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredAdmissions.map((adm: any) => (
                      <TableRow key={adm.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <TableCell className="px-6 py-4">
                          <div>
                            <div className="font-bold text-slate-800 dark:text-white text-sm">{adm.patient?.name}</div>
                            <div className="text-xs text-slate-400 font-medium mt-0.5">
                              {adm.patient?.gender} • {getAge(adm.patient?.dob)} yrs • {adm.patient?.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div>
                            <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">Bed {adm.bed?.bedNumber}</div>
                            <div className="text-xs text-slate-400 font-semibold mt-0.5">
                              Room {adm.bed?.room?.roomNumber} ({adm.bed?.room?.type?.replace('_', ' ')})
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          {adm.doctor ? (
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                <User className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-semibold text-slate-700 dark:text-slate-200 text-sm">Dr. {adm.doctor.name}</div>
                                <div className="text-[10px] text-slate-400 font-bold uppercase">{adm.doctor.specialization}</div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic font-medium">Not Assigned</span>
                          )}
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="text-sm font-semibold">{format(new Date(adm.admittedAt), 'dd MMM yyyy')}</span>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            adm.status === 'DISCHARGE_RECOMMENDED'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                              : adm.status === 'DISCHARGED'
                              ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          }`}>
                            {adm.status === 'DISCHARGE_RECOMMENDED' 
                              ? 'Discharge Recommended' 
                              : adm.status === 'DISCHARGED'
                              ? 'Discharged'
                              : 'Admitted'}
                          </span>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                          <Button
                            onClick={() => router.push(`${basePath}/${adm.id}`)}
                            size="sm"
                            className="bg-slate-900 dark:bg-slate-800 text-white hover:bg-emerald-700 dark:hover:bg-emerald-600 text-xs font-bold rounded-xl px-3.5 h-8 shadow-sm transition-colors"
                          >
                            Open Case File <ArrowRight className="w-3.5 h-3.5 ml-1" />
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
      </div>
    </div>
  );
}
