'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function ServicesAdminPage() {
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    category_id: '', name: '', short_description: '', full_description: '',
    image_url: '', gallery: '', price_from: '', price_to: '', pricing_type: 'range',
    features: '', is_featured: false, is_active: true, display_order: 0
  });

  const fetchData = () => {
    fetch('/api/services?all=true').then(r => r.json()).then(setServices);
    fetch('/api/categories').then(r => r.json()).then(setCategories);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    const url = editing ? `/api/services/${editing.id}` : '/api/services';
    const method = editing ? 'PUT' : 'POST';
    
    const features = form.features.split('\n').filter(f => f.trim());
    const gallery = form.gallery.split('\n').filter(g => g.trim());
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        price_from: parseFloat(form.price_from) || 0,
        price_to: parseFloat(form.price_to) || 0,
        features,
        gallery,
        is_active: form.is_active,
        is_featured: form.is_featured,
      }),
    });
    
    setShowForm(false);
    setEditing(null);
    resetForm();
    fetchData();
  };

  const resetForm = () => {
    setForm({ category_id: '', name: '', short_description: '', full_description: '', image_url: '', gallery: '', price_from: '', price_to: '', pricing_type: 'range', features: '', is_featured: false, is_active: true, display_order: 0 });
  };

  const handleEdit = (svc: any) => {
    const features = typeof svc.features === 'string' ? JSON.parse(svc.features || '[]') : (svc.features || []);
    const gallery = typeof svc.gallery === 'string' ? JSON.parse(svc.gallery || '[]') : (svc.gallery || []);
    setEditing(svc);
    setForm({
      category_id: svc.category_id, name: svc.name,
      short_description: svc.short_description || '', full_description: svc.full_description || '',
      image_url: svc.image_url || '', gallery: gallery.join('\n'),
      price_from: svc.price_from?.toString() || '', price_to: svc.price_to?.toString() || '',
      pricing_type: svc.pricing_type || 'range', features: features.join('\n'),
      is_featured: !!svc.is_featured, is_active: svc.is_active !== 0, display_order: svc.display_order || 0
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this service?')) {
      await fetch(`/api/services/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const toggleActive = async (svc: any) => {
    await fetch(`/api/services/${svc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...svc, features: typeof svc.features === 'string' ? JSON.parse(svc.features || '[]') : svc.features, gallery: typeof svc.gallery === 'string' ? JSON.parse(svc.gallery || '[]') : svc.gallery, is_active: !svc.is_active }),
    });
    fetchData();
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Services</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); resetForm(); }} className="luxury-button text-xs">+ Add Service</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl font-semibold mb-6">{editing ? 'Edit' : 'Add'} Service</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Category *</label>
                  <select className="luxury-input" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Name *</label>
                  <input className="luxury-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Short Description</label>
                <textarea className="luxury-input resize-none" rows={2} value={form.short_description} onChange={e => setForm({...form, short_description: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Full Description (displayed on detail page)</label>
                <textarea className="luxury-input resize-none" rows={5} value={form.full_description} onChange={e => setForm({...form, full_description: e.target.value})} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Price From ($)</label>
                  <input type="number" className="luxury-input" value={form.price_from} onChange={e => setForm({...form, price_from: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Price To ($)</label>
                  <input type="number" className="luxury-input" value={form.price_to} onChange={e => setForm({...form, price_to: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Pricing Type</label>
                  <select className="luxury-input" value={form.pricing_type} onChange={e => setForm({...form, pricing_type: e.target.value})}>
                    <option value="range">Range</option>
                    <option value="fixed">Fixed</option>
                    <option value="quote">By Quote</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Main Image URL</label>
                <input className="luxury-input" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} placeholder="/uploads/services/... or https://..." />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Gallery (one URL per line)</label>
                <textarea className="luxury-input resize-none" rows={3} value={form.gallery} onChange={e => setForm({...form, gallery: e.target.value})} placeholder="/uploads/services/img1.jpg&#10;/uploads/services/img2.jpg" />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Features (one per line)</label>
                <textarea className="luxury-input resize-none" rows={4} value={form.features} onChange={e => setForm({...form, features: e.target.value})} placeholder="Feature 1&#10;Feature 2&#10;Feature 3" />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_featured} onChange={e => setForm({...form, is_featured: e.target.checked})} className="accent-gold-500" />
                  <span className="text-sm text-gray-300">Featured on homepage</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} className="accent-gold-500" />
                  <span className="text-sm text-gray-300">Active (visible to public)</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gold-500">Order:</span>
                  <input type="number" className="luxury-input w-20 text-xs py-1" value={form.display_order} onChange={e => setForm({...form, display_order: parseInt(e.target.value) || 0})} />
                </div>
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
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Service</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Category</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Price</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Featured</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Status</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map(svc => (
              <tr key={svc.id} className={`border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors ${!svc.is_active ? 'opacity-50' : ''}`}>
                <td className="py-3 px-4 font-medium">{svc.name}</td>
                <td className="py-3 px-4 text-gray-400 text-xs">{svc.category_name}</td>
                <td className="py-3 px-4 text-gold-500 text-xs">${svc.price_from?.toLocaleString()} - ${svc.price_to?.toLocaleString()}</td>
                <td className="py-3 px-4">{svc.is_featured ? <span className="text-gold-500">★</span> : <span className="text-gray-600">○</span>}</td>
                <td className="py-3 px-4">
                  <button onClick={() => toggleActive(svc)} className={`text-xs px-2 py-1 rounded-sm ${svc.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {svc.is_active ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => handleEdit(svc)} className="text-gold-500 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(svc.id)} className="text-red-400 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
