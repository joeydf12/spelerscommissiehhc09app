import { NextResponse } from 'next/server';
import { db, log, publicPrefix } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const bad = (m) => new HttpError(400, m);

const s = (v, max) => String(v ?? '').trim().slice(0, max);
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const STATUSES = ['open', 'bezig', 'wacht', 'klaar'];
const KINDS = ['info', 'bespreken', 'besluit', 'rondvraag'];
const PRIORITIES = ['hoog', 'normaal', 'laag'];
const RECURRENCES = ['geen', 'wekelijks', 'maandelijks'];
const EMOJIS = ['👍', '❤️', '😂', '👏', '🔥'];
const ATTEND = ['komt', 'misschien', 'komt_niet'];
const SETTING_KEYS = ['club_name', 'brand_color', 'accent_color', 'logo_url'];
const COLORS = ['#166534', '#1d4ed8', '#b45309', '#7e22ce', '#be123c', '#0f766e', '#c2410c', '#475569'];
const REACTION_TABLES = {
  comment: 'sr_comments',
  agenda: 'sr_agenda_items',
  action: 'sr_actions',
  activity: 'sr_activities',
  wist: 'sr_wist',
};
const FIRST_TASK = 'Vertel wat je wilt dat de raad dit seizoen doet';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });

// Geeft data terug of gooit de databasefout.
const must = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const ownedUrl = (u) => typeof u === 'string' && u.startsWith(publicPrefix());

function addDays(d, n) {
  const x = new Date(d + 'T12:00:00Z');
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
}
function addMonth(d) {
  const x = new Date(d + 'T12:00:00Z');
  x.setUTCMonth(x.getUTCMonth() + 1);
  return x.toISOString().slice(0, 10);
}

async function nextMeetingId(sb) {
  const rows = must(
    await sb.from('sr_meetings').select('id,meeting_date').eq('status', 'gepland').order('meeting_date', { ascending: true })
  );
  const t = today();
  return (rows.find((r) => r.meeting_date >= t) || rows[0])?.id ?? null;
}

// Wie voert de actie uit? Een lid (zonder pincode) of de beheerder (met sessie).
async function resolveActor(sb, body, admin) {
  if (body.actorId === 'admin') {
    if (!admin) throw new HttpError(401, 'Je bent niet ingelogd als beheerder.');
    return { id: null, name: 'Voorzitter', isAdmin: true };
  }
  const m = must(await sb.from('sr_members').select('id,name,active').eq('id', body.actorId ?? '').maybeSingle());
  if (!m || !m.active) throw bad('Onbekende persoon, kies opnieuw wie je bent.');
  return { id: m.id, name: m.name, isAdmin: false };
}

async function memberName(sb, id) {
  if (!id) return 'niemand';
  const m = must(await sb.from('sr_members').select('name').eq('id', id).maybeSingle());
  return m?.name ?? 'onbekend';
}

async function namesOf(sb, ids) {
  if (!ids.length) return 'niemand';
  const rows = must(await sb.from('sr_members').select('name').in('id', ids));
  return rows.map((r) => r.name).join(', ');
}

async function peopleOf(sb, type, id) {
  const rows = must(await sb.from('sr_people').select('member_id').eq('target_type', type).eq('target_id', id));
  return rows.map((r) => r.member_id);
}

async function syncPeople(sb, type, id, ids) {
  const want = [...new Set((Array.isArray(ids) ? ids : []).filter(Boolean))];
  const have = await peopleOf(sb, type, id);
  const del = have.filter((x) => !want.includes(x));
  const add = want.filter((x) => !have.includes(x));
  if (del.length) must(await sb.from('sr_people').delete().eq('target_type', type).eq('target_id', id).in('member_id', del));
  if (add.length) must(await sb.from('sr_people').insert(add.map((member_id) => ({ target_type: type, target_id: id, member_id }))));
  return { add, del };
}

async function canTouchAction(sb, a, who) {
  if (who.isAdmin || a.assignee_id === who.id) return true;
  return (await peopleOf(sb, 'action', a.id)).includes(who.id);
}

// Een herhalend actiepunt maakt bij "klaar" meteen het volgende aan.
async function spawnNext(sb, a, actorName) {
  if (!a.recurrence || a.recurrence === 'geen') return false;
  const step = (d) => (a.recurrence === 'wekelijks' ? addDays(d, 7) : addMonth(d));
  let dl = step(a.deadline || today());
  while (dl < today()) dl = step(dl);
  const n = must(
    await sb
      .from('sr_actions')
      .insert({
        title: a.title,
        description: a.description,
        assignee_id: a.assignee_id,
        priority: a.priority,
        recurrence: a.recurrence,
        deadline: dl,
      })
      .select()
      .single()
  );
  const ppl = await peopleOf(sb, 'action', a.id);
  if (ppl.length) must(await sb.from('sr_people').insert(ppl.map((member_id) => ({ target_type: 'action', target_id: n.id, member_id }))));
  const subs = must(await sb.from('sr_action_subtasks').select('title,sort').eq('action_id', a.id));
  if (subs.length) must(await sb.from('sr_action_subtasks').insert(subs.map((x) => ({ action_id: n.id, title: x.title, sort: x.sort }))));
  must(await sb.from('sr_actions').update({ recurrence: 'geen' }).eq('id', a.id));
  await log(actorName, 'Herhalend actiepunt aangemaakt', `${a.title} (nieuwe deadline ${dl})`);
  return true;
}

async function setStatus(sb, a, status, waitingOn, actorName) {
  if (!STATUSES.includes(status)) throw bad('Onbekende status.');
  const patch = {
    status,
    waiting_on: status === 'wacht' ? s(waitingOn, 200) : '',
    updated_at: new Date().toISOString(),
    done_at: status === 'klaar' ? new Date().toISOString() : null,
  };
  must(await sb.from('sr_actions').update(patch).eq('id', a.id));
  const waitTxt = status === 'wacht' && patch.waiting_on ? ` (${patch.waiting_on})` : '';
  await log(actorName, 'Status gewijzigd', `${a.title}: ${a.status} → ${status}${waitTxt}`);
  if (status === 'klaar' && a.status !== 'klaar') return spawnNext(sb, a, actorName);
  return false;
}

async function removeLinked(sb, type, id) {
  must(await sb.from('sr_comments').delete().eq('target_type', type).eq('target_id', id));
  must(await sb.from('sr_reactions').delete().eq('target_type', type).eq('target_id', id));
}

async function handle(body) {
  const sb = db();
  const admin = await isAdmin();
  const needAdmin = () => {
    if (!admin) throw new HttpError(401, 'Alleen de beheerder kan dit. Log opnieuw in via instellingen.');
  };
  const A = 'Beheerder';
  const resultExtra = {};

  switch (body.type) {
    // ================= acties voor iedereen =================
    case 'agenda_add': {
      const who = await resolveActor(sb, body, admin);
      const title = s(body.title, 200);
      if (!title) throw bad('Geef het agendapunt een titel.');
      const kind = KINDS.includes(body.kind) ? body.kind : 'bespreken';
      // De beheerder kan een punt direct aan een gekozen vergadering hangen; anders de eerstvolgende.
      let meeting_id = null;
      if (who.isAdmin && body.meeting_id) {
        const mt = must(await sb.from('sr_meetings').select('id').eq('id', body.meeting_id).maybeSingle());
        if (!mt) throw bad('Deze vergadering bestaat niet meer.');
        meeting_id = mt.id;
      } else {
        meeting_id = await nextMeetingId(sb);
      }
      must(
        await sb.from('sr_agenda_items').insert({
          meeting_id,
          title,
          kind,
          description: s(body.description, 2000),
          created_by: who.id,
          created_by_name: who.name,
        })
      );
      await log(who.name, kind === 'rondvraag' ? 'Rondvraag-punt toegevoegd' : 'Agendapunt toegevoegd', title);
      break;
    }

    // Een lid trekt een eigen agendapunt in, zolang het nog niet besproken is.
    case 'agenda_withdraw': {
      const who = await resolveActor(sb, body, admin);
      const it = must(await sb.from('sr_agenda_items').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!it) break;
      if (!who.isAdmin && it.created_by !== who.id) throw new HttpError(403, 'Je kunt alleen je eigen agendapunten intrekken.');
      if (it.discussed) throw bad('Dit punt is al besproken en kan niet meer worden ingetrokken.');
      await removeLinked(sb, 'agenda', it.id);
      must(await sb.from('sr_agenda_items').delete().eq('id', it.id));
      await log(who.name, 'Agendapunt ingetrokken', it.title);
      break;
    }

    case 'comment_add': {
      const who = await resolveActor(sb, body, admin);
      const text = s(body.body, 2000);
      const atts = Array.isArray(body.attachments) ? body.attachments.slice(0, 4) : [];
      if (!text && atts.length === 0) throw bad('Schrijf eerst iets of voeg een foto toe.');
      const TABLES = { agenda: 'sr_agenda_items', action: 'sr_actions', activity: 'sr_activities' };
      const table = TABLES[body.targetType];
      if (!table) throw bad('Onbekend onderdeel.');
      for (const a of atts) if (!ownedUrl(a?.url)) throw bad('Ongeldige bijlage.');
      const target = must(await sb.from(table).select('*').eq('id', body.targetId ?? '').maybeSingle());
      if (!target) throw bad('Dit punt bestaat niet meer.');
      let kind = 'reactie';
      if (body.targetType === 'action') {
        const mine = target.assignee_id === who.id || (await peopleOf(sb, 'action', target.id)).includes(who.id);
        if (mine) kind = 'update';
      }
      const c = must(
        await sb
          .from('sr_comments')
          .insert({
            target_type: body.targetType,
            target_id: body.targetId,
            kind,
            author_id: who.id,
            author_name: who.name,
            body: text,
          })
          .select()
          .single()
      );
      if (atts.length) {
        must(
          await sb.from('sr_attachments').insert(
            atts.map((a) => ({
              target_type: 'comment',
              target_id: c.id,
              url: a.url,
              name: s(a.name, 120),
              mime: s(a.mime, 100),
              size: Number(a.size) || 0,
              uploaded_by_name: who.name,
            }))
          )
        );
      }
      await log(
        who.name,
        kind === 'update' ? 'Update geplaatst' : 'Reactie geplaatst',
        `${target.title}: ${text.slice(0, 200)}${atts.length ? ` (+${atts.length} bijlage)` : ''}`
      );
      break;
    }

    case 'comment_delete': {
      const who = await resolveActor(sb, body, admin);
      const c = must(await sb.from('sr_comments').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!c) break;
      if (!who.isAdmin && c.author_id !== who.id) throw new HttpError(403, 'Je kunt alleen je eigen berichten verwijderen.');
      must(await sb.from('sr_attachments').delete().eq('target_type', 'comment').eq('target_id', c.id));
      must(await sb.from('sr_reactions').delete().eq('target_type', 'comment').eq('target_id', c.id));
      must(await sb.from('sr_comments').delete().eq('id', c.id));
      await log(who.name, 'Bericht verwijderd', `${c.author_name}: ${c.body.slice(0, 200)}`);
      break;
    }

    case 'reaction_toggle': {
      const who = await resolveActor(sb, body, admin);
      if (who.isAdmin) throw bad('Emoji-reacties kunnen alleen door leden worden gegeven.');
      const table = REACTION_TABLES[body.targetType];
      if (!table || !EMOJIS.includes(body.emoji)) throw bad('Onbekende reactie.');
      const target = must(await sb.from(table).select('*').eq('id', body.targetId ?? '').maybeSingle());
      if (!target) throw bad('Dit punt bestaat niet meer.');
      const existing = must(
        await sb
          .from('sr_reactions')
          .select('id')
          .eq('target_type', body.targetType)
          .eq('target_id', body.targetId)
          .eq('member_id', who.id)
          .eq('emoji', body.emoji)
          .maybeSingle()
      );
      if (existing) {
        must(await sb.from('sr_reactions').delete().eq('id', existing.id));
      } else {
        must(
          await sb.from('sr_reactions').insert({
            target_type: body.targetType,
            target_id: body.targetId,
            member_id: who.id,
            emoji: body.emoji,
          })
        );
        await log(who.name, 'Emoji gegeven', `${body.emoji} bij ${(target.title || target.body || '').slice(0, 80)}`);
      }
      break;
    }

    case 'action_status': {
      const who = await resolveActor(sb, body, admin);
      const a = must(await sb.from('sr_actions').select('*').eq('id', body.actionId ?? '').maybeSingle());
      if (!a) throw bad('Dit actiepunt bestaat niet meer.');
      if (!(await canTouchAction(sb, a, who))) throw new HttpError(403, 'Je kunt alleen je eigen actiepunten bijwerken.');
      if (a.status === body.status && (body.status !== 'wacht' || s(body.waiting_on, 200) === a.waiting_on)) break;
      resultExtra.spawned = await setStatus(sb, a, body.status, body.waiting_on, who.name);
      break;
    }

    case 'subtask_add': {
      const who = await resolveActor(sb, body, admin);
      const a = must(await sb.from('sr_actions').select('*').eq('id', body.actionId ?? '').maybeSingle());
      if (!a) throw bad('Dit actiepunt bestaat niet meer.');
      if (!(await canTouchAction(sb, a, who))) throw new HttpError(403, 'Alleen de betrokkenen kunnen stappen toevoegen.');
      const title = s(body.title, 200);
      if (!title) throw bad('Geef de stap een naam.');
      const rows = must(await sb.from('sr_action_subtasks').select('sort').eq('action_id', a.id));
      const sort = rows.reduce((mx, r) => Math.max(mx, r.sort), 0) + 1;
      must(await sb.from('sr_action_subtasks').insert({ action_id: a.id, title, sort }));
      await log(who.name, 'Stap toegevoegd', `${a.title}: ${title}`);
      break;
    }

    case 'subtask_toggle':
    case 'subtask_delete': {
      const who = await resolveActor(sb, body, admin);
      const st = must(await sb.from('sr_action_subtasks').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!st) break;
      const a = must(await sb.from('sr_actions').select('*').eq('id', st.action_id).maybeSingle());
      if (!a || !(await canTouchAction(sb, a, who))) throw new HttpError(403, 'Alleen de betrokkenen kunnen dit aanpassen.');
      if (body.type === 'subtask_delete') {
        must(await sb.from('sr_action_subtasks').delete().eq('id', st.id));
        await log(who.name, 'Stap verwijderd', `${a.title}: ${st.title}`);
      } else {
        const done = !!body.done;
        if (st.done === done) break;
        must(await sb.from('sr_action_subtasks').update({ done }).eq('id', st.id));
        await log(who.name, done ? 'Stap afgevinkt' : 'Stap heropend', `${a.title}: ${st.title}`);
      }
      break;
    }

    // Een taak uit de checklist van een activiteit afvinken: toegewezen, vrijwilliger of beheerder.
    case 'activity_item_toggle': {
      const who = await resolveActor(sb, body, admin);
      const it = must(await sb.from('sr_activity_items').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!it) throw bad('Deze taak bestaat niet meer.');
      const vols = await peopleOf(sb, 'activity_item', it.id);
      if (!who.isAdmin && it.assignee_id !== who.id && !vols.includes(who.id)) {
        throw new HttpError(403, 'Je kunt alleen je eigen taken afvinken.');
      }
      const done = !!body.done;
      if (it.done === done) break;
      must(
        await sb
          .from('sr_activity_items')
          .update({ done, done_at: done ? new Date().toISOString() : null })
          .eq('id', it.id)
      );
      const ac = must(await sb.from('sr_activities').select('title').eq('id', it.activity_id).maybeSingle());
      await log(who.name, done ? 'Taak afgevinkt' : 'Taak heropend', `${ac?.title ?? 'activiteit'}: ${it.title}`);
      break;
    }

    // Een lid meldt zich aan (of af) als vrijwilliger voor een taak.
    case 'activity_item_join': {
      const who = await resolveActor(sb, body, admin);
      if (who.isAdmin) throw bad('Aanmelden kan alleen als lid. Wijs de taak toe via de beheerpagina.');
      const it = must(await sb.from('sr_activity_items').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!it) throw bad('Deze taak bestaat niet meer.');
      const vols = await peopleOf(sb, 'activity_item', it.id);
      const ac = must(await sb.from('sr_activities').select('title').eq('id', it.activity_id).maybeSingle());
      if (body.join) {
        if (it.assignee_id === who.id || vols.includes(who.id)) break;
        const filled = (it.assignee_id ? 1 : 0) + vols.length;
        if (filled >= it.needed) throw bad('Alle plekken voor deze taak zijn al ingevuld.');
        must(await sb.from('sr_people').insert({ target_type: 'activity_item', target_id: it.id, member_id: who.id }));
        await log(who.name, 'Aangemeld voor taak', `${ac?.title ?? 'activiteit'}: ${it.title}`);
      } else {
        if (!vols.includes(who.id)) break;
        must(await sb.from('sr_people').delete().eq('target_type', 'activity_item').eq('target_id', it.id).eq('member_id', who.id));
        await log(who.name, 'Afgemeld voor taak', `${ac?.title ?? 'activiteit'}: ${it.title}`);
      }
      break;
    }

    case 'attendance_set': {
      const who = await resolveActor(sb, body, admin);
      const mt = must(await sb.from('sr_meetings').select('id,title,meeting_date').eq('id', body.meetingId ?? '').maybeSingle());
      if (!mt) throw bad('Deze vergadering bestaat niet meer.');
      const memberId = who.isAdmin ? body.memberId : who.id;
      if (!memberId) throw bad('Kies een persoon.');
      const forName = await memberName(sb, memberId);
      if (who.isAdmin && body.status === 'geen') {
        must(await sb.from('sr_attendance').delete().eq('meeting_id', mt.id).eq('member_id', memberId));
        await log(who.name, 'Aanwezigheid gewist', `${forName} voor ${mt.meeting_date}`);
        break;
      }
      if (!ATTEND.includes(body.status)) throw bad('Onbekende keuze.');
      must(
        await sb
          .from('sr_attendance')
          .upsert(
            { meeting_id: mt.id, member_id: memberId, status: body.status, updated_at: new Date().toISOString() },
            { onConflict: 'meeting_id,member_id' }
          )
      );
      await log(who.name, 'Aanwezigheid doorgegeven', `${forName} voor ${mt.meeting_date}: ${body.status}`);
      break;
    }

    case 'wist_add': {
      const who = await resolveActor(sb, body, admin);
      const text = s(body.body, 500);
      if (!text) throw bad('Schrijf eerst je wist-u-dat.');
      must(await sb.from('sr_wist').insert({ body: text, author_id: who.id, author_name: who.name }));
      await log(who.name, 'Wist-u-dat geplaatst', text.slice(0, 200));
      break;
    }

    case 'wist_delete': {
      const who = await resolveActor(sb, body, admin);
      const w = must(await sb.from('sr_wist').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!w) break;
      if (!who.isAdmin && w.author_id !== who.id) throw new HttpError(403, 'Je kunt alleen je eigen wist-u-dats verwijderen.');
      must(await sb.from('sr_reactions').delete().eq('target_type', 'wist').eq('target_id', w.id));
      must(await sb.from('sr_wist').delete().eq('id', w.id));
      await log(who.name, 'Wist-u-dat verwijderd', `${w.author_name}: ${w.body.slice(0, 200)}`);
      break;
    }

    // Stil bijhouden wanneer een lid de app opent (niet in het logboek). Hooguit 1x per 30 minuten.
    case 'member_seen': {
      const who = await resolveActor(sb, body, admin);
      if (who.isAdmin) break;
      const m = must(await sb.from('sr_members').select('first_seen,last_seen,visit_count').eq('id', who.id).maybeSingle());
      const now = new Date();
      if (m?.last_seen && now - new Date(m.last_seen) < 30 * 60 * 1000) break;
      must(await sb.from('sr_members').update({
        first_seen: m?.first_seen || now.toISOString(),
        last_seen: now.toISOString(),
        visit_count: (m?.visit_count || 0) + 1,
      }).eq('id', who.id));
      break;
    }

    case 'member_photo_set': {
      const who = await resolveActor(sb, body, admin);
      if (who.isAdmin) throw bad('Kies het lid in Beheer > Leden.');
      const url = s(body.url, 600);
      if (url && !ownedUrl(url)) throw bad('Ongeldige foto.');
      must(await sb.from('sr_members').update({ photo_url: url || null }).eq('id', who.id));
      await log(who.name, url ? 'Profielfoto gewijzigd' : 'Profielfoto verwijderd', '');
      break;
    }

    // ================= alleen beheerder =================
    case 'meeting_create': {
      needAdmin();
      if (!isDate(body.meeting_date)) throw bad('Kies een datum.');
      const title = s(body.title, 200) || 'Spelersraad overleg';
      const m = must(await sb.from('sr_meetings').insert({ meeting_date: body.meeting_date, title }).select().single());
      // Punten die al waren aangedragen zonder geplande vergadering, hangen nu aan deze.
      must(await sb.from('sr_agenda_items').update({ meeting_id: m.id }).is('meeting_id', null));
      await log(A, 'Vergadering aangemaakt', `${title} op ${body.meeting_date}`);
      return { ok: true, id: m.id };
    }

    case 'meeting_update': {
      needAdmin();
      const patch = { updated_at: new Date().toISOString() };
      const changed = [];
      if ('title' in body) { patch.title = s(body.title, 200) || 'Spelersraad overleg'; changed.push('titel'); }
      if ('meeting_date' in body) {
        if (!isDate(body.meeting_date)) throw bad('Ongeldige datum.');
        patch.meeting_date = body.meeting_date; changed.push('datum');
      }
      if ('notes' in body) { patch.notes = s(body.notes, 20000); changed.push('notulen'); }
      if ('status' in body) {
        if (!['gepland', 'afgerond'].includes(body.status)) throw bad('Onbekende status.');
        patch.status = body.status;
      }
      const before = must(await sb.from('sr_meetings').select('status').eq('id', body.id ?? '').maybeSingle());
      if (!before) throw bad('Deze vergadering bestaat niet meer.');
      const m = must(await sb.from('sr_meetings').update(patch).eq('id', body.id).select().single());
      if ('status' in body) {
        await log(A, body.status === 'afgerond' ? 'Vergadering afgerond' : 'Vergadering heropend', `${m.title} (${m.meeting_date})`);
      }
      if (changed.length) await log(A, 'Vergadering gewijzigd', `${m.title} (${m.meeting_date}): ${changed.join(', ')}`);

      // Niet-besproken punten schuiven door naar de volgende vergadering.
      if (body.status === 'afgerond' && before.status !== 'afgerond') {
        const left = must(await sb.from('sr_agenda_items').select('id,carried_count').eq('meeting_id', m.id).eq('discussed', false));
        if (left.length) {
          const target = await nextMeetingId(sb);
          for (const it of left) {
            must(await sb.from('sr_agenda_items').update({ meeting_id: target, carried_count: it.carried_count + 1 }).eq('id', it.id));
          }
          await log(
            A,
            'Punten doorgeschoven',
            `${left.length} niet-besproken ${left.length === 1 ? 'punt' : 'punten'} naar ${target ? 'de volgende vergadering' : 'de volgende vergadering die je plant'}`
          );
        }
      }
      break;
    }

    case 'meeting_delete': {
      needAdmin();
      const m = must(await sb.from('sr_meetings').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!m) break;
      const items = must(await sb.from('sr_agenda_items').select('id').eq('meeting_id', m.id));
      for (const it of items) await removeLinked(sb, 'agenda', it.id);
      must(await sb.from('sr_attachments').delete().eq('target_type', 'meeting').eq('target_id', m.id));
      must(await sb.from('sr_meetings').delete().eq('id', m.id));
      await log(A, 'Vergadering verwijderd', `${m.title} (${m.meeting_date})`);
      break;
    }

    case 'decision_add': {
      needAdmin();
      const text = s(body.text, 500);
      if (!text) throw bad('Schrijf het besluit.');
      const mt = must(await sb.from('sr_meetings').select('id,title,meeting_date').eq('id', body.meeting_id ?? '').maybeSingle());
      if (!mt) throw bad('Deze vergadering bestaat niet meer.');
      const rows = must(await sb.from('sr_decisions').select('sort').eq('meeting_id', mt.id));
      const sort = rows.reduce((mx, r) => Math.max(mx, r.sort), 0) + 1;
      must(await sb.from('sr_decisions').insert({ meeting_id: mt.id, text, sort }));
      await log(A, 'Besluit toegevoegd', `${mt.meeting_date}: ${text}`);
      break;
    }

    case 'decision_update': {
      needAdmin();
      const text = s(body.text, 500);
      if (!text) throw bad('Besluit mag niet leeg zijn.');
      must(await sb.from('sr_decisions').update({ text }).eq('id', body.id ?? ''));
      await log(A, 'Besluit gewijzigd', text);
      break;
    }

    case 'decision_delete': {
      needAdmin();
      const d = must(await sb.from('sr_decisions').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!d) break;
      must(await sb.from('sr_decisions').delete().eq('id', d.id));
      await log(A, 'Besluit verwijderd', d.text);
      break;
    }

    case 'agenda_update': {
      needAdmin();
      const patch = {};
      if ('title' in body) patch.title = s(body.title, 200);
      if ('description' in body) patch.description = s(body.description, 2000);
      if ('discussed' in body) patch.discussed = !!body.discussed;
      if ('meeting_id' in body) {
        if (body.meeting_id) {
          const mt = must(await sb.from('sr_meetings').select('id').eq('id', body.meeting_id).maybeSingle());
          if (!mt) throw bad('Deze vergadering bestaat niet meer.');
        }
        patch.meeting_id = body.meeting_id || null;
      }
      if ('kind' in body) {
        if (!KINDS.includes(body.kind)) throw bad('Onbekend type.');
        patch.kind = body.kind;
      }
      if ('duration_min' in body) {
        const n = body.duration_min === null || body.duration_min === '' ? null : Number(body.duration_min);
        if (n !== null && (!Number.isInteger(n) || n < 1 || n > 480)) throw bad('Kies een tijd tussen 1 en 480 minuten.');
        patch.duration_min = n;
      }
      if (patch.title === '') throw bad('Titel mag niet leeg zijn.');
      const a = must(await sb.from('sr_agenda_items').update(patch).eq('id', body.id ?? '').select().single());
      await log(A, 'Agendapunt gewijzigd', `${a.title}${'discussed' in patch ? (a.discussed ? ' (besproken)' : ' (niet besproken)') : ''}`);
      break;
    }

    case 'agenda_delete': {
      needAdmin();
      const a = must(await sb.from('sr_agenda_items').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!a) break;
      await removeLinked(sb, 'agenda', a.id);
      must(await sb.from('sr_agenda_items').delete().eq('id', a.id));
      await log(A, 'Agendapunt verwijderd', a.title);
      break;
    }

    case 'action_create': {
      needAdmin();
      const title = s(body.title, 200);
      if (!title) throw bad('Geef het actiepunt een titel.');
      if (body.deadline && !isDate(body.deadline)) throw bad('Ongeldige deadline.');
      const priority = PRIORITIES.includes(body.priority) ? body.priority : 'normaal';
      const recurrence = RECURRENCES.includes(body.recurrence) ? body.recurrence : 'geen';
      const a = must(
        await sb
          .from('sr_actions')
          .insert({
            title,
            description: s(body.description, 2000),
            assignee_id: body.assignee_id || null,
            meeting_id: body.meeting_id || null,
            decision_id: body.decision_id || null,
            deadline: body.deadline || null,
            priority,
            recurrence,
          })
          .select()
          .single()
      );
      const extra = (Array.isArray(body.people) ? body.people : []).filter((x) => x && x !== a.assignee_id);
      if (extra.length) await syncPeople(sb, 'action', a.id, extra);
      await log(
        A,
        'Actiepunt aangemaakt',
        `${title} → ${await namesOf(sb, [a.assignee_id, ...extra].filter(Boolean))}${body.deadline ? `, deadline ${body.deadline}` : ''}${recurrence !== 'geen' ? `, ${recurrence}` : ''}`
      );
      break;
    }

    case 'action_update': {
      needAdmin();
      const old = must(await sb.from('sr_actions').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!old) throw bad('Dit actiepunt bestaat niet meer.');
      const patch = { updated_at: new Date().toISOString() };
      if ('title' in body) {
        patch.title = s(body.title, 200);
        if (!patch.title) throw bad('Titel mag niet leeg zijn.');
      }
      if ('description' in body) patch.description = s(body.description, 2000);
      if ('assignee_id' in body) patch.assignee_id = body.assignee_id || null;
      if ('meeting_id' in body) patch.meeting_id = body.meeting_id || null;
      if ('decision_id' in body) patch.decision_id = body.decision_id || null;
      if ('deadline' in body) {
        if (body.deadline && !isDate(body.deadline)) throw bad('Ongeldige deadline.');
        patch.deadline = body.deadline || null;
      }
      if ('priority' in body) {
        if (!PRIORITIES.includes(body.priority)) throw bad('Onbekende prioriteit.');
        patch.priority = body.priority;
      }
      if ('recurrence' in body) {
        if (!RECURRENCES.includes(body.recurrence)) throw bad('Onbekende herhaling.');
        patch.recurrence = body.recurrence;
      }
      if (Object.keys(patch).length > 1) {
        must(await sb.from('sr_actions').update(patch).eq('id', old.id));
      }
      if ('people' in body) {
        const keep = (Array.isArray(body.people) ? body.people : []).filter((x) => x && x !== (patch.assignee_id ?? old.assignee_id));
        await syncPeople(sb, 'action', old.id, keep);
      }
      const fresh = must(await sb.from('sr_actions').select('*').eq('id', old.id).maybeSingle());
      if ('status' in body && body.status !== old.status) {
        resultExtra.spawned = await setStatus(sb, fresh, body.status, body.waiting_on, A);
      }
      const ppl = await peopleOf(sb, 'action', old.id);
      await log(
        A,
        'Actiepunt gewijzigd',
        `${fresh.title} → ${await namesOf(sb, [fresh.assignee_id, ...ppl].filter(Boolean))}, prioriteit ${fresh.priority}${fresh.deadline ? `, deadline ${fresh.deadline}` : ''}`
      );
      break;
    }

    case 'action_delete': {
      needAdmin();
      const a = must(await sb.from('sr_actions').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!a) break;
      must(await sb.from('sr_people').delete().eq('target_type', 'action').eq('target_id', a.id));
      await removeLinked(sb, 'action', a.id);
      must(await sb.from('sr_actions').delete().eq('id', a.id));
      await log(A, 'Actiepunt verwijderd', a.title);
      break;
    }

    case 'people_set': {
      needAdmin();
      if (!['action', 'activity_item'].includes(body.targetType)) throw bad('Onbekend onderdeel.');
      const table = body.targetType === 'action' ? 'sr_actions' : 'sr_activity_items';
      const t = must(await sb.from(table).select('*').eq('id', body.targetId ?? '').maybeSingle());
      if (!t) throw bad('Dit punt bestaat niet meer.');
      const ids = (Array.isArray(body.memberIds) ? body.memberIds : []).filter((x) => x && x !== t.assignee_id);
      const { add, del } = await syncPeople(sb, body.targetType, t.id, ids);
      if (add.length || del.length) {
        await log(
          A,
          body.targetType === 'action' ? 'Betrokkenen gewijzigd' : 'Vrijwilligers gewijzigd',
          `${t.title}${add.length ? `, erbij: ${await namesOf(sb, add)}` : ''}${del.length ? `, eraf: ${await namesOf(sb, del)}` : ''}`
        );
      }
      break;
    }

    case 'activity_create': {
      needAdmin();
      const title = s(body.title, 200);
      if (!title) throw bad('Geef de activiteit een naam.');
      if (body.activity_date && !isDate(body.activity_date)) throw bad('Ongeldige datum.');
      const a = must(
        await sb
          .from('sr_activities')
          .insert({
            title,
            description: s(body.description, 4000),
            activity_date: body.activity_date || null,
            start_time: s(body.start_time, 20),
            location: s(body.location, 200),
            event_id: body.event_id || null,
          })
          .select()
          .single()
      );
      await log(A, 'Activiteit aangemaakt', `${title}${a.activity_date ? ` op ${a.activity_date}` : ''}${a.event_id ? ' (uit clubagenda)' : ''}`);
      return { ok: true, id: a.id };
    }

    case 'activity_update': {
      needAdmin();
      const patch = { updated_at: new Date().toISOString() };
      if ('title' in body) {
        patch.title = s(body.title, 200);
        if (!patch.title) throw bad('Naam mag niet leeg zijn.');
      }
      if ('description' in body) patch.description = s(body.description, 4000);
      if ('activity_date' in body) {
        if (body.activity_date && !isDate(body.activity_date)) throw bad('Ongeldige datum.');
        patch.activity_date = body.activity_date || null;
      }
      if ('start_time' in body) patch.start_time = s(body.start_time, 20);
      if ('location' in body) patch.location = s(body.location, 200);
      if ('status' in body) {
        if (!['idee', 'gepland', 'afgerond'].includes(body.status)) throw bad('Onbekende status.');
        patch.status = body.status;
      }
      const a = must(await sb.from('sr_activities').update(patch).eq('id', body.id ?? '').select().single());
      await log(A, 'Activiteit gewijzigd', `${a.title}: ${Object.keys(patch).filter((k) => k !== 'updated_at').join(', ')}`);
      break;
    }

    case 'activity_delete': {
      needAdmin();
      const a = must(await sb.from('sr_activities').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!a) break;
      const items = must(await sb.from('sr_activity_items').select('id').eq('activity_id', a.id));
      if (items.length) must(await sb.from('sr_people').delete().eq('target_type', 'activity_item').in('target_id', items.map((i) => i.id)));
      await removeLinked(sb, 'activity', a.id);
      must(await sb.from('sr_activities').delete().eq('id', a.id));
      await log(A, 'Activiteit verwijderd', a.title);
      break;
    }

    case 'activity_item_add': {
      needAdmin();
      const title = s(body.title, 200);
      if (!title) throw bad('Geef de taak een naam.');
      if (body.deadline && !isDate(body.deadline)) throw bad('Ongeldige deadline.');
      const needed = body.needed === undefined || body.needed === '' ? 1 : Number(body.needed);
      if (!Number.isInteger(needed) || needed < 1 || needed > 50) throw bad('Het aantal personen moet tussen 1 en 50 liggen.');
      const ac = must(await sb.from('sr_activities').select('id,title').eq('id', body.activity_id ?? '').maybeSingle());
      if (!ac) throw bad('Deze activiteit bestaat niet meer.');
      const rows = must(await sb.from('sr_activity_items').select('sort').eq('activity_id', ac.id));
      const sort = rows.reduce((mx, r) => Math.max(mx, r.sort), 0) + 1;
      must(
        await sb.from('sr_activity_items').insert({
          activity_id: ac.id,
          title,
          assignee_id: body.assignee_id || null,
          deadline: body.deadline || null,
          needed,
          sort,
        })
      );
      await log(A, 'Taak toegevoegd', `${ac.title}: ${title} → ${await memberName(sb, body.assignee_id)}${needed > 1 ? `, ${needed} personen nodig` : ''}`);
      break;
    }

    case 'activity_item_update': {
      needAdmin();
      const patch = {};
      if ('title' in body) {
        patch.title = s(body.title, 200);
        if (!patch.title) throw bad('Naam mag niet leeg zijn.');
      }
      if ('assignee_id' in body) patch.assignee_id = body.assignee_id || null;
      if ('deadline' in body) {
        if (body.deadline && !isDate(body.deadline)) throw bad('Ongeldige deadline.');
        patch.deadline = body.deadline || null;
      }
      if ('needed' in body) {
        const n = Number(body.needed);
        if (!Number.isInteger(n) || n < 1 || n > 50) throw bad('Het aantal personen moet tussen 1 en 50 liggen.');
        patch.needed = n;
      }
      const it = must(await sb.from('sr_activity_items').update(patch).eq('id', body.id ?? '').select().single());
      if (patch.assignee_id) {
        // Wie nu verantwoordelijk is, hoeft niet ook nog als vrijwilliger te staan.
        must(await sb.from('sr_people').delete().eq('target_type', 'activity_item').eq('target_id', it.id).eq('member_id', patch.assignee_id));
      }
      await log(A, 'Taak gewijzigd', `${it.title} → ${await memberName(sb, it.assignee_id)}${it.deadline ? `, deadline ${it.deadline}` : ''}${it.needed > 1 ? `, ${it.needed} personen nodig` : ''}`);
      break;
    }

    case 'activity_item_delete': {
      needAdmin();
      const it = must(await sb.from('sr_activity_items').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!it) break;
      must(await sb.from('sr_people').delete().eq('target_type', 'activity_item').eq('target_id', it.id));
      must(await sb.from('sr_activity_items').delete().eq('id', it.id));
      await log(A, 'Taak verwijderd', it.title);
      break;
    }

    case 'schedule_add': {
      needAdmin();
      const description = s(body.description, 500);
      if (!description) throw bad('Beschrijf wat er gebeurt.');
      const ac = must(await sb.from('sr_activities').select('id,title').eq('id', body.activity_id ?? '').maybeSingle());
      if (!ac) throw bad('Deze activiteit bestaat niet meer.');
      const rows = must(await sb.from('sr_activity_schedule').select('sort').eq('activity_id', ac.id));
      const sort = rows.reduce((mx, r) => Math.max(mx, r.sort), 0) + 1;
      must(await sb.from('sr_activity_schedule').insert({ activity_id: ac.id, time_label: s(body.time_label, 40), description, sort }));
      await log(A, 'Schema-onderdeel toegevoegd', `${ac.title}: ${s(body.time_label, 40)} ${description}`.trim());
      break;
    }

    case 'schedule_update': {
      needAdmin();
      const patch = {};
      if ('time_label' in body) patch.time_label = s(body.time_label, 40);
      if ('description' in body) {
        patch.description = s(body.description, 500);
        if (!patch.description) throw bad('Omschrijving mag niet leeg zijn.');
      }
      const r = must(await sb.from('sr_activity_schedule').update(patch).eq('id', body.id ?? '').select().single());
      await log(A, 'Schema-onderdeel gewijzigd', `${r.time_label} ${r.description}`.trim());
      break;
    }

    case 'schedule_delete': {
      needAdmin();
      const r = must(await sb.from('sr_activity_schedule').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!r) break;
      must(await sb.from('sr_activity_schedule').delete().eq('id', r.id));
      await log(A, 'Schema-onderdeel verwijderd', `${r.time_label} ${r.description}`.trim());
      break;
    }

    case 'attachment_add': {
      needAdmin();
      if (body.targetType !== 'meeting') throw bad('Onbekend onderdeel.');
      if (!ownedUrl(body.url)) throw bad('Ongeldige bijlage.');
      const mt = must(await sb.from('sr_meetings').select('id,title,meeting_date').eq('id', body.targetId ?? '').maybeSingle());
      if (!mt) throw bad('Deze vergadering bestaat niet meer.');
      must(
        await sb.from('sr_attachments').insert({
          target_type: 'meeting',
          target_id: mt.id,
          url: body.url,
          name: s(body.name, 120),
          mime: s(body.mime, 100),
          size: Number(body.size) || 0,
          uploaded_by_name: 'Voorzitter',
        })
      );
      await log(A, 'Bijlage toegevoegd', `${mt.meeting_date}: ${s(body.name, 120)}`);
      break;
    }

    case 'attachment_delete': {
      needAdmin();
      const at = must(await sb.from('sr_attachments').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!at) break;
      must(await sb.from('sr_attachments').delete().eq('id', at.id));
      await log(A, 'Bijlage verwijderd', at.name);
      break;
    }

    case 'setting_set': {
      needAdmin();
      if (!SETTING_KEYS.includes(body.key)) throw bad('Onbekende instelling.');
      let value = s(body.value, 600);
      if (body.key === 'club_name') value = s(body.value, 60);
      if ((body.key === 'brand_color' || body.key === 'accent_color') && value && !/^#[0-9a-fA-F]{6}$/.test(value)) throw bad('Ongeldige kleur.');
      if (body.key === 'logo_url' && value && !ownedUrl(value)) throw bad('Ongeldig logo.');
      must(await sb.from('sr_settings').upsert({ key: body.key, value }, { onConflict: 'key' }));
      await log(A, 'Instelling gewijzigd', `${body.key}: ${body.key === 'logo_url' ? (value ? 'nieuw logo' : 'logo verwijderd') : value}`);
      break;
    }

    case 'member_add': {
      needAdmin();
      const name = s(body.name, 40);
      if (!name) throw bad('Geef een naam op.');
      const rows = must(await sb.from('sr_members').select('sort'));
      const sort = rows.reduce((mx, r) => Math.max(mx, r.sort), 0) + 1;
      const nm = must(
        await sb.from('sr_members').insert({ name, sort, color: COLORS[(sort - 1) % COLORS.length] }).select().single()
      );
      // Iedereen heeft vanaf de start een taak: een kleine, laagdrempelige eerste opdracht.
      must(
        await sb.from('sr_actions').insert({
          title: FIRST_TASK,
          description: 'Schrijf het als update bij dit punt. Eén zin is genoeg.',
          assignee_id: nm.id,
          deadline: addDays(today(), 14),
          priority: 'normaal',
        })
      );
      await log(A, 'Lid toegevoegd', `${name} (met eerste taak)`);
      break;
    }

    case 'member_update': {
      needAdmin();
      const patch = {};
      if ('name' in body) {
        patch.name = s(body.name, 40);
        if (!patch.name) throw bad('Naam mag niet leeg zijn.');
      }
      if ('active' in body) patch.active = !!body.active;
      if ('color' in body) {
        if (!/^#[0-9a-fA-F]{6}$/.test(body.color)) throw bad('Ongeldige kleur.');
        patch.color = body.color;
      }
      if ('photo_url' in body) {
        const u = s(body.photo_url, 600);
        if (u && !/^https:\/\//.test(u)) throw bad('De foto-link moet met https:// beginnen.');
        patch.photo_url = u || null;
      }
      const m = must(await sb.from('sr_members').update(patch).eq('id', body.id ?? '').select().single());
      await log(A, 'Lid gewijzigd', `${m.name}: ${Object.keys(patch).join(', ')}`);
      break;
    }

    // Lid definitief verwijderen. Alleen als het lid eerst op niet-actief staat (voorkomt vergissingen).
    // Berichten en wist-u-datjes blijven staan met de naam; actiepunten en taken komen bij "niemand".
    case 'member_delete': {
      needAdmin();
      const m = must(await sb.from('sr_members').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!m) break;
      if (m.active) throw bad('Zet het lid eerst op niet-actief, daarna kun je het verwijderen.');
      must(await sb.from('sr_members').delete().eq('id', m.id));
      await log(A, 'Lid verwijderd', m.name);
      break;
    }

    // Notities bij een agendapunt (pagina /beheerder). Wordt automatisch opgeslagen tijdens het typen,
    // dus geen logregel per keer: alleen de eerste keer dat een punt notities krijgt.
    case 'agenda_notes': {
      needAdmin();
      const it = must(await sb.from('sr_agenda_items').select('id,title,notes').eq('id', body.id ?? '').maybeSingle());
      if (!it) throw bad('Dit agendapunt bestaat niet meer.');
      const notes = String(body.notes ?? '').slice(0, 10000);
      const now = new Date().toISOString();
      must(await sb.from('sr_agenda_items').update({ notes, notes_updated_at: now }).eq('id', it.id));
      if (!it.notes && notes.trim()) await log(A, 'Notities bij agendapunt', it.title);
      return { ok: true, saved_at: now };
    }

    // Algemene notities/notulen van een vergadering, automatisch opgeslagen (zonder logregel per keer).
    case 'meeting_notes': {
      needAdmin();
      const m = must(await sb.from('sr_meetings').select('id,notes,title,meeting_date').eq('id', body.id ?? '').maybeSingle());
      if (!m) throw bad('Deze vergadering bestaat niet meer.');
      const notes = String(body.notes ?? '').slice(0, 20000);
      const now = new Date().toISOString();
      must(await sb.from('sr_meetings').update({ notes, updated_at: now }).eq('id', m.id));
      if (!m.notes && notes.trim()) await log(A, 'Notulen gestart', `${m.title} (${m.meeting_date})`);
      return { ok: true, saved_at: now };
    }

    // Beheerder past de tekst van een wist-u-dat aan.
    case 'wist_update': {
      needAdmin();
      const text = s(body.body, 500);
      if (!text) throw bad('Een wist-u-dat mag niet leeg zijn.');
      const w = must(await sb.from('sr_wist').select('*').eq('id', body.id ?? '').maybeSingle());
      if (!w) throw bad('Dit bericht bestaat niet meer.');
      must(await sb.from('sr_wist').update({ body: text }).eq('id', w.id));
      await log(A, 'Wist-u-dat gewijzigd', `${w.author_name}: ${text.slice(0, 200)}`);
      break;
    }

    default:
      throw bad('Onbekende actie.');
  }
  return { ok: true, ...resultExtra };
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Ongeldig verzoek.' }, { status: 400 });
  }
  try {
    return NextResponse.json(await handle(body));
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(e);
    return NextResponse.json({ error: e.message || 'Er ging iets mis.' }, { status: e.status || 500 });
  }
}
