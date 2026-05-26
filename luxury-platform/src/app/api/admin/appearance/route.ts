import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';

// Appearance settings are stored in site_settings with 'appearance_' prefix
export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const settings = db.prepare("SELECT * FROM site_settings WHERE key LIKE 'appearance_%' OR key LIKE 'section_%' OR key LIKE 'hero_%' OR key LIKE 'site_%' OR key LIKE 'contact_%' OR key LIKE 'whatsapp%' OR key LIKE 'tagline%'").all() as any[];
  const obj: Record<string, string> = {};
  settings.forEach(s => { obj[s.key] = s.value; });

  // Set defaults if missing
  const defaults: Record<string, string> = {
    appearance_primary_color: '#C8A951',
    appearance_bg_color: '#0A0A0A',
    appearance_card_color: '#1A1A1A',
    appearance_font_heading: 'Playfair Display',
    appearance_font_body: 'Inter',
    section_hero: '1',
    section_categories: '1',
    section_featured_services: '1',
    section_testimonials: '1',
    section_cta: '1',
    hero_image_url: '',
    hero_video_url: '',
  };

  for (const [key, val] of Object.entries(defaults)) {
    if (!(key in obj)) obj[key] = val;
  }

  return NextResponse.json(obj);
}

export async function PUT(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  try {
    const body = await req.json();
    const upsert = db.prepare("INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))");

    const transaction = db.transaction(() => {
      for (const [key, value] of Object.entries(body)) {
        upsert.run(key, value as string);
      }
    });
    transaction();

    logActivity(admin.id, admin.username, 'updated', 'appearance', undefined, undefined, `Updated ${Object.keys(body).length} appearance settings`);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update appearance' }, { status: 500 });
  }
}
