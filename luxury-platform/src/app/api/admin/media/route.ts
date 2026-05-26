import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';
import fs from 'fs';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get('folder');

  let query = 'SELECT * FROM media';
  const params: any[] = [];
  if (folder) { query += ' WHERE folder = ?'; params.push(folder); }
  query += ' ORDER BY created_at DESC';

  const media = db.prepare(query).all(...params);
  return NextResponse.json(media);
}

export async function POST(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'general';
    const altText = (formData.get('alt_text') as string) || '';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Allowed: JPEG, PNG, GIF, WebP, SVG' }, { status: 400 });
    }

    // Max 10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Max 10MB' }, { status: 400 });
    }

    const id = uuidv4();
    const ext = file.name.split('.').pop() || 'jpg';
    const filename = `${id}.${ext}`;
    
    // Ensure folder exists
    const folderPath = path.join(UPLOAD_DIR, folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    // Save file
    const buffer = Buffer.from(await file.arrayBuffer());
    const filePath = path.join(folderPath, filename);
    fs.writeFileSync(filePath, buffer);

    const url = `/uploads/${folder}/${filename}`;

    db.prepare(
      'INSERT INTO media (id, filename, url, mime_type, size, alt_text, folder, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, file.name, url, file.type, file.size, altText, folder, admin.username);

    logActivity(admin.id, admin.username, 'uploaded', 'media', id, file.name, `Uploaded ${file.name} to ${folder}`);

    const media = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
    return NextResponse.json(media, { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

  const media = db.prepare('SELECT * FROM media WHERE id = ?').get(id) as any;
  if (!media) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Delete file from disk
  const filePath = path.join(process.cwd(), 'public', media.url);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  db.prepare('DELETE FROM media WHERE id = ?').run(id);
  logActivity(admin.id, admin.username, 'deleted', 'media', id, media.filename);

  return NextResponse.json({ success: true });
}
