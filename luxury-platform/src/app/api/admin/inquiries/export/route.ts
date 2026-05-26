import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const format = searchParams.get('format') || 'json';

  let query = `SELECT i.*, s.name as service_name, c.name as category_name, sup.name as supplier_name 
               FROM inquiries i 
               LEFT JOIN services s ON i.service_id = s.id 
               LEFT JOIN categories c ON i.category_id = c.id
               LEFT JOIN suppliers sup ON i.supplier_id = sup.id`;
  const params: any[] = [];

  if (status && status !== 'all') {
    query += ' WHERE i.status = ?';
    params.push(status);
  }

  query += ' ORDER BY i.created_at DESC';
  const inquiries = db.prepare(query).all(...params) as any[];

  if (format === 'csv') {
    const headers = ['ID', 'Client Name', 'Email', 'Phone', 'Service', 'Category', 'Budget', 'Urgency', 'Status', 'Quoted Price', 'Supplier', 'Supplier Cost', 'Profit', 'Notes', 'Created'];
    const rows = inquiries.map(i => [
      i.id, i.client_name, i.client_email, i.client_phone || '',
      i.service_name || '', i.category_name || '', i.budget || '',
      i.urgency, i.status, i.quoted_price || '', i.supplier_name || '',
      i.supplier_cost || '', i.profit || '', i.admin_notes || '',
      i.created_at
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const csv = [headers.join(','), ...rows].join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="inquiries-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  }

  return NextResponse.json(inquiries);
}
