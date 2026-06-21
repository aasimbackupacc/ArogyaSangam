'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:3001/doctor/appointments/today', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setAppointments(await res.json());
        }
      } catch (e) {
        toast.error('Failed to fetch today\'s appointments');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Today's Appointments</h1>
      
      <Card className="glass-card">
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
                <TableRow><TableCell colSpan={5} className="text-center py-8">No appointments scheduled for today.</TableCell></TableRow>
              ) : (
                appointments.map((apt: any) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">{format(new Date(apt.date), 'hh:mm a')}</TableCell>
                    <TableCell>{apt.patient.name}</TableCell>
                    <TableCell>{apt.patient.phone}</TableCell>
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
  );
}
