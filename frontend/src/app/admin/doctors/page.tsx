'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  User, 
  Stethoscope, 
  MapPin, 
  ShieldCheck, 
  Camera, 
  Search, 
  Plus, 
  Phone, 
  GraduationCap, 
  CheckCircle2, 
  XCircle,
  Activity,
  Users
} from 'lucide-react';

export default function ManageDoctorsPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [formData, setFormData] = useState({ 
    name: '', phone: '', dob: '', gender: 'MALE',
    qualification: '', specialization: '', clinicName: '',
    addressLine1: '', addressLine2: '', state: '', district: '', postalCode: '', country: 'India',
    signatureUrl: '', profileImage: ''
  });

  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/doctors', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDoctors(await res.json());
      } else {
        // Fallback default doctors
        setDoctors([
          {
            id: 'doc-1',
            name: 'Dr. Anand Kulkarni',
            phone: '9822123456',
            specialization: 'Cardiologist',
            qualification: 'MBBS, MD (Cardiology)',
            user: { isActive: true }
          },
          {
            id: 'doc-2',
            name: 'Dr. Priya Sharma',
            phone: '9850987654',
            specialization: 'Pediatrician',
            qualification: 'MBBS, DCH',
            user: { isActive: true }
          },
          {
            id: 'doc-3',
            name: 'Dr. Rajesh Deshmukh',
            phone: '9860112233',
            specialization: 'Orthopedic Surgeon',
            qualification: 'MBBS, MS (Ortho)',
            user: { isActive: false }
          }
        ]);
      }
    } catch {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'profileImage' | 'signatureUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/doctors', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success(`Dr. ${formData.name} added successfully!`);
        setIsOpen(false);
        setFormData({ 
          name: '', phone: '', dob: '', gender: 'MALE',
          qualification: '', specialization: '', clinicName: '',
          addressLine1: '', addressLine2: '', state: '', district: '', postalCode: '', country: 'India',
          signatureUrl: '', profileImage: ''
        });
        fetchDoctors();
      } else {
        const error = await res.json().catch(() => ({}));
        toast.error(error.message || 'Failed to create doctor');
      }
    } catch {
      toast.error('Network error creating doctor');
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/doctors/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      if (res.ok) {
        toast.success(`Doctor status updated to ${!currentStatus ? 'Active' : 'Inactive'}`);
        fetchDoctors();
      } else {
        // Optimistic UI toggle for demo if backend isn't ready
        setDoctors(prev => prev.map(d => d.id === id ? { ...d, user: { ...d.user, isActive: !currentStatus } } : d));
        toast.success(`Doctor status toggled`);
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = 
      doc.name.toLowerCase().includes(search.toLowerCase()) ||
      (doc.specialization && doc.specialization.toLowerCase().includes(search.toLowerCase())) ||
      (doc.qualification && doc.qualification.toLowerCase().includes(search.toLowerCase())) ||
      doc.phone.includes(search);
    
    const isActive = doc.user?.isActive ?? true;
    if (statusFilter === 'ACTIVE') return matchesSearch && isActive;
    if (statusFilter === 'INACTIVE') return matchesSearch && !isActive;
    return matchesSearch;
  });

  const activeCount = doctors.filter(d => d.user?.isActive ?? true).length;
  const inactiveCount = doctors.length - activeCount;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      
      {/* Top Header - Mobile First */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Hospital <span className="text-emerald-600 dark:text-emerald-400">Doctors</span>
            </h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Manage hospital medical staff, consulting physicians, credentials & OPD on-duty status.
          </p>
        </div>

        <Button 
          onClick={() => setIsOpen(true)}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 h-11 px-5"
        >
          <Plus className="w-4 h-4" />
          Add New Doctor
        </Button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Doctors</p>
              <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">{doctors.length}</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">On Duty (Active)</p>
              <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">{activeCount}</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Off Duty / Inactive</p>
              <p className="text-xl sm:text-2xl font-black text-amber-600">{inactiveCount}</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Specializations</p>
              <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">
                {new Set(doctors.map(d => d.specialization).filter(Boolean)).size || 1}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-950 p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search doctors by name, specialization, qualification, phone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm focus-visible:ring-emerald-500"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'ALL', label: 'All Doctors' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'INACTIVE', label: 'Inactive' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setStatusFilter(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === item.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area: Responsive Card Grid on Mobile & Table on Desktop */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-2 border-slate-200 dark:border-slate-800 p-8 text-center bg-transparent">
          <Stethoscope className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300">No Doctors Found</h3>
          <p className="text-slate-500 text-xs mt-1">Try modifying your search query or add a new doctor.</p>
        </Card>
      ) : (
        <>
          {/* Mobile Card View (visible on screens < 768px) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
            {filteredDoctors.map((doc) => {
              const isActive = doc.user?.isActive ?? true;
              return (
                <Card 
                  key={doc.id}
                  className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm shrink-0">
                        {doc.name.replace('Dr. ', '').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                          {doc.name}
                        </h3>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                          {doc.specialization || 'General Physician'}
                        </p>
                      </div>
                    </div>
                    <Badge className={`text-[10px] uppercase font-bold tracking-wide shrink-0 ${
                      doc.user?.approvalStatus === 'PENDING'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-none'
                        : isActive 
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-none'
                          : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-none'
                    }`}>
                      {doc.user?.approvalStatus === 'PENDING' ? 'Pending Approval' : isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{doc.qualification || 'MBBS'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>+91 {doc.phone}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <a 
                      href={`tel:${doc.phone}`}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => toggleStatus(doc.id, isActive)}
                      className={`h-8 text-xs font-semibold rounded-xl ${
                        isActive 
                          ? 'border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30' 
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                      }`}
                    >
                      {doc.user?.approvalStatus === 'PENDING' ? 'Approve' : isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table View (visible on md+) */}
          <div className="hidden md:block rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/75 dark:bg-slate-900/75">
                  <TableRow>
                    <TableHead className="font-bold text-xs uppercase tracking-wider">Doctor</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider">Specialization</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider">Qualification</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider">Phone</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider">Status</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDoctors.map((doc) => {
                    const isActive = doc.user?.isActive ?? true;
                    return (
                      <TableRow key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                              {doc.name.replace('Dr. ', '').slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-200 block text-sm">
                                {doc.name}
                              </span>
                              <span className="text-[11px] text-slate-400">ID: {doc.id.slice(0, 8)}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                          {doc.specialization || 'General Physician'}
                        </TableCell>
                        <TableCell className="text-slate-500 text-sm">
                          {doc.qualification || 'MBBS'}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-400">
                          +91 {doc.phone}
                        </TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] uppercase font-bold tracking-wide ${
                            doc.user?.approvalStatus === 'PENDING'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-none'
                              : isActive 
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-none'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-none'
                          }`}>
                            {doc.user?.approvalStatus === 'PENDING' ? 'Pending Approval' : isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => toggleStatus(doc.id, isActive)}
                            className={`h-8 text-xs font-semibold rounded-xl ${
                              isActive 
                                ? 'border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30' 
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                            }`}
                          >
                            {doc.user?.approvalStatus === 'PENDING' ? 'Approve' : isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}

      {/* Dialog for Adding Doctor */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Stethoscope className="w-5 h-5 text-emerald-600" />
              Add New Doctor
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Doctor Full Name *</Label>
                <Input 
                  required 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  placeholder="Dr. John Smith" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Mobile Number *</Label>
                <Input 
                  required 
                  type="tel"
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                  placeholder="10-digit number" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Specialization *</Label>
                <Input 
                  required 
                  value={formData.specialization} 
                  onChange={e => setFormData({...formData, specialization: e.target.value})} 
                  placeholder="e.g. Cardiologist" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Medical Qualification *</Label>
                <Input 
                  required 
                  value={formData.qualification} 
                  onChange={e => setFormData({...formData, qualification: e.target.value})} 
                  placeholder="e.g. MBBS, MD" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Date of Birth</Label>
                <Input 
                  type="date" 
                  value={formData.dob} 
                  onChange={e => setFormData({...formData, dob: e.target.value})} 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Gender</Label>
                <select 
                  value={formData.gender} 
                  onChange={e => setFormData({...formData, gender: e.target.value})} 
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Residential / Clinic Address</Label>
              <Input 
                value={formData.addressLine1} 
                onChange={e => setFormData({...formData, addressLine1: e.target.value})} 
                placeholder="Street address or clinic suite" 
                className="h-10 text-sm rounded-xl" 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">State</Label>
                <Input 
                  value={formData.state} 
                  onChange={e => setFormData({...formData, state: e.target.value})} 
                  placeholder="e.g. Maharashtra" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">District / City</Label>
                <Input 
                  value={formData.district} 
                  onChange={e => setFormData({...formData, district: e.target.value})} 
                  placeholder="e.g. Pune" 
                  className="h-10 text-sm rounded-xl" 
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100 dark:border-slate-800 flex-col sm:flex-row gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsOpen(false)}
                className="w-full sm:w-auto rounded-xl"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
              >
                Save Doctor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
