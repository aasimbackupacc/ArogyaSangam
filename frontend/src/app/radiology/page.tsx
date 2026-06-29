'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { CheckCircle, Clock, Activity, Download, Eye, Upload } from 'lucide-react';

export default function RadiologyDashboard() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Upload state
  const [uploadPrescription, setUploadPrescription] = useState<any | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('http://localhost:3001/radiology/prescriptions', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      } else {
        // Backend not implemented yet
        setPrescriptions([]);
      }
    } catch (error) {
      toast.error('Failed to load radiology scans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleUploadSubmit = async () => {
    if (!uploadPrescription || !file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`http://localhost:3001/radiology/prescriptions/${uploadPrescription.id}/report`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (res.ok) {
        toast.success('Scan report uploaded successfully');
        setUploadPrescription(null);
        setFile(null);
        fetchPrescriptions();
      } else {
        toast.error('Failed to upload scan report');
      }
    } catch (error) {
      toast.error('Network error during upload');
    } finally {
      setUploading(false);
    }
  };

  const downloadPdf = async (prescriptionId: string, prescriptionNum: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/radiology/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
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
      const res = await fetch(`http://localhost:3001/radiology/prescriptions/${prescriptionId}/pdf?t=${Date.now()}`, {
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
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">Radiology Queue</h1>
          <p className="text-slate-500">View and process patient radiology scans (X-Ray, MRI, etc)</p>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700">Date</TableHead>
              <TableHead className="font-semibold text-slate-700">Patient</TableHead>
              <TableHead className="font-semibold text-slate-700">Doctor</TableHead>
              <TableHead className="font-semibold text-slate-700">Scans Count</TableHead>
              <TableHead className="font-semibold text-slate-700">Report Status</TableHead>
              <TableHead className="text-right font-semibold text-slate-700">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : prescriptions.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-500">No scans found.</TableCell></TableRow>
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
                      {p.tests.length} Scans
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {p.labReports && p.labReports.length > 0 ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200">
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Report Uploaded
                      </Badge>
                    ) : (
                      <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                        <Clock className="w-3.5 h-3.5 mr-1" /> Pending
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

                    <Button 
                      size="sm" 
                      onClick={() => {
                        setUploadPrescription(p);
                        setFile(null);
                      }} 
                      className="h-8 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs"
                    >
                      <Upload className="w-3.5 h-3.5 mr-1" /> Upload Scan
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!uploadPrescription} onOpenChange={(open) => { if (!open) setUploadPrescription(null); }}>
        <DialogContent className="sm:max-w-md bg-white border border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900">
              Upload Scan Report
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              Upload the radiology scan report for patient <strong>{uploadPrescription?.patient.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors">
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="scan-file-upload"
              />
              <label htmlFor="scan-file-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-2">
                <div className="h-10 w-10 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shadow-inner">
                  <Activity className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-sm font-semibold text-slate-700 text-center px-4">
                  {file ? file.name : "Click to select a file"}
                </div>
                <div className="text-xs text-slate-400">
                  Supports PDF, PNG, JPG (Max 10MB)
                </div>
              </label>
            </div>
          </div>
          <div className="flex justify-end space-x-2 border-t border-slate-100 pt-4">
            <Button
              variant="outline"
              onClick={() => { setUploadPrescription(null); setFile(null); }}
              className="h-9 text-xs border-slate-200"
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadSubmit}
              className="h-9 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={!file || uploading}
            >
              {uploading ? 'Uploading...' : 'Confirm Upload'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
