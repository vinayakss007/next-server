import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = db.prepare('SELECT s.*, c.name as category_name FROM services s JOIN categories c ON s.category_id = c.id WHERE s.id = ?').get(id);
  if (!service) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(service);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  const body = await req.json();
  
  db.prepare(
    `UPDATE services SET category_id = ?, name = ?, short_description = ?, full_description = ?, 
     image_url = ?, gallery = ?, price_from = ?, price_to = ?, price_unit = ?, pricing_type = ?, 
     features = ?, is_featured = ?, is_active = ?, display_order = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    body.category_id, body.name, body.short_description, body.full_description,
    body.image_url, JSON.stringify(body.gallery || []), body.price_from, body.price_to,
    body.price_unit || 'USD', body.pricing_type || 'range', JSON.stringify(body.features || []),
    body.is_featured ? 1 : 0, body.is_active !== undefined ? (body.is_active ? 1 : 0) : 1, body.display_order || 0, id
  );
  
  if (admin) logActivity(admin.id, admin.username, 'updated', 'service', id, body.name);

  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
  return NextResponse.json(service);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  
  const svc = db.prepare('SELECT name FROM services WHERE id = ?').get(id) as any;
  db.prepare('DELETE FROM supplier_services WHERE service_id = ?').run(id);
  db.prepare('DELETE FROM services WHERE id = ?').run(id);
  
  if (admin) logActivity(admin.id, admin.username, 'deleted', 'service', id, svc?.name);
  return NextResponse.json({ success: true });
}
