'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  UserCog, 
  Search, 
  MoreVertical, 
  ShieldAlert, 
  Ban, 
  CheckCircle2, 
  Clock, 
  UserCheck, 
  UserX,
  Check,
  Building2,
  Filter
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'pending' | 'active' | 'suspended'>('all');
  
  // Actions State
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectTargetUser, setRejectTargetUser] = useState<any | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  
  const router = useRouter();

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      const res = await fetch('/api/superadmin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [router]);

  const handleApprove = async (user: any) => {
    setActionLoadingId(user.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${user.id}/approve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success(`Account for ${user.name || user.phone} approved successfully!`);
        fetchUsers();
      } else {
        toast.error('Failed to approve user');
      }
    } catch {
      toast.error('Error approving user');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTargetUser) return;
    setActionLoadingId(rejectTargetUser.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${rejectTargetUser.id}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: rejectionReason })
      });
      if (res.ok) {
        toast.warning(`Registration for ${rejectTargetUser.name || rejectTargetUser.phone} rejected.`);
        setRejectDialogOpen(false);
        setRejectTargetUser(null);
        setRejectionReason('');
        fetchUsers();
      } else {
        toast.error('Failed to reject registration');
      }
    } catch {
      toast.error('Error rejecting registration');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleStatus = async (user: any) => {
    setActionLoadingId(user.id);
    const newStatus = !user.isActive;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/superadmin/users/${user.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: newStatus })
      });
      if (res.ok) {
        toast.success(`User marked as ${newStatus ? 'ACTIVE' : 'SUSPENDED'}`);
        fetchUsers();
      } else {
        toast.error('Failed to update user status');
      }
    } catch {
      toast.error('Error updating user status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const pendingCount = users.filter(u => u.approvalStatus === 'PENDING' && u.role === 'ADMIN').length;
  const activeCount = users.filter(u => u.approvalStatus === 'APPROVED' && u.isActive).length;
  const suspendedCount = users.filter(u => !u.isActive || u.approvalStatus === 'REJECTED').length;

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search) ||
      u.role?.toLowerCase().includes(search.toLowerCase()) ||
      u.tenant?.name?.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filterTab === 'pending') return u.approvalStatus === 'PENDING' && u.role === 'ADMIN';
    if (filterTab === 'active') return u.approvalStatus === 'APPROVED' && u.isActive;
    if (filterTab === 'suspended') return !u.isActive || u.approvalStatus === 'REJECTED';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-16">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
            User Management & Approvals
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-xs sm:text-sm">
            Control platform access, verify registrations, and manage role security.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setFilterTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            filterTab === 'all'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
          }`}
        >
          All Users ({users.length})
        </button>
        <button
          onClick={() => setFilterTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
            filterTab === 'pending'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-amber-600'
          }`}
        >
          <span>Pending Approvals</span>
          {pendingCount > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              filterTab === 'pending' ? 'bg-white text-amber-700' : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400'
            }`}>
              {pendingCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setFilterTab('active')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            filterTab === 'active'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
          }`}
        >
          Active ({activeCount})
        </button>
        <button
          onClick={() => setFilterTab('suspended')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            filterTab === 'suspended'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
          }`}
        >
          Suspended / Rejected ({suspendedCount})
        </button>
      </div>

      <Card className="rounded-2xl border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden bg-white dark:bg-[#0b1121]">
        <CardHeader className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          <div>
            <CardTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white">
              {filterTab === 'pending' ? 'Pending Approval Requests' : 'Platform User Directory'}
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredUsers.length} accounts
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by name, role, phone..." 
              className="pl-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 sm:px-6 py-4">User</th>
                  <th className="px-4 sm:px-6 py-4">Role</th>
                  <th className="px-4 sm:px-6 py-4">Clinic / Tenant</th>
                  <th className="px-4 sm:px-6 py-4">Approval & Status</th>
                  <th className="px-4 sm:px-6 py-4">Registered On</th>
                  <th className="px-4 sm:px-6 py-4 text-right pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-500 dark:text-slate-400">Loading accounts...</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                      No matching user records found.
                    </td>
                  </tr>
                ) : filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 sm:px-6 py-4 font-bold text-slate-800 dark:text-slate-200">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-2">
                          {user.name || 'User'}
                        </span>
                        <span className="text-xs text-slate-500 font-mono font-normal">{user.phone}</span>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <Badge 
                        variant="outline" 
                        className={`font-bold text-[10px] ${
                          user.role === 'ADMIN' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                          user.role === 'DOCTOR' ? 'bg-purple-50 text-purple-600 border-purple-200' :
                          user.role === 'PHARMACY' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          user.role === 'LABORATORY' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                          user.role === 'RADIOLOGY' ? 'bg-cyan-50 text-cyan-600 border-cyan-200' :
                          'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {user.role === 'ADMIN' ? 'Hospital Admin' : user.role}
                      </Badge>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-600 dark:text-slate-400 font-medium text-xs">
                      <div className="font-semibold text-slate-700 dark:text-slate-300">
                        {user.tenant?.name || 'Platform (Global)'}
                      </div>
                      {(user.tenant?.city || user.tenant?.state) && (
                        <div className="text-[10px] text-slate-400">
                          {[user.tenant?.city, user.tenant?.state].filter(Boolean).join(', ')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      {user.approvalStatus === 'PENDING' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-700 animate-pulse">
                          <Clock className="w-3 h-3" /> Waiting Approval
                        </span>
                      ) : user.approvalStatus === 'REJECTED' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 border border-rose-300">
                          Declined
                        </span>
                      ) : user.isActive ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            Approved & Active
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                            Suspended
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right pr-6 whitespace-nowrap">
                      {user.approvalStatus === 'PENDING' && user.role === 'ADMIN' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            size="sm" 
                            disabled={actionLoadingId === user.id}
                            onClick={() => handleApprove(user)}
                            className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Approve
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            disabled={actionLoadingId === user.id}
                            onClick={() => {
                              setRejectTargetUser(user);
                              setRejectionReason('');
                              setRejectDialogOpen(true);
                            }}
                            className="h-8 px-3 rounded-xl text-rose-600 border-rose-200 dark:border-rose-900 hover:bg-rose-50 text-xs font-bold flex items-center gap-1"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            disabled={actionLoadingId === user.id}
                            onClick={() => handleToggleStatus(user)}
                            className={`h-8 text-xs font-bold rounded-xl ${
                              user.isActive 
                                ? 'border-red-200 dark:border-red-800/50 text-red-600 hover:bg-red-50' 
                                : 'border-emerald-200 dark:border-emerald-800/50 text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            {user.isActive ? (
                              <>
                                <Ban className="w-3.5 h-3.5 mr-1" /> Suspend
                              </>
                            ) : (
                              <>
                                <Check className="w-3.5 h-3.5 mr-1" /> Activate
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Reject Confirmation Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0b1121] border-slate-100 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2 text-rose-600">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              Reject Registration Request
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Decline platform registration for <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.name || rejectTargetUser?.phone}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>Role:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.role}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Phone:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.phone}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Clinic / Facility:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectTargetUser?.tenant?.name || 'N/A'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Rejection Reason (displayed to applicant on login)
              </Label>
              <Input
                placeholder="e.g. Incomplete hospital information or invalid license provided."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="h-10 rounded-xl text-xs"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
              className="rounded-xl text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={actionLoadingId !== null}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs h-9"
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
