import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const stats = {
      total_categories: (db.prepare('SELECT COUNT(*) as count FROM categories WHERE is_active = 1').get() as any).count,
      total_services: (db.prepare('SELECT COUNT(*) as count FROM services WHERE is_active = 1').get() as any).count,
      total_suppliers: (db.prepare('SELECT COUNT(*) as count FROM suppliers WHERE is_active = 1').get() as any).count,
      total_inquiries: (db.prepare('SELECT COUNT(*) as count FROM inquiries').get() as any).count,
      new_inquiries: (db.prepare("SELECT COUNT(*) as count FROM inquiries WHERE status = 'new'").get() as any).count,
      total_revenue: (db.prepare('SELECT COALESCE(SUM(profit), 0) as total FROM inquiries WHERE status = \'completed\'').get() as any).total,
      recent_inquiries: db.prepare('SELECT i.*, s.name as service_name FROM inquiries i LEFT JOIN services s ON i.service_id = s.id ORDER BY i.created_at DESC LIMIT 5').all(),
    };
    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 });
  }
}
