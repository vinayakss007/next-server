import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  
  // Calculate profit if both quoted_price and supplier_cost are set
  let profit = null;
  if (body.quoted_price && body.supplier_cost) {
    profit = body.quoted_price - body.supplier_cost;
  }
  
  db.prepare(
    `UPDATE inquiries SET status = ?, quoted_price = ?, supplier_id = ?, supplier_cost = ?, 
     profit = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(body.status, body.quoted_price, body.supplier_id, body.supplier_cost, profit, body.admin_notes, id);
  
  const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  return NextResponse.json(inquiry);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
