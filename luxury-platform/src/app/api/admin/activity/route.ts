import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/admin';

export async function GET(req: NextRequest) {
  const error = requireAdmin(req);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get('limit') || '50');
  const entityType = searchParams.get('entity_type');

  let query = 'SELECT * FROM activity_log';
  const params: any[] = [];

  if (entityType) {
    query += ' WHERE entity_type = ?';
    params.push(entityType);
  }

  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit);

  const logs = db.prepare(query).all(...params);
  return NextResponse.json(logs);
}
