'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Building2, Users, Stethoscope } from 'lucide-react';

export default function SuperAdminDashboard() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Subscription State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [editData, setEditData] = useState({ plan: '', status: '' });

  const fetchHospitals = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/superadmin/hospitals', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setHospitals(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load hospitals data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const openEdit = (hospital: any) => {
    setSelectedHospital(hospital);
    setEditData({ plan: hospital.subscriptionPlan, status: hospital.subscriptionStatus });
    setIsEditOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/superadmin/hospitals/${selectedHospital.id}/subscription`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(editData)
      });
      if (res.ok) {
        toast.success('Subscription updated');
        setIsEditOpen(false);
        fetchHospitals();
      } else {
        toast.error('Failed to update subscription');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  if (loading) return <div>Loading...</div>;

  const totalHospitals = hospitals.length;
  const totalDoctors = hospitals.reduce((acc, h: any) => acc + h._count.doctors, 0);
  const totalPatients = hospitals.reduce((acc, h: any) => acc + h._count.patients, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Platform Overview</h1>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Registered Clinics</CardTitle>
            <Building2 className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{totalHospitals}</div></CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Active Doctors</CardTitle>
            <Stethoscope className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{totalDoctors}</div></CardContent>
        </Card>
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Platform Patients</CardTitle>
            <Users className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{totalPatients}</div></CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Clinics & Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Clinic Name</TableHead>
                <TableHead>Registered On</TableHead>
                <TableHead>Doctors</TableHead>
                <TableHead>Patients</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hospitals.map((h: any) => (
                <TableRow key={h.id}>
                  <TableCell className="font-medium">{h.name}</TableCell>
                  <TableCell>{format(new Date(h.createdAt), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>{h._count.doctors}</TableCell>
                  <TableCell>{h._count.patients}</TableCell>
                  <TableCell>
                    <span className="px-2 py-1 bg-slate-100 text-slate-800 rounded-md text-xs font-semibold">
                      {h.subscriptionPlan}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      h.subscriptionStatus === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                      h.subscriptionStatus === 'PAST_DUE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {h.subscriptionStatus}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => openEdit(h)}>Edit Plan</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Subscription: {selectedHospital?.name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label>Subscription Plan</Label>
              <Select value={editData.plan} onValueChange={v => setEditData({...editData, plan: v || ''})}>
                <SelectTrigger><SelectValue placeholder="Select plan" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FREE">Free</SelectItem>
                  <SelectItem value="BASIC">Basic</SelectItem>
                  <SelectItem value="PREMIUM">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subscription Status</Label>
              <Select value={editData.status} onValueChange={v => setEditData({...editData, status: v || ''})}>
                <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="PAST_DUE">Past Due</SelectItem>
                  <SelectItem value="CANCELED">Canceled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
