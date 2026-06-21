'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { CheckCircle, Clock, FlaskConical } from 'lucide-react';

export default function LaboratoryDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('http://localhost:3001/laboratory/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      }
    } catch (error) {
      toast.error('Failed to load lab tests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Lab Test Queue</h1>
          <p className="text-slate-500">View and process patient laboratory tests</p>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700">Date</TableHead>
              <TableHead className="font-semibold text-slate-700">Patient</TableHead>
              <TableHead className="font-semibold text-slate-700">Doctor</TableHead>
              <TableHead className="font-semibold text-slate-700">Tests Count</TableHead>
              <TableHead className="text-right font-semibold text-slate-700">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : prescriptions.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No lab tests found.</TableCell></TableRow>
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
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                      {p.tests.length} Tests
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Dialog>
                      <DialogTrigger className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-900 shadow-sm hover:bg-slate-100 hover:text-slate-900 transition-colors">
                        View Tests
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Required Laboratory Tests</DialogTitle>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                          <div className="flex justify-between text-sm text-slate-500">
                            <span>Patient: <strong className="text-slate-900">{p.patient.name}</strong></span>
                            <span>Dr. {p.doctor.name}</span>
                          </div>
                          
                          <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 space-y-3">
                            <h4 className="text-sm font-semibold text-slate-900 flex items-center mb-2">
                              <FlaskConical className="w-4 h-4 mr-2 text-indigo-500" />
                              Tests
                            </h4>
                            {p.tests.map((t: any, i: number) => (
                              <div key={i} className="flex justify-between items-center text-sm bg-white p-3 rounded border">
                                <div>
                                  <div className="font-medium text-slate-900">{t.testName}</div>
                                  <div className="text-slate-500 text-xs mt-0.5">{t.notes || 'No notes'}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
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
