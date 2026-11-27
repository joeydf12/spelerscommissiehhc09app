import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// Leest alleen mee in de clubagenda (tabel "events"). Hier wordt nooit iets in geschreven.
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Niet ingelogd als beheerder.' }, { status: 401 });
  const { data, error } = await db()
    .from('events')
    .select('id,title,description,location,start_time,end_time,category')
    .is('deleted_at', null)
    .eq('archived', false)
    .order('start_time', { ascending: true })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ events: data }, { headers: { 'Cache-Control': 'no-store' } });
}
