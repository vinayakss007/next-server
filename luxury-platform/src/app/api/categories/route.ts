import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { verifyAdmin, logActivity } from '@/lib/admin';

export async function GET() {
  try {
    const categories = db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order').all();
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = verifyAdmin(req);
    const body = await req.json();
    const id = uuidv4();
    const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    
    db.prepare(
      'INSERT INTO categories (id, name, slug, description, icon, image_url, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, body.name, slug, body.description, body.icon, body.image_url, body.display_order || 0);
    
    if (admin) logActivity(admin.id, admin.username, 'created', 'category', id, body.name);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
