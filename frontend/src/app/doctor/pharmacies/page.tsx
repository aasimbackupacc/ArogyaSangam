'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Search } from 'lucide-react';

export default function DoctorPharmacies() {
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPharmacies = async () => {
    try {
      const res = await fetch('http://localhost:3001/doctor/pharmacies', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        setPharmacies(await res.json());
      }
    } catch (e) {
      toast.error('Failed to load pharmacies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPharmacies();
  }, []);

  const toggleShortlist = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/doctor/pharmacies/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        toast.success('Shortlist updated');
        fetchPharmacies();
      }
    } catch (e) {
      toast.error('Network error');
    }
  };

  const filteredPharmacies = pharmacies.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const shortlisted = filteredPharmacies.filter(p => p.isShortlisted);
  const others = filteredPharmacies.filter(p => !p.isShortlisted);

  const renderTable = (data: any[], emptyMessage: string) => (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pharmacy Name</TableHead>
            <TableHead>Address</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow><TableCell colSpan={3} className="text-center py-8 text-slate-500">{emptyMessage}</TableCell></TableRow>
          ) : (
            data.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium text-slate-900">{p.name}</TableCell>
                <TableCell className="text-slate-500">{p.address || '-'}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant={p.isShortlisted ? "default" : "outline"} 
                    onClick={() => toggleShortlist(p.id)}
                    className={p.isShortlisted ? "bg-indigo-600 hover:bg-indigo-700" : ""}
                  >
                    {p.isShortlisted ? 'Shortlisted' : 'Add to Shortlist'}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Pharmacies</h1>
        <p className="text-slate-500 mt-2">Manage your shortlisted partner pharmacies</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        <Input 
          placeholder="Search pharmacies by name or address..." 
          className="pl-10 h-12 text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading pharmacies...</div>
      ) : (
        <>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">My Shortlist</h2>
            {renderTable(shortlisted, searchQuery ? "No shortlisted pharmacies match your search." : "You haven't shortlisted any pharmacies yet.")}
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-900 border-b pb-2">Other Available Pharmacies</h2>
            {renderTable(others, searchQuery ? "No other pharmacies match your search." : "No other pharmacies available.")}
          </div>
        </>
      )}
    </div>
  );
}
