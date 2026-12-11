'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  User, CheckCircle2, Upload, Trash2, ArrowLeft, Loader2,
  Stethoscope, Clock, DollarSign, Shield, MapPin, Check
} from 'lucide-react';
import { INDIA_STATES_AND_DISTRICTS } from '@/lib/india-data';
import { SearchableSelect } from '@/components/ui/searchable-select';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '@/lib/crop-image';

export default function DoctorProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  // Basic fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [profileImage, setProfileImage] = useState('');

  // Doctor-specific fields
  const [specialization, setSpecialization] = useState('');
  const [qualification, setQualification] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');

  // Address State
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');

  // Dynamic Cities State with Pincodes
  const [citiesList, setCitiesList] = useState<Array<{ name: string; pincode: string }>>([]);
  const [fetchingCities, setFetchingCities] = useState(false);

  // OTP State
  const [originalPhone, setOriginalPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  // Calculated Age
  const [age, setAge] = useState<number | null>(null);

  // Cropper State
  const [cropImageSrc, setCropImageSrc] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [cropType, setCropType] = useState<'profile' | 'signature'>('profile');

  // Save result popup
  const [saveResult, setSaveResult] = useState<{ open: boolean; success: boolean; message: string }>({
    open: false, success: false, message: ''
  });

  useEffect(() => { fetchProfile(); }, []);

  // Dynamically load cities whenever district changes
  useEffect(() => {
    if (district) {
      fetchCitiesForDistrict(district);
    } else {
      setCitiesList([]);
    }
  }, [district]);

  const fetchCitiesForDistrict = async (districtName: string) => {
    try {
      setFetchingCities(true);
      const res = await fetch(`/api/auth/cities?district=${encodeURIComponent(districtName)}`);
      if (res.ok) {
        const data = await res.json();
        setCitiesList(data || []);
      } else {
        setCitiesList([]);
      }
    } catch (e) {
      console.error('Error fetching cities:', e);
      setCitiesList([]);
    } finally {
      setFetchingCities(false);
    }
  };

  useEffect(() => {
    if (dob) {
      const birthDate = new Date(dob);
      if (!isNaN(birthDate.getTime())) {
        const today = new Date();
        let a = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) a--;
        setAge(a >= 0 ? a : 0);
      } else setAge(null);
    } else setAge(null);
  }, [dob]);

  const fetchProfile = async () => {
    try {
      setFetching(true);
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
        if (data.dob) setDob(new Date(data.dob).toISOString().split('T')[0]);
        setGender(data.gender || '');
        setProfileImage(data.profileImage || '');
        setSpecialization(data.specialization || '');
        setQualification(data.qualification || '');
        setSignatureUrl(data.signatureUrl || '');

        // Address parts
        setAddressLine1(data.addressLine1 || '');
        setAddressLine2(data.addressLine2 || '');
        setState(data.state || '');
        
        const loadedDistrict = data.district || '';
        setDistrict(loadedDistrict);
        
        const loadedCity = data.city || '';
        if (loadedDistrict) {
          const citiesRes = await fetch(`/api/auth/cities?district=${encodeURIComponent(loadedDistrict)}`);
          if (citiesRes.ok) {
            const list = await citiesRes.json();
            setCitiesList(list || []);
            
            const cityNames = list.map((c: any) => c.name);
            if (loadedCity && cityNames.includes(loadedCity)) {
              setSelectedCity(loadedCity);
              setCustomCity('');
            } else if (loadedCity) {
              setSelectedCity('Other');
              setCustomCity(loadedCity);
            } else {
              setSelectedCity('');
              setCustomCity('');
            }
          }
        } else {
          setSelectedCity('');
          setCustomCity('');
        }

        setPostalCode(data.postalCode || '');
        setCountry(data.country || 'India');
      } else {
        toast.error('Failed to load profile');
      }
    } catch {
      toast.error('Network error loading profile');
    } finally {
      setFetching(false);
    }
  };

  const handleSendOtp = async () => {
    if (phone.length < 10) return toast.error('Enter a valid phone number');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/profile/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ newPhone: phone })
      });
      if (res.ok) { setOtpSent(true); toast.success('OTP sent! Use: 123456'); }
      else { const e = await res.json(); toast.error(e.message || 'Failed to send OTP'); }
    } catch { toast.error('Network error'); }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropType('profile');
    const reader = new FileReader();
    reader.onloadend = () => {
      setCropImageSrc(reader.result as string);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropType('signature');
    const reader = new FileReader();
    reader.onloadend = () => {
      setCropImageSrc(reader.result as string);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleConfirmCrop = async () => {
    if (!cropImageSrc || !croppedAreaPixels) return;
    try {
      setLoading(true);
      const croppedBase64 = await getCroppedImg(cropImageSrc, croppedAreaPixels);
      if (cropType === 'profile') {
        setProfileImage(croppedBase64);
      } else {
        setSignatureUrl(croppedBase64);
      }
      setShowCropModal(false);
      setCropImageSrc('');
      toast.success('Image updated!');
    } catch { toast.error('Failed to crop image'); }
    finally { setLoading(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone !== originalPhone && !otp) {
      return toast.error('Please verify your new phone number with OTP');
    }

    const finalCity = selectedCity === 'Other' ? customCity : selectedCity;
    if (!finalCity && district) {
      return toast.error('Please select or specify your city');
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name,
          phone,
          otp: phone !== originalPhone ? otp : undefined,
          dob: dob || null,
          gender: gender || null,
          profileImage: profileImage || null,
          specialization: specialization || null,
          qualification: qualification || null,
          signatureUrl: signatureUrl || null,
          addressLine1: addressLine1 || null,
          addressLine2: addressLine2 || null,
          city: finalCity || null,
          district: district || null,
          state: state || null,
          postalCode: postalCode || null,
          country: country || 'India',
        })
      });

      if (res.ok) {
        const updated = await res.json();
        // Update stored user
        const stored = localStorage.getItem('user');
        if (stored) {
          const userObj = JSON.parse(stored);
          localStorage.setItem('user', JSON.stringify({ ...userObj, ...updated }));
        }
        setOriginalPhone(phone);
        setOtpSent(false);
        setOtp('');
        setSaveResult({
          open: true,
          success: true,
          message: 'Your doctor profile has been updated successfully.'
        });
      } else {
        const err = await res.json();
        setSaveResult({
          open: true,
          success: false,
          message: err.message || 'Failed to update profile.'
        });
      }
    } catch {
      setSaveResult({
        open: true,
        success: false,
        message: 'A network error occurred while updating your profile.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (!name) return 'DR';
    return name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();
  };

  if (fetching) {
    return (
      <div className="flex h-64 items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading profile settings…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/doctor')}
          className="rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-slate-600 dark:text-slate-300 h-9"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Doctor Profile Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Manage your clinical credentials, signatures, and contact details</p>
        </div>
      </div>

      {/* Profile Photo Card */}
      <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-[#0b1121]">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            {/* Avatar */}
            <div className="relative shrink-0">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="h-24 w-24 rounded-full object-cover border-4 border-emerald-500/20 shadow-md ring-2 ring-emerald-500/30" />
              ) : (
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold shadow-md border-4 border-white/20">
                  {getInitials()}
                </div>
              )}
              {profileImage && (
                <button
                  type="button"
                  onClick={() => setProfileImage('')}
                  className="absolute -top-1 -right-1 h-7 w-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">{name || 'Doctor'}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{specialization || 'Clinical Specialist'}</p>
              {age !== null && (
                <span className="inline-block text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-full mt-2">
                  {age} years old
                </span>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                <label htmlFor="doctor-photo-upload">
                  <div className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer transition-colors shadow-sm shadow-emerald-600/20">
                    <Upload className="h-3.5 w-3.5" />
                    {profileImage ? 'Change Photo' : 'Upload Photo'}
                  </div>
                  <input id="doctor-photo-upload" type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Information */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-[#0b1121]">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-6 rounded-t-2xl">
            <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-500" /> Personal Identity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Full Doctor Name</Label>
                <Input 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Dr. Full Name" 
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500" 
                  required 
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Registered Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    value={phone}
                    onChange={e => { setPhone(e.target.value); setOtpSent(false); setOtp(''); }}
                    placeholder="10-digit number"
                    className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500 flex-1"
                  />
                  {phone !== originalPhone && !otpSent && (
                    <Button 
                      type="button" 
                      onClick={handleSendOtp} 
                      variant="outline" 
                      className="rounded-xl border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 shrink-0 text-xs"
                    >
                      Verify
                    </Button>
                  )}
                  {phone !== originalPhone && otpSent && (
                    <div className="flex items-center text-emerald-600 dark:text-emerald-400 text-xs font-semibold px-2 shrink-0">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> OTP Sent
                    </div>
                  )}
                </div>
              </div>
            </div>

            {otpSent && phone !== originalPhone && (
              <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4">
                <Label className="text-emerald-800 dark:text-emerald-300 font-semibold text-xs">Enter OTP sent to {phone}</Label>
                <Input 
                  value={otp} 
                  onChange={e => setOtp(e.target.value)} 
                  placeholder="123456" 
                  className="mt-2 rounded-xl border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 dark:text-white h-10 text-xs sm:text-sm" 
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Date of Birth</Label>
                <div className="flex gap-2 items-center">
                  <Input 
                    type="date" 
                    value={dob} 
                    onChange={e => setDob(e.target.value)} 
                    className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500 flex-1" 
                  />
                  {age !== null && (
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 rounded-xl font-semibold whitespace-nowrap">
                      {age} yrs
                    </span>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Gender</Label>
                <Select value={gender} onValueChange={v => setGender(v || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-[#0b1121] dark:border-slate-800">
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professional Information */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-[#0b1121]">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-6 rounded-t-2xl">
            <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-500" /> Clinical Specialization
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Department / Specialization</Label>
                <Input 
                  value={specialization} 
                  onChange={e => setSpecialization(e.target.value)} 
                  placeholder="e.g. Cardiologist, General Physician" 
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500" 
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Degrees & Qualifications</Label>
                <Input 
                  value={qualification} 
                  onChange={e => setQualification(e.target.value)} 
                  placeholder="e.g. MBBS, MD, DNB" 
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500" 
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Card */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-[#0b1121]">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-6 rounded-t-2xl">
            <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-500" /> Clinic / Residence Address
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">Address Line 1</Label>
                <Input 
                  value={addressLine1} 
                  onChange={e => setAddressLine1(e.target.value)} 
                  placeholder="Street address, building, clinic suite"
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">Address Line 2 (Optional)</Label>
                <Input 
                  value={addressLine2} 
                  onChange={e => setAddressLine2(e.target.value)} 
                  placeholder="Floor, Landmark, Area"
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">State</Label>
                <SearchableSelect
                  options={Object.keys(INDIA_STATES_AND_DISTRICTS)}
                  value={state}
                  onChange={(val) => {
                    setState(val);
                    setDistrict('');
                    setSelectedCity('');
                    setCustomCity('');
                  }}
                  placeholder="Select State"
                  searchPlaceholder="Search State..."
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">District</Label>
                <SearchableSelect
                  options={state ? (INDIA_STATES_AND_DISTRICTS[state] || []) : []}
                  value={district}
                  onChange={(val) => {
                    setDistrict(val);
                    setSelectedCity('');
                    setCustomCity('');
                  }}
                  placeholder={state ? "Select District" : "Select State First"}
                  searchPlaceholder="Search District..."
                  disabled={!state}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">City</Label>
                <SearchableSelect
                  options={district && !fetchingCities ? [...citiesList.map(c => c.name), 'Other'] : []}
                  value={selectedCity}
                  onChange={(val) => {
                    setSelectedCity(val);
                    if (val !== 'Other') {
                      setCustomCity('');
                      const matchingCityObj = citiesList.find(c => c.name === val);
                      if (matchingCityObj && matchingCityObj.pincode) {
                        setPostalCode(matchingCityObj.pincode);
                      }
                    }
                  }}
                  placeholder={
                    fetchingCities ? "Loading cities..." : 
                    district ? "Select City" : "Select District First"
                  }
                  searchPlaceholder="Search City..."
                  disabled={!district || fetchingCities}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">Pincode / Postal Code</Label>
                <Input 
                  value={postalCode} 
                  onChange={e => setPostalCode(e.target.value)} 
                  placeholder="e.g. 400001"
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500"
                />
              </div>

              {selectedCity === 'Other' && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">Custom City Name</Label>
                  <Input 
                    required
                    value={customCity} 
                    onChange={e => setCustomCity(e.target.value)} 
                    placeholder="Enter city name"
                    className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-slate-700 dark:text-slate-300 font-medium text-xs sm:text-sm">Country</Label>
                <Input 
                  value={country} 
                  onChange={e => setCountry(e.target.value)} 
                  placeholder="India"
                  className="rounded-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900/80 dark:text-white h-10 text-xs sm:text-sm focus-visible:ring-emerald-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Digital Signature */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl bg-white dark:bg-[#0b1121]">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-6 rounded-t-2xl">
            <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-500" /> Prescriptions Signature
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm">Doctor Signature (Rendered on printed EMRs)</Label>
              <div className="flex flex-col gap-3">
                <label htmlFor="sig-upload" className="inline-flex items-center gap-2 w-fit bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer transition-colors border border-slate-200 dark:border-slate-700">
                  <Upload className="h-3.5 w-3.5" /> {signatureUrl ? 'Change Signature' : 'Upload Signature Image'}
                  <input id="sig-upload" type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                </label>
                {signatureUrl && (
                  <div className="relative border border-slate-200 dark:border-slate-800 rounded-2xl p-3 bg-white dark:bg-slate-900/60 flex items-center justify-center w-fit mt-2">
                    <img src={signatureUrl} alt="Signature" className="h-14 object-contain" />
                    <button
                      type="button"
                      onClick={() => setSignatureUrl('')}
                      className="absolute -top-2 -right-2 h-7 w-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl shadow-sm shadow-emerald-600/20 text-sm flex items-center justify-center gap-2 transition-all"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving Changes…</> : 'Save Profile Changes'}
        </Button>
      </form>

      {/* Image Cropper Dialog */}
      <Dialog open={showCropModal} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="sm:max-w-[480px] p-0 gap-0 overflow-hidden max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <div className="bg-gradient-to-r from-[#064e3b] to-[#047857] px-6 py-4 text-white">
            <h3 className="font-bold text-base sm:text-lg">Crop Profile Picture</h3>
            <p className="text-emerald-100 text-xs mt-0.5">Drag to reposition • Scroll or slider to zoom</p>
          </div>
          <div className="relative h-72 bg-slate-950">
            {cropImageSrc && (
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={cropType === 'profile' ? 1 : 3 / 1}
                cropShape={cropType === 'profile' ? 'round' : 'rect'}
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
              />
            )}
          </div>
          <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <Label className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wide mb-1.5 block">Zoom</Label>
            <input
              type="range" min={1} max={3} step={0.1} value={zoom}
              onChange={e => setZoom(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
          <DialogFooter className="flex sm:justify-end gap-2 mt-0 pt-0 border-t border-slate-100 dark:border-slate-800 px-6 py-3.5 bg-white dark:bg-[#0b1121] rounded-b-3xl">
            <Button type="button" variant="outline" onClick={() => { setShowCropModal(false); setCropImageSrc(''); }} className="rounded-xl border-slate-200 dark:border-slate-800 text-xs">Cancel</Button>
            <Button type="button" onClick={handleConfirmCrop} className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs">Confirm & Apply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save Result Dialog */}
      <Dialog open={saveResult.open} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl p-0 overflow-hidden max-h-[90dvh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-[#0b1121]">
          <div className={`flex flex-col items-center justify-center gap-3 pt-8 pb-6 px-6 ${saveResult.success ? 'bg-gradient-to-b from-emerald-500/10 to-transparent' : 'bg-gradient-to-b from-red-500/10 to-transparent'}`}>
            {saveResult.success ? (
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 ring-8 ring-emerald-50 dark:ring-emerald-900/30">
                <Check className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
            ) : (
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/60 ring-8 ring-red-50 dark:ring-red-900/30">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
            )}
            <h2 className={`text-lg font-bold ${saveResult.success ? 'text-slate-900 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
              {saveResult.success ? 'Profile Saved Successfully!' : 'Save Failed'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs text-center leading-relaxed max-w-[280px]">{saveResult.message}</p>
          </div>
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <Button
              type="button"
              onClick={() => {
                setSaveResult(prev => ({ ...prev, open: false }));
                if (saveResult.success) router.push('/doctor');
              }}
              className={`w-full rounded-xl font-semibold h-10 text-white transition-colors text-xs ${saveResult.success ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-500 hover:bg-red-600'}`}
            >
              {saveResult.success ? 'Return to Dashboard' : 'Try Again'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
