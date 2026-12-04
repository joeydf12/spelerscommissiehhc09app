'use client';
import { useEffect, useRef, useState } from 'react';
import { useDialog } from '@/lib/a11y';
import { Icon, WelcomeArt } from '@/lib/icons';
import { uploadFile } from '@/lib/upload';
import {
  fmtDate,
  fmtShort,
  fmtTime,
  fmtSize,
  countdownLabel,
  deadlineLabel,
  isSoon,
  joinNames,
  meetingIcs,
  isLate,
  isTaskLate,
  isMineAction,
  isMineTask,
  peopleIds,
  sortSchedule,
  STATUS_LABEL,
  ACTIVITY_STATUS_LABEL,
  KIND_LABEL,
  RECURRENCE_PILL,
  ATTEND_BUTTON,
  EMOJIS,
} from '@/lib/format';

export function Avatar({ m, size = 40 }) {
  if (!m) {
    return <span className="avatar" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.max(12, size * 0.42) }}>?</span>;
  }
  if (m.photo_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="avatar" src={m.photo_url} alt={m.name} style={{ width: size, height: size }} />;
  }
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size, background: m.color, fontSize: Math.max(12, size * 0.42) }}>
      {m.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

// Tweestaps-bevestiging in de pagina zelf (geen systeemvenster): eerst "Zeker weten?", dan pas uitvoeren.
export function ConfirmButton({ children, onConfirm, className = 'linkbtn red', confirmLabel = 'Zeker weten?', ...rest }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={armed && !/\bred\b/.test(className) ? `${className} red` : className}
      aria-live="polite"
      {...rest}
      onClick={() => {
        if (armed) { setArmed(false); onConfirm(); }
        else setArmed(true);
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}

// Kopieer en WhatsApp-knop voor een kant-en-klaar bericht. Lukt kopiëren niet, dan verschijnt een tekstveld.
export function ShareRow({ text, waLabel = 'WhatsApp', primary = true }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setManual(true);
    }
  }
  return (
    <>
      <div className="row wrap" style={{ gap: 8 }}>
        <button className="btn ghost small" onClick={copy}>{copied ? 'Gekopieerd' : 'Kopieer'}</button>
        <a className={`btn small ${primary ? '' : 'ghost'}`} target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>{waLabel}</a>
      </div>
      {manual && (
        <div style={{ marginTop: 8 }}>
          <label className="f" style={{ marginTop: 0 }}>Kopiëren lukte niet. Selecteer de tekst en kopieer hem zelf:</label>
          <textarea readOnly value={text} onFocus={(e) => e.target.select()} style={{ minHeight: 120 }} />
          <button className="linkbtn" onClick={() => setManual(false)}>Sluiten</button>
        </div>
      )}
    </>
  );
}

export function Pill({ kind, children, title }) {
  return <span className={`pill ${kind || ''}`} title={title}>{children}</span>;
}

/* ---------- Bijlagen en reacties ---------- */

export function Attachments({ list }) {
  if (!list || list.length === 0) return null;
  return (
    <div className="atts">
      {list.map((a) =>
        a.mime.startsWith('image/') ? (
          <a key={a.id} href={a.url} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="thumb" src={a.url} alt={a.name} loading="lazy" />
          </a>
        ) : (
          <a key={a.id} className="filelink" href={a.url} target="_blank" rel="noreferrer">
            📄 {a.name || 'Bestand'} {a.size ? `(${fmtSize(a.size)})` : ''}
          </a>
        )
      )}
    </div>
  );
}

// Toont alleen de gegeven emoji's plus één knop "Reageer" die de keuze opent (minder ruis op elke kaart).
export function Reactions({ targetType, targetId, data, me, act }) {
  const [picking, setPicking] = useState(false);
  const list = data.reactions.filter((r) => r.target_type === targetType && r.target_id === targetId);
  const canReact = !!me && me !== 'admin';
  const names = (ids) => ids.map((id) => data.members.find((m) => m.id === id)?.name).filter(Boolean).join(', ');
  const buttons = EMOJIS.map((e) => {
    const ids = list.filter((r) => r.emoji === e).map((r) => r.member_id);
    if (ids.length === 0 && !(canReact && picking)) return null;
    return (
      <button
        key={e}
        className={`react ${ids.includes(me) ? 'on' : ''}`}
        aria-pressed={ids.includes(me)}
        aria-label={`${e}${ids.length ? `, ${ids.length} keer` : ''}`}
        disabled={!canReact}
        title={names(ids)}
        onClick={() => { act('reaction_toggle', { actorId: me, targetType, targetId, emoji: e }); setPicking(false); }}
      >
        {e}
        {ids.length > 0 && <span>{ids.length}</span>}
      </button>
    );
  });
  if (!canReact && list.length === 0) return null;
  return (
    <div className="reacts">
      {buttons}
      {canReact && (
        <button className="react add" aria-expanded={picking} onClick={() => setPicking(!picking)}>
          {picking ? 'Sluiten' : <><span aria-hidden="true">☺</span> Reageer</>}
        </button>
      )}
    </div>
  );
}

// Updates en reacties onder een agendapunt, actiepunt of activiteit
export function Thread({ targetType, targetId, data, me, isAssignee, act }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const list = data.comments.filter((c) => c.target_type === targetType && c.target_id === targetId);
  const byId = Object.fromEntries(data.members.map((m) => [m.id, m]));

  async function send() {
    if ((!text.trim() && !file) || busy) return;
    setBusy(true);
    setErr('');
    let attachments = [];
    if (file) {
      try {
        attachments = [await uploadFile(file, 'comment', me)];
      } catch (e) {
        setErr(e.message);
        setBusy(false);
        return;
      }
    }
    const r = await act('comment_add', { actorId: me, targetType, targetId, body: text, attachments });
    if (r) { setText(''); setFile(null); }
    setBusy(false);
  }

  return (
    <div className="thread">
      {list.length === 0 && <div className="muted small" style={{ marginBottom: 10 }}>Nog geen berichten.</div>}
      {list.map((c) => (
        <div className="msg" key={c.id}>
          <Avatar m={byId[c.author_id] || { name: c.author_name, color: '#475569' }} size={30} />
          <div className="bubble">
            <div className="who">
              {c.author_name}
              <Pill kind={c.kind}>{c.kind === 'update' ? 'Update' : 'Reactie'}</Pill>
              <span className="when">{fmtTime(c.created_at)}</span>
            </div>
            {c.body && <div className="body">{c.body}</div>}
            <Attachments list={data.attachments.filter((a) => a.target_type === 'comment' && a.target_id === c.id)} />
            <Reactions targetType="comment" targetId={c.id} data={data} me={me} act={act} />
            {(c.author_id === me || me === 'admin') && (
              <ConfirmButton className="linkbtn small" onConfirm={() => act('comment_delete', { actorId: me, id: c.id })}>
                verwijder
              </ConfirmButton>
            )}
          </div>
        </div>
      ))}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={isAssignee ? 'Plaats een update over dit punt…' : 'Schrijf een reactie…'}
      />
      <div className="formrow wrap" style={{ alignItems: 'center' }}>
        <label className="btn ghost small filebtn">
          📷 Foto of pdf
          <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} hidden />
        </label>
        {file && (
          <span className="small muted">
            {file.name.slice(0, 28)}{' '}
            <button className="linkbtn small" onClick={() => setFile(null)}>weg</button>
          </span>
        )}
        <span className="grow" />
        <button className="btn small" onClick={send} disabled={busy || (!text.trim() && !file)}>
          {busy ? 'Bezig…' : isAssignee ? 'Update plaatsen' : 'Reactie plaatsen'}
        </button>
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  );
}

/* ---------- Actiepunten ---------- */

export function Subtasks({ a, data, me, act, canEdit }) {
  const [title, setTitle] = useState('');
  const list = data.subtasks.filter((s) => s.action_id === a.id);
  async function add() {
    if (!title.trim()) return;
    const r = await act('subtask_add', { actorId: me, actionId: a.id, title });
    if (r) setTitle('');
  }
  return (
    <div style={{ marginTop: 10 }}>
      <b>Stappen</b>
      {list.length === 0 && <div className="muted small">Nog geen stappen.</div>}
      {list.map((st) => (
        <div key={st.id} className="check" style={{ padding: '6px 0' }}>
          <input
            type="checkbox"
            checked={st.done}
            disabled={!canEdit}
            onChange={(e) => act('subtask_toggle', { actorId: me, id: st.id, done: e.target.checked })}
            aria-label={`Stap ${st.title}`}
          />
          <span className={`grow ${st.done ? 'done' : ''}`}>{st.title}</span>
          {canEdit && (
            <button className="linkbtn small" onClick={() => act('subtask_delete', { actorId: me, id: st.id })}>weg</button>
          )}
        </div>
      ))}
      {canEdit && (
        <div className="formrow">
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nieuwe stap" onKeyDown={(e) => e.key === 'Enter' && add()} />
          <button className="btn small" onClick={add} disabled={!title.trim()}>Toevoegen</button>
        </div>
      )}
    </div>
  );
}

// Lange tekst ingekort tot een paar regels, met "Lees meer".
function LongText({ text }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 220 || text.split('\n').length > 4;
  return (
    <div style={{ marginTop: 8 }}>
      <div className={`small ${long && !open ? 'clamp' : ''}`} style={{ whiteSpace: 'pre-wrap' }}>{text}</div>
      {long && (
        <button className="linkbtn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Minder tonen' : 'Lees meer'}
        </button>
      )}
    </div>
  );
}

// detail: op de detailpagina meteen met stappen en berichten open.
export function ActionCard({ a, data, me, act, showAssignee = true, detail = false }) {
  const [open, setOpen] = useState(detail);
  const owner = data.members.find((m) => m.id === a.assignee_id);
  const mates = peopleIds(data, 'action', a.id).map((id) => data.members.find((m) => m.id === id)).filter(Boolean);
  const canEdit = me === 'admin' || isMineAction(data, a, me);
  const isMine = isMineAction(data, a, me);
  const count = data.comments.filter((c) => c.target_type === 'action' && c.target_id === a.id).length;
  const subs = data.subtasks.filter((s) => s.action_id === a.id);
  const decision = a.decision_id ? data.decisions.find((d) => d.id === a.decision_id) : null;
  const late = isLate(a);

  const [askWait, setAskWait] = useState(false);
  const [waitText, setWaitText] = useState(a.waiting_on || '');
  function setStatus(st) {
    if (st === 'wacht') {
      setWaitText(a.waiting_on || '');
      setAskWait(true);
    } else {
      setAskWait(false);
      // prev wordt gebruikt voor "Ongedaan maken" in de melding.
      act('action_status', { actorId: me, actionId: a.id, status: st, prev: a.status });
    }
  }
  async function saveWait() {
    const r = await act('action_status', { actorId: me, actionId: a.id, status: 'wacht', waiting_on: waitText });
    if (r) setAskWait(false);
  }

  const soon = a.status !== 'klaar' && isSoon(a.deadline);
  return (
    <div id={`act-${a.id}`} className={`card ${late ? 'mark-late' : soon ? 'mark-soon' : ''}`}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        {showAssignee && <Avatar m={owner} size={36} />}
        <div className="grow">
          <h3 className={a.status === 'klaar' ? 'done' : ''}>{a.title}</h3>
          <div className="row wrap small muted">
            {showAssignee && (
              <span>
                {owner ? owner.name : 'Niemand toegewezen'}
                {mates.length > 0 && ` + ${mates.map((m) => m.name).join(', ')}`}
              </span>
            )}
            {/* Zonder avatar: bij je eigen punt de anderen tonen, bij andermans punt alleen wie er nog meer bij helpt. */}
            {!showAssignee && (() => {
              const others = isMine
                ? [owner && owner.id !== me ? owner : null, ...mates.filter((m) => m.id !== me)].filter(Boolean)
                : mates;
              return others.length > 0 ? <span>Samen met {others.map((m) => m.name).join(', ')}</span> : null;
            })()}
            <Pill kind={a.status}>{STATUS_LABEL[a.status]}</Pill>
            {a.status === 'wacht' && a.waiting_on && <Pill kind="wacht">Wacht op: {a.waiting_on}</Pill>}
            {a.priority === 'hoog' && <Pill kind="late">Hoge prioriteit</Pill>}
            {a.priority === 'laag' && <Pill>Lage prioriteit</Pill>}
            {a.deadline && a.status !== 'klaar' && (
              <Pill kind={late ? 'late' : soon ? 'bezig' : ''} title={fmtDate(a.deadline)}>
                {late ? `Te laat: ${deadlineLabel(a.deadline).replace(' te laat', '')}` : `Deadline ${deadlineLabel(a.deadline)}`}
              </Pill>
            )}
            {a.recurrence !== 'geen' && <Pill>{RECURRENCE_PILL[a.recurrence]}</Pill>}
            {subs.length > 0 && <Pill>{subs.filter((s) => s.done).length}/{subs.length} stappen</Pill>}
          </div>
        </div>
      </div>
      {decision && <div className="small muted" style={{ marginTop: 6 }}>Voortkomend uit besluit: “{decision.text}”</div>}
      {a.description && <LongText text={a.description} />}

      {canEdit && (
        <div className="statusbtns">
          {['open', 'bezig', 'wacht', 'klaar'].map((st) => (
            <button key={st} className={a.status === st ? 'on' : ''} aria-pressed={a.status === st} onClick={() => setStatus(st)}>
              {STATUS_LABEL[st]}
            </button>
          ))}
        </div>
      )}

      {askWait && canEdit && (
        <div className="formrow">
          <input
            type="text"
            autoFocus
            aria-label="Waar wacht je op?"
            placeholder="Waar wacht je op? (niet verplicht)"
            value={waitText}
            onChange={(e) => setWaitText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && saveWait()}
          />
          <button className="btn small" onClick={saveWait}>Opslaan</button>
        </div>
      )}

      <Reactions targetType="action" targetId={a.id} data={data} me={me} act={act} />

      {!detail && (
        <button className="linkbtn" onClick={() => setOpen(!open)}>
          {open ? 'Verberg stappen en berichten' : `Stappen, updates en reacties (${count})`}
        </button>
      )}
      {open && (
        <>
          <Subtasks a={a} data={data} me={me} act={act} canEdit={canEdit} />
          <Thread targetType="action" targetId={a.id} data={data} me={me} isAssignee={isMine} act={act} />
        </>
      )}
    </div>
  );
}

/* ---------- Agenda ---------- */

// showNotes: na een afgeronde vergadering ook de notities van de voorzitter tonen.
export function AgendaCard({ item, data, me, act, showNotes = false }) {
  const [open, setOpen] = useState(false);
  const count = data.comments.filter((c) => c.target_type === 'agenda' && c.target_id === item.id).length;
  return (
    <div className="card">
      <h3>{item.title}</h3>
      <div className="row wrap small muted">
        <Pill kind={item.kind === 'besluit' ? 'bezig' : item.kind === 'rondvraag' ? 'update' : ''}>{KIND_LABEL[item.kind]}</Pill>
        {item.duration_min && <Pill>⏱ {item.duration_min} min</Pill>}
        {item.carried_count > 0 && <Pill kind="wacht">Doorgeschoven{item.carried_count > 1 ? ` (${item.carried_count}×)` : ''}</Pill>}
        <span>Aangedragen door {item.created_by_name || 'onbekend'}</span>
      </div>
      {item.description && <div className="small" style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{item.description}</div>}
      {showNotes && (item.notes || '').trim() && (
        <div className="agendanotes"><b className="small">Notities</b><br />{item.notes}</div>
      )}
      <Reactions targetType="agenda" targetId={item.id} data={data} me={me} act={act} />
      <div className="row wrap" style={{ gap: 4 }}>
        <button className="linkbtn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Verberg reacties' : `Reacties (${count})`}
        </button>
        {item.created_by === me && !item.discussed && (
          <ConfirmButton className="linkbtn" confirmLabel="Zeker intrekken?" onConfirm={() => act('agenda_withdraw', { actorId: me, id: item.id })}>
            Intrekken
          </ConfirmButton>
        )}
      </div>
      {open && <Thread targetType="agenda" targetId={item.id} data={data} me={me} isAssignee={false} act={act} />}
    </div>
  );
}

// Download een agenda-bestand zodat de vergadering in de agenda van de telefoon komt.
export function CalendarButton({ meeting, clubName }) {
  function download() {
    const blob = new Blob([meetingIcs(meeting, clubName, window.location.origin)], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spelersraad-${meeting.meeting_date}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button className="btn cta block" onClick={download}><Icon name="calendarPlus" />Zet in je agenda</button>;
}

export function MeetingCard({ meeting, agenda, clubName }) {
  if (!meeting) {
    return (
      <div className="card meetingcard">
        <div className="mhead">
          <span className="mtile"><Icon name="calendarPlus" /></span>
          <div className="grow">
            <div className="mlabel">Volgende vergadering</div>
            <div className="big">Nog niet gepland</div>
            <div className="small">De voorzitter plant de datum zodra die bekend is.</div>
          </div>
        </div>
      </div>
    );
  }
  const total = (agenda || []).reduce((n, a) => n + (a.duration_min || 0), 0);
  return (
    <div className="card meetingcard">
      <div className="mhead">
        <span className="mtile"><Icon name="calendarPlus" /></span>
        <div className="grow">
          <div className="mlabel">Volgende vergadering</div>
          <div className="big">{fmtDate(meeting.meeting_date)}</div>
          <div className="mtitle">{meeting.title}</div>
          <div className="small">
            {countdownLabel(meeting.meeting_date)}
            {total > 0 && ` · agenda ca. ${total} min`}
          </div>
        </div>
      </div>
      {clubName && <CalendarButton meeting={meeting} clubName={clubName} />}
    </div>
  );
}

// Aanwezig, misschien of afwezig doorgeven voor een vergadering.
export function AttendanceBar({ meeting, data, me, act }) {
  if (!meeting) return null;
  const rows = data.attendance.filter((r) => r.meeting_id === meeting.id);
  const mine = rows.find((r) => r.member_id === me)?.status;
  const active = data.members.filter((m) => m.active);
  const who = (st) => active.filter((m) => rows.some((r) => r.member_id === m.id && r.status === st));
  const coming = who('komt');
  const open = active.length - rows.filter((r) => active.some((m) => m.id === r.member_id)).length;
  return (
    <div className="card attend">
      <span className="attend-q" role="heading" aria-level="2">Kom je?</span>
      <div className="statusbtns">
        {Object.entries(ATTEND_BUTTON).map(([k, l]) => (
          <button key={k} className={mine === k ? 'on' : ''} aria-pressed={mine === k} onClick={() => act('attendance_set', { actorId: me, meetingId: meeting.id, status: k })}>
            {mine === k && <Icon name="check" />}
            {l}
          </button>
        ))}
      </div>
      {coming.length > 0 && (
        <div className="row wrap small" style={{ marginTop: 10, gap: 6 }}>
          <span className="faces-mini" aria-hidden="true">
            {coming.slice(0, 6).map((m) => <Avatar key={m.id} m={m} size={24} />)}
          </span>
          <span className="cap">{joinNames(coming.map((m) => (m.id === me ? 'jij' : m.name)))} {coming.length === 1 ? 'komt' : 'komen'}</span>
        </div>
      )}
      <div className="small muted" style={{ marginTop: 6 }}>
        {who('misschien').length} misschien · {who('komt_niet').length} {who('komt_niet').length === 1 ? 'kan' : 'kunnen'} niet · {open} nog niet doorgegeven
      </div>
    </div>
  );
}

/* ---------- Activiteiten ---------- */

// Een activiteit met schema/tijdlijn, checklist (per taak een of meer personen) en reacties.
// detail: op de detailpagina zonder kop en meteen uitgeklapt.
export function ActivityCard({ activity, data, me, act, detail = false }) {
  const [open, setOpen] = useState(detail);
  const items = data.activity_items.filter((i) => i.activity_id === activity.id);
  const schedule = sortSchedule(data.activity_schedule.filter((r) => r.activity_id === activity.id));
  const done = items.filter((i) => i.done).length;
  const mine = items.filter((i) => !i.done && isMineTask(data, i, me)).length;
  const count = data.comments.filter((c) => c.target_type === 'activity' && c.target_id === activity.id).length;
  const byId = Object.fromEntries(data.members.map((m) => [m.id, m]));
  const isMember = !!me && me !== 'admin';
  // Taken met nog vrije plekken waar dit lid nog niet bij zit.
  const openSpots = items
    .filter((i) => !i.done && !isMineTask(data, i, me))
    .map((i) => ({ i, free: i.needed - ((i.assignee_id ? 1 : 0) + peopleIds(data, 'activity_item', i.id).length) }))
    .filter((x) => x.free > 0);

  return (
    <div className="card">
      {!detail && (<>
      <div className="row wrap">
        <h3 className="grow" style={{ margin: 0 }}>{activity.title}</h3>
        <Pill kind={activity.status === 'afgerond' ? 'klaar' : activity.status === 'idee' ? '' : 'open'}>
          {ACTIVITY_STATUS_LABEL[activity.status]}
        </Pill>
      </div>
      <div className="small muted" style={{ marginTop: 4 }}>
        {activity.activity_date ? (
          <span className="cap">{fmtDate(activity.activity_date)}</span>
        ) : (
          'Datum nog niet bekend'
        )}
        {activity.start_time && ` · ${activity.start_time}`}
        {activity.location && ` · ${activity.location}`}
        {activity.activity_date && activity.status !== 'afgerond' && ` · ${countdownLabel(activity.activity_date)}`}
      </div>
      {items.length > 0 && (
        <div className="progress" aria-hidden="true"><span style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></div>
      )}
      <div className="row wrap small" style={{ marginTop: 8 }}>
        <Pill kind={items.length > 0 && done === items.length ? 'klaar' : ''}>
          {items.length === 0 ? 'Nog geen taken' : `${done} van ${items.length} taken klaar`}
        </Pill>
        {mine > 0 && <Pill kind="bezig">{mine === 1 ? 'Jij hebt 1 taak' : `Jij hebt ${mine} taken`}</Pill>}
        {activity.event_id && <Pill title="Staat ook in de clubagenda">Clubagenda</Pill>}
      </div>

      {isMember && !open && activity.status !== 'afgerond' && openSpots.length > 0 && (
        <div className="helpwanted">
          <b>Hulp gevraagd</b>
          {openSpots.slice(0, 3).map(({ i, free }) => (
            <div className="row" key={i.id}>
              <span className="grow small">{i.title} <span className="muted">· {free === 1 ? 'nog 1 plek' : `nog ${free} plekken`}</span></span>
              <button className="btn ghost small" onClick={() => act('activity_item_join', { actorId: me, id: i.id, join: true })}>Ik help mee</button>
            </div>
          ))}
        </div>
      )}

      <Reactions targetType="activity" targetId={activity.id} data={data} me={me} act={act} />

      <div>
        <button className="linkbtn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Verberg details' : 'Bekijk schema, taken en reacties'}
        </button>
      </div>
      </>)}

      {open && (
        <>
          {!detail && activity.description && (
            <div className="small" style={{ whiteSpace: 'pre-wrap', marginBottom: 12 }}>{activity.description}</div>
          )}

          <h4 className="sub">Schema</h4>
          {schedule.length === 0 && <div className="muted small" style={{ margin: '4px 0 12px' }}>Het schema is nog niet ingevuld.</div>}
          {schedule.length > 0 && (
            <ul style={{ listStyle: 'none', margin: '6px 0 14px', padding: 0 }}>
              {schedule.map((r) => (
                <li key={r.id} className="row" style={{ alignItems: 'flex-start', padding: '5px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ minWidth: 62, fontWeight: 700, color: 'var(--accent)' }}>{r.time_label || '·'}</span>
                  <span className="grow">{r.description}</span>
                </li>
              ))}
            </ul>
          )}

          <h4 className="sub">Taken</h4>
          {items.length === 0 && <div className="muted small" style={{ margin: '4px 0 8px' }}>Er zijn nog geen taken.</div>}
          {items.map((i) => {
            const owner = byId[i.assignee_id];
            const vols = peopleIds(data, 'activity_item', i.id).map((id) => byId[id]).filter(Boolean);
            const filled = (owner ? 1 : 0) + vols.length;
            const iAmIn = isMineTask(data, i, me);
            const can = me === 'admin' || iAmIn;
            const full = filled >= i.needed;
            return (
              <div key={i.id} className="check" style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                <input
                  type="checkbox"
                  checked={i.done}
                  disabled={!can}
                  onChange={(e) => act('activity_item_toggle', { actorId: me, id: i.id, done: e.target.checked })}
                  aria-label={`Taak ${i.title} afvinken`}
                />
                <div className="grow">
                  <div className={i.done ? 'done' : ''}>{i.title}</div>
                  <div className="row wrap small muted">
                    {owner && <span className="row" style={{ gap: 6 }}><Avatar m={owner} size={20} />{owner.name}</span>}
                    {vols.map((v) => (
                      <span key={v.id} className="row" style={{ gap: 6 }}><Avatar m={v} size={20} />{v.name}</span>
                    ))}
                    {filled === 0 && <span>Nog niemand</span>}
                    {i.needed > 1 && <Pill kind={full ? 'klaar' : 'wacht'}>{filled} van {i.needed} plekken</Pill>}
                    {i.deadline && (
                      <Pill kind={isTaskLate(i) ? 'late' : ''}>
                        {isTaskLate(i) ? 'Te laat · ' : 'Voor '}
                        {fmtShort(i.deadline)}
                      </Pill>
                    )}
                  </div>
                  {isMember && !i.done && !iAmIn && !full && (
                    <button className="btn ghost small" style={{ marginTop: 6 }} onClick={() => act('activity_item_join', { actorId: me, id: i.id, join: true })}>
                      Ik help mee
                    </button>
                  )}
                  {isMember && vols.some((v) => v.id === me) && (
                    <button className="linkbtn small" onClick={() => act('activity_item_join', { actorId: me, id: i.id, join: false })}>
                      Toch niet meedoen
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <h4 className="sub">Reacties ({count})</h4>
          <Thread targetType="activity" targetId={activity.id} data={data} me={me} isAssignee={false} act={act} />
        </>
      )}
    </div>
  );
}

/* ---------- Pop-ups ---------- */

export function PinModal({ onClose, onSuccess }) {
  const dlg = useRef(null);
  useDialog(dlg, onClose);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  // Op een aanraakscherm geen systeemtoetsenbord, dan gebruik je de eigen cijfertoetsen.
  const [touch, setTouch] = useState(false);
  useEffect(() => { setTouch(window.matchMedia?.('(pointer: coarse)').matches || false); }, []);

  async function submit(e) {
    e.preventDefault();
    if (!pin || busy) return;
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setErr(j.error || 'Inloggen mislukt');
      else onSuccess();
    } catch {
      setErr('Geen verbinding. Probeer het opnieuw.');
    }
    setBusy(false);
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" ref={dlg} role="dialog" aria-modal="true" aria-labelledby="t_pin" onClick={(e) => e.stopPropagation()} onSubmit={submit} style={{ textAlign: 'center' }}>
        <div className="pinhead"><Icon name="lock" /><h3 id="t_pin">Beheerder</h3></div>
        <div className="muted" style={{ marginTop: 6 }}>Voer de pincode in om beheer te openen.</div>
        <label className="sr-only" htmlFor="pin_in">Pincode</label>
        {/* Het veld toont de cijfers als stippen. Op de telefoon tik je op de toetsen hieronder, met een toetsenbord kun je ook typen. */}
        <input
          id="pin_in"
          className="pinfield"
          type="password"
          inputMode={touch ? 'none' : 'numeric'}
          autoComplete="off"
          autoFocus={!touch}
          maxLength={12}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
        {err && <div className="err">{err}</div>}
        <div className="formrow" style={{ marginTop: 14 }}>
          <button type="button" className="btn ghost grow" onClick={onClose}>Annuleren</button>
          <button className="btn grow" disabled={busy || !pin}>{busy ? 'Bezig…' : 'Inloggen'}</button>
        </div>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button type="button" key={d} onClick={() => setPin((p) => (p + d).slice(0, 12))}>{d}</button>
          ))}
          <span aria-hidden="true" />
          <button type="button" onClick={() => setPin((p) => (p + '0').slice(0, 12))}>0</button>
          <button type="button" aria-label="Laatste cijfer wissen" onClick={() => setPin((p) => p.slice(0, -1))}><Icon name="backspace" /></button>
        </div>
      </form>
    </div>
  );
}

// Uitleg bij de eerste keer aanmelden (en via het vraagteken te openen).
export function WelcomeModal({ name, clubName, onClose }) {
  const dlg = useRef(null);
  useDialog(dlg, onClose);
  const steps = [
    ['🏠', 'Home', 'Je ziet direct wat er voor jou openstaat, de volgende vergadering en wat er nieuw is sinds je laatste bezoek.'],
    ['✅', 'Acties', 'Zet je actiepunt op Open, Bezig, Wacht of Klaar en plaats updates, stappen en foto’s. Iedereen kan reageren, je ziet altijd wie wat schrijft.'],
    ['🎉', 'Activiteiten', 'Bekijk het schema en de taken. Zie je een taak waar nog plek is? Tik op “Ik help mee”.'],
    ['📋', 'Agenda', 'Bekijk wanneer de vergaderingen en activiteiten zijn, en draag zelf een punt of rondvraag aan. Wat niet besproken wordt, schuift door.'],
    ['👀', 'Wist u dat', 'Hier kan iedereen altijd een wist-u-dat plaatsen. Geef er een duimpje of lach aan.'],
    ['🔍', 'Zoeken', 'Met het vergrootglas bovenin zoek je in alles wat ooit is besproken.'],
    ['👤', 'Jouw foto', 'Tik bovenin op je eigen foto om hem te veranderen, deze uitleg terug te zien of een ander gezicht te kiezen.'],
  ];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal welcome" ref={dlg} role="dialog" aria-modal="true" aria-labelledby="t_wel" style={{ maxWidth: 400, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <button className="xbtn" onClick={onClose} aria-label="Sluiten"><Icon name="close" /></button>
        <WelcomeArt />
        <h3 id="t_wel">Welkom bij de Spelersraad!</h3>
        <p className="lead">
          Fijn dat je er bent, {name}. Alles van {/spelersraad/i.test(clubName) ? clubName : `de spelersraad van ${clubName}`} staat hier op één plek.
        </p>
        <ul className="checklist">
          <li><Icon name="checkCircle" />Zie direct wat er voor jou openstaat</li>
          <li><Icon name="checkCircle" />Bekijk de volgende vergadering en de agenda</li>
          <li><Icon name="checkCircle" />Draag zelf punten aan voor de agenda</li>
        </ul>
        <details className="more">
          <summary>Meer uitleg <Icon name="arrow" size={18} /></summary>
          {steps.map(([icon, title, text]) => (
            <div key={title} className="row" style={{ alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
              <span aria-hidden="true" style={{ fontSize: 22, width: 30 }}>{icon}</span>
              <div className="grow">
                <b>{title}</b>
                <div className="small">{text}</div>
              </div>
            </div>
          ))}
          <div className="small muted" style={{ marginTop: 10 }}>
            Je hoeft nooit een wachtwoord in te voeren. Op een andere telefoon tik je gewoon weer op je eigen gezicht.
          </div>
        </details>
        <div className="formrow" style={{ marginTop: 14 }}>
          <button className="btn cta grow" onClick={onClose}>Aan de slag</button>
        </div>
      </div>
    </div>
  );
}
