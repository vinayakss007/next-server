'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ status: '', quoted_price: '', supplier_id: '', supplier_cost: '', admin_notes: '' });

  const fetchData = () => {
    fetch(`/api/inquiries?status=${filter}`).then(r => r.json()).then(setInquiries);
    fetch('/api/suppliers').then(r => r.json()).then(setSuppliers);
  };

  useEffect(() => { fetchData(); }, [filter]);

  const handleUpdate = async () => {
    await fetch(`/api/inquiries/${editing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        quoted_price: parseFloat(form.quoted_price) || null,
        supplier_cost: parseFloat(form.supplier_cost) || null,
      }),
    });
    setEditing(null);
    fetchData();
  };

  const handleEdit = (inq: any) => {
    setEditing(inq);
    setForm({
      status: inq.status, quoted_price: inq.quoted_price?.toString() || '',
      supplier_id: inq.supplier_id || '', supplier_cost: inq.supplier_cost?.toString() || '',
      admin_notes: inq.admin_notes || ''
    });
  };

  const statusColors: Record<string, string> = {
    new: 'bg-blue-500/10 text-blue-400',
    contacted: 'bg-purple-500/10 text-purple-400',
    quoted: 'bg-gold-500/10 text-gold-500',
    accepted: 'bg-green-500/10 text-green-400',
    rejected: 'bg-red-500/10 text-red-400',
    completed: 'bg-emerald-500/10 text-emerald-400',
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Client Inquiries</h1>
        <div className="flex gap-2">
          {['all', 'new', 'contacted', 'quoted', 'accepted', 'completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1 text-xs uppercase tracking-wider rounded-sm border transition-all ${filter === s ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400 hover:border-gold-500'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl font-semibold mb-2">Manage Inquiry</h2>
            <p className="text-sm text-gray-400 mb-6">From: {editing.client_name} ({editing.client_email})</p>
            <div className="bg-luxury-charcoal p-4 rounded-sm mb-6">
              <p className="text-sm text-gray-300">{editing.message}</p>
              <p className="text-xs text-gray-500 mt-2">Budget: {editing.budget || 'Not specified'} | Urgency: {editing.urgency}</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Status</label>
                <select className="luxury-input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="quoted">Quoted</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Your Price to Client ($)</label>
                  <input type="number" className="luxury-input" value={form.quoted_price} onChange={e => setForm({...form, quoted_price: e.target.value})} placeholder="What you charge" />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Supplier Cost ($)</label>
                  <input type="number" className="luxury-input" value={form.supplier_cost} onChange={e => setForm({...form, supplier_cost: e.target.value})} placeholder="What supplier charges you" />
                </div>
              </div>
              {form.quoted_price && form.supplier_cost && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-sm px-4 py-2">
                  <p className="text-green-400 text-sm">Profit: <span className="font-bold">${(parseFloat(form.quoted_price) - parseFloat(form.supplier_cost)).toLocaleString()}</span></p>
                </div>
              )}
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Assign Supplier</label>
                <select className="luxury-input" value={form.supplier_id} onChange={e => setForm({...form, supplier_id: e.target.value})}>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} ({s.specialization || s.company || 'General'})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Admin Notes</label>
                <textarea className="luxury-input resize-none" rows={3} value={form.admin_notes} onChange={e => setForm({...form, admin_notes: e.target.value})} />
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button onClick={handleUpdate} className="luxury-button flex-1">Update</button>
              <button onClick={() => setEditing(null)} className="luxury-button-outline flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="luxury-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-500/10">
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Client</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Service</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Budget</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Status</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Profit</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Date</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map(inq => (
              <tr key={inq.id} className="border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors">
                <td className="py-3 px-4">
                  <p className="font-medium">{inq.client_name}</p>
                  <p className="text-xs text-gray-500">{inq.client_email}</p>
                </td>
                <td className="py-3 px-4 text-gray-400 text-xs">{inq.service_name || inq.category_name || 'General'}</td>
                <td className="py-3 px-4 text-gray-400 text-xs">{inq.budget || '-'}</td>
                <td className="py-3 px-4">
                  <span className={`text-xs px-2 py-1 rounded-sm ${statusColors[inq.status] || 'bg-gray-500/10 text-gray-400'}`}>
                    {inq.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-green-400 text-xs">{inq.profit ? `$${inq.profit.toLocaleString()}` : '-'}</td>
                <td className="py-3 px-4 text-gray-500 text-xs">{new Date(inq.created_at).toLocaleDateString()}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleEdit(inq)} className="text-gold-500 hover:underline text-xs">Manage</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {inquiries.length === 0 && <p className="text-center text-gray-500 py-8">No inquiries found.</p>}
      </div>
    </AdminLayout>
  );
}
