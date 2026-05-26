import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  try {
    const testimonials = db.prepare('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY created_at DESC').all();
    return NextResponse.json(testimonials);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const id = uuidv4();
    
    db.prepare(
      'INSERT INTO testimonials (id, client_name, client_title, content, rating, image_url, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, body.client_name, body.client_title, body.content, body.rating || 5, body.image_url, body.is_featured ? 1 : 0);
    
    const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}
