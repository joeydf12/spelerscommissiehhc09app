import { NextResponse } from 'next/server';
import { db, log } from '@/lib/db';
import { checkPin, setAdminCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MAX_FAILS = 8; // mislukte pogingen per 10 minuten (alle apparaten samen)

export async function POST(req) {
  try {
    const { pin } = await req.json().catch(() => ({}));

    if (!process.env.ADMIN_PIN || !process.env.SESSION_SECRET) {
      return NextResponse.json(
        { error: 'Beheerder-pincode is nog niet ingesteld op de server (ADMIN_PIN / SESSION_SECRET).' },
        { status: 500 }
      );
    }

    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await db()
      .from('sr_log')
      .select('id', { count: 'exact', head: true })
      .eq('action', 'Beheerder inlog mislukt')
      .gte('created_at', since);
    if ((count ?? 0) >= MAX_FAILS) {
      return NextResponse.json({ error: 'Te veel pogingen. Probeer het over 10 minuten opnieuw.' }, { status: 429 });
    }

    if (!checkPin(pin)) {
      await log('Onbekend', 'Beheerder inlog mislukt', '');
      return NextResponse.json({ error: 'Pincode klopt niet.' }, { status: 401 });
    }

    await setAdminCookie();
    await log('Beheerder', 'Beheerder ingelogd', '');
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message || 'Inloggen mislukt' }, { status: 500 });
  }
}
