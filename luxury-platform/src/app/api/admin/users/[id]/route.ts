import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import bcrypt from 'bcryptjs';
import { requireAdmin, verifyAdmin, logActivity } from '@/lib/admin';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;
  const { id } = await params;

  try {
    const body = await req.json();
    
    if (body.password) {
      const hash = bcrypt.hashSync(body.password, 10);
      db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hash, id);
    }
    
    if (body.name !== undefined || body.role !== undefined || body.is_active !== undefined) {
      const updates: string[] = [];
      const values: any[] = [];
      
      if (body.name !== undefined) { updates.push('name = ?'); values.push(body.name); }
      if (body.role !== undefined) { updates.push('role = ?'); values.push(body.role); }
      if (body.is_active !== undefined) { updates.push('is_active = ?'); values.push(body.is_active ? 1 : 0); }
      
      if (updates.length > 0) {
        values.push(id);
        db.prepare(`UPDATE admin_users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
      }
    }

    logActivity(admin.id, admin.username, 'updated', 'admin_user', id, body.name || '', 'Updated admin user');

    const user = db.prepare('SELECT id, username, name, role, is_active, created_at FROM admin_users WHERE id = ?').get(id);
    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const error = requireAdmin(req);
  if (error) return error;
  const admin = verifyAdmin(req)!;
  const { id } = await params;

  // Prevent self-delete
  if (admin.id === id) {
    return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
  }

  const user = db.prepare('SELECT username FROM admin_users WHERE id = ?').get(id) as any;
  db.prepare('DELETE FROM admin_users WHERE id = ?').run(id);
  
  logActivity(admin.id, admin.username, 'deleted', 'admin_user', id, user?.username, 'Deleted admin user');
  return NextResponse.json({ success: true });
}
