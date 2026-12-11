'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking State
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookData, setBookData] = useState({ patientId: '', doctorId: '', date: '', time: '', reason: '' });

  // Vitals State
  const [isVitalsOpen, setIsVitalsOpen] = useState(false);
  const [selectedAptId, setSelectedAptId] = useState('');
  const [vitalsData, setVitalsData] = useState({ height: '', weight: '', bloodPressure: '', temperature: '' });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [aptRes, patRes, docRes] = await Promise.all([
        fetch('/api/receptionist/appointments', { headers }),
        fetch('/api/receptionist/patients', { headers }),
        fetch('/api/receptionist/doctors', { headers })
      ]);

      if (aptRes.ok) setAppointments(await aptRes.json());
      if (patRes.ok) setPatients(await patRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
    } catch (e) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookData.patientId || !bookData.doctorId || !bookData.date || !bookData.time) {
      toast.error('Please fill all fields');
      return;
    }

    const dateTime = new Date(`${bookData.date}T${bookData.time}`);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/receptionist/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          patientId: bookData.patientId,
          doctorId: bookData.doctorId,
          date: dateTime.toISOString(),
          reason: bookData.reason
        }),
      });

      if (res.ok) {
        toast.success('Appointment booked successfully');
        setIsBookOpen(false);
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to book');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/receptionist/appointments/${selectedAptId}/vitals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(vitalsData),
      });

      if (res.ok) {
        toast.success('Vitals recorded successfully');
        setIsVitalsOpen(false);
        setVitalsData({ height: '', weight: '', bloodPressure: '', temperature: '' });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to save vitals');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const openVitalsDialog = (aptId: string) => {
    setSelectedAptId(aptId);
    setIsVitalsOpen(true);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4 sm:mb-8">
        <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">Manage Appointments</h1>
        <Dialog open={isBookOpen} onOpenChange={setIsBookOpen}>
          <DialogTrigger render={<Button className="w-full sm:w-auto" />}>
            New Appointment
          </DialogTrigger>
          <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Book New Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleBook} className="space-y-4">
              <div className="space-y-2">
                <Label>Select Patient</Label>
                <Select value={bookData.patientId} onValueChange={v => setBookData({...bookData, patientId: v || ''})}>
                  <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>
                    {patients.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>{p.name} ({p.phone})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Select Doctor</Label>
                <Select value={bookData.doctorId} onValueChange={v => setBookData({...bookData, doctorId: v || ''})}>
                  <SelectTrigger><SelectValue placeholder="Select doctor" /></SelectTrigger>
                  <SelectContent>
                    {doctors.map((d: any) => (
                      <SelectItem key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" required value={bookData.date} onChange={e => setBookData({...bookData, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input type="time" required value={bookData.time} onChange={e => setBookData({...bookData, time: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Reason for Visit</Label>
                <Input value={bookData.reason} onChange={e => setBookData({...bookData, reason: e.target.value})} />
              </div>
              <Button type="submit" className="w-full">Book Now</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Vitals Dialog */}
      <Dialog open={isVitalsOpen} onOpenChange={setIsVitalsOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record Patient Vitals</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleVitals} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Height (cm)</Label>
                <Input required value={vitalsData.height} onChange={e => setVitalsData({...vitalsData, height: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Weight (kg)</Label>
                <Input required value={vitalsData.weight} onChange={e => setVitalsData({...vitalsData, weight: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Blood Pressure</Label>
                <Input required value={vitalsData.bloodPressure} onChange={e => setVitalsData({...vitalsData, bloodPressure: e.target.value})} placeholder="120/80" />
              </div>
              <div className="space-y-2">
                <Label>Temperature (°F)</Label>
                <Input required value={vitalsData.temperature} onChange={e => setVitalsData({...vitalsData, temperature: e.target.value})} />
              </div>
            </div>
            <Button type="submit" className="w-full">Save Vitals</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Mobile Appointment Cards */}
      <div className="md:hidden space-y-3 mb-4">
        {appointments.length === 0 ? (
          <div className="p-6 text-center rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-800 text-sm text-slate-500">
            No appointments.
          </div>
        ) : (
          appointments.map((apt: any) => (
            <div key={apt.id} className="p-4 rounded-xl border bg-white dark:bg-slate-900 dark:border-slate-800 space-y-2.5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{apt.patient?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Dr. {apt.doctor?.name}</p>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                  {apt.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{format(new Date(apt.date), 'hh:mm a')}</span>
                <div>
                  {apt.status === 'SCHEDULED' && apt.vitals.length === 0 && (
                    <Button size="sm" onClick={() => openVitalsDialog(apt.id)}>Add Vitals</Button>
                  )}
                  {apt.vitals.length > 0 && <span className="text-xs text-green-600 font-semibold">Vitals Recorded</span>}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md border bg-white dark:bg-slate-950 dark:border-slate-800">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center">No appointments.</TableCell></TableRow>
            ) : (
              appointments.map((apt: any) => (
                <TableRow key={apt.id}>
                  <TableCell className="font-medium">{format(new Date(apt.date), 'hh:mm a')}</TableCell>
                  <TableCell>{apt.patient.name}</TableCell>
                  <TableCell>Dr. {apt.doctor.name}</TableCell>
                  <TableCell>{apt.status}</TableCell>
                  <TableCell>
                    {apt.status === 'SCHEDULED' && apt.vitals.length === 0 && (
                      <Button size="sm" onClick={() => openVitalsDialog(apt.id)}>Add Vitals</Button>
                    )}
                    {apt.vitals.length > 0 && <span className="text-sm text-green-600 font-semibold">Vitals Recorded</span>}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
