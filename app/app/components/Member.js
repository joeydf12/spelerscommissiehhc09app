'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, ActionCard, Attachments, ConfirmButton, Pill, Reactions } from './ui';
import { uploadFile } from '@/lib/upload';
import { useDialog } from '@/lib/a11y';
import { Icon } from '@/lib/icons';
import {
  fmtDate,
  fmtTime,
  isMineAction,
  isMineTask,
  sortActions,
  timeGroup,
  TIME_GROUP_LABEL,
  KIND_LABEL,
  ATTEND_LABEL,
} from '@/lib/format';

/* ---------- Nieuw sinds je laatste bezoek ---------- */

export function computeNew(data, me, since) {
  if (!since) return [];
  const after = (ts) => !!ts && new Date(ts) > new Date(since);
  const out = [];
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const meetings = data.meetings.filter((m) => after(m.created_at));
  if (meetings.length) out.push({ key: 'm', tab: 'agenda', text: plural(meetings.length, 'nieuwe vergadering gepland', 'nieuwe vergaderingen gepland') });

  const notes = data.meetings.filter((m) => m.status === 'afgerond' && after(m.updated_at));
  if (notes.length) out.push({ key: 'n', tab: 'archief', text: plural(notes.length, 'vergadering met nieuwe notulen', 'vergaderingen met nieuwe notulen') });

  const agenda = data.agenda.filter((a) => after(a.created_at) && a.created_by !== me);
  if (agenda.length) out.push({ key: 'a', tab: 'agenda', text: plural(agenda.length, 'nieuw agendapunt', 'nieuwe agendapunten') });

  const myActs = data.actions.filter((a) => after(a.created_at) && isMineAction(data, a, me));
  if (myActs.length) out.push({ key: 'ma', tab: 'acties', text: plural(myActs.length, 'nieuw actiepunt voor jou', 'nieuwe actiepunten voor jou') });

  const onMine = data.comments.filter((c) => {
    if (!after(c.created_at) || c.author_id === me || c.target_type !== 'action') return false;
    const a = data.actions.find((x) => x.id === c.target_id);
    return a && isMineAction(data, a, me);
  });
  if (onMine.length) out.push({ key: 'c', tab: 'acties', text: plural(onMine.length, 'nieuw bericht bij jouw actiepunten', 'nieuwe berichten bij jouw actiepunten') });

  const acts = data.activities.filter((a) => after(a.created_at));
  if (acts.length) out.push({ key: 'ac', tab: 'activiteiten', text: plural(acts.length, 'nieuwe activiteit', 'nieuwe activiteiten') });

  const tasks = data.activity_items.filter((t) => after(t.created_at) && isMineTask(data, t, me));
  if (tasks.length) out.push({ key: 't', tab: 'activiteiten', text: plural(tasks.length, 'nieuwe taak voor jou bij een activiteit', 'nieuwe taken voor jou bij activiteiten') });

  const wist = data.wist.filter((w) => after(w.created_at) && w.author_id !== me);
  if (wist.length) out.push({ key: 'w', tab: 'wist', text: plural(wist.length, 'nieuwe wist-u-dat', 'nieuwe wist-u-datjes') });

  return out;
}

export function NewSince({ items, onGo, onRead }) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <div className="card listcard">
      <button className="lrow" style={{ borderTop: 0, minHeight: 64 }} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="star" className="orange" />
        <span className="grow" style={{ fontWeight: 700, fontSize: 17 }}>Nieuw sinds je laatste bezoek</span>
        <span className="badge">{items.length}</span>
        <Icon name="chevron" className="chev" />
      </button>
      {open && (
        <>
          {items.map((i) => (
            <button key={i.key} className="lrow" onClick={() => onGo(i.tab)}>
              <Icon name="dot" className="bullet" />
              <span className="grow">{i.text}</span>
              <Icon name="chevron" className="chev" />
            </button>
          ))}
          <div style={{ padding: '8px 18px 12px' }}>
            <button className="btn ghost small" onClick={onRead}>Alles gelezen</button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Installeren als app ---------- */

export function InstallHint() {
  const [evt, setEvt] = useState(null);
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    let dismissed = false;
    try { dismissed = localStorage.getItem('sr_install_dismissed') === '1'; } catch {}
    if (standalone || dismissed) return undefined;
    setShow(true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const h = (e) => { e.preventDefault(); setEvt(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  if (!show) return null;
  function close() {
    setShow(false);
    try { localStorage.setItem('sr_install_dismissed', '1'); } catch {}
  }
  return (
    <div className="card tipcard">
      <Icon name="bulb" />
      <div className="grow">
        <div><b>Tip:</b> zet de app op je beginscherm voor snelle toegang!</div>
        <div className="small muted" style={{ margin: '4px 0 8px' }}>
          {ios
            ? 'Tik onderin op het deelicoon en kies “Zet op beginscherm”.'
            : evt
            ? 'Dan heb je een eigen icoon en opent hij schermvullend.'
            : 'Open het browsermenu en kies “Toevoegen aan startscherm”.'}
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          {evt && (
            <button
              className="btn small"
              onClick={async () => {
                evt.prompt();
                await evt.userChoice.catch(() => {});
                close();
              }}
            >
              Installeren
            </button>
          )}
          <button className="btn ghost small" onClick={close}>Niet meer tonen</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Eigen foto ---------- */

export function PhotoModal({ member, me, act, onClose }) {
  const dlg = useRef(null);
  useDialog(dlg, onClose);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function pick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    setErr('');
    try {
      const up = await uploadFile(f, 'photo', me);
      const r = await act('member_photo_set', { actorId: me, url: up.url });
      if (r) onClose();
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }

  return (
    <div className="overlay sheet" onClick={onClose}>
      <div className="modal" ref={dlg} role="dialog" aria-modal="true" aria-labelledby="t_foto" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
        <div className="photobig">
          <Avatar m={member} size={150} />
          <span className="cambadge" aria-hidden="true"><Icon name="camera" /></span>
        </div>
        <h3 id="t_foto">Jouw foto</h3>
        <div className="small muted" style={{ marginBottom: 14 }}>Je foto wordt automatisch verkleind. Een vierkante foto werkt het best.</div>
        <div className="stack">
          <label className={`btn ${busy ? 'disabled' : ''}`}>
            <Icon name="camera" />
            {busy ? 'Bezig…' : 'Foto kiezen of maken'}
            <input type="file" accept="image/*" onChange={pick} hidden disabled={busy} />
          </label>
          {member.photo_url && (
            <ConfirmButton
              className="btn danger"
              confirmLabel="Zeker verwijderen?"
              onConfirm={async () => { if (await act('member_photo_set', { actorId: me, url: '' })) onClose(); }}
            >
              <Icon name="trash" />Foto verwijderen
            </ConfirmButton>
          )}
          {err && <div className="err">{err}</div>}
          <button className="btn ghost" onClick={onClose}>Sluiten</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Agenda ---------- */

export function AddAgenda({ me, act, presetKind = 'bespreken', label = '+ Punt aandragen', ghost = false }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [kind, setKind] = useState(presetKind);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!title.trim() || busy) return;
    setBusy(true);
    const r = await act('agenda_add', { actorId: me, title, description: desc, kind });
    if (r) { setTitle(''); setDesc(''); setKind(presetKind); setOpen(false); }
    setBusy(false);
  }

  if (!open) return <button className={`btn ${ghost ? 'ghost' : ''}`} onClick={() => setOpen(true)}>{label}</button>;
  return (
    <div className="card">
      <label className="f" style={{ marginTop: 0 }}>{kind === 'rondvraag' ? 'Wat is je rondvraag?' : 'Waar wil je het over hebben?'}</label>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} autoFocus />
      <div className="small muted" style={{ textAlign: 'right' }}>{title.length}/200</div>
      <label className="f">Wat voor punt is het?</label>
      <select value={kind} onChange={(e) => setKind(e.target.value)}>
        {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      <label className="f">Toelichting (niet verplicht)</label>
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)} />
      <div className="formrow">
        <button className="btn ghost" onClick={() => setOpen(false)}>Annuleren</button>
        <button className="btn grow" onClick={save} disabled={busy || !title.trim()}>Op de agenda zetten</button>
      </div>
    </div>
  );
}

/* ---------- Actiepunten ---------- */

export function ActionsTab({ data, me, act, focusId = null, showDoneInit = false, onFocused }) {
  const [scope, setScope] = useState('mine'); // mine | all
  const [showDone, setShowDone] = useState(showDoneInit);
  // Vanaf Home geopend punt: in beeld scrollen en kort laten oplichten.
  useEffect(() => {
    if (!focusId) return undefined;
    const el = document.getElementById(`act-${focusId}`);
    if (!el) return undefined;
    el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.classList.add('flash');
    const t = setTimeout(() => { el.classList.remove('flash'); onFocused?.(); }, 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId]);
  const list = sortActions(
    data.actions
      .filter((a) => (scope === 'mine' ? isMineAction(data, a, me) : true))
      .filter((a) => (showDone ? true : a.status !== 'klaar'))
  );
  return (
    <div className="section">
      <div className="row wrap" style={{ marginBottom: 12 }}>
        <button className={`chip ${scope === 'mine' ? 'on' : ''}`} aria-pressed={scope === 'mine'} onClick={() => setScope('mine')}>Alleen mijn punten</button>
        <button className={`chip ${scope === 'all' ? 'on' : ''}`} aria-pressed={scope === 'all'} onClick={() => setScope('all')}>Bekijk wat iedereen doet</button>
        <button className={`chip ${showDone ? 'on' : ''}`} aria-pressed={showDone} onClick={() => setShowDone(!showDone)}>Toon ook afgeronde</button>
      </div>
      {list.length === 0 && (
        <div className="card empty">
          {scope === 'mine' ? 'Je hebt geen actiepunten open staan.' : 'Er zijn geen actiepunten om te tonen.'}
          <div className="small muted" style={{ marginTop: 6 }}>Gebruik de knoppen hierboven om meer te zien.</div>
        </div>
      )}
      {scope === 'mine'
        ? ['laat', 'week', 'later', 'geen'].map((g) => {
            // Mijn punten ingedeeld op tijd; afgeronde punten apart onderaan.
            const items = list.filter((a) => a.status !== 'klaar' && timeGroup(a) === g);
            if (!items.length) return null;
            return (
              <section key={g} aria-labelledby={`grp_${g}`}>
                <h2 id={`grp_${g}`} className={g === 'laat' ? 'red' : ''}>{TIME_GROUP_LABEL[g]} <span className="count">{items.length}</span></h2>
                {items.map((a) => <ActionCard key={a.id} a={a} data={data} me={me} act={act} showAssignee={false} />)}
              </section>
            );
          })
        : byPerson(data, list).map(({ m, items }) => (
            // Iedereen: per persoon, zodat je snel ziet wie waarmee bezig is.
            <section key={m?.id || 'niemand'} aria-labelledby={`p_${m?.id || 'x'}`}>
              <h2 id={`p_${m?.id || 'x'}`}>
                <Avatar m={m} size={22} /> {m ? (m.id === me ? 'Jij' : m.name) : 'Nog niemand'} <span className="count">{items.length}</span>
              </h2>
              {items.map((a) => <ActionCard key={a.id} a={a} data={data} me={me} act={act} showAssignee={false} />)}
            </section>
          ))}
      {scope === 'mine' && showDone && list.some((a) => a.status === 'klaar') && (
        <section aria-labelledby="grp_klaar">
          <h2 id="grp_klaar">Afgerond</h2>
          {list.filter((a) => a.status === 'klaar').map((a) => <ActionCard key={a.id} a={a} data={data} me={me} act={act} showAssignee={false} />)}
        </section>
      )}
    </div>
  );
}

function byPerson(data, list) {
  const groups = new Map();
  for (const a of list) {
    const k = a.assignee_id || '';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(a);
  }
  const order = data.members.map((m) => m.id);
  return [...groups.entries()]
    .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : order.indexOf(a) - order.indexOf(b)))
    .map(([k, items]) => ({ m: data.members.find((m) => m.id === k) || null, items }));
}

/* ---------- Wist u dat ---------- */

// Eén wist-u-dat; de beheerder kan de tekst aanpassen of het bericht verwijderen.
function WistItem({ w, author, data, me, act }) {
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(w.body);
  async function save() {
    const r = await act('wist_update', { id: w.id, body: text });
    if (r) setEdit(false);
  }
  return (
    <div className="card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Avatar m={author || { name: w.author_name || '?', color: '#475569' }} size={32} />
        <div className="grow">
          <div className="small"><b>{w.author_name}</b> <span className="muted">· {fmtTime(w.created_at)}</span></div>
          {!edit && <div style={{ whiteSpace: 'pre-wrap', marginTop: 2 }}>Wist u dat {w.body.replace(/^wist u dat[\s….]*/i, '')}</div>}
        </div>
      </div>
      {edit && (
        <div style={{ marginTop: 8 }}>
          <label className="f" style={{ marginTop: 0 }} htmlFor={`wt_${w.id}`}>Tekst</label>
          <textarea id={`wt_${w.id}`} value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
          <div className="small muted" style={{ textAlign: 'right' }}>{text.length}/500</div>
          <div className="formrow">
            <button className="btn ghost small" onClick={() => { setEdit(false); setText(w.body); }}>Annuleren</button>
            <button className="btn small" disabled={!text.trim()} onClick={save}>Opslaan</button>
          </div>
        </div>
      )}
      <Reactions targetType="wist" targetId={w.id} data={data} me={me} act={act} />
      <div className="row wrap" style={{ gap: 4 }}>
        {me === 'admin' && !edit && <button className="linkbtn small" onClick={() => setEdit(true)}>Aanpassen</button>}
        {(w.author_id === me || me === 'admin') && (
          <ConfirmButton className="linkbtn small" onConfirm={() => act('wist_delete', { actorId: me, id: w.id })}>Verwijderen</ConfirmButton>
        )}
      </div>
    </div>
  );
}

export function WistTab({ data, me, act }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const byId = Object.fromEntries(data.members.map((m) => [m.id, m]));

  async function send() {
    if (!text.trim() || busy) return;
    setBusy(true);
    const r = await act('wist_add', { actorId: me, body: text });
    if (r) setText('');
    setBusy(false);
  }

  return (
    <div className="section">
      <div className="card">
        <b>Wist u dat…</b>
        <div className="small muted" style={{ margin: '2px 0 8px' }}>Iedereen mag hier altijd iets plaatsen. Hou het gezellig.</div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Wist u dat…" />
        <div className="small muted" style={{ textAlign: 'right', marginTop: 4 }} aria-live="off">{text.length}/500</div>
        <div className="formrow">
          <button className="btn grow" onClick={send} disabled={busy || !text.trim()}>Plaatsen</button>
        </div>
      </div>

      {data.wist.length === 0 && <div className="card empty">Er is nog niets geplaatst. Wees de eerste.</div>}
      {data.wist.map((w) => <WistItem key={w.id} w={w} author={byId[w.author_id]} data={data} me={me} act={act} />)}
    </div>
  );
}

/* ---------- Besluiten ---------- */

// Alle besluiten op één plek, nieuwste vergadering eerst.
export function DecisionsTab({ data }) {
  const meetings = [...data.meetings].sort((a, b) => b.meeting_date.localeCompare(a.meeting_date));
  const withDecisions = meetings.map((m) => ({ m, list: data.decisions.filter((d) => d.meeting_id === m.id) })).filter((x) => x.list.length);
  return (
    <div className="section">
      {withDecisions.length === 0 && <div className="card empty">Er zijn nog geen besluiten genomen. Besluiten verschijnen hier na de vergadering.</div>}
      {withDecisions.map(({ m, list }) => (
        <div className="card" key={m.id}>
          <div className="small muted"><span className="cap">{fmtDate(m.meeting_date, { day: 'numeric', month: 'long', year: 'numeric' })}</span> · {m.title}</div>
          <ul className="decisions">
            {list.map((d) => {
              const acts = data.actions.filter((a) => a.decision_id === d.id);
              return (
                <li key={d.id}>
                  {d.text}
                  {acts.length > 0 && (
                    <div className="small muted">
                      Actie: {acts.map((a) => `${a.title} (${a.status === 'klaar' ? 'klaar' : 'loopt'})`).join(', ')}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------- Profielmenu ---------- */

// Eén knop (je eigen foto) voor foto aanpassen, uitleg en wisselen van persoon: een rustigere kop.
export function ProfileMenu({ member, onPhoto, onHelp, onSwitch, onClose }) {
  const dlg = useRef(null);
  useDialog(dlg, onClose);
  return (
    <div className="overlay sheet" onClick={onClose}>
      <div className="modal" ref={dlg} role="dialog" aria-modal="true" aria-labelledby="t_prof" onClick={(e) => e.stopPropagation()}>
        <div className="profilehead">
          <Avatar m={member} size={80} />
          <h3 id="t_prof">{member.name}</h3>
        </div>
        <div className="menu">
          <button onClick={onPhoto}><Icon name="camera" />Foto aanpassen</button>
          <button onClick={onHelp}><Icon name="help" />Uitleg bekijken</button>
          <button onClick={onSwitch}><Icon name="swap" />Ik ben iemand anders</button>
          <button onClick={onClose}><Icon name="power" />Sluiten</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Archief ---------- */

export function ArchiveTab({ data }) {
  const finished = data.meetings.filter((m) => m.status === 'afgerond');
  const byId = Object.fromEntries(data.members.map((m) => [m.id, m]));
  return (
    <div className="section">
      {finished.length === 0 && <div className="card empty">Het archief is nog leeg.</div>}
      {finished.map((m) => {
        const decisions = data.decisions.filter((d) => d.meeting_id === m.id);
        const agenda = data.agenda.filter((a) => a.meeting_id === m.id);
        const actions = data.actions.filter((a) => a.meeting_id === m.id);
        const atts = data.attachments.filter((a) => a.target_type === 'meeting' && a.target_id === m.id);
        const att = data.attendance.filter((r) => r.meeting_id === m.id);
        const names = (st) => att.filter((r) => r.status === st).map((r) => byId[r.member_id]?.name).filter(Boolean).join(', ');
        return (
          <details className="arch" key={m.id}>
            <summary>
              <span className="cap">{fmtDate(m.meeting_date)}</span>
              <span className="muted small">{m.title}</span>
            </summary>
            <div className="inside">
              {decisions.length > 0 && (
                <>
                  <b>Besluiten</b>
                  <ul>{decisions.map((d) => <li key={d.id}>{d.text}</li>)}</ul>
                </>
              )}
              {agenda.length > 0 && (
                <>
                  <b>Agenda</b>
                  <ul>
                    {agenda.map((a) => (
                      <li key={a.id}>
                        {a.title} <span className="muted small">({KIND_LABEL[a.kind]}{a.discussed ? ', besproken' : ''})</span>
                        {(a.notes || '').trim() && <div className="small" style={{ whiteSpace: 'pre-wrap', margin: '2px 0 6px' }}>{a.notes}</div>}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {m.notes && (<><b>Notulen</b><div className="notes" style={{ marginTop: 6 }}>{m.notes}</div></>)}
              {atts.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <b>Bijlagen</b>
                  <Attachments list={atts} />
                </div>
              )}
              {actions.length > 0 && (
                <>
                  <div style={{ height: 10 }} />
                  <b>Actiepunten uit deze vergadering</b>
                  <ul>
                    {actions.map((a) => {
                      const o = byId[a.assignee_id];
                      return <li key={a.id}>{a.title} ({o ? o.name : 'niemand'}, {a.status})</li>;
                    })}
                  </ul>
                </>
              )}
              {att.length > 0 && (
                <div className="small muted" style={{ marginTop: 10 }}>
                  {Object.entries(ATTEND_LABEL).map(([k, l]) => (names(k) ? `${l}: ${names(k)}. ` : '')).join('')}
                </div>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}

/* ---------- Zoeken ---------- */

const TAB_FOR = { agenda: 'agenda', action: 'acties', activity: 'activiteiten' };

export function SearchPanel({ data, onGo }) {
  const [q, setQ] = useState('');
  const docs = useMemo(() => {
    const d = [];
    const add = (tab, label, title, text = '') => d.push({ tab, label, title, text, hay: `${title} ${text}`.toLowerCase() });
    data.meetings.forEach((m) => add(m.status === 'afgerond' ? 'archief' : 'agenda', 'Vergadering', `${m.title} · ${fmtDate(m.meeting_date, { day: 'numeric', month: 'long', year: 'numeric' })}`, m.notes));
    data.decisions.forEach((x) => add('archief', 'Besluit', x.text));
    data.agenda.forEach((a) => add('agenda', 'Agendapunt', a.title, a.description));
    data.actions.forEach((a) => add('acties', 'Actiepunt', a.title, `${a.description} ${a.waiting_on}`));
    data.subtasks.forEach((s) => add('acties', 'Stap', s.title));
    data.activities.forEach((a) => add('activiteiten', 'Activiteit', a.title, `${a.description} ${a.location}`));
    data.activity_items.forEach((i) => add('activiteiten', 'Taak', i.title));
    data.activity_schedule.forEach((r) => add('activiteiten', 'Schema', r.description, r.time_label));
    data.wist.forEach((w) => add('wist', 'Wist u dat', w.body, w.author_name));
    data.comments.forEach((c) => add(TAB_FOR[c.target_type] || 'acties', 'Bericht', c.body, c.author_name));
    return d;
  }, [data]);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length ? docs.filter((x) => words.every((w) => x.hay.includes(w))) : [];

  return (
    <div className="section">
      <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek in alles: notulen, besluiten, acties, berichten…" autoFocus />
      <div className="small muted" style={{ margin: '8px 0 12px' }}>
        {words.length === 0 ? 'Typ een woord om te zoeken.' : `${results.length} ${results.length === 1 ? 'resultaat' : 'resultaten'}${results.length > 60 ? ', de eerste 60 zijn getoond' : ''}`}
      </div>
      {results.slice(0, 60).map((r, i) => (
        <button key={i} className="card" style={{ width: '100%', textAlign: 'left' }} onClick={() => onGo(r.tab)}>
          <div className="row wrap small"><Pill>{r.label}</Pill></div>
          <div style={{ fontWeight: 600, marginTop: 4 }}>{r.title.slice(0, 160)}</div>
          {r.text.trim() && <div className="small muted">{r.text.trim().slice(0, 140)}</div>}
        </button>
      ))}
    </div>
  );
}
