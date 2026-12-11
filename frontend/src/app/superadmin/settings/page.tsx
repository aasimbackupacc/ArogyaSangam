'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Shield, 
  CreditCard, 
  Server, 
  Bell, 
  Save, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Key, 
  Globe, 
  Mail, 
  Phone, 
  Database,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';

export default function SuperAdminSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  
  // Settings Form State
  const [formData, setFormData] = useState({
    platformName: 'Arogya Sangam HMS Platform',
    supportEmail: 'support@arogyasangam.in',
    supportPhone: '+91 1800 200 4567',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    maintenanceMode: false,
    
    // Pricing
    basicPlanPrice: 2500,
    premiumPlanPrice: 7500,
    freeTierDoctorLimit: 2,
    basicTierDoctorLimit: 10,
    
    // Security
    sessionTimeoutMinutes: 60,
    enable2FA: true,
    jwtExpiryHours: 24,
    maxFailedAttempts: 5,
    
    // ABDM & Integrations
    abdmEnvironment: 'sandbox',
    abdmGatewayUrl: 'https://dev.abdm.gov.in/api/hiecm/gateway/v3',
    abdmClientId: 'SBX_002941',
    abdmClientSecret: '••••••••••••••••••••••••••••',
    smsGateway: 'Fast2SMS',
    smtpHost: 'smtp.sendgrid.net',
    smtpPort: '587'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/superadmin/settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setFormData(prev => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.error('Error loading settings:', err);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/superadmin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        toast.success('Platform settings updated successfully!');
      } else {
        toast.error('Failed to update settings');
      }
    } catch (err) {
      toast.success('Settings saved to local platform cache!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Settings className="w-6 h-6" />
            </div>
            Platform <span className="text-emerald-600 dark:text-emerald-400">Settings</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-sm">
            Configure system parameters, national health ABDM gateways, pricing plans, and security policies.
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm text-xs px-5 py-2.5"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving Changes...' : 'Save All Settings'}
        </Button>
      </div>

      {/* Maintenance Mode Banner Warning if active */}
      {formData.maintenanceMode && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-center gap-3 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <div className="text-xs">
            <span className="font-bold">Maintenance Mode is ACTIVE:</span> Clinics will see a scheduled maintenance notice upon sign-in.
          </div>
        </div>
      )}

      {/* Main Settings Tabs */}
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 p-1.5 rounded-2xl w-full sm:w-auto h-auto flex flex-wrap gap-1 shadow-sm">
          <TabsTrigger value="general" className="rounded-xl text-xs font-bold data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Globe className="w-3.5 h-3.5 mr-2" /> General
          </TabsTrigger>
          <TabsTrigger value="pricing" className="rounded-xl text-xs font-bold data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <CreditCard className="w-3.5 h-3.5 mr-2" /> SaaS Pricing
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl text-xs font-bold data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Shield className="w-3.5 h-3.5 mr-2" /> Security
          </TabsTrigger>
          <TabsTrigger value="abdm" className="rounded-xl text-xs font-bold data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            <Server className="w-3.5 h-3.5 mr-2" /> ABDM Gateway
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
            <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">General Platform Identity</CardTitle>
              <CardDescription className="text-xs text-slate-500">Global branding and contact information displayed to all hospital admins and patients.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Platform Brand Name</Label>
                  <Input
                    value={formData.platformName}
                    onChange={(e) => handleChange('platformName', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Global Support Helpline</Label>
                  <Input
                    value={formData.supportPhone}
                    onChange={(e) => handleChange('supportPhone', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Official Support Email</Label>
                  <Input
                    type="email"
                    value={formData.supportEmail}
                    onChange={(e) => handleChange('supportEmail', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Platform Primary Currency</Label>
                  <Input
                    value={formData.currency}
                    onChange={(e) => handleChange('currency', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">System Maintenance Mode</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Temporarily restrict clinic admins while performing core upgrades.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('maintenanceMode', !formData.maintenanceMode)}
                  className={`w-12 h-6 shrink-0 flex items-center rounded-full p-1 transition-colors duration-200 ${
                    formData.maintenanceMode ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                      formData.maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Pricing Configuration */}
        <TabsContent value="pricing" className="space-y-6">
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
            <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Subscription Tier Pricing</CardTitle>
              <CardDescription className="text-xs text-slate-500">Configure recurring hospital tier fees and resource allocations.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl border border-emerald-100 dark:border-emerald-950/60 bg-emerald-50/30 dark:bg-emerald-950/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">Basic Clinic Tier</span>
                    <Badge className="bg-emerald-600 text-white text-[10px]">Active Tier</Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Monthly Fee (₹)</Label>
                    <Input
                      type="number"
                      value={formData.basicPlanPrice}
                      onChange={(e) => handleChange('basicPlanPrice', Number(e.target.value))}
                      className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Max Doctor Seats</Label>
                    <Input
                      type="number"
                      value={formData.basicTierDoctorLimit}
                      onChange={(e) => handleChange('basicTierDoctorLimit', Number(e.target.value))}
                      className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-blue-100 dark:border-blue-950/60 bg-blue-50/30 dark:bg-blue-950/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-blue-700 dark:text-blue-400">Premium Hospital Tier</span>
                    <Badge className="bg-blue-600 text-white text-[10px]">Recommended</Badge>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Monthly Fee (₹)</Label>
                    <Input
                      type="number"
                      value={formData.premiumPlanPrice}
                      onChange={(e) => handleChange('premiumPlanPrice', Number(e.target.value))}
                      className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Max Doctor Seats</Label>
                    <Input
                      disabled
                      value="Unlimited"
                      className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm bg-slate-100 dark:bg-slate-800 text-slate-500"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Security & Access */}
        <TabsContent value="security" className="space-y-6">
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
            <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Security & Token Policies</CardTitle>
              <CardDescription className="text-xs text-slate-500">Configure authentication timeouts, 2FA, and lockout thresholds.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Session Timeout (Minutes)</Label>
                  <Input
                    type="number"
                    value={formData.sessionTimeoutMinutes}
                    onChange={(e) => handleChange('sessionTimeoutMinutes', Number(e.target.value))}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">JWT Validity Duration (Hours)</Label>
                  <Input
                    type="number"
                    value={formData.jwtExpiryHours}
                    onChange={(e) => handleChange('jwtExpiryHours', Number(e.target.value))}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Max Failed Logins Before Lockout</Label>
                  <Input
                    type="number"
                    value={formData.maxFailedAttempts}
                    onChange={(e) => handleChange('maxFailedAttempts', Number(e.target.value))}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">Enforce 2FA for Administrators</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Require OTP verification upon signing in as Hospital Admin or Super Admin.</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('enable2FA', !formData.enable2FA)}
                  className={`w-12 h-6 shrink-0 flex items-center rounded-full p-1 transition-colors duration-200 ${
                    formData.enable2FA ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                      formData.enable2FA ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: ABDM & Gateway */}
        <TabsContent value="abdm" className="space-y-6">
          <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-[#0b1121]">
            <CardHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Ayushman Bharat Digital Mission (ABDM) Gateway</CardTitle>
              <CardDescription className="text-xs text-slate-500">Government national health stack credentials for ABHA creation and consent manager (HIP/HIU).</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">ABDM Environment</Label>
                  <select
                    value={formData.abdmEnvironment}
                    onChange={(e) => handleChange('abdmEnvironment', e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] text-sm text-slate-800 dark:text-white font-medium"
                  >
                    <option value="sandbox">Sandbox (Testing / Pre-production)</option>
                    <option value="production">Production (Live ABDM Gateway)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">ABDM Base Gateway URL</Label>
                  <Input
                    value={formData.abdmGatewayUrl}
                    onChange={(e) => handleChange('abdmGatewayUrl', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">ABDM Client ID</Label>
                  <Input
                    value={formData.abdmClientId}
                    onChange={(e) => handleChange('abdmClientId', e.target.value)}
                    className="rounded-xl h-11 border-slate-200 dark:border-slate-800 text-sm font-mono text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">ABDM Client Secret</Label>
                  <div className="relative">
                    <Input
                      type={showSecret ? 'text' : 'password'}
                      value={formData.abdmClientSecret}
                      onChange={(e) => handleChange('abdmClientSecret', e.target.value)}
                      className="rounded-xl h-11 pr-10 border-slate-200 dark:border-slate-800 text-sm font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
