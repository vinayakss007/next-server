import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const supplierId = searchParams.get('supplier_id');
  const serviceId = searchParams.get('service_id');

  let query = `SELECT ss.*, s.name as service_name, s.price_from, s.price_to, 
               sup.name as supplier_name, c.name as category_name
               FROM supplier_services ss 
               JOIN services s ON ss.service_id = s.id 
               JOIN suppliers sup ON ss.supplier_id = sup.id
               JOIN categories c ON s.category_id = c.id`;
  const params: any[] = [];
  const conditions: string[] = [];

  if (supplierId) { conditions.push('ss.supplier_id = ?'); params.push(supplierId); }
  if (serviceId) { conditions.push('ss.service_id = ?'); params.push(serviceId); }

  if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY sup.name, s.name';

  const links = db.prepare(query).all(...params);
  return NextResponse.json(links);
}

export async function POST(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  try {
    const body = await req.json();
    const { supplier_id, service_id, supplier_price, notes } = body;

    if (!supplier_id || !service_id) {
      return NextResponse.json({ error: 'Supplier and service required' }, { status: 400 });
    }

    // Check if link already exists
    const existing = db.prepare('SELECT id FROM supplier_services WHERE supplier_id = ? AND service_id = ?').get(supplier_id, service_id);
    if (existing) {
      return NextResponse.json({ error: 'This supplier-service link already exists' }, { status: 409 });
    }

    const id = uuidv4();
    db.prepare(
      'INSERT INTO supplier_services (id, supplier_id, service_id, supplier_price, notes) VALUES (?, ?, ?, ?, ?)'
    ).run(id, supplier_id, service_id, supplier_price, notes);

    const supplier = db.prepare('SELECT name FROM suppliers WHERE id = ?').get(supplier_id) as any;
    const service = db.prepare('SELECT name FROM services WHERE id = ?').get(service_id) as any;
    logActivity(admin.id, admin.username, 'linked', 'supplier_service', id, `${supplier?.name} → ${service?.name}`, 'Linked supplier to service');

    return NextResponse.json({ success: true, id });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  db.prepare('DELETE FROM supplier_services WHERE id = ?').run(id);
  logActivity(admin.id, admin.username, 'unlinked', 'supplier_service', id, '', 'Removed supplier-service link');

  return NextResponse.json({ success: true });
}
