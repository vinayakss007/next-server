import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!category) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(category);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  
  db.prepare(
    `UPDATE categories SET name = ?, description = ?, icon = ?, image_url = ?, display_order = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.name, body.description, body.icon, body.image_url, body.display_order, body.is_active ? 1 : 0, id);
  
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  return NextResponse.json(category);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
