export const TZ = 'Europe/Amsterdam';

export function todayStr() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: TZ });
}

export function fmtDate(d, opts) {
  if (!d) return '';
  return new Date(d + 'T12:00:00').toLocaleDateString(
    'nl-NL',
    opts || { weekday: 'long', day: 'numeric', month: 'long' }
  );
}

export function fmtShort(d) {
  return fmtDate(d, { day: 'numeric', month: 'short' });
}

export function fmtTime(ts) {
  return new Date(ts).toLocaleString('nl-NL', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysUntil(d) {
  const a = new Date(todayStr() + 'T12:00:00');
  const b = new Date(d + 'T12:00:00');
  return Math.round((b - a) / 86400000);
}

export function countdownLabel(d) {
  const n = daysUntil(d);
  if (n === 0) return 'vandaag';
  if (n === 1) return 'morgen';
  if (n > 1) return `over ${n} dagen`;
  if (n === -1) return 'gisteren';
  return `${Math.abs(n)} dagen geleden`;
}

export function nextMeeting(meetings) {
  const t = todayStr();
  const planned = meetings
    .filter((m) => m.status === 'gepland')
    .sort((a, b) => a.meeting_date.localeCompare(b.meeting_date));
  return planned.find((m) => m.meeting_date >= t) || planned[0] || null;
}

export function lastMeeting(meetings) {
  return (
    meetings
      .filter((m) => m.status === 'afgerond')
      .sort((a, b) => b.meeting_date.localeCompare(a.meeting_date))[0] || null
  );
}

export function isLate(a) {
  return a.status !== 'klaar' && !!a.deadline && a.deadline < todayStr();
}

// "Jan, Stef en Joey"
export function joinNames(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} en ${list[list.length - 1]}`;
}

export const plural =(n, one, many) => `${n} ${n === 1 ? one : many}`;

// Deadline in gewone woorden: "vandaag", "morgen", "over 5 dagen", "2 dagen te laat" of "19 dec".
export function deadlineLabel(d) {
  if (!d) return '';
  const n = daysUntil(d);
  if (n < -1) return `${-n} dagen te laat`;
  if (n === -1) return '1 dag te laat';
  if (n === 0) return 'vandaag';
  if (n === 1) return 'morgen';
  if (n <= 14) return `over ${n} dagen`;
  return fmtShort(d);
}

// Binnen twee dagen (en nog niet te laat).
export function isSoon(d) {
  if (!d) return false;
  const n = daysUntil(d);
  return n >= 0 && n <= 2;
}

// Indeling van een lijst actiepunten op tijd.
export function timeGroup(a) {
  if (!a.deadline) return 'geen';
  const n = daysUntil(a.deadline);
  if (a.status !== 'klaar' && n < 0) return 'laat';
  if (n <= 7) return 'week';
  return 'later';
}
export const TIME_GROUP_LABEL = { laat: 'Te laat', week: 'Deze week', later: 'Later', geen: 'Zonder deadline' };

// Agenda-bestand (.ics) voor een vergadering, als hele dag.
export function meetingIcs(meeting, clubName, url) {
  const d = meeting.meeting_date.replace(/-/g, '');
  const next = new Date(meeting.meeting_date + 'T12:00:00Z');
  next.setUTCDate(next.getUTCDate() + 1);
  const end = next.toISOString().slice(0, 10).replace(/-/g, '');
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Spelersraad//NL', 'BEGIN:VEVENT',
    `UID:${meeting.id}@spelersraad`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(`${meeting.title} (${clubName})`)}`, `DESCRIPTION:${esc(`Agenda en actiepunten: ${url}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
}

/* ---------- Labels ---------- */
export const STATUS_LABEL = { open: 'Open', bezig: 'Bezig', wacht: 'Wacht', klaar: 'Klaar' };
export const ACTIVITY_STATUS_LABEL = { idee: 'Idee', gepland: 'Gepland', afgerond: 'Afgerond' };
export const PRIORITY_LABEL = { hoog: 'Hoog', normaal: 'Normaal', laag: 'Laag' };
export const KIND_LABEL = { info: 'Ter info', bespreken: 'Bespreken', besluit: 'Besluit nodig', rondvraag: 'Rondvraag' };
export const RECURRENCE_LABEL = { geen: 'Eenmalig', wekelijks: 'Elke week', maandelijks: 'Elke maand' };
export const RECURRENCE_PILL = { wekelijks: 'Komt elke week terug', maandelijks: 'Komt elke maand terug' };
export const ATTEND_LABEL = { komt: 'Aanwezig', misschien: 'Misschien', komt_niet: 'Afwezig' };
// Tekst op de knoppen waarmee een lid zelf doorgeeft of hij of zij komt.
export const ATTEND_BUTTON = { komt: 'Ik kom', misschien: 'Misschien', komt_niet: 'Ik kan niet' };

// Hoeveel punten (actiepunten en taken) heeft dit lid deze kalendermaand afgerond?
export function doneThisMonth(data, memberId) {
  const month = todayStr().slice(0, 7);
  const inMonth = (ts) => !!ts && new Date(ts).toLocaleDateString('sv-SE', { timeZone: TZ }).slice(0, 7) === month;
  const acts = data.actions.filter((a) => a.status === 'klaar' && inMonth(a.done_at) && isMineAction(data, a, memberId)).length;
  const tasks = data.activity_items.filter((t) => t.done && inMonth(t.done_at) && isMineTask(data, t, memberId)).length;
  return acts + tasks;
}
export const EMOJIS = ['👍', '❤️', '😂', '👏', '🔥'];

/* ---------- Personen bij een actiepunt of taak ---------- */
export function peopleIds(data, type, id) {
  return data.people.filter((p) => p.target_type === type && p.target_id === id).map((p) => p.member_id);
}

// Is dit actiepunt van mij? (verantwoordelijke of "samen met")
export function isMineAction(data, a, me) {
  if (!me || me === 'admin') return false;
  return a.assignee_id === me || peopleIds(data, 'action', a.id).includes(me);
}

export function isMineTask(data, t, me) {
  if (!me || me === 'admin') return false;
  return t.assignee_id === me || peopleIds(data, 'activity_item', t.id).includes(me);
}

// Openstaande checklist-taken van een lid bij activiteiten die nog niet zijn afgerond.
export function openTasksFor(data, memberId) {
  const active = new Set(data.activities.filter((a) => a.status !== 'afgerond').map((a) => a.id));
  return data.activity_items.filter((i) => !i.done && active.has(i.activity_id) && isMineTask(data, i, memberId));
}

export function openActionsFor(data, memberId) {
  return data.actions.filter((a) => a.status !== 'klaar' && isMineAction(data, a, memberId));
}

export function isTaskLate(i) {
  return !i.done && !!i.deadline && i.deadline < todayStr();
}

/* ---------- Schema van een activiteit ---------- */
function minutes(label) {
  const m = /^\s*(\d{1,2})[:.](\d{2})/.exec(label || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// Staat overal een kloktijd bij, dan sorteren we op tijd; anders op de volgorde van invoer.
export function sortSchedule(rows) {
  const list = [...rows];
  if (list.length > 0 && list.every((r) => minutes(r.time_label) !== null)) {
    return list.sort((a, b) => minutes(a.time_label) - minutes(b.time_label) || a.sort - b.sort);
  }
  return list.sort((a, b) => a.sort - b.sort);
}

export function sortActivities(list) {
  return [...list].sort((a, b) => (a.activity_date || '9999').localeCompare(b.activity_date || '9999'));
}

const PRIO_RANK = { hoog: 0, normaal: 1, laag: 2 };
// Eerst op deadline, daarna op prioriteit.
export function sortActions(list) {
  return [...list].sort(
    (a, b) =>
      (a.deadline || '9999').localeCompare(b.deadline || '9999') ||
      PRIO_RANK[a.priority] - PRIO_RANK[b.priority]
  );
}

export function fmtSize(n) {
  if (!n) return '';
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/* ---------- Clubkleur ---------- */
function mix(hex, other, amount) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const o = other === 'black' ? [0, 0, 0] : [255, 255, 255];
  const r = c.map((v, i) => Math.round(v + (o[i] - v) * amount));
  return '#' + r.map((v) => v.toString(16).padStart(2, '0')).join('');
}

function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
}

// Kleur voor tekst op de clubkleur: wit of bijna zwart, wat het best leesbaar is.
export function inkFor(hex) {
  const L = luminance(hex);
  const white = 1.05 / (L + 0.05);
  const black = (L + 0.05) / (luminance('#111111') + 0.05);
  return white >= black ? '#ffffff' : '#111111';
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Tekstkleur (links, actieve tab) afgeleid van de clubkleur, met minstens 4,5:1 contrast op de kaartkleur.
export function accentOn(hex, bg, toward, min = 5.2) {
  let c = hex;
  for (let i = 0; i < 30 && contrast(c, bg) < min; i += 1) c = mix(c, toward, 0.08);
  return c;
}

// Tweede clubkleur (grote actieknoppen): de kleur zelf plus leesbare tekst erop.
export function ctaShades(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex || '')) return null;
  return { cta: hex, ink: inkFor(hex) === '#ffffff' ? '#ffffff' : '#16181d' };
}

export function brandShades(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex || '')) return null;
  return {
    brand: hex,
    ink: inkFor(hex),
    accentLight: accentOn(hex, '#ffffff', 'black'),
    accentDark: accentOn(hex, '#141c30', 'white'),
    dark: mix(hex, 'black', 0.25),
    soft: mix(hex, 'white', 0.88),
  };
}
