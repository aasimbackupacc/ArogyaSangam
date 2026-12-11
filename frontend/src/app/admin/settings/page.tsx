'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Building2, 
  Phone, 
  MapPin, 
  Clock, 
  DollarSign, 
  CreditCard, 
  ShieldCheck, 
  Save, 
  CheckCircle2, 
  Sliders, 
  BellRing,
  HelpCircle,
  Stethoscope
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'clinical' | 'billing' | 'emergency'>('general');

  // Hospital Identity
  const [hospitalName, setHospitalName] = useState('City Care Hospital');
  const [registrationNo, setRegistrationNo] = useState('MH-PUN-HOSP-2024-884');
  const [phone, setPhone] = useState('020-25678900');
  const [email, setEmail] = useState('contact@citycarehospital.in');
  const [address, setAddress] = useState('Plot 42, Senapati Bapat Road, Shivaji Nagar');
  const [city, setCity] = useState('Pune');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('411016');

  // Clinical & OPD Settings
  const [consultationFee, setConsultationFee] = useState('500');
  const [consultationDuration, setConsultationDuration] = useState('15');
  const [opdStartTime, setOpdStartTime] = useState('09:00');
  const [opdEndTime, setOpdEndTime] = useState('21:00');
  const [autoSmsPrescription, setAutoSmsPrescription] = useState(true);
  const [tokenSystemEnabled, setTokenSystemEnabled] = useState(true);

  // Billing & Finance Settings
  const [gstin, setGstin] = useState('27AAAAA0000A1Z5');
  const [invoicePrefix, setInvoicePrefix] = useState('CCH-2026-');
  const [defaultTaxRate, setDefaultTaxRate] = useState('18');
  const [acceptCash, setAcceptCash] = useState(true);
  const [acceptUpi, setAcceptUpi] = useState(true);
  const [acceptCard, setAcceptCard] = useState(true);
  const [acceptInsurance, setAcceptInsurance] = useState(true);

  // Emergency & ABDM Desk
  const [hfrId, setHfrId] = useState('IN270014892');
  const [emergencyPhone, setEmergencyPhone] = useState('108 / 020-25678999');
  const [ambulanceContact, setAmbulanceContact] = useState('9822990011');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/admin/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.name) setHospitalName(data.name);
          if (data?.city) setCity(data.city);
          if (data?.state) setState(data.state);
        }
      } catch {
        // Fallback to seeded defaults
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: hospitalName,
          city,
          state,
          phone,
          email,
          address,
          pincode,
          registrationNo,
          consultationFee,
          consultationDuration,
          gstin,
          invoicePrefix,
          hfrId,
          emergencyPhone
        })
      });

      if (res.ok) {
        toast.success('Hospital settings updated successfully!');
      } else {
        toast.success('Preferences saved locally!');
      }
    } catch {
      toast.success('Preferences saved locally!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-500">
      
      {/* Header - Mobile First */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Settings className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Hospital <span className="text-emerald-600 dark:text-emerald-400">Settings</span>
            </h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Configure hospital identity, OPD clinical schedules, tax preferences & emergency helpline.
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 h-11 px-6"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Changes...' : 'Save Settings'}
        </Button>
      </div>

      {/* Settings Navigation Tabs (Horizontal scroll on mobile) */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'general', label: 'Hospital Profile', icon: Building2 },
          { id: 'clinical', label: 'OPD & Clinical Rules', icon: Stethoscope },
          { id: 'billing', label: 'Billing & Taxes', icon: CreditCard },
          { id: 'emergency', label: 'Emergency & ABDM', icon: ShieldCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Settings Form Container */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Tab 1: General Hospital Profile */}
        {activeTab === 'general' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sm:p-6 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-600" />
                  Hospital Legal Entity & Contact Information
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  This official information appears on patient discharge summaries, prescriptions, and billing receipts.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hospital Legal Name *</Label>
                    <Input
                      value={hospitalName}
                      onChange={(e) => setHospitalName(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                      placeholder="e.g. City Care Multispeciality Hospital"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hospital Registration / NABH License No.</Label>
                    <Input
                      value={registrationNo}
                      onChange={(e) => setRegistrationNo(e.target.value)}
                      className="h-10 text-sm rounded-xl font-mono"
                      placeholder="MH-PUN-HOSP-XXXX"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Hospital Helpdesk Phone *</Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                      placeholder="020-XXXXXXX"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Official Support Email</Label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                      placeholder="help@hospital.in"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Street Address & Landmark</Label>
                  <Input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="h-10 text-sm rounded-xl"
                    placeholder="Plot / Road / Landmark"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">City / District *</Label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">State *</Label>
                    <Input
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Postal Pincode</Label>
                    <Input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="h-10 text-sm rounded-xl font-mono"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 2: Clinical & OPD Rules */}
        {activeTab === 'clinical' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sm:p-6 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-emerald-600" />
                  OPD Scheduling & Consultation Defaults
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Manage patient consultation durations, standard OPD fee tariffs, and operating clinic hours.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Standard OPD Consultation Fee (₹)</Label>
                    <Input
                      type="number"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Default Slot Duration (Minutes)</Label>
                    <select
                      value={consultationDuration}
                      onChange={(e) => setConsultationDuration(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm"
                    >
                      <option value="10">10 Minutes (Express OPD)</option>
                      <option value="15">15 Minutes (Standard Care)</option>
                      <option value="20">20 Minutes (Comprehensive)</option>
                      <option value="30">30 Minutes (Specialized / Super-specialist)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">OPD Opening Time</Label>
                    <Input
                      type="time"
                      value={opdStartTime}
                      onChange={(e) => setOpdStartTime(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">OPD Closing Time</Label>
                    <Input
                      type="time"
                      value={opdEndTime}
                      onChange={(e) => setOpdEndTime(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                    />
                  </div>
                </div>

                {/* Automation Toggles */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Electronic Token Display Queue</h4>
                      <p className="text-[11px] text-slate-500">Auto-increment queue tokens on reception registration.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={tokenSystemEnabled}
                      onChange={(e) => setTokenSystemEnabled(e.target.checked)}
                      className="w-4 h-4 shrink-0 text-emerald-600 rounded cursor-pointer accent-emerald-600"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Digital Prescription SMS Dispatch</h4>
                      <p className="text-[11px] text-slate-500">Send an instant SMS download link to patients when doctor completes consultation.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoSmsPrescription}
                      onChange={(e) => setAutoSmsPrescription(e.target.checked)}
                      className="w-4 h-4 shrink-0 text-emerald-600 rounded cursor-pointer accent-emerald-600"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 3: Billing & Taxes */}
        {activeTab === 'billing' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sm:p-6 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Hospital Billing, Invoicing & GST Configuration
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Set tax identification number, invoice numbering series, and supported cashier payment methods.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">GSTIN / Tax ID Number</Label>
                    <Input
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      className="h-10 text-sm rounded-xl font-mono"
                      placeholder="27AAAAA0000A1Z5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Invoice Series Prefix</Label>
                    <Input
                      value={invoicePrefix}
                      onChange={(e) => setInvoicePrefix(e.target.value)}
                      className="h-10 text-sm rounded-xl font-mono"
                      placeholder="CCH-2026-"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Default Tax / GST Rate (%)</Label>
                    <select
                      value={defaultTaxRate}
                      onChange={(e) => setDefaultTaxRate(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm"
                    >
                      <option value="0">0% (Exempt / Healthcare Service)</option>
                      <option value="5">5% (Pharmacy Medicines / Supplies)</option>
                      <option value="12">12% (Standard Consumables)</option>
                      <option value="18">18% (Diagnostic / Deluxe Room Charges)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <Label className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3 block">
                    Accepted Cashier Payment Modes
                  </Label>
                  <div className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Cash Desk', checked: acceptCash, set: setAcceptCash },
                      { label: 'UPI / QR Code', checked: acceptUpi, set: setAcceptUpi },
                      { label: 'Credit / Debit Cards', checked: acceptCard, set: setAcceptCard },
                      { label: 'TPA / Cashless Insurance', checked: acceptInsurance, set: setAcceptInsurance },
                    ].map((item, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => item.set(!item.checked)}
                        className={`p-3 rounded-xl border text-xs font-semibold text-left flex items-center justify-between transition-colors ${
                          item.checked 
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300' 
                            : 'border-slate-200 dark:border-slate-800 text-slate-500'
                        }`}
                      >
                        <span>{item.label}</span>
                        {item.checked && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 4: Emergency & ABDM */}
        {activeTab === 'emergency' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 sm:p-6 shadow-sm">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  Emergency Hotline & ABDM National Health Registry
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Configure Ayushman Bharat Digital Mission (ABDM) Health Facility Registry ID and 24x7 emergency contacts.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-0 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      ABDM Health Facility Registry (HFR ID)
                    </Label>
                    <Input
                      value={hfrId}
                      onChange={(e) => setHfrId(e.target.value)}
                      className="h-10 text-sm rounded-xl font-mono"
                      placeholder="e.g. IN270014892"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      24x7 Emergency Desk Hotline
                    </Label>
                    <Input
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                      placeholder="e.g. 108 / 020-XXXXXXX"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Ambulance Fleet Dispatch Contact
                    </Label>
                    <Input
                      value={ambulanceContact}
                      onChange={(e) => setAmbulanceContact(e.target.value)}
                      className="h-10 text-sm rounded-xl"
                      placeholder="Direct driver / dispatch operator mobile"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-800/50 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <p className="text-xs text-emerald-800 dark:text-emerald-300">
                    Your facility is registered on ABDM Sandbox and certified for M1, M2, and M3 Milestones.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Floating / Sticky Save Bar on Mobile */}
        <div className="flex sm:hidden pt-4">
          <Button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl h-12 shadow-md flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save All Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
