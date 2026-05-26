'use client';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useState, useEffect } from 'react';

export default function InquiryPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    client_name: '',
    client_email: '',
    client_phone: '',
    category_id: '',
    service_id: '',
    message: '',
    budget: '',
    urgency: 'normal',
  });

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories);
    fetch('/api/services').then(r => r.json()).then(setServices);
  }, []);

  const filteredServices = form.category_id 
    ? services.filter((s: any) => s.category_id === form.category_id)
    : services;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) setSubmitted(true);
    } catch (error) {
      alert('Failed to submit inquiry. Please try again.');
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <>
        <Navbar />
        <main className="pt-24 min-h-screen flex items-center justify-center px-6">
          <div className="text-center max-w-lg">
            <div className="text-6xl mb-6">✦</div>
            <h1 className="luxury-heading text-4xl mb-4">Thank You</h1>
            <p className="text-gray-400 leading-relaxed mb-8">
              Your inquiry has been received. Our dedicated concierge team will review your request 
              and respond within 24 hours with a personalized proposal.
            </p>
            <a href="/" className="luxury-button inline-block">Return Home</a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24">
        <section className="py-16 px-6 text-center">
          <p className="luxury-subheading mb-4">Get Started</p>
          <h1 className="luxury-heading text-5xl md:text-6xl mb-4">Request a Service</h1>
          <div className="gold-line mx-auto mt-4 mb-8" />
          <p className="text-gray-400 max-w-2xl mx-auto">
            Tell us what you desire. Our team will personally curate the perfect solution and connect you 
            with our vetted network of elite suppliers.
          </p>
        </section>

        <section className="px-6">
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Full Name *</label>
                <input 
                  type="text" required
                  className="luxury-input"
                  placeholder="Your full name"
                  value={form.client_name}
                  onChange={e => setForm({...form, client_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Email *</label>
                <input 
                  type="email" required
                  className="luxury-input"
                  placeholder="your@email.com"
                  value={form.client_email}
                  onChange={e => setForm({...form, client_email: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Phone</label>
                <input 
                  type="tel"
                  className="luxury-input"
                  placeholder="+1 (000) 000-0000"
                  value={form.client_phone}
                  onChange={e => setForm({...form, client_phone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Budget Range</label>
                <select 
                  className="luxury-input"
                  value={form.budget}
                  onChange={e => setForm({...form, budget: e.target.value})}
                >
                  <option value="">Select budget</option>
                  <option value="$1,000 - $5,000">$1,000 - $5,000</option>
                  <option value="$5,000 - $25,000">$5,000 - $25,000</option>
                  <option value="$25,000 - $100,000">$25,000 - $100,000</option>
                  <option value="$100,000 - $500,000">$100,000 - $500,000</option>
                  <option value="$500,000+">$500,000+</option>
                  <option value="No budget constraint">No budget constraint</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Category</label>
                <select 
                  className="luxury-input"
                  value={form.category_id}
                  onChange={e => setForm({...form, category_id: e.target.value, service_id: ''})}
                >
                  <option value="">Select category</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Service</label>
                <select 
                  className="luxury-input"
                  value={form.service_id}
                  onChange={e => setForm({...form, service_id: e.target.value})}
                >
                  <option value="">Select service (optional)</option>
                  {filteredServices.map((svc: any) => (
                    <option key={svc.id} value={svc.id}>{svc.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Urgency</label>
              <div className="flex gap-4">
                {['normal', 'high', 'urgent'].map(u => (
                  <button 
                    key={u} type="button"
                    onClick={() => setForm({...form, urgency: u})}
                    className={`px-4 py-2 text-xs uppercase tracking-wider border rounded-sm transition-all ${form.urgency === u ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400 hover:border-gold-500'}`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Tell us about your request *</label>
              <textarea 
                required rows={5}
                className="luxury-input resize-none"
                placeholder="Describe what you're looking for in detail..."
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
              />
            </div>

            <button type="submit" disabled={loading} className="luxury-button w-full disabled:opacity-50">
              {loading ? 'Submitting...' : 'Submit Inquiry'}
            </button>
            
            <p className="text-center text-gray-500 text-xs">
              Your information is kept strictly confidential. We respond within 24 hours.
            </p>
          </form>
        </section>
      </main>
      <Footer />
    </>
  );
}
