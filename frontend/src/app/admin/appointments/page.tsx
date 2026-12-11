'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  CalendarCheck, 
  Plus, 
  Search, 
  Clock, 
  User, 
  Stethoscope, 
  CheckCircle, 
  XCircle, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    timeSlot: '10:00 AM - 10:30 AM',
    reason: 'General OPD Consultation'
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [appRes, docRes, patRes] = await Promise.all([
        fetch('/api/admin/appointments', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/doctors', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/patients', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (appRes.ok) setAppointments(await appRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
      if (patRes.ok) setPatients(await patRes.json());
    } catch {
      toast.error('Failed to load appointments data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.doctorId || !formData.patientId) {
      toast.error('Please select both Doctor and Patient');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success('Appointment booked successfully!');
        setDialogOpen(false);
        fetchData();
      } else {
        toast.error('Failed to book appointment');
      }
    } catch {
      toast.error('Network error booking appointment');
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/appointments/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast.success(`Appointment marked as ${status}`);
        fetchData();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filteredAppointments = appointments.filter(a => {
    const matchesSearch = 
      a.patient?.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.doctor?.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.reason?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200">COMPLETED</Badge>;
      case 'IN_CONSULTATION':
        return <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border-blue-200">IN CONSULTATION</Badge>;
      case 'CANCELLED':
        return <Badge className="bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border-rose-200">CANCELLED</Badge>;
      default:
        return <Badge className="bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200">SCHEDULED</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
            OPD <span className="text-emerald-600 dark:text-emerald-400">Appointments</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Real-time consultation queue, doctor allocations, and booking schedule.
          </p>
        </div>

        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm text-xs sm:text-sm h-10 px-4 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Book Appointment
        </Button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Bookings</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">{appointments.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">All Consultations</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled Today</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
            {appointments.filter(a => a.status === 'SCHEDULED').length}
          </div>
          <span className="text-[10px] text-amber-600 font-bold">Waiting in Lobby</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">In Consultation</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
            {appointments.filter(a => a.status === 'IN_CONSULTATION').length}
          </div>
          <span className="text-[10px] text-blue-600 font-bold">Doctor Cabins Active</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
            {appointments.filter(a => a.status === 'COMPLETED').length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">Prescriptions Issued</span>
        </div>
      </div>

      {/* Filter and Search */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by patient, doctor, or consultation reason..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-11 rounded-xl text-xs sm:text-sm border-slate-200 dark:border-slate-800"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs font-bold text-slate-700 dark:text-slate-300 w-full sm:w-auto"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_CONSULTATION">In Consultation</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Appointments Mobile Cards & Desktop Table */}
      {/* Mobile Card View (< 768px) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden">
        {filteredAppointments.length === 0 ? (
          <Card className="rounded-2xl border-dashed border-2 border-slate-200 dark:border-slate-800 p-8 text-center bg-transparent col-span-full">
            <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 dark:text-slate-300">No Appointments Found</h3>
            <p className="text-slate-500 text-xs mt-1">Try modifying your filter or book a new appointment.</p>
          </Card>
        ) : (
          filteredAppointments.map(a => (
            <Card key={a.id} className="rounded-2xl border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-sm">
                    {a.patient?.name || 'Walk-in Patient'}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono">{a.patient?.phone || 'No Phone'}</p>
                </div>
                {getStatusBadge(a.status)}
              </div>

              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Doctor:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{a.doctor?.name || 'Specialist'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Time:</span>
                  <span className="font-mono">{format(new Date(a.date), 'dd MMM')} • {a.timeSlot}</span>
                </div>
                <div className="flex items-start justify-between">
                  <span className="text-slate-400">Reason:</span>
                  <span className="text-right truncate max-w-[180px]">{a.reason || 'General Checkup'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-end gap-2">
                {a.status === 'SCHEDULED' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateStatus(a.id, 'IN_CONSULTATION')}
                    className="h-8 text-xs font-bold text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    Call Inside
                  </Button>
                )}
                {a.status !== 'COMPLETED' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateStatus(a.id, 'COMPLETED')}
                    className="h-8 text-xs font-bold text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                  >
                    Complete
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Desktop Appointments Table (hidden on mobile, visible on md+) */}
      <Card className="hidden md:block rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Assigned Doctor</th>
                <th className="py-3.5 px-4">Date & Slot</th>
                <th className="py-3.5 px-4">Reason / Notes</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4 text-right pr-6">Quick Status Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-medium">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No appointments booked or matching filter.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800 dark:text-white">
                        {a.patient?.name || 'Walk-in Patient'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {a.patient?.phone || 'No Phone'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">
                        {a.doctor?.name || 'Assigned Specialist'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {a.doctor?.specialization || 'General OPD'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-slate-700 dark:text-slate-300 font-bold">
                        {format(new Date(a.date), 'MMM dd, yyyy')}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {a.timeSlot || '10:00 AM - 10:30 AM'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {a.reason || 'General Health Check'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getStatusBadge(a.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right pr-6 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {a.status === 'SCHEDULED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateStatus(a.id, 'IN_CONSULTATION')}
                            className="h-7 text-[11px] font-bold text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            Call Inside
                          </Button>
                        )}
                        {a.status !== 'COMPLETED' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateStatus(a.id, 'COMPLETED')}
                            className="h-7 text-[11px] font-bold text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Book Appointment Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-600" />
              Book OPD Appointment
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Schedule a patient consultation with an active doctor.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateAppointment} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Select Patient *</Label>
              <select
                required
                value={formData.patientId}
                onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Select Doctor *</Label>
              <select
                required
                value={formData.doctorId}
                onChange={e => setFormData({ ...formData, doctorId: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <option value="">-- Choose Doctor --</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Date</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Time Slot</Label>
                <select
                  value={formData.timeSlot}
                  onChange={e => setFormData({ ...formData, timeSlot: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                >
                  <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
                  <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
                  <option value="11:00 AM - 11:30 AM">11:00 AM - 11:30 AM</option>
                  <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM</option>
                  <option value="04:00 PM - 04:30 PM">04:00 PM - 04:30 PM</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Consultation Reason / Chief Complaint</Label>
              <Input
                placeholder="e.g. Seasonal fever, joint pain checkup"
                value={formData.reason}
                onChange={e => setFormData({ ...formData, reason: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl">
                Confirm Booking
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
