'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { CheckCircle, Clock, Pill } from 'lucide-react';

export default function PharmacyDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('http://localhost:3001/pharmacy/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      }
    } catch (error) {
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const markDispensed = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/pharmacy/prescriptions/${id}/dispense`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Prescription marked as dispensed');
        fetchPrescriptions(); // Refresh list
      } else {
        toast.error('Failed to update prescription');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Prescriptions Queue</h1>
          <p className="text-slate-500">View and dispense patient medicines</p>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700">Date</TableHead>
              <TableHead className="font-semibold text-slate-700">Patient</TableHead>
              <TableHead className="font-semibold text-slate-700">Doctor</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="text-right font-semibold text-slate-700">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : prescriptions.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No prescriptions found.</TableCell></TableRow>
            ) : (
              prescriptions.map((p) => (
                <TableRow key={p.id} className="group">
                  <TableCell className="text-slate-600">
                    {new Date(p.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-slate-900">{p.patient.name}</div>
                    <div className="text-xs text-slate-500">{p.patient.phone}</div>
                  </TableCell>
                  <TableCell className="text-slate-600">Dr. {p.doctor.name}</TableCell>
                  <TableCell>
                    {p.isDispensed ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3 mr-1" /> Dispensed
                      </Badge>
                    ) : (
                      <Badge className="bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100">
                        <Clock className="w-3 h-3 mr-1" /> Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Dialog>
                      <DialogTrigger className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 shadow-sm hover:bg-slate-100 hover:text-slate-900 transition-colors">
                        View Medicines
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Prescription Details</DialogTitle>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                          <div className="flex justify-between text-sm text-slate-500">
                            <span>Patient: <strong className="text-slate-900">{p.patient.name}</strong></span>
                            <span>Dr. {p.doctor.name}</span>
                          </div>
                          
                          <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 space-y-3">
                            <h4 className="text-sm font-semibold text-slate-900 flex items-center mb-2">
                              <Pill className="w-4 h-4 mr-2 text-indigo-500" />
                              Medicines
                            </h4>
                            {p.medicines.map((m: any, i: number) => (
                              <div key={i} className="flex justify-between items-center text-sm bg-white p-3 rounded border">
                                <div>
                                  <div className="font-medium text-slate-900">{m.name}</div>
                                  <div className="text-slate-500 text-xs mt-0.5">{m.dosage}</div>
                                </div>
                                <div className="text-right">
                                  <div className="font-medium text-slate-700">{m.duration}</div>
                                  <div className="text-slate-400 text-xs">{m.instructions}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {!p.isDispensed && (
                      <Button size="sm" onClick={() => markDispensed(p.id)} className="h-8 bg-indigo-600 hover:bg-indigo-700">
                        Dispense
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
