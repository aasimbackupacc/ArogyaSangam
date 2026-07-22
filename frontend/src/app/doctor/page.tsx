'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [appointmentStatuses, setAppointmentStatuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const router = useRouter();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        const res = await fetch(`/api/doctor/appointments/today?date=${dateStr}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setAppointments(await res.json());
        }
      } catch (e) {
        toast.error('Failed to fetch appointments');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [selectedDate]);

  useEffect(() => {
    const fetchStatuses = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/doctor/appointments/status', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setAppointmentStatuses(await res.json());
        }
      } catch (e) {
        console.error('Failed to fetch appointment statuses');
      }
    };
    fetchStatuses();
  }, []);

  const modifiers = {
    futureScheduled: (date: Date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      return dateStr > todayStr && appointmentStatuses.some(a => format(new Date(a.date), 'yyyy-MM-dd') === dateStr && a.status === 'SCHEDULED');
    },
    completed: (date: Date) => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      return dateStr <= todayStr && appointmentStatuses.some(a => format(new Date(a.date), 'yyyy-MM-dd') === dateStr && a.status === 'COMPLETED');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 mb-8">
        Appointments for {format(selectedDate, 'MMMM d, yyyy')}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="glass-card md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Calendar</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center pb-6">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              modifiers={modifiers}
              className="rounded-md border bg-white/50 backdrop-blur-sm shadow-sm w-full"
            />
          </CardContent>
        </Card>

        <Card className="glass-card md:col-span-3">
          <CardHeader>
            <CardTitle>Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No appointments scheduled for this date.</TableCell></TableRow>
                ) : (
                  appointments.map((apt: any) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{format(new Date(apt.date), 'hh:mm a')}</TableCell>
                      <TableCell>{apt.patient?.name || 'N/A'}</TableCell>
                      <TableCell>{apt.patient?.phone || 'N/A'}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {apt.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        {apt.status === 'SCHEDULED' ? (
                          <Button 
                            size="sm" 
                            onClick={() => router.push(`/doctor/consultation/${apt.id}`)}
                          >
                            Start Consultation
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => router.push(`/doctor/consultation/${apt.id}`)}
                          >
                            View Details
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
