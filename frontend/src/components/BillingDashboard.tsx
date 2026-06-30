'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  X
} from 'lucide-react';
import { format } from 'date-fns';

export function BillingDashboard() {
  const router = useRouter();
  
  // Hospital Settings
  const [clinicName, setClinicName] = useState('Duocare Medical Center');
  
  // Data States
  const [patients, setPatients] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  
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
  const [taxPercent, setTaxPercent] = useState('18'); // 18% default GST/VAT
  const [paymentStatus, setPaymentStatus] = useState('UNPAID'); // PAID, UNPAID, PARTIALLY_PAID
  const [paymentMethod, setPaymentMethod] = useState('CASH'); // CASH, CARD, UPI, NET_BANKING, INSURANCE
  const [invoiceDate, setInvoiceDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [billNotes, setBillNotes] = useState('Thank you for choosing Duocare. Wishing you a speedy recovery!');

  // Print Mode State
  const [printInvoice, setPrintInvoice] = useState<any>(null);

  // Fetch Core Data
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [patRes, tempRes, invRes] = await Promise.all([
        fetch('http://localhost:3001/billing/patients', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/billing/templates', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:3001/billing/invoices', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (patRes.ok) setPatients(await patRes.json());
      if (tempRes.ok) setTemplates(await tempRes.json());
      if (invRes.ok) setInvoices(await invRes.json());
    } catch (e) {
      toast.error('Network error fetching billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Patients
  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(patientSearch.toLowerCase()) || 
    p.phone.includes(patientSearch)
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
      const res = await fetch('http://localhost:3001/billing/templates', {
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
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/billing/templates/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Template deleted');
        fetchData();
      } else {
        toast.error('Delete failed');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  // Apply Package Template
  const handleSelectTemplate = (temp: any) => {
    const items = temp.items.map((it: any) => ({
      description: it.description,
      unitPrice: it.unitPrice,
      quantity: it.quantity
    }));
    setBillItems(items);
    toast.success(`Applied package: ${temp.name}`);
  };

  // Add Item to active bill
  const handleAddBillItem = () => {
    if (!currentItem.description.trim() || !currentItem.unitPrice) {
      return toast.error('Please enter description and unit price');
    }
    setBillItems([...billItems, {
      description: currentItem.description,
      unitPrice: parseFloat(currentItem.unitPrice),
      quantity: parseFloat(currentItem.quantity || '1')
    }]);
    setCurrentItem({ description: '', unitPrice: '', quantity: '1' });
  };

  const handleRemoveBillItem = (idx: number) => {
    setBillItems(billItems.filter((_, i) => i !== idx));
  };

  // Calculate Totals
  const subtotal = billItems.reduce((acc, it) => acc + (it.unitPrice * it.quantity), 0);
  const discountVal = subtotal * (parseFloat(discountPercent || '0') / 100);
  const discountedSub = subtotal - discountVal;
  const taxVal = discountedSub * (parseFloat(taxPercent || '0') / 100);
  const total = discountedSub + taxVal;

  // Generate / Save Invoice
  const handleSaveInvoice = async () => {
    if (!selectedPatient) return toast.error('Please select a patient first');
    if (billItems.length === 0) return toast.error('Please add at least one bill item');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/billing/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          date: invoiceDate,
          dueDate: dueDate || null,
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
        toast.success('Invoice generated successfully!');
        setSelectedPatient(null);
        setBillItems([{ description: 'OPD Consultation Fee', unitPrice: 500, quantity: 1 }]);
        setDiscountPercent('0');
        setTaxPercent('18');
        setPaymentStatus('UNPAID');
        setPaymentMethod('CASH');
        setBillNotes('Thank you for choosing Duocare. Wishing you a speedy recovery!');
        fetchData();
      } else {
        toast.error('Failed to create invoice');
      }
    } catch (e) {
      toast.error('Network error saving invoice');
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!confirm('Are you sure you want to delete / void this invoice?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3001/billing/invoices/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success('Invoice voided successfully');
        fetchData();
      } else {
        toast.error('Failed to delete invoice');
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const handlePrint = (invoice: any) => {
    setPrintInvoice(invoice);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const getAge = (dobString: string) => {
    if (!dobString) return 'N/A';
    return new Date().getFullYear() - new Date(dobString).getFullYear();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Hide print block unless printing */}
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
              <h1 className="text-2xl font-black tracking-tight text-indigo-700">{clinicName}</h1>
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
                <tr key={i} className="border-b border-slate-100">
                  <td className="py-3 px-3 font-medium">{it.description}</td>
                  <td className="py-3 px-3 text-right">₹ {it.unitPrice.toFixed(2)}</td>
                  <td className="py-3 px-3 text-center">{it.quantity}</td>
                  <td className="py-3 px-3 text-right">₹ {it.totalPrice.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-between items-start gap-8">
            <div className="text-xs text-slate-400 leading-relaxed max-w-sm">
              <div className="font-bold text-slate-500 uppercase mb-1">Notes / Terms:</div>
              {printInvoice.notes || 'No notes included.'}
            </div>
            <div className="w-64 shrink-0 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span className="font-semibold text-slate-800">₹ {printInvoice.subtotal.toFixed(2)}</span>
              </div>
              {printInvoice.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount ({printInvoice.discount}%):</span>
                  <span>- ₹ {(printInvoice.subtotal * printInvoice.discount / 100).toFixed(2)}</span>
                </div>
              )}
              {printInvoice.tax > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({printInvoice.tax}%):</span>
                  <span>₹ {((printInvoice.subtotal - (printInvoice.subtotal * printInvoice.discount / 100)) * printInvoice.tax / 100).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-2 text-base font-black text-slate-900">
                <span>Total Amount:</span>
                <span>₹ {printInvoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t text-center text-[10px] text-slate-400">
            This is a computer-generated statement issued on behalf of {clinicName}. No signature is required.
          </div>
        </div>
      )}

      {/* Screen view */}
      <div className="flex justify-between items-center bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Hospital Billing Desk</h2>
          <p className="text-slate-400 text-xs mt-1">Manage patient invoices, packages, and custom receipts easily.</p>
        </div>
        <div className="flex gap-2">
          {/* Create template modal */}
          <Dialog open={isTemplateModalOpen} onOpenChange={setIsTemplateModalOpen}>
            <DialogTrigger className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-all gap-1.5 h-10 outline-none">
              <Settings className="w-4 h-4 text-slate-500" /> Package Templates
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-white rounded-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-slate-800">Billing Templates & Packages</DialogTitle>
                <CardDescription>Create or manage medical packages that can be auto-injected into bills.</CardDescription>
              </DialogHeader>

              <Tabs defaultValue="create" className="space-y-4">
                <TabsList className="bg-slate-100 p-1 rounded-xl">
                  <TabsTrigger value="create" className="rounded-lg text-xs font-bold px-4 py-2">Create New Package</TabsTrigger>
                  <TabsTrigger value="list" className="rounded-lg text-xs font-bold px-4 py-2">Active Packages ({templates.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="create" className="space-y-4 outline-none">
                  <form onSubmit={handleSaveTemplate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-500 font-bold uppercase">Package Name *</Label>
                        <Input 
                          placeholder="e.g. Standard Delivery Package" 
                          required
                          value={newTemplateName}
                          onChange={e => setNewTemplateName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-slate-500 font-bold uppercase">Description</Label>
                        <Input 
                          placeholder="e.g. Normal ward admission + standard fee" 
                          value={newTemplateDesc}
                          onChange={e => setNewTemplateDesc(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 border-t pt-4">
                      <Label className="text-xs text-slate-500 font-bold uppercase block mb-1">Package Items</Label>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {newTemplateItems.map((item, idx) => (
                          <div key={idx} className="flex gap-2 items-center">
                            <Input 
                              placeholder="Item description (e.g. Ward charges)" 
                              className="flex-1"
                              value={item.description}
                              required
                              onChange={e => handleUpdateTemplateItem(idx, 'description', e.target.value)}
                            />
                            <Input 
                              type="number"
                              placeholder="Price" 
                              className="w-28"
                              value={item.unitPrice}
                              required
                              onChange={e => handleUpdateTemplateItem(idx, 'unitPrice', e.target.value)}
                            />
                            <Input 
                              type="number"
                              placeholder="Qty" 
                              className="w-20"
                              value={item.quantity}
                              required
                              onChange={e => handleUpdateTemplateItem(idx, 'quantity', e.target.value)}
                            />
                            <Button 
                              type="button" 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleRemoveTemplateItemRow(idx)}
                              className="text-rose-500"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                      <Button 
                        type="button" 
                        variant="secondary" 
                        size="sm"
                        onClick={handleAddTemplateItemRow}
                        className="text-xs font-bold rounded-lg flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Package Item
                      </Button>
                    </div>

                    <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-xs font-bold py-3 rounded-xl shadow-sm mt-4">
                      Save Template Package
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="list" className="space-y-3 max-h-80 overflow-y-auto pr-1 outline-none">
                  {templates.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-sm font-semibold">No templates configured yet.</div>
                  ) : (
                    templates.map(t => (
                      <div key={t.id} className="border border-slate-100 bg-slate-50 p-4 rounded-xl flex justify-between items-center gap-4">
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{t.name}</h4>
                          <p className="text-xs text-slate-400 font-medium mt-0.5">{t.description || 'No description'}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {t.items.map((it: any, i: number) => (
                              <span key={i} className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold">
                                {it.description} (₹{it.unitPrice})
                              </span>
                            ))}
                          </div>
                        </div>
                        <Button 
                          type="button"
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteTemplate(t.id)}
                          className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg p-2"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="create" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-2xl flex max-w-fit">
          <TabsTrigger value="create" className="rounded-xl px-5 py-2.5 text-xs font-bold">Create Invoice</TabsTrigger>
          <TabsTrigger value="history" className="rounded-xl px-5 py-2.5 text-xs font-bold">Invoices Archive ({invoices.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="grid grid-cols-1 lg:grid-cols-12 gap-6 outline-none">
          {/* Bill Items Editor */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Patient Selector */}
            <Card className="glass-card shadow-md border-slate-100">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-indigo-500" /> Patient Selection
                </CardTitle>
                <Dialog open={isPatientModalOpen} onOpenChange={setIsPatientModalOpen}>
                  <DialogTrigger className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50 transition-all gap-1 h-8.5 outline-none">
                    <Search className="w-3.5 h-3.5" /> Select Patient
                  </DialogTrigger>
                  <DialogContent className="max-w-md bg-white rounded-3xl p-6">
                    <DialogHeader>
                      <DialogTitle className="text-lg font-bold text-slate-800">Search Patients</DialogTitle>
                    </DialogHeader>
                    <div className="relative my-3">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                      <Input 
                        placeholder="Search by name or phone..." 
                        value={patientSearch}
                        onChange={e => setPatientSearch(e.target.value)}
                        className="pl-9 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {filteredPatients.map(p => (
                        <div 
                          key={p.id} 
                          onClick={() => {
                            setSelectedPatient(p);
                            setIsPatientModalOpen(false);
                            setPatientSearch('');
                          }}
                          className="p-3 border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/20 rounded-xl cursor-pointer transition-all flex justify-between items-center"
                        >
                          <div>
                            <div className="font-bold text-slate-800 text-sm">{p.name}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{p.phone} • {p.gender}</div>
                          </div>
                          <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded">Select</span>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-6">
                {selectedPatient ? (
                  <div className="flex justify-between items-center bg-indigo-50/20 border border-indigo-100 p-4 rounded-2xl">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{selectedPatient.name}</h4>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        Phone: {selectedPatient.phone} • Gender: {selectedPatient.gender} • Age: {getAge(selectedPatient.dob)} Years
                      </p>
                    </div>
                    <Button 
                      variant="ghost" 
                      onClick={() => setSelectedPatient(null)} 
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-2 rounded-lg"
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-400 font-medium text-sm">
                    No patient selected. Click "Select Patient" above.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Smart Templates Injections */}
            <Card className="glass-card shadow-md border-slate-100">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-500" /> Package & Templates Injector
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {templates.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No package templates configured yet. Create one via "Package Templates" at the top right.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {templates.map(temp => (
                      <button
                        key={temp.id}
                        type="button"
                        onClick={() => handleSelectTemplate(temp)}
                        className="px-3.5 py-2 text-xs font-bold rounded-xl border border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50 hover:border-indigo-300 text-indigo-700 transition-all shadow-sm"
                      >
                        {temp.name} (₹{temp.items.reduce((acc: number, it: any) => acc + (it.unitPrice * it.quantity), 0)})
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Itemized list builder */}
            <Card className="glass-card shadow-md border-slate-100">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-indigo-500" /> Invoice Line Items
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                
                {/* Inputs to append line item */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4.5 rounded-2xl border border-slate-100">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Item Description</Label>
                    <Input 
                      placeholder="e.g. Lab charges / ICU fee" 
                      value={currentItem.description}
                      onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                      className="bg-white rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Price (₹)</Label>
                    <Input 
                      type="number"
                      placeholder="0.00" 
                      value={currentItem.unitPrice}
                      onChange={e => setCurrentItem({ ...currentItem, unitPrice: e.target.value })}
                      className="bg-white rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Quantity</Label>
                    <Input 
                      type="number"
                      placeholder="1" 
                      value={currentItem.quantity}
                      onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })}
                      className="bg-white rounded-xl"
                    />
                  </div>
                  <Button 
                    type="button" 
                    onClick={currentItem.description.trim() ? handleAddBillItem : undefined}
                    className="w-full sm:col-span-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-xl mt-2"
                  >
                    Add Line Item
                  </Button>
                </div>

                {/* Table containing added items */}
                {billItems.length > 0 && (
                  <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                    <Table>
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead className="font-bold text-xs text-slate-700 p-3">Description</TableHead>
                          <TableHead className="font-bold text-xs text-slate-700 p-3 text-right">Unit Price</TableHead>
                          <TableHead className="font-bold text-xs text-slate-700 p-3 text-center">Qty</TableHead>
                          <TableHead className="font-bold text-xs text-slate-700 p-3 text-right">Total (₹)</TableHead>
                          <TableHead className="font-bold text-xs text-slate-700 p-3 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {billItems.map((it, idx) => (
                          <TableRow key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <TableCell className="font-bold text-slate-800 text-xs p-3">{it.description}</TableCell>
                            <TableCell className="text-slate-600 text-xs p-3 text-right">₹ {it.unitPrice.toFixed(2)}</TableCell>
                            <TableCell className="text-slate-600 text-xs p-3 text-center">{it.quantity}</TableCell>
                            <TableCell className="font-bold text-slate-800 text-xs p-3 text-right">₹ {(it.unitPrice * it.quantity).toFixed(2)}</TableCell>
                            <TableCell className="text-right p-3">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleRemoveBillItem(idx)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50"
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

          {/* Checkout & Bill Properties panel */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="glass-card shadow-md border-slate-100">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-indigo-500" /> Invoice Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                
                {/* Finance entries */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Discount (%)</Label>
                    <Input 
                      type="number"
                      value={discountPercent}
                      onChange={e => setDiscountPercent(e.target.value)}
                      className="rounded-xl font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Tax / GST (%)</Label>
                    <Input 
                      type="number"
                      value={taxPercent}
                      onChange={e => setTaxPercent(e.target.value)}
                      className="rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Payment Status</Label>
                    <select
                      className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none font-bold"
                      value={paymentStatus}
                      onChange={e => setPaymentStatus(e.target.value)}
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PAID">PAID</option>
                      <option value="PARTIALLY_PAID">PARTIALLY PAID</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase">Payment Method</Label>
                    <select
                      className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none font-bold"
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value)}
                    >
                      <option value="CASH">CASH</option>
                      <option value="CARD">CARD / POS</option>
                      <option value="UPI">UPI / GPay</option>
                      <option value="NET_BANKING">NET BANKING</option>
                      <option value="INSURANCE">INSURANCE TPA</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Invoice Date</Label>
                    <Input 
                      type="date"
                      value={invoiceDate}
                      onChange={e => setInvoiceDate(e.target.value)}
                      className="rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Due Date</Label>
                    <Input 
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                      className="rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 border-t pt-4">
                  <Label className="text-xs font-bold text-slate-500 uppercase">Invoice Notes / Instructions</Label>
                  <textarea
                    rows={3}
                    value={billNotes}
                    onChange={e => setBillNotes(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-250 text-slate-600 font-semibold text-xs outline-none focus:ring-2 focus:ring-indigo-400/20 focus:border-indigo-400 transition-all"
                  />
                </div>

                {/* Final calculations card */}
                <div className="bg-indigo-50/50 border border-indigo-100 p-4.5 rounded-2xl mt-4 space-y-2.5">
                  <div className="flex justify-between text-xs font-bold text-slate-500">
                    <span>Subtotal:</span>
                    <span>₹ {subtotal.toFixed(2)}</span>
                  </div>
                  {discountVal > 0 && (
                    <div className="flex justify-between text-xs font-bold text-emerald-600">
                      <span>Discount ({discountPercent}%):</span>
                      <span>- ₹ {discountVal.toFixed(2)}</span>
                    </div>
                  )}
                  {taxVal > 0 && (
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Tax ({taxPercent}%):</span>
                      <span>₹ {taxVal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-indigo-200/50 pt-2 text-base font-black text-slate-800">
                    <span>Grand Total:</span>
                    <span>₹ {total.toFixed(2)}</span>
                  </div>
                </div>

                <Button 
                  onClick={handleSaveInvoice}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4.5 rounded-xl shadow-lg mt-3 transition-all"
                >
                  Generate & Save Invoice
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="outline-none">
          <Card className="glass-card shadow-md border-slate-100 overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
              <CardTitle className="text-lg font-bold text-slate-800">Invoice Archive</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-12 text-center text-slate-500 font-medium animate-pulse">Loading archive...</div>
              ) : invoices.length === 0 ? (
                <div className="p-12 text-center text-slate-500 font-semibold">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  No invoice statements generated yet.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/20">
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Bill Number</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Patient</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Date</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Total (₹)</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</TableHead>
                      <TableHead className="px-6 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100/50">
                    {invoices.map(inv => (
                      <TableRow key={inv.id} className="hover:bg-slate-50/10 transition-colors">
                        <td className="px-6 py-4 text-sm font-black text-indigo-600">{inv.billNumber}</td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-bold text-slate-800">{inv.patient?.name}</div>
                            <div className="text-[10px] text-slate-400 font-semibold uppercase mt-0.5">{inv.patient?.phone}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-500">
                          {format(new Date(inv.date), 'dd MMM yyyy')}
                        </td>
                        <td className="px-6 py-4 text-sm font-extrabold text-slate-800">
                          ₹ {inv.total.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            inv.status === 'PAID'
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                              : inv.status === 'PARTIALLY_PAID'
                              ? 'bg-amber-50 text-amber-600 border-amber-100'
                              : 'bg-rose-50 text-rose-600 border-rose-100'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right flex items-center justify-end gap-1.5">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handlePrint(inv)}
                            className="rounded-xl flex items-center gap-1 font-bold text-xs"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-500" /> Print
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDeleteInvoice(inv.id)}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl"
                          >
                            Void
                          </Button>
                        </td>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
