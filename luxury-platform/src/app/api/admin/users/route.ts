import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const users = db.prepare('SELECT id, username, name, role, is_active, last_login, created_at FROM admin_users ORDER BY created_at DESC').all();
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;

  try {
    const body = await req.json();
    const { username, password, name, role } = body;

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
    }

    const existing = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(username);
    if (existing) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
    }

    const id = uuidv4();
    const hash = bcrypt.hashSync(password, 10);

    db.prepare(
      'INSERT INTO admin_users (id, username, password_hash, name, role) VALUES (?, ?, ?, ?, ?)'
    ).run(id, username, hash, name || username, role || 'admin');

    logActivity(admin.id, admin.username, 'created', 'admin_user', id, username, `Created admin user: ${username}`);

    const user = db.prepare('SELECT id, username, name, role, is_active, created_at FROM admin_users WHERE id = ?').get(id);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
