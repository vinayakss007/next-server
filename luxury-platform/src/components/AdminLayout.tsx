'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin');
  };

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard' },
    { href: '/admin/categories', label: 'Categories' },
    { href: '/admin/services', label: 'Services' },
    { href: '/admin/suppliers', label: 'Suppliers' },
    { href: '/admin/inquiries', label: 'Inquiries' },
    { href: '/admin/testimonials', label: 'Testimonials' },
    { href: '/admin/settings', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-luxury-black">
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
        <aside className="w-64 min-h-screen bg-luxury-dark border-r border-gold-500/10 p-6">
          <nav className="space-y-2">
            {navItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-4 py-2 text-sm rounded-sm transition-all ${
                  pathname === item.href 
                    ? 'text-gold-500 bg-gold-500/10' 
                    : 'text-gray-400 hover:text-gold-500 hover:bg-gold-500/5'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
