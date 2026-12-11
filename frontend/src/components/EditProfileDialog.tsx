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
  const [completionPercentage, setCompletionPercentage] = useState<number | null>(null);
  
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
  const [experience, setExperience] = useState('');
  const [consultationFees, setConsultationFees] = useState('');
  const [schedule, setSchedule] = useState('');
  const [availability, setAvailability] = useState('');
  const [abdmApaarId, setAbdmApaarId] = useState('');
  const [abhaLinkedConsultation, setAbhaLinkedConsultation] = useState(false);
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [address, setAddress] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);
  
  // Also refetch if dialog is opened just to ensure fresh data
  useEffect(() => {
    if (isOpen) {
      fetchProfile();
    }
  }, [isOpen]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/profile', {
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
          setExperience(data.experience?.toString() || '');
          setConsultationFees(data.consultationFees?.toString() || '');
          setSchedule(data.schedule || '');
          setAvailability(data.availability || '');
          setAbdmApaarId(data.abdmApaarId || '');
          setAbhaLinkedConsultation(data.abhaLinkedConsultation || false);
          
          const fields = [data.name, data.phone, data.specialization, data.qualification, data.registrationNumber, data.signatureUrl, data.experience, data.consultationFees, data.schedule, data.availability, data.abdmApaarId];
          const completed = fields.filter(f => f !== null && f !== undefined && f !== '').length;
          setCompletionPercentage(Math.round((completed / fields.length) * 100));
        } else if (data.role === 'PATIENT') {
          if (data.dob) setDob(new Date(data.dob).toISOString().split('T')[0]);
          setGender(data.gender || '');
          setBloodGroup(data.bloodGroup || '');
          
          const fields = [data.name, data.phone, data.dob, data.gender, data.bloodGroup];
          const completed = fields.filter(f => f !== null && f !== undefined && f !== '').length;
          setCompletionPercentage(Math.round((completed / fields.length) * 100));
        } else if (data.role === 'PHARMACY' || data.role === 'LABORATORY') {
          setAddress(data.address || '');
          setLicenseNumber(data.licenseNumber || '');
          setOwnerName(data.ownerName || '');
          
          const fields = [data.name, data.phone, data.address, data.licenseNumber, data.ownerName];
          const completed = fields.filter(f => f !== null && f !== undefined && f !== '').length;
          setCompletionPercentage(Math.round((completed / fields.length) * 100));
        } else {
          setCompletionPercentage(100); // Admins/Receptionists etc.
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
      const res = await fetch('/api/auth/profile/send-otp', {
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
      payload.experience = experience ? parseInt(experience) : null;
      payload.consultationFees = consultationFees ? parseFloat(consultationFees) : null;
      payload.schedule = schedule;
      payload.availability = availability;
      payload.abdmApaarId = abdmApaarId;
      payload.abhaLinkedConsultation = abhaLinkedConsultation;
    } else if (profile.role === 'PATIENT') {
        payload.dob = dob;
        payload.gender = gender;
        payload.bloodGroup = bloodGroup;
      } else if (profile?.role === 'PHARMACY' || profile?.role === 'LABORATORY') {
        payload.address = address;
        payload.licenseNumber = licenseNumber;
        payload.ownerName = ownerName;
      }

      const res = await fetch('/api/auth/profile', {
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
        fetchProfile(); // Refetch to update percentage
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
      <DialogTrigger className="flex w-full items-center justify-between rounded-2xl px-3 py-3 text-slate-700 bg-white/40 backdrop-blur-xl border border-white/80 shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] transition-all duration-300 hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] hover:bg-white/60 hover:border-white group outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 relative overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute -right-4 -top-4 w-16 h-16 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
        <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all duration-500"></div>
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex items-center justify-center p-2.5 rounded-xl bg-gradient-to-br from-indigo-50/80 to-white border border-indigo-100/50 shadow-sm group-hover:shadow group-hover:from-indigo-100/80 transition-all duration-300">
            <User className="h-5 w-5 text-indigo-600/80 group-hover:text-indigo-700 transition-colors" />
          </div>
          <div className="flex flex-col items-start">
            <span className="font-semibold text-sm text-slate-800 tracking-tight">Profile Settings</span>
            <span className="text-[10px] text-slate-500 font-medium tracking-widest uppercase mt-0.5">Manage Details</span>
          </div>
        </div>
        {completionPercentage !== null && (
          <div className="flex flex-col items-end relative z-10">
            <div className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-md transition-all duration-300 ${completionPercentage === 100 ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 group-hover:bg-emerald-500/15' : 'bg-amber-500/10 text-amber-700 border-amber-500/20 group-hover:bg-amber-500/15'}`}>
              {completionPercentage}%
            </div>
          </div>
        )}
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
              <div className="flex flex-wrap sm:flex-nowrap gap-2">
                <Input className="flex-1 min-w-0" value={phone} onChange={e => {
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Experience (Years)</Label>
                      <Input type="number" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 10" />
                    </div>
                    <div className="space-y-2">
                      <Label>Consultation Fees (₹)</Label>
                      <Input type="number" value={consultationFees} onChange={(e) => setConsultationFees(e.target.value)} placeholder="e.g. 500" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Schedule</Label>
                      <Input value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="e.g. Mon-Fri, 9AM-5PM" />
                    </div>
                    <div className="space-y-2">
                      <Label>Availability</Label>
                      <Select value={availability} onValueChange={(val) => setAvailability(val || '')}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Online">Online</SelectItem>
                          <SelectItem value="In-Person">In-Person</SelectItem>
                          <SelectItem value="Both">Both</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>ABDM Apaar ID</Label>
                    <Input value={abdmApaarId} onChange={(e) => setAbdmApaarId(e.target.value)} placeholder="Enter Apaar ID" />
                  </div>
                  <div className="flex items-center space-x-2 pt-2 pb-2">
                    <input 
                      type="checkbox" 
                      id="abha-support" 
                      checked={abhaLinkedConsultation}
                      onChange={(e) => setAbhaLinkedConsultation(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                    />
                    <Label htmlFor="abha-support" className="font-medium cursor-pointer">
                      ABHA Linked Consultation Support
                    </Label>
                  </div>
                </>
              )}

            {profile.role === 'PATIENT' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
