'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function ActivityPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [filter, setFilter] = useState('');

  const fetchLogs = () => {
    const url = filter ? `/api/admin/activity?entity_type=${filter}` : '/api/admin/activity';
    fetch(url).then(r => r.json()).then(setLogs);
  };

  useEffect(() => { fetchLogs(); }, [filter]);

  const actionColors: Record<string, string> = {
    created: 'bg-green-500/10 text-green-400',
    updated: 'bg-blue-500/10 text-blue-400',
    deleted: 'bg-red-500/10 text-red-400',
    new_inquiry: 'bg-gold-500/10 text-gold-500',
    bulk_status_update: 'bg-purple-500/10 text-purple-400',
    bulk_delete: 'bg-red-500/10 text-red-400',
    bulk_assign: 'bg-blue-500/10 text-blue-400',
    uploaded: 'bg-cyan-500/10 text-cyan-400',
    linked: 'bg-emerald-500/10 text-emerald-400',
    unlinked: 'bg-orange-500/10 text-orange-400',
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="luxury-heading text-3xl">Activity Log</h1>
        <div className="flex gap-2">
          {['', 'inquiry', 'service', 'category', 'supplier', 'admin_user', 'media'].map(t => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1 text-xs uppercase tracking-wider rounded-sm border transition-all ${
                filter === t ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400 hover:border-gold-500'
              }`}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="luxury-card">
        <div className="space-y-1">
          {logs.length > 0 ? logs.map((log: any) => (
            <div key={log.id} className="flex items-center justify-between py-3 border-b border-gold-500/5 last:border-0">
              <div className="flex items-center gap-4">
                <span className={`text-xs px-2 py-1 rounded-sm ${actionColors[log.action] || 'bg-gray-500/10 text-gray-400'}`}>
                  {log.action}
                </span>
                <div>
                  <p className="text-sm">
                    <span className="text-gold-500 font-medium">{log.admin_name || 'System'}</span>
                    {' '}{log.action}{' '}
                    {log.entity_type && <span className="text-gray-400">{log.entity_type}</span>}
                    {log.entity_name && <span className="text-white font-medium"> &quot;{log.entity_name}&quot;</span>}
                  </p>
                  {log.details && <p className="text-xs text-gray-500 mt-0.5">{log.details}</p>}
                </div>
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap ml-4">
                {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
          )) : (
            <p className="text-gray-500 text-center py-8">No activity logs found.</p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
