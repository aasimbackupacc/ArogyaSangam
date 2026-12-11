'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Printer, 
  Search, 
  DollarSign, 
  Percent, 
  Calendar, 
  FileCheck, 
  CreditCard,
  Briefcase,
  Layers,
  Settings,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  BedDouble
} from 'lucide-react';
import { format } from 'date-fns';

export function BillingDashboard() {
  const router = useRouter();
  
  // Hospital Settings
  const [clinicName, setClinicName] = useState('City Care Hospital');
  
  // Data States
  const [patients, setPatients] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [pendingDischarges, setPendingDischarges] = useState<any[]>([]);
  const [selectedPendingDischarge, setSelectedPendingDischarge] = useState<any>(null);
  const [finalizeDischargeOnSave, setFinalizeDischargeOnSave] = useState(true);
  const [autoLoadedAllocationId, setAutoLoadedAllocationId] = useState<string | null>(null);
  
  // Loading states
  const [loading, setLoading] = useState(true);

  // Active Patient Selection
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);

  // Smart Template Builder Form
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateDesc, setNewTemplateDesc] = useState('');
  const [newTemplateItems, setNewTemplateItems] = useState<any[]>([{ description: '', unitPrice: '', quantity: '1' }]);

  // Active Billing Items Form
  const [billItems, setBillItems] = useState<any[]>([
    { description: 'OPD Consultation Fee', unitPrice: 500, quantity: 1 }
  ]);
  const [currentItem, setCurrentItem] = useState({ description: '', unitPrice: '', quantity: '1' });

  // Bill Financial Settings
  const [discountPercent, setDiscountPercent] = useState('0');
  const [taxPercent, setTaxPercent] = useState('18'); // 18% default GST
  const [paymentStatus, setPaymentStatus] = useState('UNPAID'); // PAID, UNPAID, PARTIALLY_PAID
  const [paymentMethod, setPaymentMethod] = useState('CASH'); // CASH, CARD, UPI, NET_BANKING, INSURANCE
  const [invoiceDate, setInvoiceDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [billNotes, setBillNotes] = useState('Thank you for choosing Arogya Sangam. Wishing you a speedy recovery!');

  // Print Mode State
  const [printInvoice, setPrintInvoice] = useState<any>(null);
  const [viewInvoice, setViewInvoice] = useState<any>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const [invoiceDateFilter, setInvoiceDateFilter] = useState('');

  // Fetch Core Data
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const queryDate = invoiceDateFilter ? `?date=${invoiceDateFilter}` : '';
      const [patRes, tempRes, invRes, pendRes] = await Promise.all([
        fetch('/api/billing/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/billing/templates', { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`/api/billing/invoices${queryDate}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/billing/pending-discharges', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (patRes.ok) setPatients(await patRes.json());
      if (tempRes.ok) setTemplates(await tempRes.json());
      if (invRes.ok) setInvoices(await invRes.json());
      if (pendRes.ok) {
        const pendList = await pendRes.json();
        setPendingDischarges(pendList);
        const paramAllocId = typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('allocationId')
          : null;
        if (paramAllocId && paramAllocId !== autoLoadedAllocationId) {
          const matched = pendList.find((a: any) => a.id === paramAllocId);
          if (matched) {
            loadPendingDischargeBill(matched);
            setAutoLoadedAllocationId(paramAllocId);
          }
        }
      }
    } catch {
      toast.error('Network error fetching billing data');
    } finally {
      setLoading(false);
    }
  };

  const getStayDays = (admittedAt: string) => {
    if (!admittedAt) return 1;
    const ms = Date.now() - new Date(admittedAt).getTime();
    return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
  };

  const loadPendingDischargeBill = (adm: any) => {
    const days = getStayDays(adm.admittedAt);
    const bedCharge = Number(adm.bed?.pricePerDay || 0);
    setSelectedPatient(adm.patient);
    setSelectedPendingDischarge(adm);
    setFinalizeDischargeOnSave(true);
    setBillItems([
      {
        description: `IPD Bed & Room Charges - Room ${adm.bed?.room?.roomNumber || ''} Bed ${adm.bed?.bedNumber || ''} (${days} Day${days > 1 ? 's' : ''})`.trim(),
        unitPrice: bedCharge,
        quantity: days,
      },
    ]);
    const summaryParts = [
      adm.dischargeDiagnosis ? `Diagnosis: ${adm.dischargeDiagnosis}` : '',
      adm.treatmentSummary ? `Treatment: ${adm.treatmentSummary}` : '',
    ].filter(Boolean);
    setBillNotes(
      summaryParts.length > 0
        ? `IPD Discharge Summary — ${summaryParts.join(' | ')}`
        : 'IPD Discharge Billing Statement. Wishing you a speedy recovery!'
    );
    toast.success(`Loaded IPD discharge bill summary for ${adm.patient?.name}`);
  };

  useEffect(() => {
    fetchData();
  }, [invoiceDateFilter]);

  // Filter Patients
  const filteredPatients = patients.filter(p => 
    p.name?.toLowerCase().includes(patientSearch.toLowerCase()) || 
    p.phone?.includes(patientSearch)
  );

  // Handle Template Item Row additions
  const handleAddTemplateItemRow = () => {
    setNewTemplateItems([...newTemplateItems, { description: '', unitPrice: '', quantity: '1' }]);
  };

  const handleRemoveTemplateItemRow = (idx: number) => {
    setNewTemplateItems(newTemplateItems.filter((_, i) => i !== idx));
  };

  const handleUpdateTemplateItem = (idx: number, field: string, value: string) => {
    const updated = [...newTemplateItems];
    updated[idx][field] = value;
    setNewTemplateItems(updated);
  };

  // Submit Template
  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return toast.error('Template Name is required');
    const validItems = newTemplateItems.filter(it => it.description.trim() && it.unitPrice);
    if (validItems.length === 0) return toast.error('Add at least one item to template');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/billing/templates', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newTemplateName,
          description: newTemplateDesc,
          items: validItems
        })
      });
      if (res.ok) {
        toast.success('Billing template saved successfully');
        setIsTemplateModalOpen(false);
        setNewTemplateName('');
        setNewTemplateDesc('');
        setNewTemplateItems([{ description: '', unitPrice: '', quantity: '1' }]);
        fetchData();
      } else {
        toast.error('Failed to save template');
      }
    } catch {
      toast.error('Network error');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/billing/templates/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Template deleted');
        fetchData();
      } else {
        toast.error('Failed to delete template');
      }
    } catch {
      toast.error('Network error');
    }
  };

  const handleApplyTemplate = (template: any) => {
    const mapped = template.items.map((it: any) => ({
      description: it.description,
      unitPrice: it.unitPrice,
      quantity: it.quantity || 1
    }));
    setBillItems([...billItems, ...mapped]);
    toast.success(`Loaded items from "${template.name}"`);
  };

  // Active Billing Items Handlers
  const handleAddBillItem = () => {
    if (!currentItem.description.trim()) return toast.error('Enter item description');
    if (!currentItem.unitPrice || parseFloat(currentItem.unitPrice) <= 0) return toast.error('Enter a valid price');
    const qty = parseInt(currentItem.quantity || '1', 10);
    if (qty <= 0) return toast.error('Quantity must be at least 1');

    setBillItems([...billItems, {
      description: currentItem.description.trim(),
      unitPrice: parseFloat(currentItem.unitPrice),
      quantity: qty
    }]);

    setCurrentItem({ description: '', unitPrice: '', quantity: '1' });
  };

  const handleRemoveBillItem = (index: number) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  // Calculations
  const subtotal = billItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);
  const discountAmount = (subtotal * (parseFloat(discountPercent || '0') / 100));
  const postDiscount = Math.max(0, subtotal - discountAmount);
  const taxAmount = (postDiscount * (parseFloat(taxPercent || '0') / 100));
  const total = postDiscount + taxAmount;

  // Linked IPD discharge allocation for the active patient (explicit or matching patientId)
  const activeDischargeAllocation =
    selectedPendingDischarge ||
    (selectedPatient
      ? pendingDischarges.find((a) => a.patientId === selectedPatient.id || a.patient?.id === selectedPatient.id)
      : null);

  // Submit Invoice
  const handleSaveInvoice = async () => {
    if (!selectedPatient) return toast.error('Please select a patient for this bill');
    if (billItems.length === 0) return toast.error('Add at least one billing item to proceed');

    try {
      const token = localStorage.getItem('token');
      const shouldDischarge = Boolean(activeDischargeAllocation && finalizeDischargeOnSave);
      const res = await fetch('/api/billing/invoices', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          allocationId: shouldDischarge ? activeDischargeAllocation.id : undefined,
          date: invoiceDate,
          dueDate: dueDate,
          status: paymentStatus,
          paymentMethod: paymentMethod,
          discount: parseFloat(discountPercent || '0'),
          tax: parseFloat(taxPercent || '0'),
          subtotal,
          total,
          notes: billNotes,
          items: billItems
        })
      });

      if (res.ok) {
        const result = await res.json();
        toast.success(
          result.discharged
            ? 'Invoice saved! Patient discharged and bed is now Available.'
            : 'Invoice generated and sent to patient dashboard!'
        );
        setSelectedPatient(null);
        setSelectedPendingDischarge(null);
        setBillItems([{ description: 'OPD Consultation Fee', unitPrice: 500, quantity: 1 }]);
        setDiscountPercent('0');
        setTaxPercent('18');
        setPaymentStatus('UNPAID');
        setPaymentMethod('CASH');
        setBillNotes('Thank you for choosing Arogya Sangam. Wishing you a speedy recovery!');
        fetchData();
      } else {
        toast.error('Failed to create invoice');
      }
    } catch {
      toast.error('Network error saving invoice');
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!confirm('Are you sure you want to delete / void this invoice?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/billing/invoices/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Invoice voided successfully');
        fetchData();
      } else {
        toast.error('Failed to delete invoice');
      }
    } catch {
      toast.error('Network error');
    }
  };

  const handlePrint = (invoice: any) => {
    setPrintInvoice(invoice);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleDownloadPdf = async (invoice: any) => {
    setDownloadingId(invoice.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/billing/invoices/${invoice.id}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to generate invoice PDF');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoice.billNumber || invoice.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded ${invoice.billNumber}.pdf`);
    } catch {
      toast.error('Failed to download invoice PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const getInvoiceAmounts = (inv: any) => {
    const sub = Number(inv?.subtotal || 0);
    const discPct = Number(inv?.discount || 0);
    const discAmt = sub * (discPct / 100);
    const postDisc = Math.max(0, sub - discAmt);
    const tPct = Number(inv?.tax || 0);
    const tAmt = postDisc * (tPct / 100);
    return { sub, discPct, discAmt, tPct, tAmt, total: Number(inv?.total ?? postDisc + tAmt) };
  };

  const getAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    return new Date().getFullYear() - new Date(dobString).getFullYear();
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto animate-in fade-in duration-500 pb-12">
      {/* Print styling preservation */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-invoice-area, #print-invoice-area * {
            visibility: visible;
          }
          #print-invoice-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>

      {/* Hidden Print Wrapper */}
      {printInvoice && (
        <div id="print-invoice-area" className="hidden print:block bg-white p-8 font-sans text-slate-800">
          <div className="flex justify-between items-start border-b pb-6 mb-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-emerald-700">{clinicName}</h1>
              <p className="text-xs text-slate-500 mt-1">Invoice Statement & Healthcare Receipt</p>
            </div>
            <div className="text-right">
              <h2 className="text-xl font-bold">{printInvoice.billNumber}</h2>
              <p className="text-xs text-slate-500 mt-0.5">Date: {format(new Date(printInvoice.date), 'dd MMM yyyy')}</p>
              {printInvoice.dueDate && <p className="text-xs text-slate-500">Due: {format(new Date(printInvoice.dueDate), 'dd MMM yyyy')}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
            <div>
              <div className="text-xs uppercase font-bold text-slate-400">Billed To:</div>
              <div className="font-bold text-slate-900 mt-1">{printInvoice.patient?.name}</div>
              <div className="text-slate-600 mt-0.5">{printInvoice.patient?.gender} • {getAge(printInvoice.patient?.dob)} Years</div>
              <div className="text-slate-600">{printInvoice.patient?.phone}</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase font-bold text-slate-400">Payment Summary:</div>
              <div className="mt-1 font-bold">
                Status: <span className={`uppercase ${printInvoice.status === 'PAID' ? 'text-emerald-600' : printInvoice.status === 'PARTIALLY_PAID' ? 'text-amber-600' : 'text-rose-600'}`}>{printInvoice.status}</span>
              </div>
              {printInvoice.paymentMethod && <div className="text-slate-600 mt-0.5">Method: {printInvoice.paymentMethod}</div>}
            </div>
          </div>

          <table className="w-full text-sm text-left border-collapse mb-8">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-50 text-slate-700">
                <th className="py-2.5 px-3 font-bold">Item Description</th>
                <th className="py-2.5 px-3 font-bold text-right">Unit Price</th>
                <th className="py-2.5 px-3 font-bold text-center">Qty</th>
                <th className="py-2.5 px-3 font-bold text-right">Total Price</th>
              </tr>
            </thead>
            <tbody>
              {printInvoice.items?.map((it: any, i: number) => (
                <tr key={i} className="border-b border-slate-200">
                  <td className="py-3 px-3">{it.description}</td>
                  <td className="py-3 px-3 text-right">₹ {it.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-center">{it.quantity}</td>
                  <td className="py-3 px-3 text-right font-bold">₹ {it.totalPrice.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal:</span>
                <span className="font-bold">₹ {printInvoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Discount ({printInvoice.discount}%):</span>
                <span className="font-bold text-emerald-600">- ₹ {getInvoiceAmounts(printInvoice).discAmt.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Tax ({printInvoice.tax}%):</span>
                <span className="font-bold">₹ {getInvoiceAmounts(printInvoice).tAmt.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-2 text-base font-bold">
                <span>Grand Total:</span>
                <span className="text-emerald-700 font-black">₹ {printInvoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t text-center text-[10px] text-slate-400">
            This is a computer-generated statement issued on behalf of {clinicName}. No signature is required.
          </div>
        </div>
      )}

      {/* Screen Header - Mobile First & Dark Mode Ready */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
              Hospital <span className="text-emerald-600 dark:text-emerald-400">Billing Desk</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
              Generate patient invoices, calculate taxes, apply discounts, and manage financial receipts.
            </p>
          </div>
        </div>

        {/* Quick action: Smart Packages / Templates Modal */}
        <Dialog open={isTemplateModalOpen} onOpenChange={setIsTemplateModalOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all gap-1.5 h-10 self-stretch sm:self-auto">
            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Billing Templates ({templates.length})
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 text-slate-800 dark:text-white max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600" />
                Billing Packages & Templates
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400">
                Predefine sets of items (e.g. Normal Delivery Package, OPD Checkup) to fill bills with one click.
              </DialogDescription>
            </DialogHeader>

            {/* Existing templates list */}
            <div className="space-y-2 my-3">
              {templates.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No billing templates saved yet.</p>
              ) : (
                templates.map((tpl) => (
                  <div key={tpl.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-white truncate">{tpl.name}</h4>
                      <p className="text-xs text-slate-400 truncate">{tpl.items?.length || 0} line items • {tpl.description || 'Quick package'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => { handleApplyTemplate(tpl); setIsTemplateModalOpen(false); }}
                        className="h-8 text-xs font-semibold text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      >
                        Apply
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleDeleteTemplate(tpl.id)}
                        className="h-8 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Create new template form */}
            <form onSubmit={handleSaveTemplate} className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Create New Package Template</h4>
              <Input 
                placeholder="Template Name (e.g. Minor Surgery Package)"
                value={newTemplateName}
                onChange={e => setNewTemplateName(e.target.value)}
                className="rounded-xl h-10 text-xs bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
              />
              <div className="space-y-2">
                {newTemplateItems.map((it, idx) => (
                  <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                    <Input 
                      placeholder="Item name"
                      value={it.description}
                      onChange={e => handleUpdateTemplateItem(idx, 'description', e.target.value)}
                      className="rounded-xl h-9 text-xs flex-1 min-w-[140px] bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                    />
                    <Input 
                      type="number"
                      placeholder="Price"
                      value={it.unitPrice}
                      onChange={e => handleUpdateTemplateItem(idx, 'unitPrice', e.target.value)}
                      className="rounded-xl h-9 text-xs w-24 shrink-0 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                    />
                    {newTemplateItems.length > 1 && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveTemplateItemRow(idx)} className="h-9 px-2 text-rose-500">
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleAddTemplateItemRow} className="text-xs text-emerald-600">
                  + Add Item Row
                </Button>
                <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs">
                  Save Template
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs Layout */}
      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl flex h-auto max-w-full overflow-x-auto border border-slate-200/80 dark:border-slate-800">
          <TabsTrigger 
            value="create" 
            className="rounded-xl px-4 sm:px-5 py-2 text-xs font-bold transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-950 data-[state=active]:text-emerald-600 dark:data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400"
          >
            Create Invoice
          </TabsTrigger>
          <TabsTrigger 
            value="history" 
            className="rounded-xl px-4 sm:px-5 py-2 text-xs font-bold transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-950 data-[state=active]:text-emerald-600 dark:data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm text-slate-600 dark:text-slate-400"
          >
            Invoice History ({invoices.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Create Invoice */}
        <TabsContent value="create" className="space-y-6 outline-none">
          {pendingDischarges.length > 0 && (
            <Card className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 shadow-sm overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-3.5 border-b border-amber-200/70 dark:border-amber-800/50 flex flex-wrap flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-sm sm:text-base font-bold text-amber-900 dark:text-amber-300 flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    Pending IPD Discharge Summaries ({pendingDischarges.length})
                  </CardTitle>
                  <CardDescription className="text-xs text-amber-800/80 dark:text-amber-400/80">
                    Load a patient's discharge summary to generate their final bill, mark them discharged, and free their bed.
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {pendingDischarges.map((adm) => {
                    const days = getStayDays(adm.admittedAt);
                    const isLoaded = selectedPendingDischarge?.id === adm.id;
                    return (
                      <div
                        key={adm.id}
                        className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                          isLoaded
                            ? 'bg-white dark:bg-slate-900 border-emerald-500 ring-1 ring-emerald-500/40'
                            : 'bg-white dark:bg-slate-950 border-amber-200/80 dark:border-amber-800/60'
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {adm.patient?.name}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 shrink-0">
                              Bed {adm.bed?.bedNumber} ({adm.bed?.room?.roomNumber})
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-3 gap-y-0.5">
                            <span>Stay: <strong>{days} day{days > 1 ? 's' : ''}</strong></span>
                            <span>Rate: <strong>₹ {Number(adm.bed?.pricePerDay || 0)}/day</strong></span>
                            <span>Phone: {adm.patient?.phone}</span>
                          </div>
                          {(adm.dischargeDiagnosis || adm.treatmentSummary) && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg line-clamp-2">
                              <strong>Dx:</strong> {adm.dischargeDiagnosis || 'N/A'}
                              {adm.treatmentSummary ? ` • ${adm.treatmentSummary}` : ''}
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => loadPendingDischargeBill(adm)}
                          className={`w-full h-9 rounded-xl text-xs font-bold ${
                            isLoaded
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-amber-600 hover:bg-amber-700 text-white'
                          }`}
                        >
                          {isLoaded ? 'Discharge Bill Loaded ✓' : 'Load Discharge Bill Summary'}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column (8 cols): Patient Selection & Line Items */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Patient Selector Card */}
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 px-4 sm:px-6 py-3.5 flex flex-wrap flex-row items-center justify-between gap-2">
                <CardTitle className="text-sm sm:text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> Patient Selection
                </CardTitle>
                
                {/* Search / Select Patient Dialog */}
                <Dialog open={isPatientModalOpen} onOpenChange={setIsPatientModalOpen}>
                  <DialogTrigger className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all gap-1.5 h-8.5 outline-none shrink-0">
                    <Search className="w-3.5 h-3.5 text-emerald-600" /> Select Patient
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 text-slate-800 dark:text-white">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-bold">Search Hospital Patients</DialogTitle>
                    </DialogHeader>
                    <div className="relative my-3">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <Input 
                        placeholder="Search by patient name or phone..." 
                        value={patientSearch}
                        onChange={e => setPatientSearch(e.target.value)}
                        className="pl-9 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-sm"
                      />
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {filteredPatients.length === 0 ? (
                        <p className="text-center py-6 text-xs text-slate-400">No patients found.</p>
                      ) : (
                        filteredPatients.map(p => (
                          <div 
                            key={p.id} 
                            onClick={() => {
                              setSelectedPatient(p);
                              setIsPatientModalOpen(false);
                              setPatientSearch('');
                            }}
                            className="p-3 border border-slate-100 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 rounded-xl cursor-pointer transition-all flex justify-between items-center"
                          >
                            <div>
                              <div className="font-bold text-slate-800 dark:text-white text-sm">{p.name}</div>
                              <div className="text-xs text-slate-400 mt-0.5">{p.phone} • {p.gender}</div>
                            </div>
                            <span className="text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md">
                              Select
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-5">
                {selectedPatient ? (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-emerald-50/40 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-800/60 p-3.5 rounded-xl">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">{selectedPatient.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        Phone: {selectedPatient.phone} • Gender: {selectedPatient.gender} • Age: {getAge(selectedPatient.dob)} Years
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setSelectedPatient(null);
                        setSelectedPendingDischarge(null);
                      }} 
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-2 rounded-lg text-xs"
                    >
                      Change Patient
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400 dark:text-slate-500 font-medium text-xs sm:text-sm">
                    No patient selected. Click <strong className="text-emerald-600 dark:text-emerald-400 font-semibold cursor-pointer" onClick={() => setIsPatientModalOpen(true)}>"Select Patient"</strong> above to bind this bill.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Line Items Builder Card */}
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 px-4 sm:px-6 py-3.5 flex flex-wrap flex-row items-center justify-between gap-2">
                <CardTitle className="text-sm sm:text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> Invoice Line Items
                </CardTitle>
                <span className="text-xs font-semibold text-slate-400">
                  {billItems.length} {billItems.length === 1 ? 'item' : 'items'}
                </span>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-6 space-y-6">
                {/* Inputs to append line item - Dark Mode Styled */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-900/70 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Item Description</Label>
                    <Input 
                      placeholder="e.g. OPD Consultation / Blood Test / ICU Bed Day" 
                      value={currentItem.description}
                      onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-xl text-sm h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Price (₹)</Label>
                    <Input 
                      type="number"
                      placeholder="0.00" 
                      value={currentItem.unitPrice}
                      onChange={e => setCurrentItem({ ...currentItem, unitPrice: e.target.value })}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-xl text-sm h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Quantity</Label>
                    <Input 
                      type="number"
                      placeholder="1" 
                      value={currentItem.quantity}
                      onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white rounded-xl text-sm h-10"
                    />
                  </div>
                  <Button 
                    type="button" 
                    onClick={currentItem.description.trim() ? handleAddBillItem : undefined}
                    className="w-full sm:col-span-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl mt-1 shadow-sm transition-all"
                  >
                    + Add Line Item
                  </Button>
                </div>

                {/* Table containing added items */}
                {billItems.length > 0 && (
                  <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-x-auto shadow-sm">
                    <Table>
                      <TableHeader className="bg-slate-50/80 dark:bg-slate-900/80">
                        <TableRow className="border-b border-slate-200/80 dark:border-slate-800">
                          <TableHead className="font-bold text-xs text-slate-600 dark:text-slate-400 p-3">Description</TableHead>
                          <TableHead className="font-bold text-xs text-slate-600 dark:text-slate-400 p-3 text-right">Unit Price</TableHead>
                          <TableHead className="font-bold text-xs text-slate-600 dark:text-slate-400 p-3 text-center">Qty</TableHead>
                          <TableHead className="font-bold text-xs text-slate-600 dark:text-slate-400 p-3 text-right">Total (₹)</TableHead>
                          <TableHead className="font-bold text-xs text-slate-600 dark:text-slate-400 p-3 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {billItems.map((it, idx) => (
                          <TableRow key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                            <TableCell className="font-bold text-slate-800 dark:text-slate-200 text-xs p-3">{it.description}</TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-400 text-xs p-3 text-right">
                              <Input
                                type="number"
                                min={0}
                                value={it.unitPrice}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setBillItems(billItems.map((item, i) => i === idx ? { ...item, unitPrice: isNaN(val) ? 0 : val } : item));
                                }}
                                className="h-8 w-24 ml-auto text-right text-xs rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                              />
                            </TableCell>
                            <TableCell className="text-slate-600 dark:text-slate-400 text-xs p-3 text-center">
                              <Input
                                type="number"
                                min={1}
                                value={it.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  setBillItems(billItems.map((item, i) => i === idx ? { ...item, quantity: isNaN(val) || val < 1 ? 1 : val } : item));
                                }}
                                className="h-8 w-16 mx-auto text-center text-xs rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                              />
                            </TableCell>
                            <TableCell className="font-bold text-slate-800 dark:text-slate-200 text-xs p-3 text-right">₹ {(it.unitPrice * it.quantity).toFixed(2)}</TableCell>
                            <TableCell className="text-right p-3">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleRemoveBillItem(idx)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 h-7 px-2 text-xs"
                              >
                                Remove
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column (4 cols): Invoice Summary & Calculations - Fully Dark Mode Styled */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 px-5 py-3.5">
                <CardTitle className="text-sm sm:text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Invoice Summary
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-5 space-y-5">
                
                {/* Discount & Tax */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Discount (%)</Label>
                    <Input 
                      type="number"
                      value={discountPercent}
                      onChange={e => setDiscountPercent(e.target.value)}
                      className="rounded-xl font-bold bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tax / GST (%)</Label>
                    <Input 
                      type="number"
                      value={taxPercent}
                      onChange={e => setTaxPercent(e.target.value)}
                      className="rounded-xl font-bold bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white text-sm"
                    />
                  </div>
                </div>

                {/* Status & Method Dropdowns - Styled with Dark Backgrounds & Contrast */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Payment Status</Label>
                    <select
                      className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      value={paymentStatus}
                      onChange={e => setPaymentStatus(e.target.value)}
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PAID">PAID</option>
                      <option value="PARTIALLY_PAID">PARTIALLY PAID</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Payment Method</Label>
                    <select
                      className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value)}
                    >
                      <option value="CASH">CASH</option>
                      <option value="CARD">CARD / POS</option>
                      <option value="UPI">UPI / QR</option>
                      <option value="NET_BANKING">NET BANKING</option>
                      <option value="INSURANCE">TPA INSURANCE</option>
                    </select>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-emerald-600" /> Invoice Date
                    </Label>
                    <Input 
                      type="date"
                      value={invoiceDate}
                      onChange={e => setInvoiceDate(e.target.value)}
                      className="rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-emerald-600" /> Due Date
                    </Label>
                    <Input 
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                      className="rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Invoice Notes / Instructions</Label>
                  <textarea
                    rows={2}
                    value={billNotes}
                    onChange={e => setBillNotes(e.target.value)}
                    className="w-full text-xs font-medium p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Totals Summary */}
                <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">₹ {subtotal.toFixed(2)}</span>
                  </div>
                  {parseFloat(discountPercent || '0') > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600 dark:text-emerald-400">
                      <span>Discount ({discountPercent}%):</span>
                      <span className="font-semibold">- ₹ {discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Tax ({taxPercent}%):</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">₹ {taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-sm font-black text-slate-800 dark:text-white">
                    <span>Total Payable:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 text-base">₹ {total.toFixed(2)}</span>
                  </div>
                </div>

                {activeDischargeAllocation && (
                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={finalizeDischargeOnSave}
                      onChange={(e) => setFinalizeDischargeOnSave(e.target.checked)}
                      className="mt-0.5 rounded accent-emerald-600 shrink-0"
                    />
                    <span className="text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
                      <strong>Complete IPD Discharge & Free Bed</strong> — Mark {selectedPatient?.name} as <strong>Discharged</strong> and set Bed <strong>{activeDischargeAllocation.bed?.bedNumber}</strong> back to <strong>Available</strong>.
                    </span>
                  </label>
                )}

                <Button 
                  onClick={handleSaveInvoice}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-emerald-600/25 transition-all text-sm h-12"
                >
                  {activeDischargeAllocation && finalizeDischargeOnSave
                    ? 'Generate Bill & Finalize Discharge'
                    : 'Generate & Save Invoice'}
                </Button>
              </CardContent>
            </Card>
          </div>
          </div>
        </TabsContent>

        {/* Tab 2: Invoice Archive / History */}
        <TabsContent value="history" className="outline-none">
          <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Hospital Invoices Archive</CardTitle>
                <CardDescription className="text-xs text-slate-400">Review, print statements, or void existing invoices.</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Filter Date:</span>
                <Input 
                  type="date"
                  value={invoiceDateFilter}
                  onChange={(e) => setInvoiceDateFilter(e.target.value)}
                  className="bg-white dark:bg-slate-900 h-9 rounded-xl border-slate-200 dark:border-slate-800 text-xs flex-1 sm:w-40"
                />
                {invoiceDateFilter && (
                  <Button variant="ghost" size="sm" onClick={() => setInvoiceDateFilter('')} className="text-xs text-slate-500">
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center text-slate-500 font-medium">Loading invoices archive...</div>
              ) : invoices.length === 0 ? (
                <div className="p-12 text-center text-slate-400 text-xs">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  No invoice statements found for this period.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-50/80 dark:bg-slate-900/80">
                      <TableRow className="border-b border-slate-200/80 dark:border-slate-800">
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider">Bill #</TableHead>
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider">Patient</TableHead>
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider">Date</TableHead>
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider">Total (₹)</TableHead>
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</TableHead>
                        <TableHead className="px-5 py-3 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {invoices.map(inv => (
                        <TableRow key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                          <td className="px-5 py-3.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{inv.billNumber}</td>
                          <td className="px-5 py-3.5">
                            <div>
                              <div className="text-xs font-bold text-slate-800 dark:text-white">{inv.patient?.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">{inv.patient?.phone}</div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                            {format(new Date(inv.date), 'dd MMM yyyy')}
                          </td>
                          <td className="px-5 py-3.5 text-xs font-bold text-slate-800 dark:text-white">
                            ₹ {inv.total.toFixed(2)}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              inv.status === 'PAID'
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : inv.status === 'PARTIALLY_PAID'
                                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                            }`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setViewInvoice(inv)}
                                className="h-7 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                View
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handleDownloadPdf(inv)}
                                disabled={downloadingId === inv.id}
                                className="h-7 text-xs font-semibold rounded-lg text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                              >
                                <Download className="w-3 h-3 mr-1" />
                                {downloadingId === inv.id ? 'Downloading...' : 'Download PDF'}
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => handlePrint(inv)}
                                className="h-7 text-xs font-semibold rounded-lg text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              >
                                Print
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleDeleteInvoice(inv.id)}
                                className="h-7 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg px-2"
                              >
                                Void
                              </Button>
                            </div>
                          </td>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Invoice Modal */}
      <Dialog open={!!viewInvoice} onOpenChange={(open) => !open && setViewInvoice(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 text-slate-800 dark:text-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center justify-between">
              <span>Invoice {viewInvoice?.billNumber}</span>
            </DialogTitle>
          </DialogHeader>
          
          {viewInvoice && (
            <div className="space-y-6 pt-2 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="font-black text-lg text-emerald-600 dark:text-emerald-400">{clinicName}</h3>
                  <p className="text-xs text-slate-400">Official Receipt & Bill Voucher</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Date: {format(new Date(viewInvoice.date), 'dd MMM yyyy')}</p>
                  <p className="text-xs text-slate-400">Payment: {viewInvoice.paymentMethod} • {viewInvoice.status}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl space-y-1">
                <p className="text-slate-400 uppercase text-[10px] font-bold">Billed Patient</p>
                <p className="font-bold text-slate-900 dark:text-white">{viewInvoice.patient?.name}</p>
                <p className="text-xs text-slate-500">{viewInvoice.patient?.phone} • {viewInvoice.patient?.gender}</p>
              </div>

              {/* Items table */}
              <div className="border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[380px]">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-2.5">Item</th>
                      <th className="p-2.5 text-right">Price</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {viewInvoice.items?.map((it: any, i: number) => (
                      <tr key={i}>
                        <td className="p-2.5 font-medium">{it.description}</td>
                        <td className="p-2.5 text-right font-mono">₹ {it.unitPrice.toFixed(2)}</td>
                        <td className="p-2.5 text-center">{it.quantity}</td>
                        <td className="p-2.5 text-right font-mono font-bold">₹ {it.totalPrice.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-full sm:w-56 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal:</span>
                    <span>₹ {viewInvoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount ({viewInvoice.discount}%):</span>
                    <span>- ₹ {getInvoiceAmounts(viewInvoice).discAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Tax ({viewInvoice.tax}%):</span>
                    <span>₹ {getInvoiceAmounts(viewInvoice).tAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
                    <span>Grand Total:</span>
                    <span className="text-emerald-600 font-black">₹ {viewInvoice.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap justify-end gap-2">
                <Button 
                  variant="outline"
                  onClick={() => handleDownloadPdf(viewInvoice)}
                  disabled={downloadingId === viewInvoice.id}
                  className="rounded-xl text-xs gap-1.5 border-slate-200 dark:border-slate-800"
                >
                  <Download className="w-3.5 h-3.5" />
                  {downloadingId === viewInvoice.id ? 'Downloading...' : 'Download PDF'}
                </Button>
                <Button 
                  onClick={() => handlePrint(viewInvoice)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Statement
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
