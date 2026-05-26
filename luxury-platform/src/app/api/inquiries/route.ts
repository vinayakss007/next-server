import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    
    let query = `SELECT i.*, s.name as service_name, c.name as category_name, sup.name as supplier_name 
                 FROM inquiries i 
                 LEFT JOIN services s ON i.service_id = s.id 
                 LEFT JOIN categories c ON i.category_id = c.id
                 LEFT JOIN suppliers sup ON i.supplier_id = sup.id`;
    const params: any[] = [];
    
    if (status && status !== 'all') {
      query += ' WHERE i.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY i.created_at DESC';
    const inquiries = db.prepare(query).all(...params);
    return NextResponse.json(inquiries);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch inquiries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = uuidv4();
    
    db.prepare(
      `INSERT INTO inquiries (id, client_name, client_email, client_phone, service_id, category_id, message, budget, urgency) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, body.client_name, body.client_email, body.client_phone, body.service_id, body.category_id, body.message, body.budget, body.urgency || 'normal');
    
    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    return NextResponse.json(inquiry, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create inquiry' }, { status: 500 });
  }
}
