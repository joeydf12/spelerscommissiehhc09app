'use client';
// /beheerder: de voorzitter loopt tijdens (of na) de vergadering elk agendapunt af en vult per punt notities in.
// Notities worden automatisch opgeslagen (na 1,5 s stilte, bij het verlaten van het veld en met Ctrl+S),
// met een reservekopie op dit apparaat, zodat er niets verloren gaat.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, ConfirmButton } from '../components/ui';
import { PinScreen } from '../components/Screens';
import { Icon } from '@/lib/icons';
import { useAutoLabel } from '@/lib/a11y';
import { brandShades, ctaShades, countdownLabel, deadlineLabel, fmtDate, isLate, nextMeeting, KIND_LABEL, STATUS_LABEL } from '@/lib/format';

const SAVE_DELAY = 1500;
const draftKey = (kind, id) => `sr_draft_${kind}_${id}`;
const fromItem = (title) => `Uit agendapunt: ${title}`;

/* ---------- Opslaan met status (Niet opgeslagen / Opslaan… / Opgeslagen / Fout) ---------- */

// Houdt bij of er ergens nog iets niet is opgeslagen, voor de waarschuwing bij wegklikken.
const dirtyFields = new Set();

function useAutosave({ kind, id, initial, save }) {
  const [value, setValue] = useState(initial || '');
  const [status, setStatus] = useState('idle'); // idle | dirty | saving | saved | error
  const [savedAt, setSavedAt] = useState(null);
  const [draft, setDraft] = useState(null); // reservekopie die afwijkt van de server
  const timer = useRef(null);
  const latest = useRef(value);
  const lastSaved = useRef(initial || '');
  const inflight = useRef(false);
  const key = draftKey(kind, id);

  // Bij openen: staat er een nieuwere reservekopie op dit apparaat, dan bieden we die aan.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.value !== (initial || '')) setDraft(d);
        else localStorage.removeItem(key);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Nieuwe waarde van de server overnemen zolang hier niets in bewerking is.
  useEffect(() => {
    if (status === 'idle' || status === 'saved') {
      if ((initial || '') !== lastSaved.current && latest.current === lastSaved.current) {
        setValue(initial || '');
        latest.current = initial || '';
        lastSaved.current = initial || '';
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const v = latest.current;
    if (v === lastSaved.current) { dirtyFields.delete(key); setStatus((s) => (s === 'dirty' ? 'saved' : s)); return; }
    if (inflight.current) { timer.current = setTimeout(flush, 400); return; }
    inflight.current = true;
    setStatus('saving');
    const r = await save(v);
    inflight.current = false;
    if (r) {
      lastSaved.current = v;
      setSavedAt(new Date());
      if (latest.current === v) {
        setStatus('saved');
        dirtyFields.delete(key);
        try { localStorage.removeItem(key); } catch {}
      } else {
        timer.current = setTimeout(flush, SAVE_DELAY);
      }
    } else {
      setStatus('error');
    }
  }, [key, save]);

  function onChange(v) {
    setValue(v);
    latest.current = v;
    setStatus('dirty');
    dirtyFields.add(key);
    try { localStorage.setItem(key, JSON.stringify({ value: v, at: Date.now() })); } catch {}
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  }
  function restore() { if (draft) { onChange(draft.value); setDraft(null); } }
  function discard() { try { localStorage.removeItem(key); } catch {} setDraft(null); }

  // Verdwijnt het veld (bijvoorbeeld bij "Volgende punt") terwijl er nog iets niet is opgeslagen,
  // dan slaan we het meteen op. De reservekopie blijft staan tot het gelukt is.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => () => {
    clearTimeout(timer.current);
    const v = latest.current;
    if (v !== lastSaved.current) {
      saveRef.current(v).then((r) => {
        if (r) { dirtyFields.delete(key); try { localStorage.removeItem(key); } catch {} }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { value, onChange, flush, status, savedAt, draft, restore, discard };
}

function SaveStatus({ status, savedAt, onRetry }) {
  const t = savedAt ? savedAt.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '';
  if (status === 'error') {
    return (
      <span className="savestate err" role="alert">
        Niet opgeslagen. <button className="linkbtn" onClick={onRetry}>Opnieuw proberen</button>
      </span>
    );
  }
  const text = { idle: savedAt ? `Opgeslagen ${t}` : '', dirty: 'Wijzigingen nog niet opgeslagen…', saving: 'Opslaan…', saved: `Opgeslagen ${t}` }[status];
  return <span className={`savestate ${status}`} aria-live="polite">{status === 'saved' && <Icon name="check" />}{text}</span>;
}

function NotesField({ kind, id, label, initial, save, placeholder, big = false }) {
  const a = useAutosave({ kind, id, initial, save });
  return (
    <div className="notesfield">
      <label className="f" htmlFor={`n_${kind}_${id}`}>{label}</label>
      {a.draft && (
        <div className="draftnote" role="status">
          Op dit apparaat staat een versie die nog niet was opgeslagen ({new Date(a.draft.at).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}).
          <div className="row" style={{ gap: 8, marginTop: 6 }}>
            <button className="btn small" onClick={a.restore}>Herstellen</button>
            <button className="btn ghost small" onClick={a.discard}>Weggooien</button>
          </div>
        </div>
      )}
      <textarea
        id={`n_${kind}_${id}`}
        className={big ? 'big' : ''}
        value={a.value}
        placeholder={placeholder}
        onChange={(e) => a.onChange(e.target.value)}
        onBlur={a.flush}
        onFocus={(e) => {
          // Op de telefoon schuift het toetsenbord omhoog; het veld daarna netjes in beeld zetten.
          const el = e.currentTarget;
          if (window.matchMedia('(pointer: coarse)').matches) setTimeout(() => el.scrollIntoView({ block: 'center' }), 350);
        }}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); a.flush(); } }}
        autoCapitalize="sentences"
        spellCheck
        lang="nl"
        aria-describedby={`ns_${kind}_${id}`}
      />
      <div className="notesfoot" id={`ns_${kind}_${id}`}>
        <SaveStatus status={a.status} savedAt={a.savedAt} onRetry={a.flush} />
        <span className="small muted">{a.value.length > 0 && `${a.value.length} tekens`}</span>
      </div>
      {kind === 'item' && !a.value && <p className="tip">Tip: tik op de microfoon van je toetsenbord om in te spreken.</p>}
    </div>
  );
}

/* ---------- Pagina ---------- */

export default function BeheerderPage() {
  useAutoLabel();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  const [selId, setSelId] = useState('');

  const reload = useCallback(async () => {
    try {
      const r = await fetch('/api/state', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Laden mislukt');
      setData(j);
      setErr('');
    } catch (e) {
      setErr(e.message || 'Laden mislukt');
    }
  }, []);

  useEffect(() => {
    reload();
    const onVis = () => document.visibilityState === 'visible' && reload();
    document.addEventListener('visibilitychange', onVis);
    // Waarschuwen bij wegklikken, alleen als er nog iets niet is opgeslagen.
    const onUnload = (e) => { if (dirtyFields.size) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', onUnload);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('beforeunload', onUnload); };
  }, [reload]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Clubkleuren toepassen, net als in de app.
  useEffect(() => {
    const root = document.documentElement.style;
    const b = brandShades(data?.settings?.brand_color);
    if (b) { root.setProperty('--brand', b.brand); root.setProperty('--brand-ink', b.ink); root.setProperty('--accent-l', b.accentLight); root.setProperty('--accent-d', b.accentDark); }
    const c = ctaShades(data?.settings?.accent_color);
    if (c) { root.setProperty('--cta', c.cta); root.setProperty('--cta-ink', c.ink); }
    try {
      const th = localStorage.getItem('sr_theme');
      if (th === 'licht') document.documentElement.dataset.theme = 'light';
      if (th === 'donker') document.documentElement.dataset.theme = 'dark';
    } catch {}
    document.title = 'Notuleren · Spelersraad';
  }, [data?.settings?.brand_color, data?.settings?.accent_color]);

  // Vergadering kiezen: uit de link (?m=…), anders de eerstvolgende.
  useEffect(() => {
    if (!data || selId) return;
    const fromUrl = new URLSearchParams(window.location.search).get('m');
    const nm = nextMeeting(data.meetings);
    setSelId((fromUrl && data.meetings.some((m) => m.id === fromUrl) && fromUrl) || nm?.id || data.meetings[0]?.id || '');
  }, [data, selId]);

  const act = useCallback(async (type, payload = {}, { quiet = false, noReload = false } = {}) => {
    try {
      const r = await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type, ...payload }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setToast(j.error || 'Dat is niet gelukt.');
        if (r.status === 401) reload();
        return null;
      }
      // Notities worden zonder herladen opgeslagen; werk dan wel de gegevens in het scherm bij,
      // zodat een punt dat je later weer opent de laatste tekst toont.
      if (type === 'agenda_notes') setData((d) => ({ ...d, agenda: d.agenda.map((a) => (a.id === payload.id ? { ...a, notes: payload.notes } : a)) }));
      if (type === 'meeting_notes') setData((d) => ({ ...d, meetings: d.meetings.map((x) => (x.id === payload.id ? { ...x, notes: payload.notes } : x)) }));
      if (!noReload) await reload();
      if (!quiet) setToast(/_delete$/.test(type) ? 'Verwijderd.' : 'Opgeslagen.');
      return j;
    } catch {
      setToast('Geen verbinding. Je tekst staat nog op dit apparaat; probeer het zo opnieuw.');
      return null;
    }
  }, [reload]);

  const logoSrc = data?.settings?.logo_url || '/logo.png';

  // Tijdens het typen de onderbalk verbergen (het toetsenbord neemt die ruimte in).
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el) => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(el.type)));
    const onIn = (e) => { if (isField(e.target)) setTyping(true); };
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 50);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut); };
  }, []);

  // Scherm aan laten tijdens de vergadering (Screen Wake Lock), standaard aan; opnieuw aanvragen als je terugkomt.
  const [wakeSupported, setWakeSupported] = useState(false);
  const [wantAwake, setWantAwake] = useState(true);
  const [awake, setAwake] = useState(false);
  useEffect(() => { setWakeSupported(typeof navigator !== 'undefined' && 'wakeLock' in navigator); }, []);
  useEffect(() => {
    if (!wakeSupported || !data?.admin) return undefined;
    let lock = null;
    let stop = false;
    const req = async () => {
      if (!wantAwake || document.visibilityState !== 'visible') return;
      try {
        lock = await navigator.wakeLock.request('screen');
        if (stop) { lock.release(); return; }
        setAwake(true);
        lock.addEventListener('release', () => setAwake(false));
      } catch { setAwake(false); }
    };
    req();
    const onVis = () => { if (document.visibilityState === 'visible') req(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { stop = true; document.removeEventListener('visibilitychange', onVis); if (lock) lock.release().catch(() => {}); setAwake(false); };
  }, [wakeSupported, wantAwake, data?.admin]);

  if (!data && !err) return <div className="shell"><div className="section"><div className="skel skel-card" /><div className="skel skel-card" /></div></div>;
  if (!data) {
    return (
      <div className="shell"><div className="empty" style={{ paddingTop: 80 }}>
        <b>Kon de gegevens niet laden.</b><div className="small">{err}</div>
        <button className="btn" style={{ marginTop: 14 }} onClick={reload}>Opnieuw proberen</button>
      </div></div>
    );
  }
  if (!data.admin) {
    return <PinScreen logoSrc={logoSrc} onBack={() => { window.location.href = '/'; }} onSuccess={reload} />;
  }

  const meeting = data.meetings.find((m) => m.id === selId) || null;
  return (
    <div className={`shell notulen ${typing ? 'is-typing' : ''}`}>
      <a className="skip" href="#main">Naar de inhoud</a>
      <header className="topbar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="logo" src={logoSrc} alt="" />
        <div className="grow">
          <h1 className="title">Notuleren</h1>
          <div className="sub">Alles wordt automatisch opgeslagen</div>
        </div>
        {wakeSupported && (
          <button className={`iconbtn ${awake ? 'on' : ''}`} aria-pressed={awake} onClick={() => setWantAwake(!wantAwake)} aria-label={awake ? 'Scherm blijft aan (tik om uit te zetten)' : 'Scherm aan laten'} title="Scherm aan laten">
            <Icon name="sun" />
          </button>
        )}
        <a className="iconbtn" href="/" aria-label="Naar de app"><Icon name="home" /></a>
      </header>
      <main id="main" className="section">
        <details className="card meetingpick" open={!selId}>
          <summary>
            <span className="grow">
              <span className="small muted">Vergadering</span>
              <span className="pickname">{meeting ? `${fmtDate(meeting.meeting_date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${meeting.title}` : 'Kies een vergadering'}</span>
            </span>
            <span className="small" style={{ color: 'var(--accent)', fontWeight: 700 }}>Wijzig</span>
          </summary>
          <label className="f" htmlFor="selmeeting">Kies een vergadering</label>
          <select id="selmeeting" value={selId} onChange={(e) => { setSelId(e.target.value); window.history.replaceState(null, '', `?m=${e.target.value}`); }}>
            {[...data.meetings].sort((a, b) => b.meeting_date.localeCompare(a.meeting_date)).map((m) => (
              <option key={m.id} value={m.id}>
                {fmtDate(m.meeting_date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })} · {m.title}{m.status === 'afgerond' ? ' (afgerond)' : ''}
              </option>
            ))}
          </select>
          {data.meetings.length === 0 && <p className="muted">Er zijn nog geen vergaderingen. Plan er een in Beheer → Vergadering.</p>}
        </details>
        {meeting && <MeetingNotes key={meeting.id} meeting={meeting} data={data} act={act} setToast={setToast} />}
      </main>
      <div role="status" aria-live="polite">{toast && <div className="toast"><span>{toast}</span></div>}</div>
    </div>
  );
}

/* ---------- Eén vergadering notuleren ---------- */

// Stappen: 0 = Start (aanwezig, acties van eerder), 1..n = agendapunten, n+1 = Afronden (notulen).
// Op de telefoon staat standaard één stap tegelijk in beeld; op een groot scherm alles onder elkaar.
function MeetingNotes({ meeting, data, act, setToast }) {
  const items = useMemo(() => {
    const list = data.agenda.filter((a) => a.meeting_id === meeting.id);
    return [...list.filter((a) => a.kind !== 'rondvraag'), ...list.filter((a) => a.kind === 'rondvraag')];
  }, [data.agenda, meeting.id]);
  const members = data.members.filter((m) => m.active);
  const decisions = data.decisions.filter((d) => d.meeting_id === meeting.id);
  const actions = data.actions.filter((a) => a.meeting_id === meeting.id);
  const done = items.filter((i) => (i.notes || '').trim() || i.discussed).length;
  const afgerond = meeting.status === 'afgerond';
  const openActions = data.actions.filter((a) => a.status !== 'klaar' && a.meeting_id !== meeting.id);
  const present = data.attendance.filter((r) => r.meeting_id === meeting.id && r.status === 'komt').length;
  const last = items.length + 1;

  const [mode, setMode] = useState('stap');
  const [step, setStep] = useState(0);
  const stepKey = `sr_step_${meeting.id}`;
  useEffect(() => {
    try {
      const m = localStorage.getItem('sr_notulen_mode');
      setMode(m === 'alles' || m === 'stap' ? m : window.innerWidth >= 900 ? 'alles' : 'stap');
      const s = Number(sessionStorage.getItem(stepKey));
      if (Number.isInteger(s) && s >= 0) setStep(s);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const clampStep = Math.min(step, last);
  function go(s) {
    const n = Math.max(0, Math.min(last, s));
    setStep(n);
    try { sessionStorage.setItem(stepKey, String(n)); } catch {}
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function switchMode(m) {
    setMode(m);
    try { localStorage.setItem('sr_notulen_mode', m); } catch {}
  }

  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState('bespreken');
  const saveItem = useCallback((id) => async (notes) => !!(await act('agenda_notes', { id, notes }, { quiet: true, noReload: true })), [act]);
  const saveMeeting = useCallback(async (notes) => !!(await act('meeting_notes', { id: meeting.id, notes }, { quiet: true, noReload: true })), [act, meeting.id]);

  function compile() {
    const name = (id) => data.members.find((m) => m.id === id)?.name || 'niemand';
    const att = data.attendance.filter((r) => r.meeting_id === meeting.id);
    const here = att.filter((r) => r.status === 'komt').map((r) => name(r.member_id));
    const lines = [];
    lines.push(`${meeting.title} – ${fmtDate(meeting.meeting_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`);
    if (here.length) {
      lines.push(`Aanwezig: ${here.join(', ')}`);
      const absent = members.filter((m) => !here.includes(m.name)).map((m) => m.name);
      if (absent.length) lines.push(`Afwezig: ${absent.join(', ')}`);
    }
    lines.push('');
    items.forEach((it, i) => {
      lines.push(`${i + 1}. ${it.title}${it.kind === 'rondvraag' ? ' (rondvraag)' : ''}${it.discussed ? '' : ' – niet besproken'}`);
      if ((it.notes || '').trim()) lines.push(it.notes.trim());
      decisions.filter((d) => d.text.startsWith(`${it.title}: `)).forEach((d) => lines.push(`Besluit: ${d.text.slice(it.title.length + 2)}`));
      actions.filter((a) => (a.description || '').startsWith(fromItem(it.title))).forEach((a) => lines.push(`Actie: ${a.title} (${name(a.assignee_id)}${a.deadline ? `, voor ${fmtDate(a.deadline, { day: 'numeric', month: 'short' })}` : ''})`));
      lines.push('');
    });
    const loose = decisions.filter((d) => !items.some((it) => d.text.startsWith(`${it.title}: `)));
    if (loose.length) { lines.push('Overige besluiten:'); loose.forEach((d) => lines.push(`- ${d.text}`)); lines.push(''); }
    return lines.join('\n').trim();
  }
  async function writeMinutes() {
    const r = await act('meeting_notes', { id: meeting.id, notes: compile() }, { quiet: true });
    if (r) setToast('De notulen zijn samengesteld uit alle punten.');
  }
  async function addItem() {
    if (!newTitle.trim()) return;
    const r = await act('agenda_add', { actorId: 'admin', title: newTitle, kind: newKind, meeting_id: meeting.id });
    if (r) { setNewTitle(''); setNewKind('bespreken'); }
  }

  const stepLabel = (s) => (s === 0 ? 'Start' : s === last ? 'Afronden' : `Punt ${s} van ${items.length}`);

  /* --- onderdelen --- */
  const head = (
    <div className="card notulenhead">
      <div className="row wrap" style={{ gap: 8 }}>
        <div className="grow">
          {mode === 'alles' && <div className="bigdate cap">{fmtDate(meeting.meeting_date)}</div>}
          <div className={mode === 'alles' ? 'muted' : 'progresslabel'}>
            {mode === 'alles' ? `${meeting.title} · ${afgerond ? 'afgerond' : countdownLabel(meeting.meeting_date)}` : `${done} van ${items.length} punten ingevuld`}
          </div>
        </div>
        <span className="badge" aria-label={`${done} van ${items.length} punten ingevuld`}>{done}/{items.length}</span>
      </div>
      <div className="progress" aria-hidden="true"><span style={{ width: `${items.length ? Math.round((done / items.length) * 100) : 0}%` }} /></div>
      <nav className="jumpnav" aria-label="Stappen">
        <button className={`jump wide ${mode === 'stap' && clampStep === 0 ? 'cur' : ''} ${present ? 'ok' : ''}`} onClick={() => (mode === 'stap' ? go(0) : document.getElementById('stap-start')?.scrollIntoView())} aria-label="Start: aanwezigen en acties van eerder" aria-current={mode === 'stap' && clampStep === 0 ? 'step' : undefined}>Start</button>
        {items.map((it, i) => {
          const filled = (it.notes || '').trim() || it.discussed;
          const cur = mode === 'stap' && clampStep === i + 1;
          return (
            <button key={it.id} className={`jump ${filled ? 'ok' : ''} ${cur ? 'cur' : ''}`} aria-current={cur ? 'step' : undefined}
              aria-label={`Punt ${i + 1}: ${it.title}${filled ? ', ingevuld' : ''}`}
              onClick={() => (mode === 'stap' ? go(i + 1) : document.getElementById(`punt-${it.id}`)?.scrollIntoView())}>
              {filled && !cur ? <Icon name="check" /> : i + 1}
            </button>
          );
        })}
        <button className={`jump wide ${mode === 'stap' && clampStep === last ? 'cur' : ''}`} onClick={() => (mode === 'stap' ? go(last) : document.getElementById('stap-einde')?.scrollIntoView())} aria-label="Afronden: notulen" aria-current={mode === 'stap' && clampStep === last ? 'step' : undefined}>Einde</button>
      </nav>
      <div className="segmented two" role="group" aria-label="Weergave">
        <button className={mode === 'stap' ? 'on' : ''} aria-pressed={mode === 'stap'} onClick={() => switchMode('stap')}>Eén voor één</button>
        <button className={mode === 'alles' ? 'on' : ''} aria-pressed={mode === 'alles'} onClick={() => switchMode('alles')}>Alles onder elkaar</button>
      </div>
    </div>
  );

  const start = (
    <div id="stap-start">
      {afgerond && <div className="banner warn" style={{ margin: '0 0 12px' }}><Icon name="info" /><span className="grow">Deze vergadering is afgerond. Je kunt de notities nog aanvullen.</span></div>}
      <section className="card" aria-labelledby="h_att">
        <h2 id="h_att" className="cardtitle">Wie is er?</h2>
        <p className="small muted" style={{ margin: '0 0 8px' }}>Tik op wie er is ({present} van {members.length}). Dit komt bovenaan de notulen.</p>
        <div className="personsgrid">
          {members.map((m) => {
            const on = data.attendance.some((r) => r.meeting_id === meeting.id && r.member_id === m.id && r.status === 'komt');
            return (
              <button key={m.id} className={`chip personchip ${on ? 'on' : ''}`} aria-pressed={on}
                onClick={() => act('attendance_set', { actorId: 'admin', meetingId: meeting.id, memberId: m.id, status: on ? 'geen' : 'komt' }, { quiet: true })}>
                <Avatar m={m} size={26} /><span className="grow">{m.name}</span>{on && <Icon name="check" />}
              </button>
            );
          })}
        </div>
      </section>
      {openActions.length > 0 && (
        <details className="card openacts">
          <summary><b>Acties van eerder nalopen</b> <span className="count">{openActions.length}</span></summary>
          {openActions.map((a) => {
            const owner = data.members.find((m) => m.id === a.assignee_id);
            return (
              <div key={a.id} className="listrow">
                <Avatar m={owner} size={26} />
                <span className="grow">
                  <span style={{ fontWeight: 600, display: 'block' }}>{a.title}</span>
                  <span className="lsub">{owner ? owner.name : 'Niemand'} · {STATUS_LABEL[a.status]}{a.deadline && ` · ${isLate(a) ? deadlineLabel(a.deadline) : `deadline ${deadlineLabel(a.deadline)}`}`}</span>
                </span>
                <button className="btn ghost small" onClick={() => act('action_update', { id: a.id, status: 'klaar' })}>Klaar</button>
              </div>
            );
          })}
        </details>
      )}
      {items.length === 0 && <div className="card empty">Er staan nog geen punten op de agenda. Voeg ze toe bij Afronden of in Beheer.</div>}
    </div>
  );

  const end = (
    <div id="stap-einde">
      <section className="card" aria-labelledby="h_add">
        <h2 id="h_add" className="cardtitle">Punt toevoegen</h2>
        <p className="small muted" style={{ margin: '0 0 6px' }}>Kwam er iets bij tijdens de vergadering? Zet het hier op de agenda.</p>
        <input type="text" value={newTitle} maxLength={200} onChange={(e) => setNewTitle(e.target.value)} placeholder="Nieuw agendapunt" aria-label="Nieuw agendapunt" enterKeyHint="done" onKeyDown={(e) => e.key === 'Enter' && addItem()} />
        <div className="formgrid2">
          <select value={newKind} onChange={(e) => setNewKind(e.target.value)} aria-label="Soort punt">
            {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <button className="btn" disabled={!newTitle.trim()} onClick={addItem}>Toevoegen</button>
        </div>
      </section>
      <section className="card" aria-labelledby="h_min">
        <h2 id="h_min" className="cardtitle">Notulen</h2>
        <p className="small muted" style={{ margin: '0 0 6px' }}>
          Stel de notulen samen uit alle punten (aanwezigen, notities, besluiten en acties) en vul daarna eventueel aan. Leden zien ze zodra de vergadering is afgerond.
        </p>
        {(meeting.notes || '').trim() ? (
          <ConfirmButton className="btn ghost block" confirmLabel="Zeker? Dit overschrijft de notulen" onConfirm={writeMinutes}>Notulen opnieuw samenstellen</ConfirmButton>
        ) : (
          <button className="btn block" onClick={writeMinutes}>Notulen samenstellen uit de punten</button>
        )}
        <NotesField kind="meeting" id={meeting.id} label="Notulen van deze vergadering" initial={meeting.notes} save={saveMeeting} placeholder="Algemene notities…" big />
      </section>
      {!afgerond && (
        <section className="card" aria-labelledby="h_end">
          <h2 id="h_end" className="cardtitle">Vergadering afronden</h2>
          <p className="small muted" style={{ margin: '0 0 8px' }}>
            {items.filter((x) => !x.discussed).length > 0
              ? `${items.filter((x) => !x.discussed).length} ${items.filter((x) => !x.discussed).length === 1 ? 'punt is' : 'punten zijn'} niet als besproken aangevinkt. Die schuiven bij afronden door naar de volgende vergadering.`
              : 'Alle punten zijn besproken.'}
          </p>
          <ConfirmButton className="btn cta block" confirmLabel="Tik nog een keer om af te ronden" onConfirm={() => act('meeting_update', { id: meeting.id, status: 'afgerond' })}>
            Vergadering afronden
          </ConfirmButton>
        </section>
      )}
    </div>
  );

  const itemCard = (it, i) => (
    <ItemCard key={it.id} it={it} n={i + 1} total={items.length} data={data} act={act} save={saveItem(it.id)} meeting={meeting} />
  );

  if (mode === 'alles') {
    return (
      <>
        {head}
        {start}
        {items.map(itemCard)}
        {end}
      </>
    );
  }

  return (
    <>
      {head}
      <div className="stepcontent">
        {clampStep === 0 && start}
        {clampStep > 0 && clampStep < last && itemCard(items[clampStep - 1], clampStep - 1)}
        {clampStep === last && end}
      </div>
      {/* Duimvriendelijke navigatie onderaan */}
      <nav className="stepbar" aria-label="Volgende of vorige stap">
        <button className="btn ghost" onClick={() => go(clampStep - 1)} disabled={clampStep === 0}>
          <Icon name="back" />Vorige
        </button>
        <span className="steplabel" aria-live="polite">{stepLabel(clampStep)}</span>
        {clampStep < last ? (
          <button className="btn cta" onClick={() => go(clampStep + 1)}>
            {clampStep === 0 ? 'Eerste punt' : clampStep === items.length ? 'Afronden' : 'Volgende'}<Icon name="chevron" className="after" />
          </button>
        ) : (
          <button className="btn ghost" onClick={() => go(0)}>Naar start</button>
        )}
      </nav>
    </>
  );
}

/* ---------- Eén agendapunt ---------- */

function ItemCard({ it, n, total, data, act, save, meeting }) {
  const members = data.members.filter((m) => m.active);
  const comments = data.comments.filter((c) => c.target_type === 'agenda' && c.target_id === it.id);
  const decisions = data.decisions.filter((d) => d.meeting_id === meeting.id && d.text.startsWith(`${it.title}: `));
  const actions = data.actions.filter((a) => a.meeting_id === meeting.id && (a.description || '').startsWith(fromItem(it.title)));
  const [disc, setDisc] = useState(it.discussed);
  useEffect(() => { setDisc(it.discussed); }, [it.discussed]);
  const [dec, setDec] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aWho, setAWho] = useState('');
  const [aDate, setADate] = useState('');
  const name = (id) => data.members.find((m) => m.id === id)?.name || 'niemand';

  async function addDecision() {
    if (!dec.trim()) return;
    if (await act('decision_add', { meeting_id: meeting.id, text: `${it.title}: ${dec.trim()}` })) setDec('');
  }
  async function addAction() {
    if (!aTitle.trim() || !aWho) return;
    const r = await act('action_create', { title: aTitle, assignee_id: aWho, deadline: aDate || null, meeting_id: meeting.id, description: fromItem(it.title) });
    if (r) { setATitle(''); setAWho(''); setADate(''); }
  }

  return (
    <section id={`punt-${it.id}`} className={`card itemcard ${it.discussed ? 'isdone' : ''}`} aria-labelledby={`t_${it.id}`}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <span className="itemno" aria-hidden="true">{n}</span>
        <div className="grow">
          <h2 id={`t_${it.id}`} className="itemtitle">{it.title}</h2>
          <div className="small muted">
            {KIND_LABEL[it.kind]} · aangedragen door {it.created_by_name || 'onbekend'}
            {it.duration_min ? ` · ca. ${it.duration_min} min` : ''}
            {it.carried_count > 0 ? ` · ${it.carried_count}× doorgeschoven` : ''}
            {` · punt ${n} van ${total}`}
          </div>
        </div>
      </div>
      {it.description && <p className="itemdesc">{it.description}</p>}
      {comments.length > 0 && (
        <details className="itemcomments">
          <summary>Inbreng van leden ({comments.length})</summary>
          {comments.map((c) => <div key={c.id} className="small"><b>{c.author_name}:</b> {c.body}</div>)}
        </details>
      )}

      <NotesField kind="item" id={it.id} label="Notities bij dit punt" initial={it.notes} save={save} placeholder="Wat is er besproken? Kort de hoofdpunten (2–3 zinnen is genoeg)." />

      <div className="itemrow">
        <label className="check">
          <input
            type="checkbox"
            checked={disc}
            onChange={async (e) => {
              const v = e.target.checked;
              setDisc(v); // direct tonen, daarna opslaan; bij een fout terugzetten
              if (!(await act('agenda_update', { id: it.id, discussed: v }, { quiet: true }))) setDisc(!v);
            }}
            aria-label={`${it.title} besproken`}
          />
          <span>Besproken</span>
        </label>
      </div>

      {/* Besluit */}
      <div className="subblock">
        <b className="small">Besluit</b>
        {decisions.map((d) => (
          <div key={d.id} className="row small" style={{ gap: 6 }}>
            <Icon name="gavel" className="mini" />
            <span className="grow">{d.text.slice(it.title.length + 2)}</span>
            <ConfirmButton className="linkbtn small" onConfirm={() => act('decision_delete', { id: d.id })}>verwijder</ConfirmButton>
          </div>
        ))}
        <div className="formrow">
          <input type="text" value={dec} maxLength={400} onChange={(e) => setDec(e.target.value)} placeholder="Wat is er besloten?" aria-label={`Besluit bij ${it.title}`} enterKeyHint="done" autoCapitalize="sentences" onKeyDown={(e) => e.key === 'Enter' && addDecision()} />
          <button className="btn" disabled={!dec.trim()} onClick={addDecision}>Vastleggen</button>
        </div>
      </div>

      {/* Actie */}
      <div className="subblock">
        <b className="small">Actiepunt</b>
        {actions.map((a) => (
          <div key={a.id} className="row small" style={{ gap: 6 }}>
            <Icon name="acties" className="mini" />
            <span className="grow">{a.title} · {name(a.assignee_id)}{a.deadline && ` · voor ${fmtDate(a.deadline, { day: 'numeric', month: 'short' })}`}</span>
          </div>
        ))}
        <input type="text" value={aTitle} maxLength={200} onChange={(e) => setATitle(e.target.value)} placeholder="Wat moet er gebeuren?" aria-label={`Actiepunt bij ${it.title}`} enterKeyHint="next" autoCapitalize="sentences" />
        <div className="formgrid2">
          <select value={aWho} onChange={(e) => setAWho(e.target.value)} aria-label="Wie doet het?">
            <option value="">Wie doet het?</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input type="date" value={aDate} onChange={(e) => setADate(e.target.value)} aria-label="Deadline (niet verplicht)" />
        </div>
        <button className="btn ghost block" disabled={!aTitle.trim() || !aWho} onClick={addAction}>
          {!aTitle.trim() ? 'Actiepunt toevoegen' : !aWho ? 'Kies eerst wie het doet' : 'Actiepunt toevoegen'}
        </button>
      </div>
    </section>
  );
}
