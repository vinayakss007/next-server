import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
  if (!supplier) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  
  // Get supplier's services
  const services = db.prepare(
    'SELECT ss.*, s.name as service_name FROM supplier_services ss JOIN services s ON ss.service_id = s.id WHERE ss.supplier_id = ?'
  ).all(id);
  
  return NextResponse.json({ ...supplier, services });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  
  db.prepare(
    `UPDATE suppliers SET name = ?, email = ?, phone = ?, company = ?, specialization = ?, 
     rating = ?, commission_rate = ?, notes = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.name, body.email, body.phone, body.company, body.specialization, body.rating, body.commission_rate, body.notes, body.is_active ? 1 : 0, id);
  
  const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
  return NextResponse.json(supplier);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.prepare('DELETE FROM supplier_services WHERE supplier_id = ?').run(id);
  db.prepare('DELETE FROM suppliers WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
