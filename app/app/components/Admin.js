'use client';
import { useEffect, useMemo, useState } from 'react';
import { Avatar, ActionCard, Attachments, ConfirmButton, Pill, ShareRow, Thread } from './ui';
import { SearchPanel, WistTab } from './Member';
import { uploadFile } from '@/lib/upload';
import { Icon } from '@/lib/icons';
import {
  countdownLabel,
  deadlineLabel,
  todayStr,
  joinNames,
  fmtDate,
  fmtShort,
  fmtSize,
  fmtTime,
  nextMeeting,
  isLate,
  isTaskLate,
  openActionsFor,
  openTasksFor,
  peopleIds,
  sortActions,
  sortActivities,
  sortSchedule,
  STATUS_LABEL,
  ACTIVITY_STATUS_LABEL,
  PRIORITY_LABEL,
  KIND_LABEL,
  RECURRENCE_LABEL,
  ATTEND_LABEL,
} from '@/lib/format';

const TABS = [
  ['overzicht', 'Overzicht'],
  ['vergadering', 'Vergadering'],
  ['acties', 'Actiepunten'],
  ['activiteiten', 'Activiteiten'],
  ['wist', 'Wist u dat'],
  ['meldingen', 'Herinneringen'],
  ['leden', 'Leden'],
  ['zoeken', 'Zoeken'],
  ['instellingen', 'Instellingen'],
  ['logboek', 'Logboek'],
];

// Zoekresultaten verwijzen naar een tabblad in de ledenomgeving; in beheer vertalen we dat.
const SEARCH_TO_ADMIN = { agenda: 'vergadering', archief: 'vergadering', acties: 'acties', activiteiten: 'activiteiten', wist: 'wist' };

export default function Admin({ data, act, reload, onExit, onLogout, logoSrc, clubName }) {
  const [tab, setTab] = useState('overzicht');
  return (
    <div className="shell wide">
      <a className="skip" href="#main">Naar de inhoud</a>
      <div className="topbar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src={logoSrc} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <div className="grow">
          <h1 className="title">Beheer</h1>
          <div className="sub">{clubName}</div>
        </div>
        <button className="iconbtn" onClick={onExit}>Terug</button>
        <button className="iconbtn" onClick={onLogout}>Uitloggen</button>
      </div>
      <nav className="admintabs" aria-label="Beheer">
        {TABS.map(([k, l]) => (
          <button key={k} className={`chip ${tab === k ? 'on' : ''}`} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{l}</button>
        ))}
      </nav>
      <main className="section" id="main">
        {tab === 'overzicht' && <Overview data={data} onGo={setTab} />}
        {tab === 'vergadering' && <Meetings data={data} act={act} />}
        {tab === 'acties' && <AdminActions data={data} act={act} />}
        {tab === 'activiteiten' && <ActivitiesAdmin data={data} act={act} />}
        {tab === 'wist' && <WistTab data={data} me="admin" act={act} />}
        {tab === 'meldingen' && <Reminders data={data} act={act} />}
        {tab === 'leden' && <MembersAdmin data={data} act={act} />}
        {tab === 'zoeken' && <SearchPanel data={data} onGo={(t) => setTab(SEARCH_TO_ADMIN[t] || 'vergadering')} />}
        {tab === 'instellingen' && <SettingsAdmin data={data} act={act} />}
        {tab === 'logboek' && <LogBook />}
      </main>
    </div>
  );
}

/* ---------------- Overzicht ---------------- */

const siteUrl = () => (typeof window !== 'undefined' ? window.location.origin : '');

// Persoonlijke uitnodiging voor iemand die de omgeving nog nooit heeft geopend.
function inviteText(m) {
  return `Hoi ${m.name}! De spelersraad werkt nu met een eigen site: ${siteUrl()}\nTik op je eigen gezicht, dan zie je direct wat er voor jou openstaat. Inloggen of een wachtwoord is niet nodig.`;
}

// Bericht aan wie nog niet heeft doorgegeven of die komt.
function attendText(names, nm) {
  return `Hoi ${joinNames(names)}! Komen jullie ${fmtDate(nm.meeting_date)} naar de spelersraad? Geef het even door met één tik: ${siteUrl()}`;
}

// Laatste regels uit het logboek als "Recente activiteit" (zonder het inloggen van de beheerder zelf).
function ago(ts) {
  const mins = Math.round((Date.now() - new Date(ts)) / 60000);
  if (mins < 2) return 'zojuist';
  if (mins < 60) return `${mins} min geleden`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} uur geleden`;
  const d = Math.round(h / 24);
  return d === 1 ? 'gisteren' : `${d} dagen geleden`;
}
const LOG_ICON = [[/afgevinkt|klaar|status/i, 'check'], [/agenda|rondvraag/i, 'agenda'], [/activiteit|taak|mee/i, 'activiteiten'], [/reactie|update|bericht|emoji/i, 'megaphone'], [/wist/i, 'wist'], [/lid|foto/i, 'user'], [/vergadering|besluit/i, 'users']];
function RecentActivity() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    fetch('/api/admin/log', { cache: 'no-store' })
      .then((r) => r.json())
      .then((j) => setRows((j.log || []).filter((r) => !/ingelogd|inlog mislukt/i.test(r.action)).slice(0, 6)))
      .catch(() => setRows([]));
  }, []);
  return (
    <div className="card listcard">
      <div className="lhead"><h2>Recente activiteit</h2></div>
      {rows === null && <div className="muted small" style={{ padding: '0 18px 14px' }}>Laden…</div>}
      {rows && rows.length === 0 && <div className="muted small" style={{ padding: '0 18px 14px' }}>Nog geen activiteit.</div>}
      {rows && rows.map((r) => (
        <div key={r.id} className="lrow" style={{ cursor: 'default' }}>
          <span className="evicon m"><Icon name={(LOG_ICON.find(([re]) => re.test(r.action)) || [null, 'info'])[1]} /></span>
          <span className="grow">
            <span className="ltitle1">{r.actor === 'Beheerder' ? 'Jij' : r.actor}: {r.action.toLowerCase()}</span>
            <span className="lsub">{r.details ? `${r.details.slice(0, 80)} · ` : ''}{ago(r.created_at)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

// Alles wat de voorzitter in één oogopslag moet weten, met een snelle weg naar de oplossing.
function Overview({ data, onGo }) {
  const active = data.members.filter((m) => m.active);
  const nm = nextMeeting(data.meetings);
  const rows = nm ? data.attendance.filter((r) => r.meeting_id === nm.id) : [];
  const status = (m) => rows.find((r) => r.member_id === m.id)?.status;
  const notAnswered = nm ? active.filter((m) => !status(m)) : [];
  const coming = active.filter((m) => status(m) === 'komt');
  const late = [
    ...data.actions.filter(isLate).map((a) => ({ id: a.id, title: a.title, who: a.assignee_id, d: a.deadline })),
    ...data.activity_items.filter(isTaskLate).map((t) => ({ id: t.id, title: t.title, who: t.assignee_id, d: t.deadline })),
  ];
  const noTask = active.filter((m) => openActionsFor(data, m.id).length + openTasksFor(data, m.id).length === 0);
  const never = active.filter((m) => !m.last_seen);
  const away = active.filter((m) => m.last_seen && Date.now() - new Date(m.last_seen) > 14 * 864e5);
  const name = (id) => data.members.find((m) => m.id === id)?.name || 'niemand';

  return (
    <div className="admingrid">
      <div className="stats">
        <button className="card statcard" onClick={() => onGo('leden')}><div className="stat">{active.length}</div><div className="small muted">Leden</div></button>
        <button className="card statcard" onClick={() => onGo('acties')}><div className="stat">{data.actions.filter((a) => a.status !== 'klaar').length}</div><div className="small muted">Open acties</div></button>
        <button className="card statcard" onClick={() => onGo('activiteiten')}><div className="stat">{data.activities.filter((a) => a.status !== 'afgerond').length}</div><div className="small muted">Activiteiten</div></button>
        <button className="card statcard" onClick={() => onGo('meldingen')}><div className="stat" style={late.length ? { color: 'var(--red)' } : null}>{late.length}</div><div className="small muted">Te laat</div></button>
      </div>
      <div className="small muted" style={{ marginTop: -4 }}>
        {nm ? <>Volgende vergadering {countdownLabel(nm.meeting_date)} · {coming.length} van {active.length} komen</> : 'Er is nog geen vergadering gepland.'}
        {noTask.length > 0 && ` · ${noTask.length} zonder taak`}
      </div>

      <RecentActivity />

      <div className="admingrid two">
        <div className="card">
          <h3>Volgende vergadering</h3>
          {!nm ? (
            <>
              <div className="small muted">Er is nog geen vergadering gepland.</div>
              <button className="btn small" style={{ marginTop: 8 }} onClick={() => onGo('vergadering')}>Plan een vergadering</button>
            </>
          ) : (
            <>
              <div className="small"><span className="cap">{fmtDate(nm.meeting_date)}</span> · {countdownLabel(nm.meeting_date)}</div>
              {notAnswered.length === 0 ? (
                <div className="small" style={{ marginTop: 8 }}><b>Iedereen heeft gereageerd.</b></div>
              ) : (
                <>
                  <div className="small" style={{ margin: '8px 0' }}>
                    <b>Nog niet doorgegeven:</b> {joinNames(notAnswered.map((m) => m.name))}
                  </div>
                  <ShareRow text={attendText(notAnswered.map((m) => m.name), nm)} waLabel="Vraag het in WhatsApp" />
                </>
              )}
            </>
          )}
        </div>

        <div className="card">
          <h3>Te laat {late.length > 0 && <span className="count">{late.length}</span>}</h3>
          {late.length === 0 && <div className="small muted">Niets is te laat.</div>}
          {late.slice(0, 6).map((x) => (
            <div className="listrow small" key={x.id}>
              <span className="grow">{x.title}</span>
              <span className="muted">{name(x.who)} · {deadlineLabel(x.d)}</span>
            </div>
          ))}
          {late.length > 0 && <button className="linkbtn" onClick={() => onGo('meldingen')}>Naar herinneringen</button>}
        </div>

        <div className="card">
          <h3>Nog geen taak</h3>
          {noTask.length === 0 ? <div className="small muted">Iedereen heeft een taak.</div> : <div className="small">{joinNames(noTask.map((m) => m.name))}</div>}
          {noTask.length > 0 && <button className="linkbtn" onClick={() => onGo('meldingen')}>Geef een eerste taak</button>}
        </div>

        <div className="card">
          <h3>Gebruik</h3>
          {never.length === 0 && away.length === 0 && <div className="small muted">Iedereen is de afgelopen twee weken geweest.</div>}
          {never.length > 0 && <div className="small"><b>Nog nooit geweest:</b> {joinNames(never.map((m) => m.name))}</div>}
          {away.length > 0 && <div className="small" style={{ marginTop: 4 }}><b>Langer dan 2 weken niet:</b> {joinNames(away.map((m) => m.name))}</div>}
          {(never.length > 0 || away.length > 0) && <button className="linkbtn" onClick={() => onGo('leden')}>Stuur een uitnodiging</button>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Hulponderdelen ---------------- */

// Kies meerdere personen (bijv. "samen met" of vrijwilligers).
function PeoplePicker({ members, value, exclude, onChange }) {
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      {members.filter((m) => m.id !== exclude).map((m) => {
        const on = value.includes(m.id);
        return (
          <button key={m.id} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== m.id) : [...value, m.id])}>
            {m.name}
          </button>
        );
      })}
    </div>
  );
}

function decisionLabel(d, data) {
  const m = data.meetings.find((x) => x.id === d.meeting_id);
  return `${m ? fmtShort(m.meeting_date) + ': ' : ''}${d.text.slice(0, 60)}`;
}

// Formulier om een actiepunt aan te maken (in een vergadering of los).
function ActionCreate({ data, act, meetingId, decisions }) {
  const empty = { title: '', who: '', people: [], deadline: '', priority: 'normaal', recurrence: 'geen', decision: '' };
  const [q, setQ] = useState(empty);
  const members = data.members.filter((m) => m.active);
  const nm = nextMeeting(data.meetings);

  async function create() {
    const r = await act('action_create', {
      title: q.title,
      assignee_id: q.who || null,
      people: q.people,
      deadline: q.deadline || null,
      priority: q.priority,
      recurrence: q.recurrence,
      decision_id: q.decision || null,
      meeting_id: meetingId || nm?.id || null,
    });
    if (r) setQ(empty);
  }

  return (
    <div>
      <input type="text" value={q.title} onChange={(e) => setQ({ ...q, title: e.target.value })} placeholder="Wat moet er gebeuren?" />
      <div className="formrow wrap">
        <select style={{ flex: 1, minWidth: 130 }} value={q.who} onChange={(e) => setQ({ ...q, who: e.target.value, people: q.people.filter((p) => p !== e.target.value) })}>
          <option value="">Verantwoordelijke</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="date" style={{ flex: 1, minWidth: 140 }} value={q.deadline} onChange={(e) => setQ({ ...q, deadline: e.target.value })} />
      </div>
      <label className="f">Samen met (niet verplicht)</label>
      <PeoplePicker members={members} value={q.people} exclude={q.who} onChange={(people) => setQ({ ...q, people })} />
      <div className="formrow wrap">
        <select style={{ flex: 1, minWidth: 120 }} value={q.priority} onChange={(e) => setQ({ ...q, priority: e.target.value })}>
          {Object.entries(PRIORITY_LABEL).map(([k, l]) => <option key={k} value={k}>Prioriteit: {l}</option>)}
        </select>
        <select style={{ flex: 1, minWidth: 120 }} value={q.recurrence} onChange={(e) => setQ({ ...q, recurrence: e.target.value })}>
          {Object.entries(RECURRENCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      {decisions && decisions.length > 0 && (
        <div className="formrow">
          <select value={q.decision} onChange={(e) => setQ({ ...q, decision: e.target.value })}>
            <option value="">Voortkomend uit besluit (niet verplicht)</option>
            {decisions.map((d) => <option key={d.id} value={d.id}>{decisionLabel(d, data)}</option>)}
          </select>
        </div>
      )}
      <div className="formrow">
        <button className="btn" disabled={!q.title.trim() || !q.who} onClick={create}>Actiepunt toevoegen</button>
      </div>
    </div>
  );
}

/* ---------------- Vergaderingen ---------------- */

function Meetings({ data, act }) {
  const next = nextMeeting(data.meetings);
  const [selId, setSelId] = useState(next?.id || data.meetings[0]?.id || '');
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('Spelersraad overleg');
  const sel = data.meetings.find((m) => m.id === selId) || null;
  // Voorstel: vier weken na de laatst geplande vergadering (zelfde weekdag), anders vier weken na vandaag.
  const latest = [...data.meetings].sort((a, b) => b.meeting_date.localeCompare(a.meeting_date))[0];
  const suggest = (() => {
    const base = new Date(((latest && latest.meeting_date >= todayStr() ? latest.meeting_date : null) || todayStr()) + 'T12:00:00Z');
    base.setUTCDate(base.getUTCDate() + 28);
    return base.toISOString().slice(0, 10);
  })();

  async function create() {
    if (!date) return;
    const r = await act('meeting_create', { meeting_date: date, title });
    if (r?.id) { setSelId(r.id); setDate(''); }
  }

  return (
    <div className="admingrid">
      <div className="card">
        <h3>Nieuwe vergadering plannen</h3>
        <div className="muted small">De spelersraad vergadert maandelijks. Kies een datum, of neem met één tik dezelfde weekdag over vier weken.</div>
        {suggest && (
          <div className="formrow">
            <button className="chip" onClick={() => setDate(suggest)}>
              Over 4 weken: {fmtDate(suggest, { weekday: 'short', day: 'numeric', month: 'short' })}
            </button>
          </div>
        )}
        <div className="formrow wrap">
          <input type="date" aria-label="Datum van de vergadering" value={date} onChange={(e) => setDate(e.target.value)} style={{ maxWidth: 200 }} />
          <input type="text" aria-label="Titel van de vergadering" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button className="btn" onClick={create} disabled={!date}>Aanmaken</button>
        </div>
      </div>

      {data.meetings.length > 0 && (
        <div className="card">
          <label className="f" style={{ marginTop: 0 }}>Vergadering</label>
          <select value={selId} onChange={(e) => setSelId(e.target.value)}>
            {data.meetings.map((m) => (
              <option key={m.id} value={m.id}>
                {fmtDate(m.meeting_date, { day: 'numeric', month: 'long', year: 'numeric' })} · {m.title} · {m.status}
              </option>
            ))}
          </select>
        </div>
      )}

      {sel && <MeetingEditor key={sel.id} meeting={sel} data={data} act={act} onDeleted={() => setSelId('')} />}
    </div>
  );
}

function AgendaRow({ it, data, act }) {
  const [dur, setDur] = useState(it.duration_min ?? '');
  const [edit, setEdit] = useState(false);
  const [t, setT] = useState(it.title);
  const [d, setD] = useState(it.description || '');
  const [mid, setMid] = useState(it.meeting_id || '');
  async function saveEdit() {
    const r = await act('agenda_update', { id: it.id, title: t, description: d, meeting_id: mid || null });
    if (r) setEdit(false);
  }
  const comments = data.comments.filter((c) => c.target_type === 'agenda' && c.target_id === it.id).length;
  const saveDur = () => {
    const v = dur === '' ? null : Number(dur);
    if (v !== it.duration_min) act('agenda_update', { id: it.id, duration_min: v });
  };
  return (
    <div className="check" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
      <input type="checkbox" checked={it.discussed} onChange={(e) => act('agenda_update', { id: it.id, discussed: e.target.checked })} title="Besproken" aria-label={`${it.title} besproken`} />
      <div className="grow">
        <div className={it.discussed ? 'done' : ''}>{it.title}</div>
        <div className="small muted">
          {it.created_by_name}
          {comments > 0 && ` · ${comments} reacties`}
          {it.carried_count > 0 && ` · doorgeschoven (${it.carried_count}×)`}
        </div>
        {it.description && !edit && <div className="small" style={{ whiteSpace: 'pre-wrap' }}>{it.description}</div>}
        {edit && (
          <div className="editbox" style={{ marginTop: 6 }}>
            <label className="f" style={{ marginTop: 0 }} htmlFor={`at_${it.id}`}>Titel</label>
            <input id={`at_${it.id}`} type="text" value={t} maxLength={200} onChange={(e) => setT(e.target.value)} />
            <label className="f" htmlFor={`ad_${it.id}`}>Toelichting</label>
            <textarea id={`ad_${it.id}`} value={d} onChange={(e) => setD(e.target.value)} />
            <label className="f" htmlFor={`am_${it.id}`}>Op de agenda van</label>
            <select id={`am_${it.id}`} value={mid} onChange={(e) => setMid(e.target.value)}>
              <option value="">Nog geen vergadering</option>
              {data.meetings.map((m) => (
                <option key={m.id} value={m.id}>{fmtDate(m.meeting_date, { day: 'numeric', month: 'long', year: 'numeric' })} · {m.title}</option>
              ))}
            </select>
            <div className="formrow">
              <button className="btn ghost small" onClick={() => { setEdit(false); setT(it.title); setD(it.description || ''); setMid(it.meeting_id || ''); }}>Annuleren</button>
              <button className="btn small" disabled={!t.trim()} onClick={saveEdit}>Opslaan</button>
            </div>
          </div>
        )}
        {!edit && <button className="linkbtn small" onClick={() => setEdit(true)}>Aanpassen</button>}
        <div className="formrow wrap" style={{ marginTop: 6 }}>
          <select style={{ width: 'auto' }} value={it.kind} onChange={(e) => act('agenda_update', { id: it.id, kind: e.target.value })}>
            {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <input
            type="number"
            min="1"
            max="480"
            style={{ width: 90 }}
            value={dur}
            placeholder="min"
            onChange={(e) => setDur(e.target.value)}
            onBlur={saveDur}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            aria-label="Minuten"
          />
        </div>
      </div>
      <ConfirmButton className="linkbtn small" onConfirm={() => act('agenda_delete', { id: it.id })}>verwijder</ConfirmButton>
    </div>
  );
}

function MeetingEditor({ meeting, data, act, onDeleted }) {
  const [title, setTitle] = useState(meeting.title);
  const [date, setDate] = useState(meeting.meeting_date);
  const [notes, setNotes] = useState(meeting.notes);
  const [decision, setDecision] = useState('');
  const [agendaTitle, setAgendaTitle] = useState('');
  const [agendaKind, setAgendaKind] = useState('bespreken');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const members = data.members.filter((m) => m.active);
  const agenda = data.agenda.filter((a) => a.meeting_id === meeting.id);
  const actions = data.actions.filter((a) => a.meeting_id === meeting.id);
  const decisions = data.decisions.filter((d) => d.meeting_id === meeting.id);
  const atts = data.attachments.filter((a) => a.target_type === 'meeting' && a.target_id === meeting.id);
  const dirty = title !== meeting.title || date !== meeting.meeting_date || notes !== meeting.notes;
  const totalMin = agenda.reduce((n, a) => n + (a.duration_min || 0), 0);

  async function addFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setUploading(true);
    setErr('');
    try {
      const up = await uploadFile(f, 'meeting', 'admin');
      await act('attachment_add', { targetType: 'meeting', targetId: meeting.id, ...up });
    } catch (x) {
      setErr(x.message);
    }
    setUploading(false);
  }

  return (
    <div className="admingrid two">
      <div className="admingrid">
        <div className="card">
          <div className="row wrap">
            <h3 className="grow">Gegevens en notulen</h3>
            <Pill kind={meeting.status === 'afgerond' ? 'klaar' : 'open'}>{meeting.status}</Pill>
          </div>
          <label className="f">Titel</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="f">Datum</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label className="f">Notulen</label>
          <textarea style={{ minHeight: 180 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Wat is er besproken?" />
          <div className="formrow">
            <button className="btn" disabled={!dirty} onClick={() => act('meeting_update', { id: meeting.id, title, meeting_date: date, notes })}>
              Opslaan
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Bijlagen</h3>
          <div className="muted small">Foto&apos;s of pdf&apos;s (maximaal 4 MB per bestand), bijvoorbeeld een plan of presentatie.</div>
          {atts.length === 0 && <div className="muted small" style={{ marginTop: 6 }}>Nog geen bijlagen.</div>}
          {atts.map((a) => (
            <div key={a.id} className="row" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
              <a className="grow" href={a.url} target="_blank" rel="noreferrer">{a.mime.startsWith('image/') ? '🖼' : '📄'} {a.name || 'Bestand'} {a.size ? `(${fmtSize(a.size)})` : ''}</a>
              <ConfirmButton className="linkbtn small" onConfirm={() => act('attachment_delete', { id: a.id })}>verwijder</ConfirmButton>
            </div>
          ))}
          <div className="formrow">
            <label className={`btn ghost small filebtn ${uploading ? 'disabled' : ''}`}>
              {uploading ? 'Bezig…' : '+ Bijlage toevoegen'}
              <input type="file" accept="image/*,application/pdf" onChange={addFile} hidden disabled={uploading} />
            </label>
          </div>
          {err && <div className="err">{err}</div>}
        </div>

        <div className="card">
          <h3>Besluiten</h3>
          {decisions.length === 0 && <div className="muted small">Nog geen besluiten.</div>}
          {decisions.map((d) => <DecisionRow key={d.id} d={d} act={act} />)}
          <div className="formrow">
            <input type="text" value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="Nieuw besluit" />
            <button
              className="btn"
              disabled={!decision.trim()}
              onClick={async () => {
                const r = await act('decision_add', { meeting_id: meeting.id, text: decision });
                if (r) setDecision('');
              }}
            >
              Toevoegen
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Aanwezigheid</h3>
          <div className="muted small">Leden geven dit zelf door in hun profiel. Jij kunt het hier ook aanpassen.</div>
          {members.map((m) => {
            const row = data.attendance.find((r) => r.meeting_id === meeting.id && r.member_id === m.id);
            return (
              <div key={m.id} className="row" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
                <Avatar m={m} size={28} />
                <span className="grow">{m.name}</span>
                <select
                  style={{ width: 'auto' }}
                  value={row?.status || ''}
                  onChange={(e) => act('attendance_set', { actorId: 'admin', meetingId: meeting.id, memberId: m.id, status: e.target.value || 'geen' })}
                >
                  <option value="">Nog niet doorgegeven</option>
                  {Object.entries(ATTEND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="row wrap">
            {meeting.status === 'gepland' ? (
              <ConfirmButton className="btn" onConfirm={() => act('meeting_update', { id: meeting.id, status: 'afgerond' })}>
                Vergadering afronden
              </ConfirmButton>
            ) : (
              <button className="btn ghost" onClick={() => act('meeting_update', { id: meeting.id, status: 'gepland' })}>
                Heropenen
              </button>
            )}
            <ConfirmButton
              className="btn danger"
              onConfirm={async () => {
                const r = await act('meeting_delete', { id: meeting.id });
                if (r) onDeleted();
              }}
            >
              Verwijderen
            </ConfirmButton>
          </div>
        </div>
      </div>

      <div className="admingrid">
        <div className="card">
          <div className="row wrap">
            <h3 className="grow">Agenda</h3>
            {totalMin > 0 && <Pill>Totaal ca. {totalMin} min</Pill>}
          </div>
          {agenda.length === 0 && <div className="muted small">Nog geen agendapunten.</div>}
          {agenda.map((it) => <AgendaRow key={it.id} it={it} data={data} act={act} />)}
          <div className="formrow wrap">
            <input type="text" style={{ flex: 3, minWidth: 180 }} value={agendaTitle} onChange={(e) => setAgendaTitle(e.target.value)} placeholder="Agendapunt toevoegen" />
            <select style={{ flex: 1, minWidth: 120 }} value={agendaKind} onChange={(e) => setAgendaKind(e.target.value)}>
              {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <button
              className="btn"
              disabled={!agendaTitle.trim()}
              onClick={async () => {
                const r = await act('agenda_add', { actorId: 'admin', title: agendaTitle, kind: agendaKind });
                if (r) setAgendaTitle('');
              }}
            >
              Toevoegen
            </button>
          </div>
          <div className="muted small" style={{ marginTop: 6 }}>
            Een nieuw punt komt op de eerstvolgende geplande vergadering. Vink af wat besproken is, de rest schuift bij afronden door.
          </div>
        </div>

        <div className="card">
          <h3>Actiepunten uit deze vergadering</h3>
          {actions.length === 0 && <div className="muted small">Nog geen actiepunten.</div>}
          {actions.map((a) => {
            const o = data.members.find((m) => m.id === a.assignee_id);
            const d = a.decision_id ? data.decisions.find((x) => x.id === a.decision_id) : null;
            return (
              <div key={a.id} className="row" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <Avatar m={o} size={28} />
                <div className="grow">
                  <div className={a.status === 'klaar' ? 'done' : ''}>{a.title}</div>
                  <div className="small muted">
                    {o ? o.name : 'niemand'} · {STATUS_LABEL[a.status]}
                    {a.deadline && ` · deadline ${fmtShort(a.deadline)}`}
                    {d && ` · besluit: ${d.text.slice(0, 40)}`}
                  </div>
                </div>
              </div>
            );
          })}
          <label className="f">Nieuw actiepunt</label>
          <ActionCreate data={data} act={act} meetingId={meeting.id} decisions={decisions} />
        </div>
      </div>
    </div>
  );
}

function DecisionRow({ d, act }) {
  const [text, setText] = useState(d.text);
  return (
    <div className="formrow" style={{ alignItems: 'center' }}>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} />
      {text !== d.text && <button className="btn small" disabled={!text.trim()} onClick={() => act('decision_update', { id: d.id, text })}>Opslaan</button>}
      <ConfirmButton className="linkbtn small" onConfirm={() => act('decision_delete', { id: d.id })}>verwijder</ConfirmButton>
    </div>
  );
}

/* ---------------- Alle actiepunten ---------------- */

function AdminActions({ data, act }) {
  const [filter, setFilter] = useState('open'); // open | alles
  const [person, setPerson] = useState('');
  const list = sortActions(
    data.actions
      .filter((a) => (filter === 'open' ? a.status !== 'klaar' : true))
      .filter((a) => !person || a.assignee_id === person || peopleIds(data, 'action', a.id).includes(person))
  );

  return (
    <div className="admingrid">
      <div className="card">
        <h3>Nieuw actiepunt</h3>
        <ActionCreate data={data} act={act} />
      </div>

      <div className="row wrap">
        <button className={`chip ${filter === 'open' ? 'on' : ''}`} aria-pressed={filter === 'open'} onClick={() => setFilter('open')}>Openstaand</button>
        <button className={`chip ${filter === 'alles' ? 'on' : ''}`} aria-pressed={filter === 'alles'} onClick={() => setFilter('alles')}>Alles</button>
        <select aria-label="Filter op persoon" style={{ width: 'auto', minWidth: 160 }} value={person} onChange={(e) => setPerson(e.target.value)}>
          <option value="">Iedereen</option>
          {data.members.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      {list.length === 0 && <div className="card empty">Geen actiepunten{person ? ' voor deze persoon' : ''}.</div>}
      {list.length > 0 && (
        <div className="card">
          {list.map((a) => <CompactAction key={a.id} a={a} data={data} act={act} />)}
        </div>
      )}
    </div>
  );
}

// Eén regel per actiepunt; pas bij "Bewerken" verschijnt het volledige formulier.
function CompactAction({ a, data, act }) {
  const [edit, setEdit] = useState(false);
  const owner = data.members.find((m) => m.id === a.assignee_id);
  const late = isLate(a);
  return (
    <div className="listrow" style={{ alignItems: 'flex-start' }}>
      <Avatar m={owner} size={30} />
      <div className="grow">
        <div className={a.status === 'klaar' ? 'done' : ''} style={{ fontWeight: 600 }}>{a.title}</div>
        <div className="row wrap small muted" style={{ gap: 6, marginTop: 2 }}>
          <span>{owner ? owner.name : 'Niemand'}</span>
          <Pill kind={a.status}>{STATUS_LABEL[a.status]}</Pill>
          {a.deadline && a.status !== 'klaar' && <Pill kind={late ? 'late' : ''}>{late ? `Te laat: ${deadlineLabel(a.deadline).replace(' te laat', '')}` : `Deadline ${deadlineLabel(a.deadline)}`}</Pill>}
          {a.priority === 'hoog' && <Pill kind="late">Hoog</Pill>}
          {a.recurrence !== 'geen' && <Pill>{RECURRENCE_LABEL[a.recurrence]}</Pill>}
        </div>
        {edit && <div style={{ marginTop: 10 }}><ActionEditRow a={a} data={data} act={act} /></div>}
      </div>
      <button className="btn ghost small" aria-expanded={edit} onClick={() => setEdit(!edit)}>{edit ? 'Sluiten' : 'Bewerken'}</button>
    </div>
  );
}

function ActionEditRow({ a, data, act }) {
  const members = data.members.filter((m) => m.active);
  const [title, setTitle] = useState(a.title);
  const [who, setWho] = useState(a.assignee_id || '');
  const [deadline, setDeadline] = useState(a.deadline || '');
  const dirty = title !== a.title || who !== (a.assignee_id || '') || deadline !== (a.deadline || '');
  const [open, setOpen] = useState(false);
  const mates = peopleIds(data, 'action', a.id);

  const [askWait, setAskWait] = useState(false);
  const [waitText, setWaitText] = useState(a.waiting_on || '');
  function changeStatus(st) {
    if (st === 'wacht') {
      setWaitText(a.waiting_on || '');
      setAskWait(true);
      setOpen(true);
    } else {
      setAskWait(false);
      act('action_update', { id: a.id, status: st });
    }
  }
  async function saveWait() {
    const r = await act('action_update', { id: a.id, status: 'wacht', waiting_on: waitText });
    if (r) setAskWait(false);
  }

  return (
    <div className="editbox">
      <div className="formrow wrap" style={{ marginTop: 0 }}>
        <input type="text" aria-label="Titel van het actiepunt" style={{ flex: 3, minWidth: 200 }} value={title} onChange={(e) => setTitle(e.target.value)} />
        <select aria-label="Verantwoordelijke" style={{ flex: 1, minWidth: 130 }} value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Niemand</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="date" aria-label="Deadline" style={{ flex: 1, minWidth: 140 }} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </div>
      <div className="formrow wrap">
        <select style={{ flex: 1, minWidth: 110 }} value={a.status} onChange={(e) => changeStatus(e.target.value)}>
          {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select style={{ flex: 1, minWidth: 130 }} value={a.priority} onChange={(e) => act('action_update', { id: a.id, priority: e.target.value })}>
          {Object.entries(PRIORITY_LABEL).map(([k, l]) => <option key={k} value={k}>Prioriteit: {l}</option>)}
        </select>
        <select style={{ flex: 1, minWidth: 130 }} value={a.recurrence} onChange={(e) => act('action_update', { id: a.id, recurrence: e.target.value })}>
          {Object.entries(RECURRENCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        {data.decisions.length > 0 && (
          <select style={{ flex: 2, minWidth: 170 }} value={a.decision_id || ''} onChange={(e) => act('action_update', { id: a.id, decision_id: e.target.value || null })}>
            <option value="">Geen besluit gekoppeld</option>
            {data.decisions.map((d) => <option key={d.id} value={d.id}>{decisionLabel(d, data)}</option>)}
          </select>
        )}
      </div>
      {askWait && (
        <div className="formrow">
          <input type="text" autoFocus aria-label="Waar of op wie wacht dit punt?" placeholder="Waar of op wie wacht dit punt? (niet verplicht)" value={waitText} onChange={(e) => setWaitText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveWait()} />
          <button className="btn small" onClick={saveWait}>Opslaan</button>
        </div>
      )}
      <label className="f">Samen met</label>
      <PeoplePicker
        members={members}
        value={mates}
        exclude={a.assignee_id}
        onChange={(ids) => act('people_set', { targetType: 'action', targetId: a.id, memberIds: ids })}
      />
      <div className="row wrap" style={{ marginTop: 10 }}>
        {isLate(a) && <Pill kind="late">Te laat</Pill>}
        {a.status === 'wacht' && a.waiting_on && <Pill kind="wacht">Wacht op: {a.waiting_on}</Pill>}
        <button className="btn small" disabled={!dirty} onClick={() => act('action_update', { id: a.id, title, assignee_id: who || null, deadline: deadline || null })}>
          Opslaan
        </button>
        <button className="linkbtn" onClick={() => setOpen(!open)}>
          {open ? 'Verberg stappen en berichten' : `Stappen, updates en reacties (${data.comments.filter((c) => c.target_type === 'action' && c.target_id === a.id).length})`}
        </button>
        <ConfirmButton onConfirm={() => act('action_delete', { id: a.id })}>Verwijderen</ConfirmButton>
      </div>
      {open && <ActionCard a={a} data={data} me="admin" act={act} />}
    </div>
  );
}

/* ---------------- Activiteiten ---------------- */

// Neemt een evenement uit de clubagenda over als activiteit. We lezen alleen mee, we schrijven daar niets.
function EventImport({ data, act, onCreated }) {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState(null);
  const [err, setErr] = useState('');
  const linked = new Set(data.activities.map((a) => a.event_id).filter(Boolean));

  async function load() {
    setOpen(true);
    setErr('');
    try {
      const r = await fetch('/api/admin/events', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Laden mislukt');
      setEvents(j.events);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function take(ev) {
    const d = new Date(ev.start_time);
    const tz = { timeZone: 'Europe/Amsterdam' };
    const r = await act('activity_create', {
      title: ev.title,
      description: ev.description || '',
      activity_date: d.toLocaleDateString('sv-SE', tz),
      start_time: d.toLocaleTimeString('nl-NL', { ...tz, hour: '2-digit', minute: '2-digit' }),
      location: ev.location || '',
      event_id: ev.id,
    });
    if (r?.id) onCreated(r.id);
  }

  if (!open) return <button className="btn ghost" onClick={load}>Overnemen uit clubagenda</button>;
  return (
    <div>
      <div className="row">
        <b className="grow">Evenementen in de clubagenda</b>
        <button className="linkbtn" onClick={() => setOpen(false)}>sluiten</button>
      </div>
      <div className="muted small">Je neemt alleen de gegevens over. Er wordt niets in de clubagenda zelf aangepast.</div>
      {err && <div className="err">{err}</div>}
      {!events && !err && <div className="muted small" style={{ marginTop: 8 }}>Laden…</div>}
      {events && events.length === 0 && <div className="muted small" style={{ marginTop: 8 }}>Er staan geen evenementen in de clubagenda.</div>}
      {events && events.map((ev) => (
        <div key={ev.id} className="row" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
          <div className="grow">
            <div>{ev.title}</div>
            <div className="small muted">
              {new Date(ev.start_time).toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
              {ev.location && ` · ${ev.location}`}
            </div>
          </div>
          <button className="btn small" disabled={linked.has(ev.id)} onClick={() => take(ev)}>
            {linked.has(ev.id) ? 'Al overgenomen' : 'Overnemen'}
          </button>
        </div>
      ))}
    </div>
  );
}

function ActivitiesAdmin({ data, act }) {
  const list = sortActivities(data.activities);
  const [selId, setSelId] = useState(list[0]?.id || '');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const sel = data.activities.find((a) => a.id === selId) || null;

  async function create() {
    if (!title.trim()) return;
    const r = await act('activity_create', { title, activity_date: date || null });
    if (r?.id) { setSelId(r.id); setTitle(''); setDate(''); }
  }

  return (
    <div className="admingrid">
      <div className="card">
        <h3>Nieuwe activiteit</h3>
        <div className="muted small">
          Bijvoorbeeld een clubavond of toernooi. Daarna vul je het schema in en maak je een checklist met taken die je aan iemand toewijst of waarvoor leden zich kunnen aanmelden.
        </div>
        <div className="formrow wrap">
          <input type="text" style={{ flex: 3, minWidth: 200 }} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Naam van de activiteit" />
          <input type="date" style={{ flex: 1, minWidth: 150 }} value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn" onClick={create} disabled={!title.trim()}>Aanmaken</button>
        </div>
        <div style={{ marginTop: 12 }}>
          <EventImport data={data} act={act} onCreated={(id) => setSelId(id)} />
        </div>
      </div>

      {list.length > 0 && (
        <div className="card">
          <label className="f" style={{ marginTop: 0 }}>Activiteit</label>
          <select value={selId} onChange={(e) => setSelId(e.target.value)}>
            {list.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} · {a.activity_date ? fmtDate(a.activity_date, { day: 'numeric', month: 'long', year: 'numeric' }) : 'geen datum'} · {ACTIVITY_STATUS_LABEL[a.status]}
              </option>
            ))}
          </select>
        </div>
      )}

      {sel && <ActivityEditor key={sel.id} activity={sel} data={data} act={act} onDeleted={() => setSelId('')} />}
    </div>
  );
}

function ActivityEditor({ activity, data, act, onDeleted }) {
  const [title, setTitle] = useState(activity.title);
  const [date, setDate] = useState(activity.activity_date || '');
  const [time, setTime] = useState(activity.start_time || '');
  const [location, setLocation] = useState(activity.location || '');
  const [desc, setDesc] = useState(activity.description || '');
  const dirty =
    title !== activity.title ||
    date !== (activity.activity_date || '') ||
    time !== (activity.start_time || '') ||
    location !== (activity.location || '') ||
    desc !== (activity.description || '');

  const members = data.members.filter((m) => m.active);
  const items = data.activity_items.filter((i) => i.activity_id === activity.id);
  const schedule = sortSchedule(data.activity_schedule.filter((r) => r.activity_id === activity.id));

  const [sTime, setSTime] = useState('');
  const [sDesc, setSDesc] = useState('');
  const [iTitle, setITitle] = useState('');
  const [iWho, setIWho] = useState('');
  const [iDeadline, setIDeadline] = useState('');
  const [iNeeded, setINeeded] = useState(1);

  return (
    <div className="admingrid two">
      <div className="admingrid">
        <div className="card">
          <div className="row wrap">
            <h3 className="grow">Gegevens</h3>
            {activity.event_id && <Pill>Clubagenda</Pill>}
            <select
              value={activity.status}
              onChange={(e) => act('activity_update', { id: activity.id, status: e.target.value })}
              style={{ width: 'auto' }}
            >
              {Object.entries(ACTIVITY_STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <label className="f">Naam</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="formrow wrap">
            <div style={{ flex: 1, minWidth: 150 }}>
              <label className="f">Datum</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div style={{ flex: 1, minWidth: 110 }}>
              <label className="f">Aanvang</label>
              <input type="text" value={time} onChange={(e) => setTime(e.target.value)} placeholder="bijv. 19:30" />
            </div>
          </div>
          <label className="f">Locatie</label>
          <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
          <label className="f">Omschrijving</label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Waar gaat het over, wat is het doel?" />
          <div className="formrow wrap">
            <button
              className="btn"
              disabled={!dirty}
              onClick={() => act('activity_update', { id: activity.id, title, activity_date: date || null, start_time: time, location, description: desc })}
            >
              Opslaan
            </button>
            <ConfirmButton
              className="btn danger"
              onConfirm={async () => {
                const r = await act('activity_delete', { id: activity.id });
                if (r) onDeleted();
              }}
            >
              Verwijderen
            </ConfirmButton>
          </div>
        </div>

        <div className="card">
          <h3>Reacties</h3>
          <Thread targetType="activity" targetId={activity.id} data={data} me="admin" isAssignee={false} act={act} />
        </div>
      </div>

      <div className="admingrid">
        <div className="card">
          <h3>Schema of tijdlijn</h3>
          <div className="muted small">
            Zet er een tijd bij (bijv. 19:30), dan worden de onderdelen op tijd gesorteerd. Zonder tijden blijft de volgorde van invoeren.
          </div>
          {schedule.length === 0 && <div className="muted small" style={{ marginTop: 8 }}>Nog niets ingevuld.</div>}
          {schedule.map((r) => <ScheduleRow key={r.id} r={r} act={act} />)}
          <div className="formrow wrap">
            <input type="text" style={{ width: 90 }} value={sTime} onChange={(e) => setSTime(e.target.value)} placeholder="Tijd" />
            <input type="text" style={{ flex: 1, minWidth: 140 }} value={sDesc} onChange={(e) => setSDesc(e.target.value)} placeholder="Wat gebeurt er?" />
            <button
              className="btn"
              disabled={!sDesc.trim()}
              onClick={async () => {
                const r = await act('schedule_add', { activity_id: activity.id, time_label: sTime, description: sDesc });
                if (r) { setSTime(''); setSDesc(''); }
              }}
            >
              Toevoegen
            </button>
          </div>
        </div>

        <div className="card">
          <h3>Checklist en taakverdeling</h3>
          <div className="muted small">
            Wijs een taak aan iemand toe, of vul bij &quot;personen nodig&quot; een aantal in. Leden kunnen zich dan zelf aanmelden met &quot;Ik help mee&quot; tot alle plekken vol zijn.
          </div>
          {items.length === 0 && <div className="muted small" style={{ marginTop: 8 }}>Nog geen taken.</div>}
          {items.map((i) => <ItemRow key={i.id} i={i} members={members} data={data} act={act} />)}
          <label className="f">Nieuwe taak</label>
          <input type="text" value={iTitle} onChange={(e) => setITitle(e.target.value)} placeholder="bijv. Bar bemannen" />
          <div className="formrow wrap">
            <select value={iWho} onChange={(e) => setIWho(e.target.value)} style={{ flex: 2, minWidth: 130 }}>
              <option value="">Nog niemand</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <input type="date" value={iDeadline} onChange={(e) => setIDeadline(e.target.value)} style={{ flex: 2, minWidth: 140 }} />
            <input type="number" min="1" max="50" value={iNeeded} onChange={(e) => setINeeded(e.target.value)} style={{ flex: 1, minWidth: 80 }} aria-label="Aantal personen nodig" title="Aantal personen nodig" />
          </div>
          <div className="small muted">De laatste is het aantal personen dat nodig is.</div>
          <div className="formrow">
            <button
              className="btn"
              disabled={!iTitle.trim()}
              onClick={async () => {
                const r = await act('activity_item_add', { activity_id: activity.id, title: iTitle, assignee_id: iWho || null, deadline: iDeadline || null, needed: Number(iNeeded) || 1 });
                if (r) { setITitle(''); setIWho(''); setIDeadline(''); setINeeded(1); }
              }}
            >
              Taak toevoegen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScheduleRow({ r, act }) {
  const [time, setTime] = useState(r.time_label);
  const [desc, setDesc] = useState(r.description);
  const dirty = time !== r.time_label || desc !== r.description;
  return (
    <div className="formrow wrap" style={{ alignItems: 'center' }}>
      <input type="text" style={{ width: 90 }} value={time} onChange={(e) => setTime(e.target.value)} placeholder="Tijd" />
      <input type="text" style={{ flex: 1, minWidth: 140 }} value={desc} onChange={(e) => setDesc(e.target.value)} />
      <button className="btn small" disabled={!dirty || !desc.trim()} onClick={() => act('schedule_update', { id: r.id, time_label: time, description: desc })}>Opslaan</button>
      <ConfirmButton onConfirm={() => act('schedule_delete', { id: r.id })}>verwijder</ConfirmButton>
    </div>
  );
}

function ItemRow({ i, members, data, act }) {
  const [title, setTitle] = useState(i.title);
  const vols = peopleIds(data, 'activity_item', i.id);
  const filled = (i.assignee_id ? 1 : 0) + vols.length;
  return (
    <div style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
      <div className="check">
        <input
          type="checkbox"
          checked={i.done}
          onChange={(e) => act('activity_item_toggle', { actorId: 'admin', id: i.id, done: e.target.checked })}
          aria-label="Afvinken"
        />
        <input type="text" className={i.done ? 'done' : ''} value={title} onChange={(e) => setTitle(e.target.value)} />
        {title !== i.title && <button className="btn small" disabled={!title.trim()} onClick={() => act('activity_item_update', { id: i.id, title })}>Opslaan</button>}
      </div>
      <div className="formrow wrap" style={{ marginLeft: 26 }}>
        <select value={i.assignee_id || ''} onChange={(e) => act('activity_item_update', { id: i.id, assignee_id: e.target.value || null })} style={{ flex: 2, minWidth: 130 }}>
          <option value="">Nog niemand</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="date" value={i.deadline || ''} onChange={(e) => act('activity_item_update', { id: i.id, deadline: e.target.value || null })} style={{ flex: 2, minWidth: 140 }} />
        <input
          type="number"
          min="1"
          max="50"
          defaultValue={i.needed}
          key={i.needed}
          style={{ flex: 1, minWidth: 80 }}
          title="Aantal personen nodig"
          aria-label="Aantal personen nodig"
          onBlur={(e) => Number(e.target.value) !== i.needed && act('activity_item_update', { id: i.id, needed: Number(e.target.value) })}
        />
        <ConfirmButton onConfirm={() => act('activity_item_delete', { id: i.id })}>verwijder</ConfirmButton>
      </div>
      <div style={{ marginLeft: 26 }}>
        <div className="small muted" style={{ margin: '4px 0' }}>Vrijwilligers ({filled} van {i.needed} plekken):</div>
        <PeoplePicker
          members={members}
          value={vols}
          exclude={i.assignee_id}
          onChange={(ids) => act('people_set', { targetType: 'activity_item', targetId: i.id, memberIds: ids })}
        />
        {isTaskLate(i) && <div className="small" style={{ color: 'var(--red)', fontWeight: 700, marginTop: 4 }}>Te laat</div>}
      </div>
    </div>
  );
}

/* ---------------- Herinneringen ---------------- */

function Reminders({ data, act }) {
  const rows = useMemo(
    () =>
      data.members
        .filter((m) => m.active)
        .map((m) => {
          const actions = openActionsFor(data, m.id);
          const tasks = openTasksFor(data, m.id);
          // Eén lijst met acties en taken, elk met een omschrijving, deadline en of het te laat is.
          const open = [
            ...actions.map((a) => ({ id: a.id, title: a.title, deadline: a.deadline, late: isLate(a) })),
            ...tasks.map((t) => ({
              id: t.id,
              title: `${t.title} (${data.activities.find((x) => x.id === t.activity_id)?.title ?? 'activiteit'})`,
              deadline: t.deadline,
              late: isTaskLate(t),
            })),
          ];
          open.sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));
          return { m, open, late: open.filter((o) => o.late) };
        })
        // Wie iets te laat heeft eerst, daarna wie het meest openstaan heeft.
        .sort((a, b) => b.late.length - a.late.length || b.open.length - a.open.length),
    [data]
  );
  const nm = nextMeeting(data.meetings);
  const url = siteUrl();

  function message(r) {
    const lines = r.open.map((a) => `• ${a.title}${a.deadline ? ` (deadline ${deadlineLabel(a.deadline)})` : ''}`);
    return (
      `Hoi ${r.m.name}, een herinnering van de spelersraad. Je hebt nog ${r.open.length} openstaand${r.open.length === 1 ? ' punt' : 'e punten'}:\n` +
      lines.join('\n') +
      `\n\nZet je de status even bij? Tik op je eigen gezicht: ${url}` +
      (nm ? `\nVolgende vergadering: ${fmtDate(nm.meeting_date)}.` : '')
    );
  }

  const noTasks = rows.filter((r) => r.open.length === 0);
  const withOpen = rows.filter((r) => r.open.length > 0);
  const notAnswered = nm
    ? data.members.filter((m) => m.active && !data.attendance.some((r) => r.meeting_id === nm.id && r.member_id === m.id))
    : [];
  const groupMsg =
    `Hoi allemaal! Check even je punten op de spelersraad-site: ${url}\n` +
    `Tik op je eigen gezicht, dan zie je direct wat voor jou openstaat.` +
    (nm ? `\nVolgende vergadering: ${fmtDate(nm.meeting_date)}. Laat ook even weten of je er bent.` : '');

  async function giveFirstTask(m) {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    await act('action_create', {
      title: 'Vertel wat je wilt dat de raad dit seizoen doet',
      description: 'Schrijf het als update bij dit punt. Eén zin is genoeg.',
      assignee_id: m.id,
      deadline: d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }),
    });
  }

  return (
    <div className="admingrid">
      <div className="card">
        <h3>Bericht aan iedereen</h3>
        <div className="small muted" style={{ margin: '0 0 8px' }}>Eén bericht voor de groepsapp met de link naar de site.</div>
        <div className="notes" style={{ marginBottom: 10 }}>{groupMsg}</div>
        <ShareRow text={groupMsg} waLabel="Open in WhatsApp" />
      </div>
      <div className="card">
        {noTasks.length === 0 ? (
          <div><b>Iedereen heeft een taak.</b></div>
        ) : (
          <>
            <h3 style={{ margin: 0 }}>Nog geen taak: {joinNames(noTasks.map((r) => r.m.name))}</h3>
            <div className="small muted" style={{ margin: '4px 0 8px' }}>
              Geef hen een actiepunt of een taak bij een activiteit, zodat iedereen iets te doen heeft. Of geef met één tik een kleine eerste taak.
            </div>
            {noTasks.map((r) => (
              <div className="row" key={r.m.id} style={{ padding: '4px 0' }}>
                <Avatar m={r.m} size={28} />
                <span className="grow">{r.m.name}</span>
                <button className="btn ghost small" onClick={() => giveFirstTask(r.m)}>Geef eerste taak</button>
              </div>
            ))}
          </>
        )}
      </div>
      {nm && notAnswered.length > 0 && (
        <div className="card">
          <h3>Nog niet doorgegeven of ze komen</h3>
          <div className="small" style={{ margin: '0 0 8px' }}>{joinNames(notAnswered.map((m) => m.name))}</div>
          <ShareRow text={attendText(notAnswered.map((m) => m.name), nm)} waLabel="Vraag het in WhatsApp" primary={false} />
        </div>
      )}
      <h2 className="admin-h2">Per persoon</h2>
      <div className="muted small" style={{ marginTop: -8 }}>
        Wie iets te laat heeft, staat bovenaan. Open het bericht in WhatsApp en kies zelf de ontvanger.
      </div>
      {withOpen.length === 0 && <div className="card empty">Niemand heeft iets openstaan.</div>}
      {withOpen.map((r) => (
        <div className={`card ${r.late.length ? 'mark-late' : ''}`} key={r.m.id}>
          <div className="row wrap">
            <Avatar m={r.m} size={36} />
            <div className="grow">
              <b>{r.m.name}</b>
              <div className="small muted">
                {r.open.length} open
                {r.late.length > 0 && <span style={{ color: 'var(--red)', fontWeight: 700 }}> · {r.late.length} te laat</span>}
              </div>
            </div>
            <ShareRow text={message(r)} />
          </div>
          {r.open.map((a) => (
            <div key={a.id} className="small" style={{ marginTop: 6 }}>
              • {a.title}
              {a.deadline && (
                <span className={a.late ? '' : 'muted'} style={a.late ? { color: 'var(--red)' } : null}>
                  {' '}· {a.late ? deadlineLabel(a.deadline) : `deadline ${deadlineLabel(a.deadline)}`}
                </span>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Leden ---------------- */

function seenLabel(ts) {
  if (!ts) return { text: 'Nog nooit geweest', cls: 'late', days: Infinity };
  const d = new Date(ts);
  const mins = Math.round((Date.now() - d) / 60000);
  const days = Math.floor((Date.now() - d) / 864e5);
  const when = d.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  let rel;
  if (mins < 2) rel = 'zojuist';
  else if (mins < 60) rel = `${mins} min geleden`;
  else if (days < 1) rel = `${Math.round(mins / 60)} uur geleden`;
  else if (days === 1) rel = 'gisteren';
  else rel = `${days} dagen geleden`;
  return { text: `${rel} (${when})`, cls: days >= 7 ? 'late' : days >= 3 ? 'bezig' : 'klaar', days };
}

function MembersAdmin({ data, act }) {
  const [name, setName] = useState('');
  const active = data.members.filter((m) => m.active);
  const stale = active.filter((m) => seenLabel(m.last_seen).days >= 7);
  return (
    <div className="admingrid">
      <div className="card">
        <h3>Wie gebruikt de omgeving?</h3>
        <div className="small muted">
          Een lid telt als &quot;gezien&quot; zodra die de app opent (hooguit 1x per half uur bijgehouden). Groen is deze week, oranje 3 tot 7 dagen geleden, rood een week of langer.
        </div>
        <div className="small" style={{ margin: '8px 0' }}>
          <b>{active.length - stale.length}</b> van {active.length} leden zijn de afgelopen week geweest.
        </div>
        {[...active].sort((a, b) => (a.last_seen || '').localeCompare(b.last_seen || '')).map((m) => {
          const l = seenLabel(m.last_seen);
          const invite = l.days >= 14;
          return (
            <div className="listrow" key={m.id}>
              <Avatar m={m} size={28} />
              <span className="grow"><b>{m.name}</b>{m.visit_count ? <span className="muted small" style={{ display: 'block' }}>{m.visit_count}× geopend</span> : null}</span>
              <span className={`pill ${l.cls}`}>{l.text}</span>
              {invite && (
                <div style={{ flexBasis: '100%', paddingLeft: 38 }}>
                  <ShareRow text={inviteText(m)} waLabel="Uitnodigen via WhatsApp" primary={false} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="muted small">
        Zonder pincode kiest iedereen zichzelf in de app. Leden kunnen hun eigen foto aanpassen (tik op je foto bovenin). Jij kunt hier ook een foto kiezen. Een lid op niet-actief zetten verbergt het lid in de lijst; de gegevens blijven bewaard.
      </div>
      {data.members.map((m) => <MemberRow key={m.id} m={m} act={act} />)}
      <div className="card">
        <h3>Lid toevoegen</h3>
        <div className="formrow">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Naam" />
          <button
            className="btn"
            disabled={!name.trim()}
            onClick={async () => {
              const r = await act('member_add', { name });
              if (r) setName('');
            }}
          >
            Toevoegen
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberRow({ m, act }) {
  const [name, setName] = useState(m.name);
  const [color, setColor] = useState(m.color);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const dirty = name !== m.name || color !== m.color;

  async function photo(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      const up = await uploadFile(f, 'photo', 'admin');
      await act('member_update', { id: m.id, photo_url: up.url });
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }

  return (
    <div className="card" style={m.active ? null : { opacity: 0.6 }}>
      <div className="row wrap">
        <Avatar m={{ ...m, name, color }} size={44} />
        <input type="text" aria-label={`Naam van ${m.name}`} style={{ flex: 1, minWidth: 120 }} value={name} onChange={(e) => setName(e.target.value)} />
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 44, height: 40, border: 0, background: 'none' }} title="Kleur van de initiaal" />
      </div>
      <div className="row wrap" style={{ marginTop: 10 }}>
        <button className="btn small" disabled={!dirty} onClick={() => act('member_update', { id: m.id, name, color })}>Opslaan</button>
        <label className={`btn ghost small filebtn ${busy ? 'disabled' : ''}`}>
          {busy ? 'Bezig…' : 'Foto kiezen'}
          <input type="file" accept="image/*" onChange={photo} hidden disabled={busy} />
        </label>
        {m.photo_url && <button className="linkbtn" onClick={() => act('member_update', { id: m.id, photo_url: '' })}>Foto verwijderen</button>}
        <button className="btn ghost small" onClick={() => act('member_update', { id: m.id, active: !m.active })}>
          {m.active ? 'Op niet-actief zetten' : 'Weer actief maken'}
        </button>
        {!m.active && (
          <ConfirmButton className="btn danger small" confirmLabel="Zeker verwijderen?" onConfirm={() => act('member_delete', { id: m.id })}>
            Lid verwijderen
          </ConfirmButton>
        )}
      </div>
      {!m.active && (
        <div className="small muted" style={{ marginTop: 6 }}>
          Verwijderen is definitief. Berichten blijven staan met de naam; actiepunten en taken komen bij &quot;niemand&quot;.
        </div>
      )}
      {err && <div className="err">{err}</div>}
    </div>
  );
}

/* ---------------- Instellingen ---------------- */

const DEFAULT_BRAND = '#1e3a8a';
const DEFAULT_CTA = '#f7931e';

// Eén clubkleur kiezen, met voorbeeldje en "Terug naar standaard".
function ColorSetting({ label, settingKey, current, fallback, act }) {
  const [color, setColor] = useState(current || fallback);
  return (
    <div style={{ marginTop: 12 }}>
      <label className="f" htmlFor={`c_${settingKey}`}>{label}</label>
      <div className="row wrap">
        <input id={`c_${settingKey}`} type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 64, height: 44 }} />
        <span className="small muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{color}</span>
        <button className="btn small" disabled={color === (current || fallback)} onClick={() => act('setting_set', { key: settingKey, value: color })}>Opslaan</button>
        {current && (
          <button className="linkbtn" onClick={() => { setColor(fallback); act('setting_set', { key: settingKey, value: '' }); }}>Terug naar standaard</button>
        )}
      </div>
    </div>
  );
}

function SettingsAdmin({ data, act }) {
  const s = data.settings || {};
  const [name, setName] = useState(s.club_name || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function logo(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      const up = await uploadFile(f, 'logo', 'admin');
      await act('setting_set', { key: 'logo_url', value: up.url });
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }

  return (
    <div className="admingrid two">
      <div className="admingrid">
        <div className="card">
          <h3>Clubnaam en logo</h3>
          <label className="f">Naam bovenin de app</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Spelersraad HHC'09" maxLength={60} />
          <div className="formrow">
            <button className="btn small" disabled={name === (s.club_name || '')} onClick={() => act('setting_set', { key: 'club_name', value: name })}>Opslaan</button>
          </div>
          <label className="f">Logo</label>
          <div className="row wrap">
            {s.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logo_url} alt="Logo" style={{ height: 56, borderRadius: 8, background: '#eee' }} />
            ) : (
              <span className="muted small">Nog geen logo.</span>
            )}
            <label className={`btn ghost small filebtn ${busy ? 'disabled' : ''}`}>
              {busy ? 'Bezig…' : 'Logo kiezen'}
              <input type="file" accept="image/*" onChange={logo} hidden disabled={busy} />
            </label>
            {s.logo_url && <button className="linkbtn" onClick={() => act('setting_set', { key: 'logo_url', value: '' })}>Logo verwijderen</button>}
          </div>
          {err && <div className="err">{err}</div>}
        </div>

        <div className="card">
          <h3>Clubkleuren</h3>
          <div className="muted small">De hoofdkleur gebruik je voor knoppen, keuzes en de actieve tab. De tweede kleur is voor de grote actieknoppen en tellers. De tekstkleur erop kiest de app zelf, zodat alles leesbaar blijft.</div>
          <ColorSetting label="Hoofdkleur" settingKey="brand_color" current={s.brand_color} fallback={DEFAULT_BRAND} act={act} />
          <ColorSetting label="Tweede kleur" settingKey="accent_color" current={s.accent_color} fallback={DEFAULT_CTA} act={act} />
        </div>
      </div>

      <Backups />
    </div>
  );
}

function Backups() {
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function load() {
    try {
      const r = await fetch('/api/admin/backups', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Laden mislukt');
      setList(j.backups);
    } catch (e) {
      setMsg(e.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function make() {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/admin/backups', { method: 'POST' });
      const j = await r.json().catch(() => ({}));
      setMsg(r.ok ? `Back-up gemaakt: ${j.name}` : j.error || 'Back-up mislukt');
    } catch {
      setMsg('Geen verbinding.');
    }
    setBusy(false);
    load();
  }

  async function download(name) {
    try {
      const r = await fetch(`/api/admin/backups?name=${encodeURIComponent(name)}`);
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Downloaden mislukt');
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <div className="card">
      <h3>Back-ups</h3>
      <div className="muted small">
        Elke zondagnacht wordt automatisch een kopie van alle gegevens bewaard (de laatste 12). Foto&apos;s en bijlagen staan los in de opslag. Je kunt hier ook zelf een back-up maken en downloaden als bestand.
      </div>
      <div className="formrow">
        <button className="btn" onClick={make} disabled={busy}>{busy ? 'Bezig…' : 'Back-up nu maken'}</button>
      </div>
      {msg && <div className="small" style={{ marginTop: 8 }}>{msg}</div>}
      {list && list.length === 0 && <div className="muted small" style={{ marginTop: 10 }}>Nog geen back-ups.</div>}
      {list && list.map((b) => (
        <div key={b.name} className="row" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
          <div className="grow">
            <div className="small">{b.name}</div>
            <div className="small muted">{b.created_at ? fmtTime(b.created_at) : ''} {b.size ? `· ${fmtSize(b.size)}` : ''}</div>
          </div>
          <button className="btn ghost small" onClick={() => download(b.name)}>Downloaden</button>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Logboek ---------------- */

function LogBook() {
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');

  async function load() {
    try {
      const r = await fetch('/api/admin/log', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Laden mislukt');
      setRows(j.log);
      setErr('');
    } catch (e) {
      setErr(e.message);
    }
  }
  useEffect(() => { load(); }, []);

  const shown = (rows || []).filter((r) => (r.actor + ' ' + r.action + ' ' + r.details).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="admingrid">
      <div className="muted small">Alles wat er in de omgeving wordt aangepast, door wie en wanneer. Alleen zichtbaar voor jou. Laatste 500 regels.</div>
      <div className="formrow" style={{ marginTop: 0 }}>
        <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek op naam of actie" />
        <button className="btn ghost" onClick={load}>Vernieuwen</button>
      </div>
      {err && <div className="err">{err}</div>}
      {!rows && !err && <div className="empty">Laden…</div>}
      {rows && (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th scope="col">Wanneer</th><th scope="col">Wie</th><th scope="col">Wat</th><th scope="col">Details</th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="logtime">{fmtTime(r.created_at)}</td>
                  <td>{r.actor}</td>
                  <td><b>{r.action}</b></td>
                  <td>{r.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <div className="empty">Niets gevonden.</div>}
        </div>
      )}
    </div>
  );
}
