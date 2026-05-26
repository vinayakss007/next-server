'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setSettings);
  }, []);

  const handleSave = async () => {
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const update = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Site Settings</h1>
        {saved && <span className="text-green-400 text-sm">Saved successfully!</span>}
      </div>

      <div className="max-w-2xl space-y-8">
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Branding</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Site Name</label>
              <input className="luxury-input" value={settings.site_name || ''} onChange={e => update('site_name', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Tagline</label>
              <input className="luxury-input" value={settings.tagline || ''} onChange={e => update('tagline', e.target.value)} />
            </div>
          </div>
        </div>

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
          </div>
        </div>

        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold text-gold-500 mb-4">Contact Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Email</label>
              <input className="luxury-input" value={settings.contact_email || ''} onChange={e => update('contact_email', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Phone</label>
              <input className="luxury-input" value={settings.contact_phone || ''} onChange={e => update('contact_phone', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">WhatsApp Number (with country code)</label>
              <input className="luxury-input" value={settings.whatsapp || ''} onChange={e => update('whatsapp', e.target.value)} placeholder="+18889990000" />
            </div>
          </div>
        </div>

        <button onClick={handleSave} className="luxury-button">Save All Settings</button>
      </div>
    </AdminLayout>
  );
}
