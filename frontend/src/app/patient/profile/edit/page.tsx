'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { User, CheckCircle2, Upload, Trash2, ArrowLeft, Loader2, MapPin, LogOut } from 'lucide-react';
import { INDIA_STATES_AND_DISTRICTS } from '@/lib/india-data';
import { SearchableSelect } from '@/components/ui/searchable-select';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '@/lib/crop-image';

export default function PatientProfileEditPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [profileImage, setProfileImage] = useState('');
  
  // Address State
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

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

  // Save result popup
  const [saveResult, setSaveResult] = useState<{ open: boolean; success: boolean; message: string }>({
    open: false,
    success: false,
    message: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  // Recalculate age whenever date of birth changes
  useEffect(() => {
    if (dob) {
      const birthDate = new Date(dob);
      if (!isNaN(birthDate.getTime())) {
        const today = new Date();
        let calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          calculatedAge--;
        }
        setAge(calculatedAge >= 0 ? calculatedAge : 0);
      } else {
        setAge(null);
      }
    } else {
      setAge(null);
    }
  }, [dob]);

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
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setOriginalPhone(data.phone || '');
        
        if (data.dob) {
          setDob(new Date(data.dob).toISOString().split('T')[0]);
        }
        setGender(data.gender || '');
        setBloodGroup(data.bloodGroup || '');
        setProfileImage(data.profileImage || '');
        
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
        const err = await res.json();
        toast.error(err.message || 'Failed to load profile');
      }
    } catch (e) {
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
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ newPhone: phone })
      });
      if (res.ok) {
        setOtpSent(true);
        toast.success('OTP sent successfully (Use Code: 123456)');
      } else {
        const error = await res.json();
        toast.error(error.message || 'Failed to send OTP');
      }
    } catch (e) {
      toast.error('Network error sending OTP');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCropImageSrc(reader.result as string);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmCrop = async () => {
    if (!cropImageSrc || !croppedAreaPixels) return;
    try {
      setLoading(true);
      const croppedBase64 = await getCroppedImg(cropImageSrc, croppedAreaPixels);
      setProfileImage(croppedBase64);
      setShowCropModal(false);
      setCropImageSrc('');
      toast.success('Image cropped successfully!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to crop image');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone !== originalPhone && !otp) {
      return toast.error('Please enter the OTP to verify your new phone number');
    }

    const finalCity = selectedCity === 'Other' ? customCity : selectedCity;
    if (!finalCity && district) {
      return toast.error('Please select or specify your city');
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        name,
        email,
        phone,
        otp,
        dob,
        gender,
        bloodGroup,
        profileImage,
        addressLine1,
        addressLine2,
        city: finalCity,
        state,
        district,
        postalCode,
        country
      };

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        const updatedRes = await res.json();

        // Update local storage user details if name/phone changed
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const userObj = JSON.parse(userStr);
          userObj.name = updatedRes.user.name;
          userObj.phone = updatedRes.user.phone;
          localStorage.setItem('user', JSON.stringify(userObj));
        }

        setOriginalPhone(phone);
        setOtpSent(false);
        setOtp('');
        setSaveResult({ open: true, success: true, message: 'Your profile has been saved successfully!' });
      } else {
        const error = await res.json();
        setSaveResult({ open: true, success: false, message: error.message || 'Failed to update profile. Please try again.' });
      }
    } catch (e) {
      setSaveResult({ open: true, success: false, message: 'Network error. Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (!name) return 'PT';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  if (fetching) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Fetching profile details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">
      
      {/* Top back navigation */}
      <div className="flex items-center gap-3 pt-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => router.push('/patient/profile')}
          className="rounded-full bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-200 font-medium shadow-sm h-10 px-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5 text-slate-500 dark:text-slate-400" /> Back to Profile
        </Button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Information Card */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none rounded-3xl bg-white dark:bg-[#0b1121] overflow-hidden transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-emerald-50/60 to-teal-50/30 dark:from-emerald-950/30 dark:to-slate-900/40 p-4 sm:p-6 md:p-8">
            <CardTitle className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/80 rounded-2xl text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50 shrink-0">
                <User className="h-5 w-5" />
              </div>
              Personal Information
            </CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
              Update your personal credentials, contact info, and profile avatar.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
            
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 rounded-2xl">
              <div className="relative group shrink-0">
                {profileImage ? (
                  <img 
                    src={profileImage} 
                    alt="Profile Preview" 
                    className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover border-2 border-emerald-500/40 shadow-md ring-4 ring-emerald-500/10"
                  />
                ) : (
                  <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-gradient-to-br from-emerald-600 to-teal-800 text-white flex items-center justify-center font-bold text-3xl shadow-md">
                    {getInitials()}
                  </div>
                )}
                {profileImage && (
                  <button
                    type="button"
                    onClick={() => setProfileImage('')}
                    className="absolute -top-1 -right-1 p-1.5 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 rounded-full text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors shadow-sm"
                    title="Remove Image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-col items-center sm:items-start gap-2">
                <Label className="text-slate-800 dark:text-slate-200 font-semibold text-sm">Profile Avatar</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="relative cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl flex items-center gap-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
                  >
                    <Upload className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Upload New Photo</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload} 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </Button>
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">JPG, PNG, or GIF up to 5MB.</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid sm:grid-cols-2 gap-y-5 gap-x-6">
              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Full Name</Label>
                <Input 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Enter full name"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Email Address</Label>
                <Input 
                  type="email"
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  placeholder="Enter email address"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Phone Number (Login ID)</Label>
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <Input 
                    value={phone} 
                    onChange={e => {
                      setPhone(e.target.value);
                      setOtpSent(false);
                      setOtp('');
                    }} 
                    placeholder="Enter phone number"
                    className="flex-1 min-w-[160px] rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                  />
                  {phone !== originalPhone && !otpSent && (
                    <Button 
                      type="button" 
                      onClick={handleSendOtp} 
                      variant="secondary"
                      className="rounded-xl h-11 px-5 font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 transition-colors shrink-0"
                    >
                      Verify
                    </Button>
                  )}
                  {phone !== originalPhone && otpSent && (
                    <div className="flex items-center text-emerald-600 dark:text-emerald-400 text-xs font-bold px-3 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl border border-emerald-200 dark:border-emerald-800 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Sent
                    </div>
                  )}
                </div>
              </div>

              {/* OTP Verification Block */}
              {otpSent && phone !== originalPhone && (
                <div className="space-y-2 bg-emerald-50/60 dark:bg-emerald-950/40 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 sm:col-span-2">
                  <Label className="text-emerald-900 dark:text-emerald-300 font-semibold text-xs uppercase tracking-wider">Enter Verification Code</Label>
                  <Input 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)} 
                    placeholder="Enter 6-digit OTP (e.g. 123456)" 
                    className="bg-white dark:bg-slate-900 rounded-xl border-emerald-300 dark:border-emerald-800 focus:border-emerald-500 font-mono tracking-widest text-center text-slate-900 dark:text-white" 
                  />
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">Use demo OTP code: <strong className="font-extrabold">123456</strong></p>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center h-5">
                  <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider">Date of Birth</Label>
                  {age !== null && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 rounded-full px-2 py-0.5 shrink-0">
                      {age} yrs
                    </span>
                  )}
                </div>
                <Input 
                  type="date" 
                  value={dob} 
                  onChange={e => setDob(e.target.value)} 
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors w-full"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider block h-5">Gender</Label>
                <Select value={gender} onValueChange={(val) => setGender(val || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors w-full">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider block h-5">Blood Group</Label>
                <Select value={bloodGroup} onValueChange={(val) => setBloodGroup(val || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors w-full">
                    <SelectValue placeholder="Select Blood Group" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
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
            </div>

          </CardContent>
        </Card>

        {/* Address Card */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none rounded-3xl bg-white dark:bg-[#0b1121] overflow-hidden transition-colors">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-teal-50/60 to-emerald-50/30 dark:from-emerald-950/30 dark:to-slate-900/40 p-6 md:p-8">
            <CardTitle className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/80 rounded-2xl text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/50">
                <MapPin className="h-5 w-5" />
              </div>
              Address & Residence Details
            </CardTitle>
            <CardDescription className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
              Your registered address details for clinical records and prescription delivery.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="grid sm:grid-cols-2 gap-y-5 gap-x-6">
              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Address Line 1</Label>
                <Input 
                  value={addressLine1} 
                  onChange={e => setAddressLine1(e.target.value)} 
                  placeholder="Street address, house no, apartment"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Address Line 2</Label>
                <Input 
                  value={addressLine2} 
                  onChange={e => setAddressLine2(e.target.value)} 
                  placeholder="Landmark, area, floor (optional)"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">State</Label>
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

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">District</Label>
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

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">City / Town</Label>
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

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Pincode</Label>
                <Input 
                  value={postalCode} 
                  onChange={e => setPostalCode(e.target.value)} 
                  placeholder="e.g. 411001"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>

              {selectedCity === 'Other' && (
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Custom City Name</Label>
                  <Input 
                    required
                    value={customCity} 
                    onChange={e => setCustomCity(e.target.value)} 
                    placeholder="Enter your town or city name"
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300 font-semibold text-xs uppercase tracking-wider ml-1">Country</Label>
                <Input 
                  value={country} 
                  onChange={e => setCountry(e.target.value)} 
                  placeholder="India"
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:border-emerald-500 focus:ring-emerald-200 h-11 px-4 shadow-sm bg-slate-50/60 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-white transition-colors"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 pb-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.push('/patient/profile')}
            className="w-full sm:w-auto rounded-xl px-8 h-11 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 transition-all shadow-sm"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full sm:w-auto rounded-xl px-8 h-11 bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-md shadow-emerald-950/20 font-bold transition-all"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Saving...' : 'Save Health Profile'}
          </Button>
        </div>
      </form>

      {/* WhatsApp-style Image Cropper Dialog */}
      <Dialog open={showCropModal} onOpenChange={(open) => {
        if (!open) {
          setShowCropModal(false);
          setCropImageSrc('');
        }
      }}>
        <DialogContent className="sm:max-w-[480px] max-h-[90dvh] overflow-y-auto rounded-3xl p-4 sm:p-6 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">Crop Profile Picture</DialogTitle>
            <DialogDescription className="text-slate-400 dark:text-slate-500 text-xs">
              Drag to reposition, pinch or use slider to zoom.
            </DialogDescription>
          </DialogHeader>

          <div className="relative w-full aspect-square bg-slate-900 rounded-2xl overflow-hidden mt-4">
            {cropImageSrc && (
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, croppedPixels) => setCroppedAreaPixels(croppedPixels)}
                cropShape="rect"
                showGrid={true}
                classes={{
                  containerClassName: "relative w-full h-full",
                }}
              />
            )}
          </div>

          {/* Zoom Control Slider */}
          <div className="space-y-2 mt-4 px-2">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
              <span>Zoom Out</span>
              <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full font-bold">
                {Math.round(zoom * 100)}%
              </span>
              <span>Zoom In</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.1}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <DialogFooter className="flex sm:justify-end gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCropModal(false);
                setCropImageSrc('');
              }}
              className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmCrop}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 shadow-sm shadow-emerald-950/20 font-bold"
            >
              Confirm & Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save Result Dialog */}
      <Dialog open={saveResult.open} onOpenChange={() => {}}>
        <DialogContent
          className="sm:max-w-[400px] max-h-[90dvh] overflow-y-auto rounded-3xl p-0 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-2xl"
        >
          {/* Coloured header band */}
          <div className={`flex flex-col items-center justify-center gap-3 pt-8 pb-5 px-5 sm:px-8 ${saveResult.success ? 'bg-gradient-to-b from-emerald-50 to-white dark:from-emerald-950/40 dark:to-[#0b1121]' : 'bg-gradient-to-b from-red-50 to-white dark:from-red-950/40 dark:to-[#0b1121]'}`}>
            {saveResult.success ? (
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 ring-8 ring-emerald-50 dark:ring-emerald-950/40 shadow-md">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
            ) : (
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 ring-8 ring-red-50 dark:ring-red-950/40 shadow-md">
                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
            <h2 className={`text-lg font-bold ${saveResult.success ? 'text-emerald-950 dark:text-emerald-200' : 'text-red-950 dark:text-red-200'}`}>
              {saveResult.success ? 'Profile Saved Successfully!' : 'Update Failed'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs text-center leading-relaxed max-w-[280px]">
              {saveResult.message}
            </p>
          </div>

          {/* Footer with OK button */}
          <div className="px-8 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
            <Button
              type="button"
              onClick={() => {
                setSaveResult(prev => ({ ...prev, open: false }));
                if (saveResult.success) {
                  router.push('/patient/profile');
                }
              }}
              className={`w-full rounded-xl font-bold h-11 text-white transition-colors ${saveResult.success ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'}`}
            >
              {saveResult.success ? 'Return to Health Profile' : 'Dismiss & Try Again'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Logout Button (Mobile Only) */}
      <div className="md:hidden pt-4 pb-8 flex justify-center">
        <Button 
          type="button"
          variant="destructive" 
          onClick={handleLogout}
          className="w-full rounded-xl flex items-center justify-center gap-2 h-11 text-sm font-bold bg-red-600 hover:bg-red-700"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
