'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [viewingSupplier, setViewingSupplier] = useState<any>(null);
  const [supplierLinks, setSupplierLinks] = useState<any[]>([]);
  const [linkForm, setLinkForm] = useState({ service_id: '', supplier_price: '' });
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '', specialization: '',
    rating: '5', commission_rate: '20', notes: ''
  });

  const fetchData = () => {
    fetch('/api/suppliers').then(r => r.json()).then(setSuppliers);
    fetch('/api/services?all=true').then(r => r.json()).then(setServices);
  };

  useEffect(() => { fetchData(); }, []);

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
    fetchData();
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
      fetchData();
    }
  };

  const viewSupplier = async (sup: any) => {
    const res = await fetch(`/api/suppliers/${sup.id}`);
    const data = await res.json();
    setViewingSupplier(data);
    // Fetch linked services
    const linksRes = await fetch(`/api/admin/supplier-services?supplier_id=${sup.id}`);
    const links = await linksRes.json();
    setSupplierLinks(links);
  };

  const handleLinkService = async () => {
    if (!linkForm.service_id || !viewingSupplier) return;
    await fetch('/api/admin/supplier-services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        supplier_id: viewingSupplier.id,
        service_id: linkForm.service_id,
        supplier_price: parseFloat(linkForm.supplier_price) || null,
      }),
    });
    setLinkForm({ service_id: '', supplier_price: '' });
    // Refresh links
    const res = await fetch(`/api/admin/supplier-services?supplier_id=${viewingSupplier.id}`);
    setSupplierLinks(await res.json());
  };

  const handleUnlink = async (linkId: string) => {
    await fetch(`/api/admin/supplier-services?id=${linkId}`, { method: 'DELETE' });
    const res = await fetch(`/api/admin/supplier-services?supplier_id=${viewingSupplier.id}`);
    setSupplierLinks(await res.json());
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Suppliers</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', email: '', phone: '', company: '', specialization: '', rating: '5', commission_rate: '20', notes: '' }); }} className="luxury-button text-xs">+ Add Supplier</button>
      </div>

      {/* Create/Edit Modal */}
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
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Your Commission %</label>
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

      {/* Supplier Detail Modal with Service Linking */}
      {viewingSupplier && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-serif text-xl font-semibold">{viewingSupplier.name}</h2>
                <p className="text-xs text-gray-400">{viewingSupplier.company} • {viewingSupplier.specialization} • {viewingSupplier.rating}★</p>
              </div>
              <button onClick={() => setViewingSupplier(null)} className="text-gray-400 hover:text-white text-xl">&times;</button>
            </div>

            {/* Linked Services */}
            <div className="mb-6">
              <h3 className="text-sm text-gold-500 uppercase tracking-wider mb-3">Linked Services</h3>
              {supplierLinks.length > 0 ? (
                <div className="space-y-2">
                  {supplierLinks.map((link: any) => (
                    <div key={link.id} className="flex items-center justify-between bg-luxury-charcoal rounded-sm px-4 py-2">
                      <div>
                        <p className="text-sm font-medium">{link.service_name}</p>
                        <p className="text-xs text-gray-500">{link.category_name} • Supplier price: ${link.supplier_price?.toLocaleString() || 'N/A'}</p>
                      </div>
                      <button onClick={() => handleUnlink(link.id)} className="text-red-400 text-xs hover:underline">Unlink</button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No services linked yet.</p>
              )}

              {/* Link new service */}
              <div className="mt-4 flex gap-2">
                <select className="luxury-input flex-1 text-xs" value={linkForm.service_id} onChange={e => setLinkForm({...linkForm, service_id: e.target.value})}>
                  <option value="">Link a service...</option>
                  {services.filter(s => !supplierLinks.some((l: any) => l.service_id === s.id)).map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.category_name})</option>
                  ))}
                </select>
                <input type="number" placeholder="Price" className="luxury-input w-28 text-xs" value={linkForm.supplier_price} onChange={e => setLinkForm({...linkForm, supplier_price: e.target.value})} />
                <button onClick={handleLinkService} disabled={!linkForm.service_id} className="luxury-button text-xs py-2 disabled:opacity-50">Link</button>
              </div>
            </div>

            {/* Recent Inquiries for this supplier */}
            {viewingSupplier.inquiries?.length > 0 && (
              <div>
                <h3 className="text-sm text-gold-500 uppercase tracking-wider mb-3">Recent Inquiries</h3>
                <div className="space-y-2">
                  {viewingSupplier.inquiries.map((inq: any) => (
                    <div key={inq.id} className="flex items-center justify-between bg-luxury-charcoal rounded-sm px-4 py-2">
                      <div>
                        <p className="text-sm">{inq.client_name} — {inq.service_name || 'General'}</p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-sm ${inq.status === 'completed' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>{inq.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="luxury-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-500/10">
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Name</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Company</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Specialization</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Rating</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Commission</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Contact</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map(sup => (
              <tr key={sup.id} className="border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors">
                <td className="py-3 px-4 font-medium">{sup.name}</td>
                <td className="py-3 px-4 text-gray-400 text-xs">{sup.company || '-'}</td>
                <td className="py-3 px-4 text-gray-400 text-xs">{sup.specialization || '-'}</td>
                <td className="py-3 px-4 text-gold-500">{sup.rating} ★</td>
                <td className="py-3 px-4 text-gray-400">{sup.commission_rate}%</td>
                <td className="py-3 px-4 text-gray-500 text-xs">{sup.email || sup.phone || '-'}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => viewSupplier(sup)} className="text-blue-400 hover:underline text-xs">View</button>
                  <button onClick={() => handleEdit(sup)} className="text-gold-500 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(sup.id)} className="text-red-400 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {suppliers.length === 0 && <p className="text-center text-gray-500 py-8">No suppliers yet.</p>}
      </div>
    </AdminLayout>
  );
}
