'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', icon: '', image_url: '', display_order: 0 });

  const fetchCategories = () => {
    fetch('/api/categories').then(r => r.json()).then(setCategories);
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSave = async () => {
    const url = editing ? `/api/categories/${editing.id}` : '/api/categories';
    const method = editing ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, is_active: true }),
    });
    
    setShowForm(false);
    setEditing(null);
    setForm({ name: '', description: '', icon: '', image_url: '', display_order: 0 });
    fetchCategories();
  };

  const handleEdit = (cat: any) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '', image_url: cat.image_url || '', display_order: cat.display_order || 0 });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      fetchCategories();
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Categories</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', description: '', icon: '', image_url: '', display_order: 0 }); }} className="luxury-button text-xs">
          + Add Category
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-serif text-xl font-semibold mb-6">{editing ? 'Edit' : 'Add'} Category</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Name *</label>
                <input className="luxury-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Category name" />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Description</label>
                <textarea className="luxury-input resize-none" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Icon</label>
                  <input className="luxury-input" value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} placeholder="e.g. ShoppingBag" />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Order</label>
                  <input type="number" className="luxury-input" value={form.display_order} onChange={e => setForm({...form, display_order: parseInt(e.target.value) || 0})} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Image URL</label>
                <input className="luxury-input" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} placeholder="https://..." />
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button onClick={handleSave} className="luxury-button flex-1">Save</button>
              <button onClick={() => setShowForm(false)} className="luxury-button-outline flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="luxury-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-500/10">
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Name</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Description</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Order</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <tr key={cat.id} className="border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors">
                <td className="py-3 px-4 font-medium">{cat.name}</td>
                <td className="py-3 px-4 text-gray-400 text-xs max-w-xs truncate">{cat.description}</td>
                <td className="py-3 px-4 text-gray-400">{cat.display_order}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => handleEdit(cat)} className="text-gold-500 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-400 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
