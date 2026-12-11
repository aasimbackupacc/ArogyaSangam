'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ReceptionDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/receptionist/appointments', {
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
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-8">Today's Queue</h1>
      
      <Card className="glass-card">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle>Appointments</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {appointments.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">No appointments scheduled today.</div>
            ) : (
              appointments.map((apt: any) => (
                <div key={apt.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{apt.patient?.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Dr. {apt.doctor?.name}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      apt.status === 'COMPLETED' ? 'bg-indigo-100 text-indigo-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{format(new Date(apt.date), 'hh:mm a')}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      apt.vitals?.length > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      Vitals: {apt.vitals?.length > 0 ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Vitals Recorded?</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">No appointments scheduled today.</TableCell></TableRow>
                ) : (
                  appointments.map((apt: any) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{format(new Date(apt.date), 'hh:mm a')}</TableCell>
                      <TableCell>{apt.patient.name}</TableCell>
                      <TableCell>Dr. {apt.doctor.name}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.vitals.length > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {apt.vitals.length > 0 ? 'Yes' : 'No'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.status === 'COMPLETED' ? 'bg-indigo-100 text-indigo-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {apt.status}
                        </span>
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
  );
}
