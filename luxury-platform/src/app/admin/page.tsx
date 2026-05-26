'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    
    if (res.ok) {
      router.push('/admin/dashboard');
    } else {
      setError('Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-luxury-black flex items-center justify-center px-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-gold rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-luxury-black font-bold text-2xl">L</span>
          </div>
          <h1 className="font-serif text-3xl font-bold">Admin Panel</h1>
          <p className="text-gray-500 text-sm mt-2">LUXE ELITE Management System</p>
        </div>

        <form onSubmit={handleLogin} className="luxury-card space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-sm px-4 py-2 text-red-400 text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Username</label>
            <input 
              type="text" required
              className="luxury-input"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
            />
          </div>
          
          <div>
            <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Password</label>
            <input 
              type="password" required
              className="luxury-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button type="submit" disabled={loading} className="luxury-button w-full disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          
          <p className="text-center text-gray-600 text-xs">
            Default: admin / admin123
          </p>
        </form>
      </div>
    </div>
  );
}
