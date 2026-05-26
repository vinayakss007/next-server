'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function AppearancePage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/appearance').then(r => r.json()).then(data => {
      setSettings(data);
      setLoading(false);
    });
  }, []);

  const update = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    const res = await fetch('/api/admin/appearance', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  if (loading) return <AdminLayout><div className="flex items-center justify-center h-64"><div className="text-gold-500 animate-pulse">Loading...</div></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Site Appearance</h1>
        <div className="flex items-center gap-4">
          {saved && <span className="text-green-400 text-sm">✓ Saved!</span>}
          <button onClick={handleSave} className="luxury-button text-xs">Save Changes</button>
        </div>
      </div>

      <div className="max-w-3xl space-y-8">
        {/* Brand Colors */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Colors</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Primary / Gold Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={settings.appearance_primary_color || '#C8A951'} onChange={e => update('appearance_primary_color', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0" />
                <input className="luxury-input" value={settings.appearance_primary_color || '#C8A951'} onChange={e => update('appearance_primary_color', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Background Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={settings.appearance_bg_color || '#0A0A0A'} onChange={e => update('appearance_bg_color', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0" />
                <input className="luxury-input" value={settings.appearance_bg_color || '#0A0A0A'} onChange={e => update('appearance_bg_color', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Card Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={settings.appearance_card_color || '#1A1A1A'} onChange={e => update('appearance_card_color', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0" />
                <input className="luxury-input" value={settings.appearance_card_color || '#1A1A1A'} onChange={e => update('appearance_card_color', e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        {/* Typography */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Typography</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Heading Font</label>
              <select className="luxury-input" value={settings.appearance_font_heading || 'Playfair Display'} onChange={e => update('appearance_font_heading', e.target.value)}>
                <option value="Playfair Display">Playfair Display</option>
                <option value="Cormorant Garamond">Cormorant Garamond</option>
                <option value="Cinzel">Cinzel</option>
                <option value="Libre Baskerville">Libre Baskerville</option>
                <option value="Bodoni Moda">Bodoni Moda</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Body Font</label>
              <select className="luxury-input" value={settings.appearance_font_body || 'Inter'} onChange={e => update('appearance_font_body', e.target.value)}>
                <option value="Inter">Inter</option>
                <option value="Lato">Lato</option>
                <option value="Montserrat">Montserrat</option>
                <option value="Poppins">Poppins</option>
                <option value="Raleway">Raleway</option>
              </select>
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Hero Section</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Hero Title</label>
              <input className="luxury-input" value={settings.hero_title || ''} onChange={e => update('hero_title', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Hero Subtitle</label>
              <textarea className="luxury-input resize-none" rows={3} value={settings.hero_subtitle || ''} onChange={e => update('hero_subtitle', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Hero Background Image URL</label>
              <input className="luxury-input" value={settings.hero_image_url || ''} onChange={e => update('hero_image_url', e.target.value)} placeholder="https://... or /uploads/..." />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Hero Background Video URL</label>
              <input className="luxury-input" value={settings.hero_video_url || ''} onChange={e => update('hero_video_url', e.target.value)} placeholder="https://..." />
            </div>
          </div>
        </div>

        {/* Section Visibility */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Section Visibility</h2>
          <p className="text-gray-400 text-sm mb-4">Toggle which sections appear on the homepage</p>
          <div className="space-y-3">
            {[
              { key: 'section_hero', label: 'Hero Banner' },
              { key: 'section_categories', label: 'Categories Grid' },
              { key: 'section_featured_services', label: 'Featured Services' },
              { key: 'section_testimonials', label: 'Testimonials' },
              { key: 'section_cta', label: 'Call to Action' },
            ].map(item => (
              <label key={item.key} className="flex items-center justify-between py-2 border-b border-gold-500/5 cursor-pointer">
                <span className="text-sm">{item.label}</span>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    checked={settings[item.key] === '1'} 
                    onChange={e => update(item.key, e.target.checked ? '1' : '0')}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-luxury-charcoal rounded-full peer peer-checked:bg-gold-500 transition-all" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full peer-checked:translate-x-5 transition-all" />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Contact Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Site Name</label>
              <input className="luxury-input" value={settings.site_name || ''} onChange={e => update('site_name', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Tagline</label>
              <input className="luxury-input" value={settings.tagline || ''} onChange={e => update('tagline', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Email</label>
                <input className="luxury-input" value={settings.contact_email || ''} onChange={e => update('contact_email', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Phone</label>
                <input className="luxury-input" value={settings.contact_phone || ''} onChange={e => update('contact_phone', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">WhatsApp</label>
              <input className="luxury-input" value={settings.whatsapp || ''} onChange={e => update('whatsapp', e.target.value)} placeholder="+18889990000" />
            </div>
          </div>
        </div>

        <button onClick={handleSave} className="luxury-button w-full">Save All Changes</button>
      </div>
    </AdminLayout>
  );
}
