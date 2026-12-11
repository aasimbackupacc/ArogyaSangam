'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, ShieldCheck, ShieldAlert, FileText, CheckCircle2, Clock, X } from 'lucide-react';

export default function PatientConsentsPage() {
  const [consents, setConsents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Hardcoded for sandbox demo
  const MOCK_ABHA = '91-1234-5678-9012';

  const fetchConsents = async () => {
    try {
      const res = await fetch(`/api/phr/consents/${MOCK_ABHA}`);
      if (res.ok) {
        setConsents(await res.json());
      }
    } catch (e) {
      toast.error('Failed to fetch consent requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsents();
  }, []);

  const handleAction = async (consentId: string, action: 'approve' | 'deny') => {
    setProcessingId(consentId);
    try {
      const res = await fetch(`/api/phr/consents/${consentId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'approve' ? JSON.stringify({ linkedRecords: ['RX-123'] }) : '{}'
      });

      if (res.ok) {
        toast.success(`Consent request ${action === 'approve' ? 'approved' : 'denied'} successfully`);
        setConsents(consents.filter(c => c.id !== consentId));
      } else {
        toast.error(`Failed to ${action} consent request`);
      }
    } catch (e) {
      toast.error('Network Error processing consent');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <span className="text-slate-500 dark:text-slate-400 font-medium text-sm">Loading ABDM health consent requests…</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 animate-in fade-in duration-300">
      {/* Header section matching Super Admin */}
      <div className="flex items-center gap-3.5 mb-6">
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 p-3 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Consent Management (ABDM PHR)</h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Approve or deny clinical access requests from verified healthcare providers.</p>
        </div>
      </div>

      {consents.length === 0 ? (
        <Card className="text-center py-10 sm:py-16 bg-white dark:bg-[#0b1121] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <CardContent>
            <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-100 dark:border-emerald-900/50">
              <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">No Pending Consent Requests</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mt-1">
              You do not have any pending health record access requests from doctors or hospitals.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {consents.map((consent) => (
            <Card key={consent.id} className="border border-slate-200 dark:border-slate-800 border-l-4 border-l-amber-500 dark:border-l-amber-400 shadow-sm bg-white dark:bg-[#0b1121] rounded-2xl overflow-hidden transition-all">
              <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Pending Action
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-xs flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(consent.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Data Access Request
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-sm mt-1">
                    <strong className="text-slate-900 dark:text-white font-semibold">{consent.requester?.name || 'Authorized Doctor'}</strong> is requesting access to your health record history.
                  </p>
                  
                  <div className="mt-3.5 flex flex-wrap gap-4 text-xs bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500">Purpose</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{consent.purpose?.text || 'Care Evaluation'}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500">Requested Types</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        {consent.hiTypes?.join(', ') || 'Prescriptions, Diagnostic Reports'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap flex-row md:flex-col gap-2.5 shrink-0">
                  <Button 
                    onClick={() => handleAction(consent.id, 'approve')}
                    disabled={processingId === consent.id}
                    className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 px-6 rounded-xl shadow-sm shadow-emerald-950/20"
                  >
                    {processingId === consent.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Approve'}
                  </Button>
                  <Button 
                    onClick={() => handleAction(consent.id, 'deny')}
                    disabled={processingId === consent.id}
                    variant="outline" 
                    className="flex-1 md:flex-none text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30 h-10 px-6 rounded-xl font-semibold"
                  >
                    Deny
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
