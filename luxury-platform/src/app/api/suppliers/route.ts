import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET() {
  try {
    const suppliers = db.prepare('SELECT * FROM suppliers ORDER BY rating DESC').all();
    return NextResponse.json(suppliers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const body = await req.json();
    const id = uuidv4();
    
    db.prepare(
      'INSERT INTO suppliers (id, name, email, phone, company, specialization, rating, commission_rate, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, body.name, body.email, body.phone, body.company, body.specialization, body.rating || 5.0, body.commission_rate || 20.0, body.notes);
    
    if (admin) logActivity(admin.id, admin.username, 'created', 'supplier', id, body.name);

    const supplier = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
    return NextResponse.json(supplier, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}
