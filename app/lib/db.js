import { createClient } from '@supabase/supabase-js';

let client;

export function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error('Database is nog niet gekoppeld (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY ontbreekt).');
    }
    client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}

export const FILES_BUCKET = 'sr-files';
export const BACKUP_BUCKET = 'sr-backups';

// Beginstuk van de openbare links van bestanden die via deze app zijn geüpload.
export function publicPrefix() {
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/${FILES_BUCKET}/`;
}

// Schrijft een regel in het logboek. Een fout in het logboek mag de actie zelf niet blokkeren.
export async function log(actor, action, details = '') {
  try {
    await db().from('sr_log').insert({ actor, action, details: String(details).slice(0, 1000) });
  } catch (e) {
    console.error('log mislukt', e);
  }
}
