import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(category);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  const body = await req.json();
  
  db.prepare(
    `UPDATE categories SET name = ?, description = ?, icon = ?, image_url = ?, display_order = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.name, body.description, body.icon, body.image_url, body.display_order, body.is_active ? 1 : 0, id);
  
  if (admin) logActivity(admin.id, admin.username, 'updated', 'category', id, body.name);

  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  return NextResponse.json(category);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  
  const cat = db.prepare('SELECT name FROM categories WHERE id = ?').get(id) as any;
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  
  if (admin) logActivity(admin.id, admin.username, 'deleted', 'category', id, cat?.name);
  return NextResponse.json({ success: true });
}
