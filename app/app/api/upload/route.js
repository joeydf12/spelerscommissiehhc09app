import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { db, log, publicPrefix, FILES_BUCKET } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX = 4 * 1024 * 1024; // Vercel laat per verzoek maximaal ca. 4,5 MB toe
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

// Controleert de eerste bytes, zodat een bestand ook echt is wat het zegt te zijn.
function sniff(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buf.length > 4 && buf.slice(0, 4).toString() === '%PDF') return 'application/pdf';
  return null;
}

const fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });

export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const actorId = String(form.get('actorId') || '');
    const purpose = String(form.get('purpose') || '');
    if (!file || typeof file !== 'object' || !('arrayBuffer' in file)) return fail('Geen bestand ontvangen.');
    if (!['comment', 'meeting', 'photo', 'logo'].includes(purpose)) return fail('Onbekend doel.');
    if (file.size > MAX) return fail('Het bestand is te groot (maximaal 4 MB).', 413);

    const sb = db();
    let who;
    if (actorId === 'admin') {
      if (!(await isAdmin())) return fail('Je bent niet ingelogd als beheerder.', 401);
      who = 'Voorzitter';
    } else {
      const { data: m, error } = await sb.from('sr_members').select('name,active').eq('id', actorId).maybeSingle();
      if (error) throw new Error(error.message);
      if (!m || !m.active) return fail('Onbekende persoon, kies opnieuw wie je bent.');
      who = m.name;
    }
    if ((purpose === 'logo' || purpose === 'meeting') && actorId !== 'admin') return fail('Alleen de beheerder kan dit.', 403);

    const buf = Buffer.from(await file.arrayBuffer());
    const mime = sniff(buf);
    const imageOnly = purpose === 'photo' || purpose === 'logo';
    if (!mime || (imageOnly && mime === 'application/pdf')) {
      return fail(imageOnly ? 'Kies een foto (JPG, PNG of WebP).' : 'Dit bestandstype kan niet. Kies een foto of pdf.');
    }

    const path = `${purpose}/${crypto.randomUUID()}.${EXT[mime]}`;
    const { error: upErr } = await sb.storage.from(FILES_BUCKET).upload(path, buf, { contentType: mime, upsert: false });
    if (upErr) throw new Error(upErr.message);

    await log(who, 'Bestand geüpload', `${purpose}: ${String(file.name || '').slice(0, 80)}`);
    return NextResponse.json({
      url: publicPrefix() + path,
      name: String(file.name || 'bestand').slice(0, 120),
      mime,
      size: buf.length,
    });
  } catch (e) {
    console.error(e);
    return fail(e.message || 'Uploaden mislukt', 500);
  }
}
