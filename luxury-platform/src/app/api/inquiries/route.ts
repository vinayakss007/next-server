import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { logActivity } from '@/lib/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const urgency = searchParams.get('urgency');
    const search = searchParams.get('search');
    const limit = searchParams.get('limit');
    
    let query = `SELECT i.*, s.name as service_name, c.name as category_name, sup.name as supplier_name 
                 FROM inquiries i 
                 LEFT JOIN services s ON i.service_id = s.id 
                 LEFT JOIN categories c ON i.category_id = c.id
                 LEFT JOIN suppliers sup ON i.supplier_id = sup.id`;
    const params: any[] = [];
    const conditions: string[] = [];
    
    if (status && status !== 'all') { conditions.push('i.status = ?'); params.push(status); }
    if (urgency && urgency !== 'all') { conditions.push('i.urgency = ?'); params.push(urgency); }
    if (search) { conditions.push("(i.client_name LIKE ? OR i.client_email LIKE ? OR i.message LIKE ?)"); params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY i.created_at DESC';
    if (limit) { query += ' LIMIT ?'; params.push(parseInt(limit)); }
    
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
    ).run(id, body.client_name, body.client_email, body.client_phone, body.service_id || null, body.category_id || null, body.message, body.budget, body.urgency || 'normal');
    
    logActivity(null, 'System', 'new_inquiry', 'inquiry', id, body.client_name, `New inquiry from ${body.client_name} (${body.client_email})`);

    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    return NextResponse.json(inquiry, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create inquiry' }, { status: 500 });
  }
}
