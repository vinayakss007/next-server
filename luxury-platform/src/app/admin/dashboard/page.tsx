'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setStats);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin');
  };

  if (!stats) return <div className="min-h-screen bg-luxury-black flex items-center justify-center"><div className="text-gold-500">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-luxury-black">
      {/* Admin Header */}
      <header className="bg-luxury-dark border-b border-gold-500/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center">
            <span className="text-luxury-black font-bold text-sm">L</span>
          </div>
          <span className="font-serif text-lg font-bold">LUXE ELITE <span className="text-gold-500">Admin</span></span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-xs text-gray-400 hover:text-gold-500 transition-colors">View Site</Link>
          <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-red-400 transition-colors">Logout</button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-luxury-dark border-r border-gold-500/10 p-6">
          <nav className="space-y-2">
            <Link href="/admin/dashboard" className="block px-4 py-2 text-sm text-gold-500 bg-gold-500/10 rounded-sm">Dashboard</Link>
            <Link href="/admin/categories" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Categories</Link>
            <Link href="/admin/services" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Services</Link>
            <Link href="/admin/suppliers" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Suppliers</Link>
            <Link href="/admin/inquiries" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Inquiries</Link>
            <Link href="/admin/testimonials" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Testimonials</Link>
            <Link href="/admin/settings" className="block px-4 py-2 text-sm text-gray-400 hover:text-gold-500 hover:bg-gold-500/5 rounded-sm transition-all">Settings</Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <h1 className="luxury-heading text-3xl mb-8">Dashboard</h1>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="luxury-card">
              <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Categories</p>
              <p className="font-serif text-3xl font-bold">{stats.total_categories}</p>
            </div>
            <div className="luxury-card">
              <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Services</p>
              <p className="font-serif text-3xl font-bold">{stats.total_services}</p>
            </div>
            <div className="luxury-card">
              <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Suppliers</p>
              <p className="font-serif text-3xl font-bold">{stats.total_suppliers}</p>
            </div>
            <div className="luxury-card">
              <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">New Inquiries</p>
              <p className="font-serif text-3xl font-bold text-gold-500">{stats.new_inquiries}</p>
            </div>
          </div>

          {/* Revenue */}
          <div className="luxury-card mb-8">
            <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Total Revenue (Completed)</p>
            <p className="font-serif text-4xl font-bold luxury-gradient-text">${stats.total_revenue?.toLocaleString() || '0'}</p>
          </div>

          {/* Recent Inquiries */}
          <div className="luxury-card">
            <h2 className="font-serif text-xl font-semibold mb-4">Recent Inquiries</h2>
            {stats.recent_inquiries?.length > 0 ? (
              <div className="space-y-3">
                {stats.recent_inquiries.map((inq: any) => (
                  <div key={inq.id} className="flex items-center justify-between py-3 border-b border-gold-500/10 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{inq.client_name}</p>
                      <p className="text-xs text-gray-500">{inq.service_name || 'General Inquiry'}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-sm ${
                        inq.status === 'new' ? 'bg-blue-500/10 text-blue-400' :
                        inq.status === 'quoted' ? 'bg-gold-500/10 text-gold-500' :
                        inq.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                        'bg-gray-500/10 text-gray-400'
                      }`}>
                        {inq.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">{new Date(inq.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No inquiries yet.</p>
            )}
            <Link href="/admin/inquiries" className="text-xs text-gold-500 hover:underline mt-4 inline-block">View all inquiries &rarr;</Link>
          </div>
        </main>
      </div>
    </div>
  );
}
