import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('category_id');
    const featured = searchParams.get('featured');
    const all = searchParams.get('all'); // include inactive too
    
    let query = 'SELECT s.*, c.name as category_name, c.slug as category_slug FROM services s JOIN categories c ON s.category_id = c.id';
    const params: any[] = [];
    const conditions: string[] = [];
    
    if (!all) conditions.push('s.is_active = 1');
    if (categoryId) { conditions.push('s.category_id = ?'); params.push(categoryId); }
    if (featured === 'true') { conditions.push('s.is_featured = 1'); }
    
    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY s.display_order';
    
    const services = db.prepare(query).all(...params);
    return NextResponse.json(services);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const body = await req.json();
    const id = uuidv4();
    const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    
    db.prepare(
      `INSERT INTO services (id, category_id, name, slug, short_description, full_description, image_url, gallery, price_from, price_to, price_unit, pricing_type, features, is_featured, display_order) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id, body.category_id, body.name, slug, body.short_description, body.full_description,
      body.image_url, JSON.stringify(body.gallery || []), body.price_from, body.price_to,
      body.price_unit || 'USD', body.pricing_type || 'range', JSON.stringify(body.features || []),
      body.is_featured ? 1 : 0, body.display_order || 0
    );
    
    if (admin) logActivity(admin.id, admin.username, 'created', 'service', id, body.name);

    const service = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
  }
}
