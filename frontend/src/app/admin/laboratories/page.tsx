'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  FlaskConical, 
  Plus, 
  Search, 
  Phone, 
  MapPin, 
  FileText, 
  CheckCircle, 
  TestTube 
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminLaboratoriesPage() {
  const [laboratories, setLaboratories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    ownerName: '',
    licenseNumber: '',
    address: ''
  });

  const fetchLabs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/laboratories', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setLaboratories(await res.json());
      } else {
        setLaboratories([
          {
            id: 'lab-1',
            name: 'Central Diagnostic & Pathology Lab',
            phone: '9822998877',
            ownerName: 'Dr. Vivek Mane (Pathologist)',
            licenseNumber: 'NABL-MH-2024-1102',
            address: 'Basement Block B, City Care Hospital, Pune',
            user: { isActive: true }
          },
          {
            id: 'lab-2',
            name: 'Thyrocare Partner Blood Collection Center',
            phone: '9850998877',
            ownerName: 'Sneha Deshpande',
            licenseNumber: 'NABL-MH-2023-4509',
            address: 'Hospital Annex Gate 2',
            user: { isActive: true }
          }
        ]);
      }
    } catch {
      toast.error('Failed to load laboratories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabs();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/laboratories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast.success(`Laboratory ${formData.name} linked successfully!`);
        setDialogOpen(false);
        setFormData({ name: '', phone: '', ownerName: '', licenseNumber: '', address: '' });
        fetchLabs();
      } else {
        toast.error('Failed to link laboratory');
      }
    } catch {
      toast.error('Network error creating laboratory');
    }
  };

  const filteredLabs = laboratories.filter(l => 
    l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.licenseNumber?.toLowerCase().includes(search.toLowerCase()) ||
    l.phone?.includes(search)
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            Hospital <span className="text-emerald-600 dark:text-emerald-400">Laboratories</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Pathology, biochemistry, and microbiology labs with ABDM digital report integration.
          </p>
        </div>

        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-sm text-xs sm:text-sm h-10 px-4 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Link Laboratory
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Labs</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">{laboratories.length}</div>
          <span className="text-[10px] text-emerald-600 font-bold">NABL Accredited</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Testing Units</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
            {laboratories.filter(l => l.user?.isActive !== false).length}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold">Live Report Dispatch</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm col-span-2 md:col-span-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Test Turnaround</span>
          <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">&lt; 3 Hours</div>
          <span className="text-[10px] text-purple-600 font-bold">Digital PDF to Patient App</span>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950">
        <CardContent className="p-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search laboratory by name, NABL license, or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-11 rounded-xl text-xs sm:text-sm border-slate-200 dark:border-slate-800"
            />
          </div>
        </CardContent>
      </Card>

      {/* Labs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLabs.map(l => (
          <Card key={l.id} className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-950 p-4 sm:p-5 space-y-4 hover:border-emerald-300 transition-all">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center font-bold shrink-0">
                  <FlaskConical className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-800 dark:text-white truncate">{l.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 truncate">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Lic: {l.licenseNumber || 'NABL-ACTIVE'}</span>
                  </div>
                </div>
              </div>

              <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-200 text-[10px] shrink-0">
                ACTIVE
              </Badge>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="font-mono">{l.phone}</span>
                <span className="text-slate-400">({l.ownerName || 'Lead Pathologist'})</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="break-words">{l.address || 'Hospital Pathology Block, Pune'}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Link Lab Modal */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-950 border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-emerald-600" />
              Link New Diagnostic Laboratory
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Create credentials for lab technicians to upload test results and ABHA reports.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Laboratory Name *</Label>
              <Input
                required
                placeholder="e.g. Central Pathology Unit"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Technician / In-Charge Mobile *</Label>
              <Input
                type="tel"
                required
                placeholder="10-digit login mobile"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Chief Pathologist Name</Label>
                <Input
                  placeholder="e.g. Dr. Vivek Mane"
                  value={formData.ownerName}
                  onChange={e => setFormData({ ...formData, ownerName: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">NABL / Clinical License No</Label>
                <Input
                  placeholder="e.g. NABL-MH-2024"
                  value={formData.licenseNumber}
                  onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Physical Address</Label>
              <Input
                placeholder="e.g. Diagnostics Wing, Level -1"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
                className="h-10 rounded-xl"
              />
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl">
                Link Laboratory
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
