import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const asc = { ascending: true };

export async function GET() {
  try {
    const sb = db();
    const admin = await isAdmin();
    const results = await Promise.all([
      sb.from('sr_members').select('*').order('sort', asc),
      sb.from('sr_meetings').select('*').order('meeting_date', { ascending: false }),
      sb.from('sr_agenda_items').select('*').order('created_at', asc),
      sb.from('sr_actions').select('*').order('created_at', asc),
      sb.from('sr_comments').select('*').order('created_at', asc),
      sb.from('sr_activities').select('*').order('activity_date', { ascending: true, nullsFirst: false }),
      sb.from('sr_activity_items').select('*').order('sort', asc).order('created_at', asc),
      sb.from('sr_activity_schedule').select('*').order('sort', asc).order('created_at', asc),
      sb.from('sr_decisions').select('*').order('sort', asc).order('created_at', asc),
      sb.from('sr_attendance').select('*'),
      sb.from('sr_people').select('*'),
      sb.from('sr_action_subtasks').select('*').order('sort', asc).order('created_at', asc),
      sb.from('sr_attachments').select('*').order('created_at', asc),
      sb.from('sr_reactions').select('*'),
      sb.from('sr_wist').select('*').order('created_at', { ascending: false }),
      sb.from('sr_settings').select('*'),
    ]);
    for (const r of results) if (r.error) throw new Error(r.error.message);
    const [
      members, meetings, agenda, actions, comments, activities, activity_items, activity_schedule,
      decisions, attendance, people, subtasks, attachments, reactions, wist, settingRows,
    ] = results.map((r) => r.data);
    const settings = Object.fromEntries(settingRows.map((r) => [r.key, r.value]));
    // Gebruiksgegevens (laatst gezien) zijn alleen voor de beheerder.
    const visibleMembers = admin
      ? members
      : members.map(({ first_seen, last_seen, visit_count, ...rest }) => rest); // eslint-disable-line no-unused-vars
    return NextResponse.json(
      {
        members: visibleMembers, meetings, agenda, actions, comments, activities, activity_items, activity_schedule,
        decisions, attendance, people, subtasks, attachments, reactions, wist, settings,
        admin,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message || 'Gegevens ophalen mislukt' }, { status: 500 });
  }
}
