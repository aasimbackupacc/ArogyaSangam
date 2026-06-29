'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { CheckCircle, Clock, Pill, Download, Eye } from 'lucide-react';

export default function PharmacyDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dispensePrescription, setDispensePrescription] = useState<any | null>(null);
  const [selectedMedicineIds, setSelectedMedicineIds] = useState<string[]>([]);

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

  const handleDispenseSubmit = async () => {
    if (!dispensePrescription) return;
    try {
      const res = await fetch(`http://localhost:3001/pharmacy/prescriptions/${dispensePrescription.id}/dispense`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ dispensedMedicineIds: selectedMedicineIds })
      });
      if (res.ok) {
        toast.success('Prescription marked as dispensed');
        setDispensePrescription(null);
        setSelectedMedicineIds([]);
        fetchPrescriptions(); // Refresh list
      } else {
        toast.error('Failed to update prescription');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  const downloadPdf = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/pharmacy/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prescription-${prescriptionNum}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success('Prescription PDF downloaded');
    } catch (e) {
      toast.error('Failed to download PDF');
    }
  };

  const viewPdf = async (prescriptionId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/pharmacy/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (e) {
      toast.error('Failed to view PDF');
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
                    <Button variant="outline" size="sm" onClick={() => viewPdf(p.id)} className="h-8 border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Eye className="w-3.5 h-3.5 mr-1 text-slate-500" /> View PDF
                    </Button>

                    <Button variant="outline" size="sm" onClick={() => downloadPdf(p.id, p.prescriptionNumber || p.id)} className="h-8 border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Download className="w-3.5 h-3.5 mr-1 text-slate-500" /> PDF
                    </Button>

                    {!p.isDispensed && (
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setDispensePrescription(p);
                          setSelectedMedicineIds(p.medicines.map((m: any) => m.id));
                        }} 
                        className="h-8 bg-indigo-600 hover:bg-indigo-700"
                      >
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

      <Dialog open={!!dispensePrescription} onOpenChange={(open) => { if (!open) setDispensePrescription(null); }}>
        <DialogContent className="sm:max-w-md bg-white border border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900">
              Dispense Medicines
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              Select which medicines from Dr. {dispensePrescription?.doctor.name}'s prescription are being dispensed for <strong>{dispensePrescription?.patient.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {dispensePrescription?.medicines.map((med: any) => (
              <label
                key={med.id}
                htmlFor={med.id}
                className="flex items-start space-x-3 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  id={med.id}
                  checked={selectedMedicineIds.includes(med.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedMedicineIds([...selectedMedicineIds, med.id]);
                    } else {
                      setSelectedMedicineIds(selectedMedicineIds.filter(id => id !== med.id));
                    }
                  }}
                  className="mt-1 w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                />
                <div className="flex-1">
                  <span className="font-medium text-slate-800 text-sm">{med.medicineName || med.name}</span>
                  <span className="text-xs text-slate-500 block">
                    Dosage: {med.dosage} | Duration: {med.duration} Days | {med.timing}
                  </span>
                  {med.notes && <span className="text-xs text-slate-400 block italic">Notes: {med.notes}</span>}
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end space-x-2 border-t border-slate-100 pt-4">
            <Button
              variant="outline"
              onClick={() => setDispensePrescription(null)}
              className="h-9 text-xs border-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDispenseSubmit}
              className="h-9 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Confirm Dispense
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
