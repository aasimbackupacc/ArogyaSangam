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
  Stethoscope, Award, Clock, DollarSign, Shield, MapPin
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
        setCountry(data.country || 'India'); // Default country to India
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
      toast.success('Image cropped!');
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
      const payload = {
        name, phone, otp, dob, gender, profileImage,
        specialization, qualification, signatureUrl,
        addressLine1, addressLine2, city: finalCity, state, district, postalCode, country
      };
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const updatedRes = await res.json();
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
    } catch {
      setSaveResult({ open: true, success: false, message: 'Network error. Please check your connection.' });
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (!name) return 'DR';
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  };

  if (fetching) return (
    <div className="flex h-full items-center justify-center py-32">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-teal-100 border-t-teal-600 animate-spin" />
        <p className="text-slate-500 font-medium">Loading profile…</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/doctor')}
          className="rounded-xl border-slate-200 hover:bg-slate-50 flex items-center gap-2 text-slate-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage your personal and professional information</p>
        </div>
      </div>

      {/* Profile Photo Card */}
      <Card className="border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-xl ring-2 ring-teal-100" />
              ) : (
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl ring-2 ring-teal-100 border-4 border-white">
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
              <h2 className="text-lg font-bold text-slate-900 truncate">{name || 'Doctor'}</h2>
              <p className="text-slate-500 text-sm">{specialization || 'Specialization not set'}</p>
              {age !== null && (
                <p className="text-teal-600 text-sm font-medium mt-1">{age} years old</p>
              )}
              <div className="flex items-center gap-2 mt-3">
                <label htmlFor="doctor-photo-upload">
                  <div className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer transition-colors shadow-sm shadow-teal-600/20">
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
        <Card className="border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <User className="h-5 w-5 text-teal-600" /> Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Full Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Dr. John Smith" className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200" required />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    value={phone}
                    onChange={e => { setPhone(e.target.value); setOtpSent(false); setOtp(''); }}
                    placeholder="10-digit number"
                    className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200 flex-1"
                  />
                  {phone !== originalPhone && !otpSent && (
                    <Button type="button" onClick={handleSendOtp} variant="outline" className="rounded-xl border-teal-300 text-teal-700 hover:bg-teal-50 shrink-0">
                      Verify
                    </Button>
                  )}
                  {phone !== originalPhone && otpSent && (
                    <div className="flex items-center text-emerald-600 text-sm font-medium px-2 shrink-0">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Sent
                    </div>
                  )}
                </div>
              </div>
            </div>

            {otpSent && phone !== originalPhone && (
              <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4">
                <Label className="text-teal-800 font-semibold text-sm">Enter OTP sent to {phone}</Label>
                <Input value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" className="mt-2 rounded-xl border-teal-200 bg-white h-10 focus:border-teal-500 focus:ring-teal-200" />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Date of Birth</Label>
                <div className="flex gap-3 items-center">
                  <Input type="date" value={dob} onChange={e => setDob(e.target.value)} className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200 flex-1" />
                  {age !== null && (
                    <span className="text-sm text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full font-semibold whitespace-nowrap">{age} yrs</span>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Gender</Label>
                <Select value={gender} onValueChange={v => setGender(v || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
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
        <Card className="border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-teal-600" /> Professional Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Specialization</Label>
                <Input value={specialization} onChange={e => setSpecialization(e.target.value)} placeholder="e.g. Cardiologist" className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-semibold text-sm">Qualification</Label>
                <Input value={qualification} onChange={e => setQualification(e.target.value)} placeholder="e.g. MBBS, MD" className="rounded-xl border-slate-200 h-10 focus:border-teal-500 focus:ring-teal-200" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Card */}
        <Card className="border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-teal-600" /> Address Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Address Line 1</Label>
                <Input 
                  value={addressLine1} 
                  onChange={e => setAddressLine1(e.target.value)} 
                  placeholder="Street address, P.O. box, apartment, suite"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 h-10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Address Line 2</Label>
                <Input 
                  value={addressLine2} 
                  onChange={e => setAddressLine2(e.target.value)} 
                  placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 h-10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">State</Label>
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
                <Label className="text-slate-600 font-medium">District</Label>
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
                <Label className="text-slate-600 font-medium">City</Label>
                <SearchableSelect
                  options={district && !fetchingCities ? [...citiesList.map(c => c.name), 'Other'] : []}
                  value={selectedCity}
                  onChange={(val) => {
                    setSelectedCity(val);
                    if (val !== 'Other') {
                      setCustomCity('');
                      // Find corresponding pincode and auto-fill it!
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
                <Label className="text-slate-600 font-medium">Pincode / Postal Code</Label>
                <Input 
                  value={postalCode} 
                  onChange={e => setPostalCode(e.target.value)} 
                  placeholder="Enter pincode"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 h-10"
                />
              </div>

              {selectedCity === 'Other' && (
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-slate-600 font-medium">Custom City Name</Label>
                  <Input 
                    required
                    value={customCity} 
                    onChange={e => setCustomCity(e.target.value)} 
                    placeholder="Enter your city name"
                    className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 h-10 animate-in fade-in duration-200"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Country</Label>
                <Input 
                  value={country} 
                  onChange={e => setCountry(e.target.value)} 
                  placeholder="Enter country (e.g. India)"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 h-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Digital Signature */}
        <Card className="border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Shield className="h-5 w-5 text-teal-600" /> Digital Signature
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-700 font-semibold text-sm">Digital Signature</Label>
              <div className="flex flex-col gap-3">
                <label htmlFor="sig-upload" className="inline-flex items-center gap-2 w-fit bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer transition-colors border border-slate-200">
                  <Upload className="h-3.5 w-3.5" /> {signatureUrl ? 'Change Signature' : 'Upload Signature'}
                  <input id="sig-upload" type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                </label>
                {signatureUrl && (
                  <div className="relative border border-slate-200 rounded-2xl p-3 bg-slate-50 flex items-center justify-center w-fit mt-2">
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
          className="w-full h-12 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-2xl shadow-lg shadow-teal-600/20 text-base flex items-center justify-center gap-2 transition-all"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : 'Save Changes'}
        </Button>
      </form>

      {/* WhatsApp-style Image Cropper Dialog */}
      <Dialog open={showCropModal} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="sm:max-w-[480px] p-0 gap-0 overflow-hidden rounded-3xl border border-slate-200">
          <div className="bg-gradient-to-r from-teal-600 to-emerald-700 px-6 py-4">
            <h3 className="text-white font-bold text-lg">Crop Profile Photo</h3>
            <p className="text-teal-100 text-sm mt-0.5">Drag to reposition • Scroll to zoom</p>
          </div>
          <div className="relative h-72 bg-slate-900">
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
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
            <Label className="text-slate-600 text-xs font-semibold uppercase tracking-wide mb-2 block">Zoom</Label>
            <input
              type="range" min={1} max={3} step={0.1} value={zoom}
              onChange={e => setZoom(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
          </div>
          <DialogFooter className="flex sm:justify-end gap-2 mt-0 pt-0 border-t border-slate-100 px-6 py-4 bg-white rounded-b-3xl">
            <Button type="button" variant="outline" onClick={() => { setShowCropModal(false); setCropImageSrc(''); }} className="rounded-xl border-slate-200">Cancel</Button>
            <Button type="button" onClick={handleConfirmCrop} className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white">Confirm & Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save Result Dialog */}
      <Dialog open={saveResult.open} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl p-0 overflow-hidden border border-slate-200 shadow-2xl shadow-slate-300/30">
          <div className={`flex flex-col items-center justify-center gap-3 pt-10 pb-6 px-8 ${saveResult.success ? 'bg-gradient-to-b from-teal-50 to-white' : 'bg-gradient-to-b from-red-50 to-white'}`}>
            {saveResult.success ? (
              <div className="flex items-center justify-center w-20 h-20 rounded-full bg-teal-100 ring-8 ring-teal-50 shadow-md">
                <svg className="w-10 h-10 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            ) : (
              <div className="flex items-center justify-center w-20 h-20 rounded-full bg-red-100 ring-8 ring-red-50 shadow-md">
                <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            )}
            <h2 className={`text-xl font-bold ${saveResult.success ? 'text-teal-900' : 'text-red-900'}`}>
              {saveResult.success ? 'Profile Saved!' : 'Save Failed'}
            </h2>
            <p className="text-slate-500 text-sm text-center leading-relaxed max-w-[280px]">{saveResult.message}</p>
          </div>
          <div className="px-8 py-5 border-t border-slate-100 bg-white">
            <Button
              type="button"
              onClick={() => {
                setSaveResult(prev => ({ ...prev, open: false }));
                if (saveResult.success) router.push('/doctor');
              }}
              className={`w-full rounded-xl font-semibold h-11 text-white transition-colors ${saveResult.success ? 'bg-teal-600 hover:bg-teal-700' : 'bg-red-500 hover:bg-red-600'}`}
            >
              {saveResult.success ? 'OK — Go to Dashboard' : 'OK, Try Again'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
