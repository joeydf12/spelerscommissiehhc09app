import { NextResponse } from 'next/server';
import { log } from '@/lib/db';
import { createBackup } from '@/lib/backup';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Wordt wekelijks door Vercel Cron aangeroepen (zie vercel.json). Vercel stuurt de CRON_SECRET mee.
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Niet toegestaan.' }, { status: 401 });
  }
  try {
    const r = await createBackup();
    await log('Systeem', 'Automatische back-up', r.name);
    return NextResponse.json({ ok: true, name: r.name });
  } catch (e) {
    console.error(e);
    await log('Systeem', 'Automatische back-up mislukt', e.message || '');
    return NextResponse.json({ error: e.message || 'Back-up mislukt' }, { status: 500 });
  }
}
