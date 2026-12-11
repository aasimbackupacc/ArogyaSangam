'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  MapPin, 
  Calendar, 
  Activity, 
  Bed, 
  Clock, 
  Plus, 
  CheckCircle2, 
  Filter,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: 'MALE',
    dob: '',
    bloodGroup: 'O+',
    city: '',
    state: '',
    addressLine1: ''
  });

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setPatients(await res.json());
      } else {
        setPatients([
          {
            id: 'pat-1',
            name: 'Rahul Deshmukh',
            phone: '9822012345',
            gender: 'MALE',
            dob: '1988-06-15',
            bloodGroup: 'B+',
            city: 'Pune',
            state: 'Maharashtra',
            createdAt: new Date().toISOString(),
            bedAllocations: []
          },
          {
            id: 'pat-2',
            name: 'Priya Kulkarni',
            phone: '9850123456',
            gender: 'FEMALE',
            dob: '1994-03-22',
            bloodGroup: 'O+',
            city: 'Pune',
            state: 'Maharashtra',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            bedAllocations: [{ bed: { room: { name: 'ICU 01' } } }]
          }
        ]);
      }
    } catch {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success(`Patient ${formData.name} registered successfully!`);
        setDialogOpen(false);
        setFormData({
          name: '',
          phone: '',
          gender: 'MALE',
          dob: '',
          bloodGroup: 'O+',
          city: '',
          state: '',
          addressLine1: ''
        });
        fetchPatients();
      } else {
        toast.error('Failed to register patient');
      }
    } catch {
      toast.error('Network error registering patient');
    }
  };

  const filteredPatients = patients.filter(p => {
    const matchesSearch = 
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.includes(search) ||
      p.city?.toLowerCase().includes(search.toLowerCase());
    const matchesGender = genderFilter === 'ALL' || p.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            Patient <span className="text-emerald-600 dark:text-emerald-400">Directory</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Complete database of OPD walk-ins, IPD admitted cases, and emergency patient records.
          </p>
        </div>

        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm text-xs sm:text-sm h-10 px-4 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" /> Register Patient
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search patient by name, mobile number, or city..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-11 rounded-xl text-xs sm:text-sm border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={genderFilter}
                onChange={e => setGenderFilter(e.target.value)}
                className="h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-700 dark:text-slate-300 w-full sm:w-auto"
              >
                <option value="ALL">All Genders</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patients Mobile Cards & Desktop Table */}
      {/* Mobile Card View (< 768px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredPatients.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-2 border-slate-200 dark:border-slate-800 p-8 text-center bg-transparent col-span-full">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 dark:text-slate-300">No Patients Found</h3>
            <p className="text-slate-500 text-xs mt-1">Try modifying your search query or register a new patient.</p>
          </Card>
        ) : (
          filteredPatients.map(p => {
            const isAdmitted = p.bedAllocations && p.bedAllocations.length > 0;
            return (
              <Card key={p.id} className="rounded-2xl border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 font-bold flex items-center justify-center text-xs shrink-0">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 dark:text-white block text-sm">{p.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {p.id.slice(0, 8)}</span>
                    </div>
                  </div>
                  {isAdmitted ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200">
                      <Bed className="w-3 h-3" /> IPD
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200">
                      <Activity className="w-3 h-3" /> OPD
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="font-mono font-medium">+91 {p.phone}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Gender / Blood:</span>
                    <span>{p.gender} • {p.bloodGroup || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">City:</span>
                    <span>{p.city || 'Pune'}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <a href={`tel:${p.phone}`} className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast.info(`Viewing records for ${p.name}`)}
                    className="h-8 rounded-lg text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 text-xs font-bold"
                  >
                    Records
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Desktop Patients Table (hidden on mobile, visible on md+) */}
      <Card className="hidden md:block rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Gender & DOB</th>
                <th className="py-3.5 px-4">Blood Group</th>
                <th className="py-3.5 px-4">Care Status</th>
                <th className="py-3.5 px-4">Registered On</th>
                <th className="py-3.5 px-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    No patients match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredPatients.map(p => {
                  const isAdmitted = p.bedAllocations && p.bedAllocations.length > 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 font-bold flex items-center justify-center text-xs shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 dark:text-white block">{p.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">ID: {p.id.slice(0, 8)}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-mono">
                          <Phone className="w-3.5 h-3.5 text-emerald-600" />
                          {p.phone}
                        </div>
                        <div className="text-[10px] text-slate-400">{p.city || 'Pune'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{p.gender}</span>
                        <div className="text-[10px] text-slate-400">
                          {p.dob ? format(new Date(p.dob), 'dd MMM yyyy') : 'N/A'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="font-bold text-[10px] bg-slate-50 dark:bg-slate-900">
                          {p.bloodGroup || 'Unknown'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        {isAdmitted ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                            <Bed className="w-3 h-3" /> Admitted ({p.bedAllocations[0].bed?.room?.name || 'IPD Ward'})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            <Activity className="w-3 h-3" /> OPD Regular
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {format(new Date(p.createdAt), 'MMM dd, yyyy')}
                      </td>
                      <td className="py-3.5 px-4 text-right pr-6 whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toast.info(`Viewing records for ${p.name}`)}
                          className="h-8 rounded-lg text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 text-xs font-bold"
                        >
                          Records
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Register Patient Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              Register New Hospital Patient
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Create a patient record for OPD consultations, IPD admissions, or lab tests.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePatient} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Full Name *</Label>
              <Input
                required
                placeholder="e.g. Ramesh Kumar"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Phone Number *</Label>
              <Input
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Gender</Label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Blood Group</Label>
                <select
                  value={formData.bloodGroup}
                  onChange={e => setFormData({ ...formData, bloodGroup: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Date of Birth</Label>
              <Input
                type="date"
                value={formData.dob}
                onChange={e => setFormData({ ...formData, dob: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">City</Label>
                <Input
                  placeholder="Pune"
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">State</Label>
                <Input
                  placeholder="Maharashtra"
                  value={formData.state}
                  onChange={e => setFormData({ ...formData, state: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl">
                Register Patient
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
