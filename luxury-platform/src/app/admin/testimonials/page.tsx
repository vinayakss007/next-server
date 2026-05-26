'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ client_name: '', client_title: '', content: '', rating: '5', is_featured: true });

  const fetchData = () => {
    fetch('/api/testimonials').then(r => r.json()).then(setTestimonials);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    await fetch('/api/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, rating: parseInt(form.rating) }),
    });
    setShowForm(false);
    setForm({ client_name: '', client_title: '', content: '', rating: '5', is_featured: true });
    fetchData();
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Testimonials</h1>
        <button onClick={() => setShowForm(true)} className="luxury-button text-xs">+ Add Testimonial</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-lg w-full">
            <h2 className="font-serif text-xl font-semibold mb-6">Add Testimonial</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Client Name *</label>
                  <input className="luxury-input" value={form.client_name} onChange={e => setForm({...form, client_name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Title</label>
                  <input className="luxury-input" value={form.client_title} onChange={e => setForm({...form, client_title: e.target.value})} placeholder="CEO, Company" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Testimonial *</label>
                <textarea className="luxury-input resize-none" rows={4} value={form.content} onChange={e => setForm({...form, content: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Rating</label>
                <select className="luxury-input" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})}>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                </select>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <button onClick={handleSave} className="luxury-button flex-1">Save</button>
              <button onClick={() => setShowForm(false)} className="luxury-button-outline flex-1">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map(t => (
          <div key={t.id} className="luxury-card">
            <div className="flex items-center gap-1 mb-3">
              {[...Array(t.rating)].map((_, i) => <span key={i} className="text-gold-500">★</span>)}
            </div>
            <p className="text-gray-300 text-sm italic mb-4">&ldquo;{t.content}&rdquo;</p>
            <p className="font-semibold text-sm">{t.client_name}</p>
            <p className="text-gold-500 text-xs">{t.client_title}</p>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
