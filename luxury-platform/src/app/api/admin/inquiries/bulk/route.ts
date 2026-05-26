import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';

export async function PUT(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  try {
    const body = await req.json();
    const { ids, action, status, supplier_id } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'No inquiry IDs provided' }, { status: 400 });
    }

    const placeholders = ids.map(() => '?').join(',');

    switch (action) {
      case 'update_status':
        if (!status) return NextResponse.json({ error: 'Status required' }, { status: 400 });
        db.prepare(`UPDATE inquiries SET status = ?, updated_at = datetime('now') WHERE id IN (${placeholders})`).run(status, ...ids);
        logActivity(admin.id, admin.username, 'bulk_status_update', 'inquiry', null, null, `Updated ${ids.length} inquiries to ${status}`);
        break;

      case 'assign_supplier':
        if (!supplier_id) return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 });
        db.prepare(`UPDATE inquiries SET supplier_id = ?, updated_at = datetime('now') WHERE id IN (${placeholders})`).run(supplier_id, ...ids);
        logActivity(admin.id, admin.username, 'bulk_assign', 'inquiry', null, null, `Assigned ${ids.length} inquiries to supplier`);
        break;

      case 'delete':
        db.prepare(`DELETE FROM inquiries WHERE id IN (${placeholders})`).run(...ids);
        logActivity(admin.id, admin.username, 'bulk_delete', 'inquiry', null, null, `Deleted ${ids.length} inquiries`);
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    return NextResponse.json({ success: true, affected: ids.length });
  } catch (error) {
    return NextResponse.json({ error: 'Bulk operation failed' }, { status: 500 });
  }
}
