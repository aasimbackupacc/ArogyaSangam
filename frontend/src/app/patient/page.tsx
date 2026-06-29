'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Download } from 'lucide-react';

export default function PatientDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking State
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [bookData, setBookData] = useState({ doctorId: '', date: '', time: '', reason: '' });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [profRes, aptRes, docRes] = await Promise.all([
        fetch('http://localhost:3001/patient/profile', { headers }),
        fetch('http://localhost:3001/patient/appointments', { headers }),
        fetch('http://localhost:3001/patient/doctors', { headers })
      ]);

      if (profRes.ok) setProfile(await profRes.json());
      if (aptRes.ok) setAppointments(await aptRes.json());
      if (docRes.ok) setDoctors(await docRes.json());
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookData.doctorId || !bookData.date || !bookData.time) {
      toast.error('Please fill all required fields');
      return;
    }

    const dateTime = new Date(`${bookData.date}T${bookData.time}`);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/patient/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          doctorId: bookData.doctorId,
          date: dateTime.toISOString(),
          reason: bookData.reason
        }),
      });

      if (res.ok) {
        toast.success('Appointment booked successfully');
        setIsBookOpen(false);
        fetchData(); // refresh list
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to book');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const downloadPrescription = (prescriptionId: string) => {
    const token = localStorage.getItem('token');
    // For simplicity, using window.open might fail if JWT is required in headers.
    // So we fetch it and trigger download via blob.
    fetch(`http://localhost:3001/doctor/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, { // In a real app we'd expose this via patient controller
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    })
    .catch(() => toast.error('Failed to download prescription'));
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {profile?.name}</h1>
        <Dialog open={isBookOpen} onOpenChange={setIsBookOpen}>
          <DialogTrigger render={<Button className="bg-teal-600 hover:bg-teal-700" />}>
            Book New Appointment
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Book Appointment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleBook} className="space-y-4">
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
              <div className="grid grid-cols-2 gap-4">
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
              <Button type="submit" className="w-full">Confirm Booking</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="col-span-1 glass-card">
          <CardHeader>
            <CardTitle>My Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-slate-500">Phone</p>
              <p className="font-medium">{profile?.phone}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Age & Gender</p>
              <p className="font-medium">{profile?.age} yrs, {profile?.gender}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Blood Group</p>
              <p className="font-medium">{profile?.bloodGroup || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Address</p>
              <p className="font-medium">{profile?.address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Appointments List */}
        <Card className="col-span-2 glass-card">
          <CardHeader>
            <CardTitle>Appointment History</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-slate-500 py-4">No appointments found. Book your first appointment today!</p>
            ) : (
              <div className="space-y-4">
                {appointments.map((apt: any) => (
                  <div key={apt.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-slate-50">
                    <div>
                      <p className="font-bold text-lg">{format(new Date(apt.date), 'MMM dd, yyyy - hh:mm a')}</p>
                      <p className="text-slate-600">Dr. {apt.doctor.name} ({apt.doctor.specialization})</p>
                      <div className="mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.status === 'COMPLETED' ? 'bg-indigo-100 text-indigo-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {apt.status}
                        </span>
                        {apt.prescription && (
                          <span className="ml-2 text-sm text-slate-500">
                            Diagnosis: {apt.prescription.diagnosis}
                          </span>
                        )}
                      </div>
                    </div>
                    {apt.status === 'COMPLETED' && apt.prescription && (
                      <Button variant="outline" size="sm" onClick={() => downloadPrescription(apt.prescription.id)}>
                        <Download className="w-4 h-4 mr-2" />
                        Prescription
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
