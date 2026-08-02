'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Activity, BedDouble, Calendar, ArrowRight, User, Plus } from 'lucide-react';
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
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Activity className="w-8 h-8 text-primary" /> Admitted Patients (IPD)
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Monitor, track round summaries, and view patient cases.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-auto">
          {/* Status Tabs Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl shadow-inner">
            <button
              onClick={() => setStatusFilter('ACTIVE')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                statusFilter === 'ACTIVE' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Admitted
            </button>
            <button
              onClick={() => setStatusFilter('DISCHARGED')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                statusFilter === 'DISCHARGED' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Discharged Patients
            </button>
          </div>
          
          <Button
            onClick={() => router.push(`${basePath}/new`)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-indigo-100 flex items-center gap-1.5 h-[38px]"
          >
            <Plus className="w-4 h-4" /> New Admission
          </Button>
        </div>
      </div>

      {/* Search and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <Input 
              placeholder="Search by patient name, bed, or room..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 bg-white rounded-xl shadow-sm text-base"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500 whitespace-nowrap">Filter Date:</span>
            <Input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-white h-12 rounded-xl shadow-sm w-40"
            />
            {dateFilter && (
              <Button variant="ghost" size="sm" onClick={() => setDateFilter('')} className="text-slate-500 hover:text-slate-700">
                Clear
              </Button>
            )}
          </div>
        </div>
        <Card className="glass-card shadow-sm border-slate-100">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-primary/10 text-primary rounded-xl">
              <BedDouble className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                {statusFilter === 'ACTIVE' ? 'Active Admitted' : 'Total Discharged'}
              </div>
              <div className="text-2xl font-black text-slate-800">{filteredAdmissions.length} Patients</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Directory Table */}
      <Card className="glass-card shadow-lg border-slate-100/50 overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100/80 px-6 py-4">
          <CardTitle className="text-lg font-bold text-slate-800">
            {statusFilter === 'ACTIVE' ? 'IPD Roster' : 'Discharge Archives'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-slate-500 font-medium animate-pulse">Loading IPD Roster...</div>
          ) : filteredAdmissions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700">No patients found</h3>
              <p className="text-slate-400 text-sm mt-1">There are no bed allocations matching your status selection.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/20 hover:bg-transparent">
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Patient</TableHead>
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Bed Info</TableHead>
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Attending Doctor</TableHead>
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Admitted Date</TableHead>
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Status</TableHead>
                  <TableHead className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100/50">
                {filteredAdmissions.map((adm: any) => (
                  <TableRow key={adm.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-slate-800 text-sm">{adm.patient?.name}</div>
                        <div className="text-xs text-slate-400 font-medium mt-0.5">
                          {adm.patient?.gender} • {getAge(adm.patient?.dob)} yrs • {adm.patient?.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-indigo-600 text-sm">Bed {adm.bed?.bedNumber}</div>
                        <div className="text-xs text-slate-400 font-semibold mt-0.5">
                          Room {adm.bed?.room?.roomNumber} ({adm.bed?.room?.type?.replace('_', ' ')})
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {adm.doctor ? (
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-700 text-sm">Dr. {adm.doctor.name}</div>
                            <div className="text-[10px] text-slate-400 font-bold uppercase">{adm.doctor.specialization}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic font-medium">Not Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-sm font-semibold">{format(new Date(adm.admittedAt), 'dd MMM yyyy')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        adm.status === 'DISCHARGE_RECOMMENDED'
                          ? 'bg-amber-50 text-amber-600 border border-amber-100'
                          : adm.status === 'DISCHARGED'
                          ? 'bg-slate-100 text-slate-500 border border-slate-200'
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                        {adm.status === 'DISCHARGE_RECOMMENDED' 
                          ? 'Discharge Recommended' 
                          : adm.status === 'DISCHARGED'
                          ? 'Discharged'
                          : 'Admitted'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        onClick={() => router.push(`${basePath}/${adm.id}`)}
                        className="bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-xl px-4 py-2 shadow-sm"
                      >
                        Open Case File <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    </td>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
