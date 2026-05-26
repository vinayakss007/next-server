'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '', specialization: '',
    rating: '5', commission_rate: '20', notes: ''
  });

  const fetchSuppliers = () => {
    fetch('/api/suppliers').then(r => r.json()).then(setSuppliers);
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleSave = async () => {
    const url = editing ? `/api/suppliers/${editing.id}` : '/api/suppliers';
    const method = editing ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        rating: parseFloat(form.rating),
        commission_rate: parseFloat(form.commission_rate),
        is_active: true,
      }),
    });
    
    setShowForm(false);
    setEditing(null);
    setForm({ name: '', email: '', phone: '', company: '', specialization: '', rating: '5', commission_rate: '20', notes: '' });
    fetchSuppliers();
  };

  const handleEdit = (sup: any) => {
    setEditing(sup);
    setForm({
      name: sup.name, email: sup.email || '', phone: sup.phone || '',
      company: sup.company || '', specialization: sup.specialization || '',
      rating: sup.rating?.toString() || '5', commission_rate: sup.commission_rate?.toString() || '20',
      notes: sup.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this supplier?')) {
      await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
      fetchSuppliers();
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Suppliers</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', email: '', phone: '', company: '', specialization: '', rating: '5', commission_rate: '20', notes: '' }); }} className="luxury-button text-xs">
          + Add Supplier
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl font-semibold mb-6">{editing ? 'Edit' : 'Add'} Supplier</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Name *</label>
                <input className="luxury-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Email</label>
                  <input type="email" className="luxury-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Phone</label>
                  <input className="luxury-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Company</label>
                  <input className="luxury-input" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Specialization</label>
                  <input className="luxury-input" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Rating (1-5)</label>
                  <input type="number" min="1" max="5" step="0.1" className="luxury-input" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Commission %</label>
                  <input type="number" className="luxury-input" value={form.commission_rate} onChange={e => setForm({...form, commission_rate: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Notes</label>
                <textarea className="luxury-input resize-none" rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button onClick={handleSave} className="luxury-button flex-1">Save</button>
              <button onClick={() => setShowForm(false)} className="luxury-button-outline flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="luxury-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-500/10">
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Name</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Company</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Specialization</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Rating</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Commission</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map(sup => (
              <tr key={sup.id} className="border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors">
                <td className="py-3 px-4 font-medium">{sup.name}</td>
                <td className="py-3 px-4 text-gray-400">{sup.company || '-'}</td>
                <td className="py-3 px-4 text-gray-400 text-xs">{sup.specialization || '-'}</td>
                <td className="py-3 px-4 text-gold-500">{sup.rating} ★</td>
                <td className="py-3 px-4 text-gray-400">{sup.commission_rate}%</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => handleEdit(sup)} className="text-gold-500 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(sup.id)} className="text-red-400 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {suppliers.length === 0 && <p className="text-center text-gray-500 py-8">No suppliers yet. Add your first supplier above.</p>}
      </div>
    </AdminLayout>
  );
}
