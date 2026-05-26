import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const all = searchParams.get('all');
    
    let query = 'SELECT * FROM testimonials';
    if (!all) query += ' WHERE is_active = 1';
    query += ' ORDER BY created_at DESC';
    
    const testimonials = db.prepare(query).all();
    return NextResponse.json(testimonials);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const body = await req.json();
    const id = uuidv4();
    
    db.prepare(
      'INSERT INTO testimonials (id, client_name, client_title, content, rating, image_url, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, body.client_name, body.client_title, body.content, body.rating || 5, body.image_url, body.is_featured ? 1 : 1, 1);
    
    if (admin) logActivity(admin.id, admin.username, 'created', 'testimonial', id, body.client_name);

    const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const body = await req.json();
    
    if (!body.id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    
    db.prepare(
      'UPDATE testimonials SET client_name = ?, client_title = ?, content = ?, rating = ?, image_url = ?, is_featured = ?, is_active = ? WHERE id = ?'
    ).run(body.client_name, body.client_title, body.content, body.rating, body.image_url, body.is_featured ? 1 : 0, body.is_active ? 1 : 0, body.id);
    
    if (admin) logActivity(admin.id, admin.username, 'updated', 'testimonial', body.id, body.client_name);

    const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(body.id);
    return NextResponse.json(testimonial);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    
    const t = db.prepare('SELECT client_name FROM testimonials WHERE id = ?').get(id) as any;
    db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
    
    if (admin) logActivity(admin.id, admin.username, 'deleted', 'testimonial', id, t?.client_name);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 500 });
  }
}
