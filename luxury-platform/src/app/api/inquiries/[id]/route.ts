import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inquiry = db.prepare(
    `SELECT i.*, s.name as service_name, c.name as category_name, sup.name as supplier_name 
     FROM inquiries i 
     LEFT JOIN services s ON i.service_id = s.id 
     LEFT JOIN categories c ON i.category_id = c.id
     LEFT JOIN suppliers sup ON i.supplier_id = sup.id
     WHERE i.id = ?`
  ).get(id);
  if (!inquiry) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(inquiry);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  const body = await req.json();
  
  // Calculate profit if both quoted_price and supplier_cost are set
  let profit = null;
  if (body.quoted_price && body.supplier_cost) {
    profit = body.quoted_price - body.supplier_cost;
  }
  
  db.prepare(
    `UPDATE inquiries SET status = ?, quoted_price = ?, supplier_id = ?, supplier_cost = ?, 
     profit = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.status, body.quoted_price, body.supplier_id || null, body.supplier_cost, profit, body.admin_notes, id);
  
  if (admin) {
    const inq = db.prepare('SELECT client_name FROM inquiries WHERE id = ?').get(id) as any;
    logActivity(admin.id, admin.username, 'updated', 'inquiry', id, inq?.client_name, `Status: ${body.status}, Price: $${body.quoted_price || 0}`);
  }

  const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  return NextResponse.json(inquiry);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = verifyAdmin(req);
  
  const inq = db.prepare('SELECT client_name FROM inquiries WHERE id = ?').get(id) as any;
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  
  if (admin) logActivity(admin.id, admin.username, 'deleted', 'inquiry', id, inq?.client_name);
  return NextResponse.json({ success: true });
}
