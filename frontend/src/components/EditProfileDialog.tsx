'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { User, CheckCircle2 } from 'lucide-react';

export function EditProfileDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  
  // OTP State
  const [originalPhone, setOriginalPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  
  // Role specific state
  const [specialization, setSpecialization] = useState('');
  const [qualification, setQualification] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setName(data.name || '');
        setPhone(data.phone || '');
        setOriginalPhone(data.phone || '');
        
        // Populate role-specific fields
        if (data.role === 'DOCTOR') {
          setSpecialization(data.specialization || '');
          setQualification(data.qualification || '');
          setRegistrationNumber(data.registrationNumber || '');
          setSignatureUrl(data.signatureUrl || '');
        } else if (data.role === 'PATIENT') {
          if (data.dob) setDob(new Date(data.dob).toISOString().split('T')[0]);
          setGender(data.gender || '');
          setBloodGroup(data.bloodGroup || '');
        } else if (data.role === 'PHARMACY' || data.role === 'LABORATORY') {
          setAddress(data.address || '');
          setLicenseNumber(data.licenseNumber || '');
          setOwnerName(data.ownerName || '');
        }
      } else {
        const err = await res.json();
        toast.error(err.message || 'Failed to load profile');
        setProfile({ name: 'Error', phone: 'Error', role: 'ERROR' }); // Prevent infinite loading
      }
    } catch (e) {
      toast.error('Network error');
      setProfile({ name: 'Error', phone: 'Error', role: 'ERROR' });
    }
  };

  const handleSendOtp = async () => {
    if (phone.length < 10) return toast.error('Enter a valid phone number');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/auth/profile/send-otp', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ newPhone: phone })
      });
      if (res.ok) {
        setOtpSent(true);
        toast.success('OTP sent to new phone number (Use: 123456)');
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to send OTP');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleSave = async () => {
    if (phone !== originalPhone && !otp) {
      return toast.error('Please enter the OTP to verify your new phone number');
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const payload: any = { name, phone, otp };

      if (profile.role === 'DOCTOR') {
      payload.specialization = specialization;
      payload.qualification = qualification;
      payload.registrationNumber = registrationNumber;
      payload.signatureUrl = signatureUrl;
    } else if (profile.role === 'PATIENT') {
        payload.dob = dob;
        payload.gender = gender;
        payload.bloodGroup = bloodGroup;
      } else if (profile?.role === 'PHARMACY' || profile?.role === 'LABORATORY') {
        payload.address = address;
        payload.licenseNumber = licenseNumber;
        payload.ownerName = ownerName;
      }

      const res = await fetch('http://localhost:3001/auth/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        toast.success('Profile updated successfully!');
        const updatedRes = await res.json();
        // Update local storage user details if name/phone changed
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userObj = JSON.parse(userStr);
          userObj.name = updatedRes.user.name;
          userObj.phone = updatedRes.user.phone;
          localStorage.setItem('user', JSON.stringify(userObj));
        }
        setIsOpen(false);
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to update profile');
      }
    } catch (e) {
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-900 group">
        <User className="h-5 w-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
        <span className="font-medium">Edit Profile</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        
        {!profile ? (
          <div className="py-8 text-center text-slate-500">Loading...</div>
        ) : (
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            
            <div className="space-y-2">
              <Label>Phone Number (Login ID)</Label>
              <div className="flex gap-2">
                <Input value={phone} onChange={e => {
                  setPhone(e.target.value);
                  setOtpSent(false);
                  setOtp('');
                }} />
                {phone !== originalPhone && !otpSent && (
                  <Button type="button" onClick={handleSendOtp} variant="secondary">
                    Verify
                  </Button>
                )}
                {phone !== originalPhone && otpSent && (
                  <div className="flex items-center text-green-600 text-sm font-medium px-2">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Sent
                  </div>
                )}
              </div>
            </div>

            {otpSent && phone !== originalPhone && (
              <div className="space-y-2 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                <Label className="text-indigo-900">Enter OTP (Sent to {phone})</Label>
                <Input value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" className="bg-white" />
              </div>
            )}

            {profile.role === 'DOCTOR' && (
              <>
                  <div className="space-y-2">
                    <Label>Specialization</Label>
                    <Input value={specialization} onChange={(e) => setSpecialization(e.target.value)} placeholder="Cardiologist" />
                  </div>
                  <div className="space-y-2">
                    <Label>Qualification</Label>
                    <Input value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="MBBS, MD" />
                  </div>
                  <div className="space-y-2">
                    <Label>Registration Number</Label>
                    <Input value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="e.g. MMC-12345" />
                  </div>
                  <div className="space-y-2">
                    <Label>Digital Signature</Label>
                    <div className="flex flex-col gap-2">
                      <Input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setSignatureUrl(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }} 
                      />
                      {signatureUrl && (
                        <div className="mt-2 border rounded-md p-2 bg-slate-50 flex items-center justify-center">
                          <img src={signatureUrl} alt="Signature Preview" className="h-12 object-contain" />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

            {profile.role === 'PATIENT' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input type="date" value={dob} onChange={e => setDob(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={gender} onValueChange={(val) => setGender(val || '')}>
                      <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MALE">Male</SelectItem>
                        <SelectItem value="FEMALE">Female</SelectItem>
                        <SelectItem value="OTHER">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={bloodGroup} onValueChange={(val) => setBloodGroup(val || '')}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A_POSITIVE">A+</SelectItem>
                      <SelectItem value="O_POSITIVE">O+</SelectItem>
                      <SelectItem value="B_POSITIVE">B+</SelectItem>
                      <SelectItem value="AB_POSITIVE">AB+</SelectItem>
                      <SelectItem value="A_NEGATIVE">A-</SelectItem>
                      <SelectItem value="O_NEGATIVE">O-</SelectItem>
                      <SelectItem value="B_NEGATIVE">B-</SelectItem>
                      <SelectItem value="AB_NEGATIVE">AB-</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {(profile.role === 'PHARMACY' || profile.role === 'LABORATORY') && (
              <>
                <div className="space-y-2">
                  <Label>Owner Name</Label>
                  <Input value={ownerName} onChange={e => setOwnerName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>License Number</Label>
                  <Input value={licenseNumber} onChange={e => setLicenseNumber(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input value={address} onChange={e => setAddress(e.target.value)} />
                </div>
              </>
            )}

            <Button onClick={handleSave} disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 mt-4">
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
