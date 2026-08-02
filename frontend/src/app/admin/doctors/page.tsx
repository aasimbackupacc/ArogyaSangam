'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { User, Stethoscope, MapPin, ShieldCheck, UploadCloud, Camera } from 'lucide-react';

export default function ManageDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', phone: '', dob: '', gender: 'MALE',
    qualification: '', specialization: '', clinicName: '',
    addressLine1: '', addressLine2: '', state: '', district: '', postalCode: '', country: 'India',
    signatureUrl: '', profileImage: ''
  });

  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/doctors', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setDoctors(await res.json());
      }
    } catch (e) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'profileImage' | 'signatureUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/doctors', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success('Doctor created successfully');
        setIsOpen(false);
        setFormData({ 
          name: '', phone: '', dob: '', gender: 'MALE',
          qualification: '', specialization: '', clinicName: '',
          addressLine1: '', addressLine2: '', state: '', district: '', postalCode: '', country: 'India',
          signatureUrl: '', profileImage: ''
        });
        fetchDoctors();
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to create doctor');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/doctors/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      if (res.ok) {
        toast.success('Status updated');
        fetchDoctors();
      }
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Manage Doctors</h1>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger render={<Button />}>
            Add Doctor
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold mb-4">Add New Doctor</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-8">
              
              {/* Profile Picture */}
              <div className="bg-white rounded-xl border p-6 space-y-6">
                <div className="flex items-center gap-2 border-b pb-4">
                  <Camera className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-800">Profile Picture</h3>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Upload Profile Picture</Label>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileUpload(e, 'profileImage')} 
                      className="cursor-pointer" 
                    />
                    {formData.profileImage && (
                      <img src={formData.profileImage} alt="Profile Preview" className="h-12 w-12 object-cover rounded-full border shadow-sm" />
                    )}
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div className="bg-white rounded-xl border p-6 space-y-6">
                <div className="flex items-center gap-2 border-b pb-4">
                  <User className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-800">Personal Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Full Name</Label>
                    <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Dr. John Smith" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Phone Number</Label>
                    <div className="flex gap-2">
                      <Input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="10-digit number" className="h-11 flex-1" />
                      <Button type="button" variant="outline" className="h-11 text-primary border-primary">Verify</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Date of Birth</Label>
                    <Input type="date" required value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Gender</Label>
                    <select required value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div className="bg-white rounded-xl border p-6 space-y-6">
                <div className="flex items-center gap-2 border-b pb-4">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-800">Professional Information</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Specialization</Label>
                    <Input required value={formData.specialization} onChange={e => setFormData({...formData, specialization: e.target.value})} placeholder="e.g. Cardiologist" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Qualification</Label>
                    <Input required value={formData.qualification} onChange={e => setFormData({...formData, qualification: e.target.value})} placeholder="e.g. MBBS, MD" className="h-11" />
                  </div>
                  <div className="space-y-2 md:col-span-2 hidden">
                    {/* Hidden clinic name field to keep compatibility with existing mandatory field on backend if needed, or we can just leave it. */}
                    <Label>Clinic Name</Label>
                    <Input value={formData.clinicName} onChange={e => setFormData({...formData, clinicName: e.target.value})} />
                  </div>
                </div>
              </div>

              {/* Address Details */}
              <div className="bg-white rounded-xl border p-6 space-y-6">
                <div className="flex items-center gap-2 border-b pb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-800">Address Details</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Address Line 1</Label>
                    <Input value={formData.addressLine1} onChange={e => setFormData({...formData, addressLine1: e.target.value})} placeholder="Street address, P.O. box, apartment, suite" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Address Line 2</Label>
                    <Input value={formData.addressLine2} onChange={e => setFormData({...formData, addressLine2: e.target.value})} placeholder="Apartment, suite, unit, building, floor, etc." className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">State</Label>
                    <Input value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} placeholder="Enter state" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">District</Label>
                    <Input value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} placeholder="Enter district" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Pincode / Postal Code</Label>
                    <Input value={formData.postalCode} onChange={e => setFormData({...formData, postalCode: e.target.value})} placeholder="Enter pincode" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">Country</Label>
                    <Input value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} placeholder="India" className="h-11" />
                  </div>
                </div>
              </div>

              {/* Digital Signature */}
              <div className="bg-white rounded-xl border p-6 space-y-6">
                <div className="flex items-center gap-2 border-b pb-4">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-slate-800">Digital Signature</h3>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-slate-700">Digital Signature</Label>
                  <div className="flex items-center gap-4">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => handleFileUpload(e, 'signatureUrl')} 
                      className="cursor-pointer" 
                    />
                    {formData.signatureUrl && (
                      <img src={formData.signatureUrl} alt="Signature Preview" className="h-12 border bg-white shadow-sm" />
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <Button type="submit" size="lg" className="px-8 h-12 text-base shadow-md">Save Doctor</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Specialization</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {doctors.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center">No doctors found.</TableCell></TableRow>
            ) : (
              doctors.map((doctor: any) => (
                <TableRow key={doctor.id}>
                  <TableCell className="font-medium">{doctor.name}</TableCell>
                  <TableCell>{doctor.phone}</TableCell>
                  <TableCell>{doctor.specialization}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${doctor.user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {doctor.user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => toggleStatus(doctor.id, doctor.user.isActive)}
                    >
                      {doctor.user.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
