import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from './auth';
import db from './db';
import { v4 as uuidv4 } from 'uuid';

// Verify admin token from request
export function verifyAdmin(req: NextRequest): { id: string; username: string; name?: string } | null {
  const token = req.cookies.get('admin_token')?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  return payload;
}

// Middleware helper - returns error response if not authenticated
export function requireAdmin(req: NextRequest): NextResponse | null {
  const admin = verifyAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

// Activity log helper
export function logActivity(
  adminId: string | null,
  adminName: string | null,
  action: string,
  entityType?: string | null,
  entityId?: string | null,
  entityName?: string | null,
  details?: string | null
) {
  try {
    db.prepare(
      'INSERT INTO activity_log (id, admin_id, admin_name, action, entity_type, entity_id, entity_name, details) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(uuidv4(), adminId, adminName, action, entityType || null, entityId || null, entityName || null, details || null);
  } catch (e) {
    console.error('Failed to log activity:', e);
  }
}
