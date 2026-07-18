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
import { User, CheckCircle2, Upload, Trash2, ArrowLeft, Loader2, MapPin } from 'lucide-react';
import { INDIA_STATES_AND_DISTRICTS } from '@/lib/india-data';
import { SearchableSelect } from '@/components/ui/searchable-select';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '@/lib/crop-image';

export default function PatientProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  
  // Form State
  const [name, setName] = useState('');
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
        setCountry(data.country || 'India'); // Default country to India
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
      <div className="flex h-[70vh] flex-col items-center justify-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-teal-650" />
        <p className="text-slate-500 font-medium">Fetching profile details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => router.push('/patient')}
          className="rounded-xl border-slate-200 hover:bg-slate-100/80 transition-all text-slate-700 font-medium shadow-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5 text-slate-500" /> Back to Dashboard
        </Button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="glass-card border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <User className="h-6 w-6 text-teal-600" /> Personal Information
            </CardTitle>
            <CardDescription className="text-slate-500">Update your personal info, profile avatar, and account credentials.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50/40 border border-slate-100 p-5 rounded-2xl">
              <div className="relative group shrink-0">
                {profileImage ? (
                  <img 
                    src={profileImage} 
                    alt="Profile Preview" 
                    className="h-28 w-28 rounded-full object-cover border-2 border-teal-500/20 shadow-md"
                  />
                ) : (
                  <div className="h-28 w-28 rounded-full bg-gradient-to-br from-teal-500 to-emerald-650 text-white flex items-center justify-center font-bold text-3xl shadow-md">
                    {getInitials()}
                  </div>
                )}
                {profileImage && (
                  <button
                    type="button"
                    onClick={() => setProfileImage('')}
                    className="absolute -top-1 -right-1 p-1.5 bg-red-50 border border-red-200 rounded-full text-red-650 hover:bg-red-100 transition-colors shadow-sm"
                    title="Remove Image"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-col items-center sm:items-start gap-2">
                <Label className="text-slate-700 font-semibold text-sm">Profile Image</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="relative cursor-pointer hover:bg-slate-100/60 rounded-xl flex items-center gap-2 border-slate-200 text-slate-700 font-medium"
                  >
                    <Upload className="h-4 w-4 text-teal-600" />
                    <span>Upload Image</span>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload} 
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                  </Button>
                </div>
                <p className="text-xs text-slate-400 mt-1">Support JPG, PNG, or GIF format. Max size 5MB.</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Full Name</Label>
                <Input 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Enter full name"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-650 font-medium">Phone Number (Login ID)</Label>
                <div className="flex gap-2">
                  <Input 
                    value={phone} 
                    onChange={e => {
                      setPhone(e.target.value);
                      setOtpSent(false);
                      setOtp('');
                    }} 
                    placeholder="Enter phone number"
                    className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
                  />
                  {phone !== originalPhone && !otpSent && (
                    <Button 
                      type="button" 
                      onClick={handleSendOtp} 
                      variant="secondary"
                      className="rounded-xl hover:bg-slate-200 transition-colors"
                    >
                      Verify
                    </Button>
                  )}
                  {phone !== originalPhone && otpSent && (
                    <div className="flex items-center text-teal-650 text-sm font-semibold px-2 shrink-0">
                      <CheckCircle2 className="w-4 h-4 mr-1.5 text-teal-600" /> Sent
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* OTP Verification Block */}
            {otpSent && phone !== originalPhone && (
              <div className="space-y-2 bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                <Label className="text-teal-900 font-semibold">Enter OTP (Sent to {phone})</Label>
                <Input 
                  value={otp} 
                  onChange={e => setOtp(e.target.value)} 
                  placeholder="Enter OTP (e.g. 123456)" 
                  className="bg-white rounded-xl border-teal-200 focus:border-teal-500 focus:ring-teal-200 font-mono tracking-widest text-center" 
                />
                <p className="text-xs text-teal-600 font-medium mt-1">For sandbox testing, use the mock OTP: <strong className="font-extrabold">123456</strong></p>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center h-5">
                  <Label className="text-slate-650 font-medium">Date of Birth</Label>
                  {age !== null && (
                    <span className="text-xs font-bold text-teal-600 bg-teal-50 border border-teal-100 rounded-full px-2 py-0.5 shrink-0">
                      Age: {age} yrs
                    </span>
                  )}
                </div>
                <Input 
                  type="date" 
                  value={dob} 
                  onChange={e => setDob(e.target.value)} 
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 w-full"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-650 font-medium block h-5">Gender</Label>
                <Select value={gender} onValueChange={(val) => setGender(val || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 w-full bg-white"><SelectValue placeholder="Select Gender" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-655 font-medium block h-5">Blood Group</Label>
                <Select value={bloodGroup} onValueChange={(val) => setBloodGroup(val || '')}>
                  <SelectTrigger className="rounded-xl border-slate-200 w-full bg-white"><SelectValue placeholder="Select Blood Group" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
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
        <Card className="glass-card border border-slate-200/60 shadow-md rounded-3xl bg-white/80 backdrop-blur-md">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50 p-6 rounded-t-3xl">
            <CardTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="h-6 w-6 text-teal-600" /> Address Details
            </CardTitle>
            <CardDescription className="text-slate-500">Enter your residential address details for permanent health records.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Address Line 1</Label>
                <Input 
                  value={addressLine1} 
                  onChange={e => setAddressLine1(e.target.value)} 
                  placeholder="Street address, P.O. box, apartment, suite"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Address Line 2</Label>
                <Input 
                  value={addressLine2} 
                  onChange={e => setAddressLine2(e.target.value)} 
                  placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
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
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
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
                    className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200 animate-in fade-in duration-200"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-slate-600 font-medium">Country</Label>
                <Input 
                  value={country} 
                  onChange={e => setCountry(e.target.value)} 
                  placeholder="Enter country (e.g. India)"
                  className="rounded-xl border-slate-200 focus:border-teal-500 focus:ring-teal-200"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.push('/patient')}
            className="rounded-xl px-6 border-slate-200 hover:bg-slate-100/60 font-medium text-slate-700 transition-colors shadow-sm"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="rounded-xl px-6 bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm shadow-teal-650/10 font-semibold transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Saving...' : 'Save Changes'}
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
        <DialogContent className="sm:max-w-[480px] rounded-3xl p-6 overflow-hidden bg-white border border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Crop Profile Picture</DialogTitle>
            <DialogDescription className="text-slate-400">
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
              <span className="text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full font-bold">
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
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
          </div>

          <DialogFooter className="flex sm:justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowCropModal(false);
                setCropImageSrc('');
              }}
              className="rounded-xl border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmCrop}
              className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 shadow-sm shadow-teal-650/10"
            >
              Confirm & Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save Result Dialog */}
      <Dialog open={saveResult.open} onOpenChange={() => {}}>
        <DialogContent
          className="sm:max-w-[400px] rounded-3xl p-0 overflow-hidden border border-slate-200 shadow-2xl shadow-slate-300/30"
        >
          {/* Coloured header band */}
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
            <p className="text-slate-500 text-sm text-center leading-relaxed max-w-[280px]">
              {saveResult.message}
            </p>
          </div>

          {/* Footer with OK button */}
          <div className="px-8 py-5 border-t border-slate-100 bg-white">
            <Button
              type="button"
              onClick={() => {
                setSaveResult(prev => ({ ...prev, open: false }));
                if (saveResult.success) {
                  router.push('/patient');
                }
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
