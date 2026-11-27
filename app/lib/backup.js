import { db, BACKUP_BUCKET } from '@/lib/db';

const TABLES = [
  'sr_settings', 'sr_members', 'sr_meetings', 'sr_decisions', 'sr_attendance', 'sr_agenda_items',
  'sr_actions', 'sr_action_subtasks', 'sr_people', 'sr_comments', 'sr_attachments', 'sr_reactions',
  'sr_wist', 'sr_activities', 'sr_activity_items', 'sr_activity_schedule', 'sr_log',
];
const KEEP = 12; // aantal back-ups dat we bewaren

async function fetchAll(sb, table) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select('*').range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows;
}

export async function createBackup() {
  const sb = db();
  const out = { created_at: new Date().toISOString(), tables: {} };
  const counts = {};
  for (const t of TABLES) {
    out.tables[t] = await fetchAll(sb, t);
    counts[t] = out.tables[t].length;
  }
  const stamp = new Date()
    .toLocaleString('sv-SE', { timeZone: 'Europe/Amsterdam' })
    .replace(/[: ]/g, '-')
    .slice(0, 16);
  const name = `backup-${stamp}.json`;
  const { error } = await sb.storage
    .from(BACKUP_BUCKET)
    .upload(name, Buffer.from(JSON.stringify(out)), { contentType: 'application/json', upsert: true });
  if (error) throw new Error(`Back-up opslaan mislukt: ${error.message}`);

  // Oudste back-ups opruimen.
  const { data: files } = await sb.storage.from(BACKUP_BUCKET).list('', { limit: 200, sortBy: { column: 'name', order: 'desc' } });
  const old = (files || []).filter((f) => f.name.startsWith('backup-')).slice(KEEP).map((f) => f.name);
  if (old.length) await sb.storage.from(BACKUP_BUCKET).remove(old);

  return { name, counts };
}

export async function listBackups() {
  const { data, error } = await db().storage.from(BACKUP_BUCKET).list('', { limit: 200, sortBy: { column: 'name', order: 'desc' } });
  if (error) throw new Error(error.message);
  return (data || [])
    .filter((f) => f.name.startsWith('backup-'))
    .map((f) => ({ name: f.name, size: f.metadata?.size ?? null, created_at: f.created_at }));
}
