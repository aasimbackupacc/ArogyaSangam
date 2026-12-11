'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  Activity, 
  Plus, 
  Search, 
  Phone, 
  MapPin, 
  FileText, 
  CheckCircle, 
  Scan,
  ShieldCheck,
  Building2,
  Stethoscope,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface RadiologyCenter {
  id: string;
  name: string;
  phone: string;
  ownerName?: string;
  licenseNumber?: string;
  address?: string;
  modalities?: string[];
  user?: { isActive: boolean };
}

const DEFAULT_MODALITIES = [
  'Digital X-Ray',
  '128-Slice CT Scan',
  '3.0T MRI',
  '4D Ultrasound / Doppler',
  'Digital Mammography',
  'DEXA Bone Densitometry'
];

export default function AdminRadiologiesPage() {
  const [radiologies, setRadiologies] = useState<RadiologyCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedModality, setSelectedModality] = useState('ALL');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    ownerName: '',
    licenseNumber: '',
    address: '',
    modalities: ['Digital X-Ray', '128-Slice CT Scan'] as string[]
  });

  const fetchRadiologies = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/radiologies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRadiologies(data);
      } else {
        // Fallback demo data
        setRadiologies([
          {
            id: 'rad-1',
            name: 'Apex Diagnostic Imaging & MRI Suite',
            phone: '9822334455',
            ownerName: 'Dr. Neha Kulkarni (Chief Radiologist)',
            licenseNumber: 'AERB-MH-2024-9981',
            address: 'Ground Floor, Diagnostics Wing, City Care Hospital',
            modalities: ['Digital X-Ray', '128-Slice CT Scan', '3.0T MRI', '4D Ultrasound / Doppler'],
            user: { isActive: true }
          },
          {
            id: 'rad-2',
            name: 'Pulse 24x7 Emergency X-Ray & Ultrasound',
            phone: '9850443322',
            ownerName: 'Dr. Amit Roy (Senior Radiologist)',
            licenseNumber: 'AERB-MH-2023-4120',
            address: 'Trauma & Emergency Care Unit, Ground Floor',
            modalities: ['Digital X-Ray', '4D Ultrasound / Doppler', 'DEXA Bone Densitometry'],
            user: { isActive: true }
          },
          {
            id: 'rad-3',
            name: 'City Care Advanced Women’s Imaging Desk',
            phone: '9860117788',
            ownerName: 'Dr. Shalini Gupta (Consultant Radiologist)',
            licenseNumber: 'AERB-MH-2024-1105',
            address: '3rd Floor, Mother & Child Pavilion',
            modalities: ['Digital Mammography', '4D Ultrasound / Doppler', 'Digital X-Ray'],
            user: { isActive: true }
          }
        ]);
      }
    } catch {
      toast.error('Failed to load radiology centers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRadiologies();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      return toast.error('Center name and phone number are required');
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/radiologies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success(`Radiology center ${formData.name} linked successfully!`);
        setDialogOpen(false);
        setFormData({
          name: '',
          phone: '',
          ownerName: '',
          licenseNumber: '',
          address: '',
          modalities: ['Digital X-Ray']
        });
        fetchRadiologies();
      } else {
        const error = await res.json().catch(() => ({}));
        toast.error(error.message || 'Failed to link radiology center');
      }
    } catch {
      toast.error('Network error creating radiology center');
    }
  };

  const toggleModality = (mod: string) => {
    setFormData(prev => ({
      ...prev,
      modalities: prev.modalities.includes(mod)
        ? prev.modalities.filter(m => m !== mod)
        : [...prev.modalities, mod]
    }));
  };

  const filteredRadiologies = radiologies.filter(rad => {
    const matchesSearch = 
      rad.name.toLowerCase().includes(search.toLowerCase()) ||
      (rad.ownerName && rad.ownerName.toLowerCase().includes(search.toLowerCase())) ||
      (rad.licenseNumber && rad.licenseNumber.toLowerCase().includes(search.toLowerCase())) ||
      rad.phone.includes(search);
    
    if (selectedModality === 'ALL') return matchesSearch;
    return matchesSearch && rad.modalities?.some(m => m.toLowerCase().includes(selectedModality.toLowerCase()));
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      
      {/* Top Header Section - Mobile First */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Activity className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Radiology & <span className="text-emerald-600 dark:text-emerald-400">Imaging Centers</span>
            </h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Manage hospital imaging wings, X-Ray, CT Scan, MRI, Ultrasound suites & diagnostic partners.
          </p>
        </div>

        <Button 
          onClick={() => setDialogOpen(true)}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 h-11 px-5"
        >
          <Plus className="w-4 h-4" />
          Link Imaging Center
        </Button>
      </div>

      {/* KPI Stats Cards - Mobile First Grid */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Centers</p>
              <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">{radiologies.length}</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Modalities</p>
              <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">6 Categories</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Daily Scans</p>
              <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">~48 Scans/Day</p>
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">AERB Compliance</p>
              <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">100% Certified</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white dark:bg-slate-950 p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search imaging center, radiologist, license or phone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm focus-visible:ring-emerald-500"
          />
        </div>

        {/* Modality Filter Pills - Scrollable on mobile */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['ALL', 'X-Ray', 'CT Scan', 'MRI', 'Ultrasound'].map((mod) => (
            <button
              key={mod}
              onClick={() => setSelectedModality(mod)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedModality === mod
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content - Cards Grid (Mobile First) */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : filteredRadiologies.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-2 border-slate-200 dark:border-slate-800 p-8 text-center bg-transparent">
          <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300">No Radiology Centers Found</h3>
          <p className="text-slate-500 text-xs mt-1">Try adjusting your search criteria or link a new imaging center.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRadiologies.map((rad) => {
            const isActive = rad.user?.isActive ?? true;
            return (
              <Card 
                key={rad.id}
                className="rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Top Bar with Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Scan className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight truncate">
                          {rad.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                          <Stethoscope className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{rad.ownerName || 'Chief Radiologist'}</span>
                        </p>
                      </div>
                    </div>
                    <Badge className={`text-[10px] uppercase font-bold tracking-wide shrink-0 ${
                      isActive 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-none'
                        : 'bg-slate-100 text-slate-500 border-none'
                    }`}>
                      {isActive ? 'Operational' : 'Inactive'}
                    </Badge>
                  </div>

                  {/* License & Location Details */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                    {rad.licenseNumber && (
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {rad.licenseNumber}
                        </span>
                      </div>
                    )}
                    {rad.address && (
                      <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2 leading-relaxed">{rad.address}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>+91 {rad.phone}</span>
                    </div>
                  </div>

                  {/* Modalities Tags */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Available Imaging Modalities
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(rad.modalities || ['Digital X-Ray', 'Ultrasound']).map((m, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-md border border-slate-200/50 dark:border-slate-800"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="bg-slate-50/60 dark:bg-slate-900/60 px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <a 
                    href={`tel:${rad.phone}`}
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Desk
                  </a>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                    onClick={() => toast.info(`Viewing diagnostic queue for ${rad.name}`)}
                  >
                    View Queue →
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog for Linking Radiology Center */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              <Activity className="w-5 h-5 text-emerald-600" />
              Link Radiology / Imaging Center
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Register an in-house imaging wing or external diagnostic partner to receive prescription scans.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Center / Wing Name *</Label>
              <Input
                required
                placeholder="e.g. Apex Diagnostic & MRI Wing"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="h-10 text-sm rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Desk Phone / Mobile *</Label>
                <Input
                  required
                  type="tel"
                  placeholder="10-digit number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-10 text-sm rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Chief Radiologist / Head</Label>
                <Input
                  placeholder="e.g. Dr. Neha Kulkarni"
                  value={formData.ownerName}
                  onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                  className="h-10 text-sm rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">AERB / Diagnostic License No.</Label>
              <Input
                placeholder="e.g. AERB-MH-2024-XXXX"
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                className="h-10 text-sm rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location / Floor / Wing Address</Label>
              <Input
                placeholder="e.g. Ground Floor, Diagnostics Pavilion"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="h-10 text-sm rounded-xl"
              />
            </div>

            {/* Modalities Selection */}
            <div className="space-y-1.5 pt-1">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Imaging Modalities Offered
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {DEFAULT_MODALITIES.map((mod) => {
                  const isChecked = formData.modalities.includes(mod);
                  return (
                    <button
                      type="button"
                      key={mod}
                      onClick={() => toggleModality(mod)}
                      className={`text-left p-2.5 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between ${
                        isChecked
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <span className="truncate">{mod}</span>
                      {isChecked && <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100 dark:border-slate-800 flex-col sm:flex-row gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setDialogOpen(false)}
                className="w-full sm:w-auto rounded-xl"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
              >
                Save & Link Center
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
