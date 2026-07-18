'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Building2, Users, Stethoscope, Trash2, Ban } from 'lucide-react';

export default function SuperAdminDashboard() {
  const [hospitals, setHospitals] = useState([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Subscription State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [editData, setEditData] = useState({ plan: '', status: '' });

  // Delete User State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);

  // Delete Hospital State
  const [isDeleteHospitalOpen, setIsDeleteHospitalOpen] = useState(false);
  const [hospitalToDelete, setHospitalToDelete] = useState<any>(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [hospitalsRes, usersRes] = await Promise.all([
        fetch('/api/superadmin/hospitals', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/superadmin/users', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (hospitalsRes.ok) setHospitals(await hospitalsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (e) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
      const res = await fetch(`/api/superadmin/hospitals/${selectedHospital.id}/subscription`, {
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
        fetchData();
      } else {
        toast.error('Failed to update subscription');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const confirmDelete = (user: any) => {
    setUserToDelete(user);
    setIsDeleteOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${userToDelete.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success(`${userToDelete.role} permanently deleted`);
        setIsDeleteOpen(false);
        fetchData();
      } else {
        toast.error('Failed to delete user');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const confirmDeleteHospital = (hospital: any) => {
    setHospitalToDelete(hospital);
    setIsDeleteHospitalOpen(true);
  };

  const handleDeleteHospital = async () => {
    if (!hospitalToDelete) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/hospitals/${hospitalToDelete.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success(`Hospital permanently deleted`);
        setIsDeleteHospitalOpen(false);
        fetchData();
      } else {
        toast.error('Failed to delete hospital');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  if (loading) return <div>Loading...</div>;

  const totalHospitals = hospitals.length;
  const totalDoctors = hospitals.reduce((acc, h: any) => acc + h._count.doctors, 0);
  const totalPatients = hospitals.reduce((acc, h: any) => acc + h._count.patients, 0);

  // Group users by role
  const roles = ['ADMIN', 'DOCTOR', 'PATIENT', 'PHARMACY', 'LABORATORY', 'RADIOLOGY'];
  const usersByRole = roles.reduce((acc: any, role) => {
    acc[role] = users.filter(u => u.role === role);
    return acc;
  }, {});

  const renderUsersTable = (roleKey: string) => {
    const roleUsers = usersByRole[roleKey] || [];
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Phone / ID</TableHead>
            <TableHead>Tenant / Hospital</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Registered</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roleUsers.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">No users found for this role.</TableCell>
            </TableRow>
          )}
          {roleUsers.map((u: any) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">{u.name || 'N/A'}</TableCell>
              <TableCell>{u.phone}</TableCell>
              <TableCell>{u.tenant?.name || 'Platform'}</TableCell>
              <TableCell>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {u.isActive ? 'Active' : 'Inactive'}
                </span>
              </TableCell>
              <TableCell>{format(new Date(u.createdAt), 'MMM dd, yyyy')}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => confirmDelete(u)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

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

      <Tabs defaultValue="clinics" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="clinics">Clinics & Subscriptions</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
        </TabsList>
        
        <TabsContent value="clinics" className="mt-6">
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
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEdit(h)}>Edit Plan</Button>
                          <Button variant="ghost" size="sm" onClick={() => confirmDeleteHospital(h)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="ADMIN" className="w-full">
                <TabsList className="mb-4 flex flex-wrap h-auto gap-2">
                  <TabsTrigger value="ADMIN">Hospital Admins</TabsTrigger>
                  <TabsTrigger value="DOCTOR">Doctors</TabsTrigger>
                  <TabsTrigger value="PATIENT">Patients</TabsTrigger>
                  <TabsTrigger value="PHARMACY">Pharmacies</TabsTrigger>
                  <TabsTrigger value="LABORATORY">Laboratories</TabsTrigger>
                  <TabsTrigger value="RADIOLOGY">Radiologies</TabsTrigger>
                </TabsList>
                
                {roles.map(role => (
                  <TabsContent key={role} value={role}>
                    {renderUsersTable(role)}
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Subscription Edit Dialog */}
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

      {/* Delete User Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2"><Trash2 className="w-5 h-5" /> Permanent Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete {userToDelete?.name || 'this user'}? 
              This action cannot be undone. All of their associated data (appointments, history) will be completely erased.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteUser}>Yes, Delete Everything</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Hospital Dialog */}
      <Dialog open={isDeleteHospitalOpen} onOpenChange={setIsDeleteHospitalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2"><Trash2 className="w-5 h-5" /> Permanent Clinic Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete the clinic <strong>{hospitalToDelete?.name}</strong>? 
              This action is extremely destructive. Every single doctor, patient, appointment, and record associated with this clinic will be permanently erased.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteHospitalOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteHospital}>Yes, Wipe Clinic entirely</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
