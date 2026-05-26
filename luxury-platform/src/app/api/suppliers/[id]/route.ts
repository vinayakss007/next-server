import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
  if (!supplier) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  
  // Get supplier's linked services
  const services = db.prepare(
    `SELECT ss.*, s.name as service_name, s.price_from, s.price_to, c.name as category_name 
     FROM supplier_services ss 
     JOIN services s ON ss.service_id = s.id 
     JOIN categories c ON s.category_id = c.id
     WHERE ss.supplier_id = ?`
  ).all(id);
  
  // Get supplier's inquiries
  const inquiries = db.prepare(
    `SELECT i.*, s.name as service_name FROM inquiries i 
     LEFT JOIN services s ON i.service_id = s.id
     WHERE i.supplier_id = ? ORDER BY i.created_at DESC LIMIT 10`
  ).all(id);

  return NextResponse.json({ ...(supplier as object), services, inquiries });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  const body = await req.json();
  
  db.prepare(
    `UPDATE suppliers SET name = ?, email = ?, phone = ?, company = ?, specialization = ?, 
     rating = ?, commission_rate = ?, notes = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.name, body.email, body.phone, body.company, body.specialization, body.rating, body.commission_rate, body.notes, body.is_active ? 1 : 0, id);
  
  if (admin) logActivity(admin.id, admin.username, 'updated', 'supplier', id, body.name);

  const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
  return NextResponse.json(supplier);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  
  const sup = db.prepare('SELECT name FROM suppliers WHERE id = ?').get(id) as any;
  db.prepare('DELETE FROM supplier_services WHERE supplier_id = ?').run(id);
  db.prepare('UPDATE inquiries SET supplier_id = NULL WHERE supplier_id = ?').run(id);
  db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
  
  if (admin) logActivity(admin.id, admin.username, 'deleted', 'supplier', id, sup?.name);
  return NextResponse.json({ success: true });
}
