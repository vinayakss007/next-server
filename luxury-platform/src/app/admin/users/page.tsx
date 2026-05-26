'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ username: '', password: '', name: '', role: 'admin' });

  const fetchUsers = () => {
    fetch('/api/admin/users').then(r => r.json()).then(setUsers);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSave = async () => {
    const url = editing ? `/api/admin/users/${editing.id}` : '/api/admin/users';
    const method = editing ? 'PUT' : 'POST';
    
    const payload: any = { name: form.name, role: form.role };
    if (!editing) { payload.username = form.username; payload.password = form.password; }
    if (editing && form.password) { payload.password = form.password; }

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowForm(false);
      setEditing(null);
      setForm({ username: '', password: '', name: '', role: 'admin' });
      fetchUsers();
    } else {
      const data = await res.json();
      alert(data.error || 'Failed');
    }
  };

  const handleEdit = (user: any) => {
    setEditing(user);
    setForm({ username: user.username, password: '', name: user.name || '', role: user.role || 'admin' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this admin user?')) {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) fetchUsers();
      else {
        const data = await res.json();
        alert(data.error || 'Failed');
      }
    }
  };

  const handleToggleActive = async (user: any) => {
    await fetch(`/api/admin/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !user.is_active }),
    });
    fetchUsers();
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Admin Users</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ username: '', password: '', name: '', role: 'admin' }); }} className="luxury-button text-xs">
          + Add User
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
          <div className="luxury-card max-w-md w-full">
            <h2 className="font-serif text-xl font-semibold mb-6">{editing ? 'Edit' : 'Create'} Admin User</h2>
            <div className="space-y-4">
              {!editing && (
                <div>
                  <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Username *</label>
                  <input className="luxury-input" value={form.username} onChange={e => setForm({...form, username: e.target.value})} />
                </div>
              )}
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">
                  {editing ? 'New Password (leave empty to keep current)' : 'Password *'}
                </label>
                <input type="password" className="luxury-input" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder={editing ? '••••••••' : ''} />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Display Name</label>
                <input className="luxury-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs text-gold-500 uppercase tracking-wider mb-2">Role</label>
                <select className="luxury-input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="manager">Manager</option>
                  <option value="viewer">Viewer</option>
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

      <div className="luxury-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-500/10">
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Username</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Name</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Role</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Status</th>
              <th className="text-left py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Last Login</th>
              <th className="text-right py-3 px-4 text-gold-500 text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b border-gold-500/5 hover:bg-gold-500/5 transition-colors">
                <td className="py-3 px-4 font-medium">{user.username}</td>
                <td className="py-3 px-4 text-gray-400">{user.name || '-'}</td>
                <td className="py-3 px-4">
                  <span className="text-xs px-2 py-1 rounded-sm bg-gold-500/10 text-gold-500">{user.role}</span>
                </td>
                <td className="py-3 px-4">
                  <button onClick={() => handleToggleActive(user)} className={`text-xs px-2 py-1 rounded-sm ${user.is_active ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {user.is_active ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="py-3 px-4 text-gray-500 text-xs">{user.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => handleEdit(user)} className="text-gold-500 hover:underline text-xs">Edit</button>
                  <button onClick={() => handleDelete(user.id)} className="text-red-400 hover:underline text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <p className="text-center text-gray-500 py-8">No admin users found.</p>}
      </div>
    </AdminLayout>
  );
}
