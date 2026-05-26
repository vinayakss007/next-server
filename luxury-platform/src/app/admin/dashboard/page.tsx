'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/analytics').then(r => r.json()).then(setData);
  }, []);

  if (!data) return <AdminLayout><div className="flex items-center justify-center h-64"><div className="text-gold-500 animate-pulse">Loading analytics...</div></div></AdminLayout>;

  const o = data.overview;

  return (
    <AdminLayout>
      <h1 className="luxury-heading text-3xl mb-8">Dashboard</h1>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Categories" value={o.total_categories} />
        <StatCard label="Services" value={o.total_services} />
        <StatCard label="Suppliers" value={o.total_suppliers} />
        <StatCard label="Inquiries" value={o.total_inquiries} />
        <StatCard label="Conversion" value={`${o.conversion_rate}%`} color="text-green-400" />
      </div>

      {/* Revenue Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="luxury-card">
          <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Total Revenue</p>
          <p className="font-serif text-3xl font-bold luxury-gradient-text">${Number(o.total_revenue).toLocaleString()}</p>
        </div>
        <div className="luxury-card">
          <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Pending Revenue</p>
          <p className="font-serif text-2xl font-bold text-yellow-400">${Number(o.pending_revenue).toLocaleString()}</p>
        </div>
        <div className="luxury-card">
          <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Avg Deal Size</p>
          <p className="font-serif text-2xl font-bold">${Number(o.avg_deal_size).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
        <div className="luxury-card">
          <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">Avg Profit Margin</p>
          <p className="font-serif text-2xl font-bold text-green-400">{Number(o.avg_profit_margin).toFixed(1)}%</p>
        </div>
      </div>

      {/* Inquiry Pipeline */}
      <div className="luxury-card mb-8">
        <h2 className="font-serif text-lg font-semibold mb-4">Inquiry Pipeline</h2>
        <div className="flex flex-wrap gap-3">
          {data.inquiry_pipeline.map((item: any) => (
            <div key={item.status} className="flex-1 min-w-[120px] bg-luxury-charcoal rounded-sm p-4 text-center">
              <p className="text-2xl font-bold">{item.count}</p>
              <p className={`text-xs uppercase tracking-wider mt-1 ${
                item.status === 'new' ? 'text-blue-400' :
                item.status === 'contacted' ? 'text-purple-400' :
                item.status === 'quoted' ? 'text-gold-500' :
                item.status === 'accepted' ? 'text-green-400' :
                item.status === 'completed' ? 'text-emerald-400' :
                'text-red-400'
              }`}>{item.status}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Services */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold mb-4">Top Services</h2>
          <div className="space-y-3">
            {data.top_services.length > 0 ? data.top_services.map((svc: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gold-500/10 last:border-0">
                <div>
                  <p className="text-sm font-medium">{svc.name}</p>
                  <p className="text-xs text-gray-500">{svc.inquiry_count} inquiries</p>
                </div>
                <span className="text-green-400 text-sm font-semibold">${Number(svc.revenue).toLocaleString()}</span>
              </div>
            )) : <p className="text-gray-500 text-sm">No data yet</p>}
          </div>
        </div>

        {/* Supplier Performance */}
        <div className="luxury-card">
          <h2 className="font-serif text-lg font-semibold mb-4">Supplier Performance</h2>
          <div className="space-y-3">
            {data.supplier_performance.length > 0 ? data.supplier_performance.map((sup: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gold-500/10 last:border-0">
                <div>
                  <p className="text-sm font-medium">{sup.name}</p>
                  <p className="text-xs text-gray-500">{sup.completed_jobs}/{sup.total_jobs} jobs • {sup.rating}★</p>
                </div>
                <span className="text-gold-500 text-sm">${Number(sup.total_paid).toLocaleString()} paid</span>
              </div>
            )) : <p className="text-gray-500 text-sm">No data yet</p>}
          </div>
        </div>
      </div>

      {/* Monthly Revenue */}
      {data.monthly_revenue.length > 0 && (
        <div className="luxury-card mb-8">
          <h2 className="font-serif text-lg font-semibold mb-4">Monthly Revenue</h2>
          <div className="flex items-end gap-2 h-40">
            {data.monthly_revenue.map((m: any, i: number) => {
              const max = Math.max(...data.monthly_revenue.map((x: any) => x.revenue));
              const height = max > 0 ? (m.revenue / max) * 100 : 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <span className="text-xs text-gold-500 mb-1">${Number(m.revenue).toLocaleString(undefined, { notation: 'compact' })}</span>
                  <div className="w-full bg-gradient-to-t from-gold-600 to-gold-400 rounded-t-sm" style={{ height: `${Math.max(height, 5)}%` }} />
                  <span className="text-xs text-gray-500 mt-1">{m.month.split('-')[1]}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="luxury-card">
        <h2 className="font-serif text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-2">
          {data.recent_activity.length > 0 ? data.recent_activity.map((log: any) => (
            <div key={log.id} className="flex items-center justify-between py-2 border-b border-gold-500/5 last:border-0">
              <div className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full ${
                  log.action === 'created' ? 'bg-green-400' :
                  log.action === 'updated' ? 'bg-blue-400' :
                  log.action === 'deleted' ? 'bg-red-400' :
                  log.action === 'new_inquiry' ? 'bg-gold-500' :
                  'bg-gray-400'
                }`} />
                <div>
                  <p className="text-sm"><span className="text-gold-500">{log.admin_name}</span> {log.action} {log.entity_type} {log.entity_name && <span className="text-gray-300">"{log.entity_name}"</span>}</p>
                </div>
              </div>
              <span className="text-xs text-gray-500">{new Date(log.created_at).toLocaleString()}</span>
            </div>
          )) : <p className="text-gray-500 text-sm">No activity yet</p>}
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="luxury-card text-center">
      <p className="text-xs text-gold-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`font-serif text-2xl font-bold ${color || ''}`}>{value}</p>
    </div>
  );
}
