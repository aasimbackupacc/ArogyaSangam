'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Receipt,
  Download,
  Eye,
  Search,
  Calendar,
  Building2,
  Loader2,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function PatientBillsPage() {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/patient/bills', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setBills(await res.json());
        } else {
          toast.error('Failed to load bills');
        }
      } catch {
        toast.error('Network error loading bills');
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, []);

  const handleDownloadPdf = async (bill: any) => {
    setDownloadingId(bill.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/patient/bills/${bill.id}/pdf?t=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${bill.billNumber || bill.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(`Downloaded ${bill.billNumber}.pdf`);
    } catch {
      toast.error('Failed to download invoice PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const getAmounts = (bill: any) => {
    const subtotal = Number(bill?.subtotal || 0);
    const discountPct = Number(bill?.discount || 0);
    const discountAmt = subtotal * (discountPct / 100);
    const postDiscount = Math.max(0, subtotal - discountAmt);
    const taxPct = Number(bill?.tax || 0);
    const taxAmt = postDiscount * (taxPct / 100);
    return { subtotal, discountPct, discountAmt, taxPct, taxAmt, total: Number(bill?.total ?? postDiscount + taxAmt) };
  };

  const filteredBills = bills.filter((b) => {
    const q = searchQuery.toLowerCase();
    return (
      b.billNumber?.toLowerCase().includes(q) ||
      b.tenant?.name?.toLowerCase().includes(q) ||
      b.status?.toLowerCase().includes(q)
    );
  });

  const totalBilled = bills.reduce((sum, b) => sum + Number(b.total || 0), 0);
  const paidCount = bills.filter((b) => b.status === 'PAID').length;
  const unpaidCount = bills.filter((b) => b.status !== 'PAID').length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#0b1121] p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            Bills & Hospital Invoices
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            View itemized hospital billing statements and download PDF receipts anytime
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice #, hospital, status..."
            className="pl-9 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Billed</p>
          <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">₹ {totalBilled.toFixed(2)}</p>
        </Card>
        <Card className="p-4 sm:p-5 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Paid Invoices</p>
          <p className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-5 h-5" /> {paidCount}
          </p>
        </Card>
        <Card className="p-4 sm:p-5 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending / Unpaid</p>
          <p className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1.5">
            <Clock className="w-5 h-5" /> {unpaidCount}
          </p>
        </Card>
      </div>

      {/* Bills List */}
      <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1121] shadow-sm overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          {loading ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-600" /> Loading your invoices…
            </div>
          ) : filteredBills.length === 0 ? (
            <div className="py-14 text-center text-slate-400">
              <Receipt className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="font-bold text-sm text-slate-700 dark:text-slate-300">No bills or invoices found</p>
              <p className="text-xs mt-1">Completed invoices from hospital billing desks will appear here automatically.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBills.map((bill) => (
                <div
                  key={bill.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-emerald-500/40 transition-all"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 rounded-md">
                        {bill.billNumber}
                      </span>
                      <Badge className={`text-[10px] font-bold border shadow-none ${
                        bill.status === 'PAID'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : bill.status === 'PARTIALLY_PAID'
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                      }`}>
                        {bill.status}
                      </Badge>
                    </div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      {bill.tenant?.name || 'Hospital'}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                        {format(new Date(bill.date), 'dd MMM yyyy')}
                      </span>
                      <span className="font-black text-slate-900 dark:text-white">
                        ₹ {Number(bill.total || 0).toFixed(2)}
                      </span>
                      {bill.paymentMethod && <span>Method: {bill.paymentMethod}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedBill(bill)}
                      className="h-9 rounded-xl text-xs font-semibold border-slate-200 dark:border-slate-800"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" /> View
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleDownloadPdf(bill)}
                      disabled={downloadingId === bill.id}
                      className="h-9 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Download className="w-3.5 h-3.5 mr-1" />
                      {downloadingId === bill.id ? 'Downloading...' : 'Download PDF'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Detail Dialog */}
      <Dialog open={!!selectedBill} onOpenChange={(open) => !open && setSelectedBill(null)}>
        <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-200 dark:border-slate-800">
          {selectedBill && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <Receipt className="w-5 h-5 text-emerald-600" />
                  Invoice {selectedBill.billNumber}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 text-xs sm:text-sm pt-1">
                <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="font-bold text-emerald-700 dark:text-emerald-400">{selectedBill.tenant?.name || 'Hospital'}</p>
                    <p className="text-xs text-slate-500">{format(new Date(selectedBill.date), 'dd MMM yyyy')}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{selectedBill.status}</p>
                    {selectedBill.paymentMethod && <p className="text-xs text-slate-500">Method: {selectedBill.paymentMethod}</p>}
                  </div>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[340px]">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="p-2.5">Item</th>
                        <th className="p-2.5 text-right">Price</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedBill.items?.map((it: any, idx: number) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium">{it.description}</td>
                          <td className="p-2.5 text-right font-mono">₹ {Number(it.unitPrice || 0).toFixed(2)}</td>
                          <td className="p-2.5 text-center">{it.quantity}</td>
                          <td className="p-2.5 text-right font-mono font-bold">₹ {Number(it.totalPrice || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-end">
                  <div className="w-full sm:w-56 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal:</span>
                      <span>₹ {getAmounts(selectedBill).subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({getAmounts(selectedBill).discountPct}%):</span>
                      <span>- ₹ {getAmounts(selectedBill).discountAmt.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Tax ({getAmounts(selectedBill).taxPct}%):</span>
                      <span>₹ {getAmounts(selectedBill).taxAmt.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 font-bold text-sm">
                      <span>Grand Total:</span>
                      <span className="text-emerald-600 font-black">₹ {getAmounts(selectedBill).total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <Button
                    onClick={() => handleDownloadPdf(selectedBill)}
                    disabled={downloadingId === selectedBill.id}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {downloadingId === selectedBill.id ? 'Downloading...' : 'Download Invoice PDF'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
