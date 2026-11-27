import { NextResponse } from 'next/server';
import { db, log, BACKUP_BUCKET } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { createBackup, listBackups } from '@/lib/backup';

export const dynamic = 'force-dynamic';

const deny = () => NextResponse.json({ error: 'Niet ingelogd als beheerder.' }, { status: 401 });

// Zonder ?name= de lijst met back-ups; met ?name= het bestand zelf om te downloaden.
export async function GET(req) {
  if (!(await isAdmin())) return deny();
  try {
    const name = new URL(req.url).searchParams.get('name');
    if (!name) return NextResponse.json({ backups: await listBackups() }, { headers: { 'Cache-Control': 'no-store' } });
    if (!/^backup-[0-9-]+\.json$/.test(name)) return NextResponse.json({ error: 'Ongeldige naam.' }, { status: 400 });
    const { data, error } = await db().storage.from(BACKUP_BUCKET).download(name);
    if (error) throw new Error(error.message);
    await log('Beheerder', 'Back-up gedownload', name);
    return new NextResponse(Buffer.from(await data.arrayBuffer()), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${name}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message || 'Mislukt' }, { status: 500 });
  }
}

export async function POST() {
  if (!(await isAdmin())) return deny();
  try {
    const r = await createBackup();
    await log('Beheerder', 'Back-up gemaakt', r.name);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message || 'Back-up mislukt' }, { status: 500 });
  }
}
