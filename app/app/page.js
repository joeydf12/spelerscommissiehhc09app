'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  ActionCard,
  ActivityCard,
  AgendaCard,
  AttendanceBar,
  MeetingCard,
  PinModal,
  WelcomeModal,
} from './components/ui';
import {
  ActionsTab,
  AddAgenda,
  ArchiveTab,
  DecisionsTab,
  ProfileMenu,
  InstallHint,
  NewSince,
  PhotoModal,
  SearchPanel,
  WistTab,
  computeNew,
} from './components/Member';
import Admin from './components/Admin';
import { useAutoLabel } from '@/lib/a11y';
import {
  brandShades,
  countdownLabel,
  daysUntil,
  deadlineLabel,
  isSoon,
  doneThisMonth,
  fmtDate,
  fmtShort,
  nextMeeting,
  lastMeeting,
  isLate,
  isTaskLate,
  openActionsFor,
  openTasksFor,
  sortActivities,
  sortActions,
} from '@/lib/format';

const ME_KEY = 'sr_me';
const LAST_KEY = 'sr_last'; // wie op dit apparaat het laatst is gekozen (blijft na "Ik ben iemand anders")
// Korte bevestiging na een gelukte handeling (alles wat hier niet staat, krijgt een standaardmelding of geen).
const OK_MESSAGES = {
  action_status: 'Status bijgewerkt.',
  comment_add: 'Geplaatst.',
  agenda_add: 'Op de agenda gezet.',
  wist_add: 'Geplaatst.',
  attendance_set: 'Doorgegeven.',
  activity_item_join: 'Bedankt, je helpt mee.',
  member_photo_set: 'Foto opgeslagen.',
  action_create: 'Actiepunt toegevoegd.',
  meeting_create: 'Vergadering aangemaakt.',
  member_add: 'Lid toegevoegd, met een eerste taak.',
  agenda_withdraw: 'Ingetrokken.',
};
const QUIET = /^(reaction_toggle|subtask_toggle|activity_item_toggle|member_seen)$/;
const DEFAULT_NAME = "Spelersraad HHC'09";

function Logo({ src }) {
  // Staat er geen eigen logo, dan gebruiken we het app-icoon (geen kapotte link meer).
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="logo" src={src} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />;
}

const ICONS = {
  home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /></>,
  acties: <><path d="m4 7 2 2 3-3" /><path d="M12 8h8" /><path d="m4 16 2 2 3-3" /><path d="M12 17h8" /></>,
  activiteiten: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  agenda: <><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
  wist: <path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.2-4.4A8 8 0 1 1 21 12z" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>;
}

// Een melding alleen als er iets dringends is: te laat, binnen twee dagen, of nog niet doorgegeven of je komt.
// slim: compacte regel op andere tabbladen; op Home de volledige melding met één knop.
function Banner({ me, data, onGo, slim }) {
  const acts = openActionsFor(data, me);
  const tasks = openTasksFor(data, me);
  const late = acts.filter(isLate).length + tasks.filter(isTaskLate).length;
  const soon = acts.filter((a) => isSoon(a.deadline)).length + tasks.filter((t) => isSoon(t.deadline)).length;
  const nm = nextMeeting(data.meetings);
  const askAttend = nm && daysUntil(nm.meeting_date) <= 7 && daysUntil(nm.meeting_date) >= 0 && !data.attendance.some((r) => r.meeting_id === nm.id && r.member_id === me);

  let msg = null;
  let go = 'acties';
  let cta = 'Naar mijn punten';
  if (late > 0) {
    msg = <>Je hebt <b>{late}</b> {late === 1 ? 'punt dat te laat is' : 'punten die te laat zijn'}.</>;
    cta = 'Bekijk wat te laat is';
  } else if (soon > 0) {
    msg = <><b>{soon}</b> {soon === 1 ? 'punt moet' : 'punten moeten'} binnen twee dagen af.</>;
  } else if (askAttend && !slim) {
    // Op Home staat de vraag "Kom je?" er direct onder, dus geen knop nodig.
    return <div className="banner warn" role="status"><span>De vergadering is {countdownLabel(nm.meeting_date)}. Laat even weten of je komt.</span></div>;
  }
  if (!msg) return null;
  const kind = late > 0 ? 'late' : 'warn';
  if (slim) {
    return (
      <button className={`banner ${kind}`} onClick={() => onGo(go)}>
        <span>{msg}</span>
        <span aria-hidden="true">→</span>
      </button>
    );
  }
  return (
    <div className={`banner ${kind}`} role="status">
      <span>{msg}</span>
      <div className="cta">
        <button className="btn small" onClick={() => onGo(go)}>{cta}</button>
      </div>
    </div>
  );
}

// Plaatshouder tijdens het laden: de vorm van het scherm, zonder tekst die verspringt.
function Skeleton() {
  return (
    <div className="shell" aria-busy="true" aria-label="Laden">
      <div className="skel skel-bar" />
      <div className="section">
        <div className="skel skel-card" />
        <div className="skel skel-card short" />
        <div className="skel skel-card" />
      </div>
    </div>
  );
}

export default function Page() {
  const [data, setData] = useState(null);
  useAutoLabel();
  const [loadErr, setLoadErr] = useState('');
  const [me, setMe] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [view, setView] = useState('member');
  const [tab, setTab] = useState('home');
  const [agendaSub, setAgendaSub] = useState('volgende'); // volgende | archief
  const [pinOpen, setPinOpen] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(null);

  const reload = useCallback(async () => {
    try {
      const r = await fetch('/api/state', { cache: 'no-store' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Laden mislukt');
      setData(j);
      setAdmin(!!j.admin);
      setLoadErr('');
    } catch (e) {
      setLoadErr(e.message || 'Laden mislukt');
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ME_KEY);
      if (saved) setMe(saved);
    } catch {}
    setReady(true);
    reload();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const onVis = () => document.visibilityState === 'visible' && reload();
    document.addEventListener('visibilitychange', onVis);
    const t = setInterval(reload, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      clearInterval(t);
    };
  }, [reload]);

  // Clubkleur uit de instellingen toepassen.
  const settings = data?.settings;
  useEffect(() => {
    const shades = brandShades(settings?.brand_color);
    const root = document.documentElement.style;
    if (shades) {
      root.setProperty('--brand', shades.brand);
      root.setProperty('--brand-ink', shades.ink);
      root.setProperty('--accent-l', shades.accentLight);
      root.setProperty('--accent-d', shades.accentDark);
    } else {
      ['--brand', '--brand-ink', '--accent-l', '--accent-d'].forEach((k) => root.removeProperty(k));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', shades?.brand || '#166534');
  }, [settings?.brand_color]);

  const clubName = settings?.club_name || DEFAULT_NAME;
  useEffect(() => {
    document.title = clubName;
  }, [clubName]);

  // Een opgeslagen profiel dat niet meer bestaat of niet meer actief is, wissen we.
  useEffect(() => {
    if (data && me && me !== 'admin' && !data.members.some((m) => m.id === me && m.active)) {
      setMe(null);
      try { localStorage.removeItem(ME_KEY); } catch {}
    }
  }, [data, me]);

  // Na het kiezen van je gezicht (vaak onderaan het scherm) altijd bovenaan Home beginnen.
  useEffect(() => {
    if (me) window.scrollTo(0, 0);
  }, [me]);

  // Moment van het laatste bezoek per lid (op dit apparaat).
  useEffect(() => {
    if (!me) { setSeen(null); return; }
    try {
      let v = localStorage.getItem(`sr_seen_${me}`);
      if (!v) {
        v = new Date().toISOString();
        localStorage.setItem(`sr_seen_${me}`, v);
      }
      setSeen(v);
    } catch {
      setSeen(new Date().toISOString());
    }
  }, [me]);

  // Vastleggen dat dit lid de app heeft geopend (de server doet hooguit 1x per 30 minuten iets).
  useEffect(() => {
    if (!me || me === 'admin') return undefined;
    const ping = () => {
      if (document.visibilityState !== 'visible') return;
      fetch('/api/act', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'member_seen', actorId: me }),
      }).catch(() => {});
    };
    ping();
    document.addEventListener('visibilitychange', ping);
    return () => document.removeEventListener('visibilitychange', ping);
  }, [me]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), toastMs.current);
    return () => clearTimeout(t);
  }, [toast]);

  const [busyCount, setBusyCount] = useState(0);
  const inflight = useRef(new Set());
  const toastMs = useRef(3500);
  const [toastAction, setToastAction] = useState(null); // { label, run } voor "Ongedaan maken"
  const say = useCallback((msg, ms = 3500, action = null) => {
    toastMs.current = ms;
    setToastAction(action);
    setToast(msg);
  }, []);
  const actRef = useRef(null);

  const act = useCallback(
    async (type, payload = {}) => {
      // Dezelfde handeling die nog loopt negeren we (voorkomt dubbel verzenden bij dubbel tikken).
      const key = type + JSON.stringify(payload);
      if (inflight.current.has(key)) return null;
      inflight.current.add(key);
      setBusyCount((n) => n + 1);
      try {
        const r = await fetch('/api/act', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ type, ...payload }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) {
          // Foutmeldingen blijven langer staan dan een succesmelding.
          say(j.error || 'Dat is niet gelukt. Probeer het opnieuw.', 6500);
          if (r.status === 401) setAdmin(false);
          return null;
        }
        await reload();
        if (j.spawned) say('Klaar. De volgende ronde van dit herhalende actiepunt is aangemaakt.', 5000);
        else if (type === 'action_status' && payload.status === 'klaar' && payload.prev && payload.prev !== 'klaar') {
          // Per ongeluk op Klaar getikt? Dan kun je het even terugdraaien.
          say('Klaar. Goed gedaan!', 7000, {
            label: 'Ongedaan maken',
            run: () => actRef.current('action_status', { actorId: payload.actorId, actionId: payload.actionId, status: payload.prev }),
          });
        } else {
          const ok = OK_MESSAGES[type] ?? (/_delete$/.test(type) ? 'Verwijderd.' : QUIET.test(type) ? '' : /_(update|create|add|set)$/.test(type) ? 'Opgeslagen.' : '');
          if (ok) say(ok);
        }
        return j;
      } catch {
        say('Geen verbinding. Probeer het opnieuw.', 6500);
        return null;
      } finally {
        inflight.current.delete(key);
        setBusyCount((n) => Math.max(0, n - 1));
      }
    },
    [reload, say]
  );
  actRef.current = act;

  function pick(id) {
    setMe(id);
    setTab('home');
    try {
      localStorage.setItem(ME_KEY, id);
      localStorage.setItem(LAST_KEY, id);
      if (!localStorage.getItem(`sr_welcomed_${id}`)) {
        localStorage.setItem(`sr_welcomed_${id}`, '1');
        setWelcome(true);
      }
    } catch {}
  }
  function switchUser() {
    setMe(null);
    try { localStorage.removeItem(ME_KEY); } catch {}
  }
  function gear() {
    if (admin) setView('admin');
    else setPinOpen(true);
  }
  async function logoutAdmin() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAdmin(false);
    setView('member');
  }
  function markRead() {
    const now = new Date().toISOString();
    try { localStorage.setItem(`sr_seen_${me}`, now); } catch {}
    setSeen(now);
  }
  function go(t) {
    if (t === 'archief') { setTab('agenda'); setAgendaSub('archief'); }
    else { setTab(t); if (t === 'agenda') setAgendaSub('volgende'); }
    window.scrollTo?.(0, 0);
  }

  const newItems = useMemo(() => (data && me && me !== 'admin' ? computeNew(data, me, seen) : []), [data, me, seen]);

  const logoSrc = settings?.logo_url || '/icon.png';

  if (!ready || (!data && !loadErr)) return <Skeleton />;
  if (!data) {
    return (
      <div className="shell">
        <div className="empty" style={{ paddingTop: 80 }}>
          <b>Kon de gegevens niet laden.</b>
          <div className="small" style={{ marginTop: 8 }}>{loadErr}</div>
          <button className="btn" style={{ marginTop: 16 }} onClick={reload}>Opnieuw proberen</button>
        </div>
      </div>
    );
  }

  const members = data.members.filter((m) => m.active);
  const modal = pinOpen && (
    <PinModal
      onClose={() => setPinOpen(false)}
      onSuccess={() => {
        setPinOpen(false);
        setAdmin(true);
        setView('admin');
        reload();
      }}
    />
  );
  const toastEl = (
    <>
      {busyCount > 0 && <div className="busybar" aria-hidden="true" />}
      {loadErr && <div className="offline" role="alert">Geen verbinding met de server. Wat je ziet kan verouderd zijn.</div>}
      <div role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <span>{toast}</span>
            {toastAction && (
              <button className="toastbtn" onClick={() => { const a = toastAction; setToast(''); setToastAction(null); a.run(); }}>
                {toastAction.label}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );

  // ---------- Beheer ----------
  if (view === 'admin' && admin) {
    return (
      <>
        <Admin data={data} act={act} reload={reload} onExit={() => setView('member')} onLogout={logoutAdmin} logoSrc={logoSrc} clubName={clubName} />
        {toastEl}
      </>
    );
  }

  // ---------- Inloggen: kies je gezicht ----------
  const meMember = members.find((m) => m.id === me);
  if (!meMember) {
    let last = null;
    try { last = localStorage.getItem(LAST_KEY); } catch {}
    return (
      <div className="shell">
        <main className="login">
          <Logo src={logoSrc} />
          <h1>{clubName}</h1>
          <p className="intro">
            Hier zie je jouw actiepunten, de volgende vergadering en wat er speelt.
            <br />
            <b>Tik op je eigen gezicht.</b> Een wachtwoord is niet nodig.
          </p>
          <div className="faces">
            {members.map((m) => (
              <button key={m.id} className={`face ${m.id === last ? 'last' : ''}`} onClick={() => pick(m.id)}>
                <Avatar m={m} size={72} />
                {m.name}
                {m.id === last && <span className="lastnote">Vorige keer</span>}
              </button>
            ))}
          </div>
          <button className="adminlink" onClick={gear}>Beheer</button>
        </main>
        {modal}
        {toastEl}
      </div>
    );
  }

  // ---------- Profiel ----------
  const nm = nextMeeting(data.meetings);
  const lm = lastMeeting(data.meetings);
  const agendaNext = (nm ? data.agenda.filter((a) => a.meeting_id === nm.id) : data.agenda.filter((a) => !a.meeting_id));
  const agendaMain = agendaNext.filter((a) => a.kind !== 'rondvraag');
  const rondvraag = agendaNext.filter((a) => a.kind === 'rondvraag');
  const myOpen = sortActions(openActionsFor(data, me));
  const myTasks = openTasksFor(data, me);
  const doneMonth = doneThisMonth(data, me);
  const lmDecisions = lm ? data.decisions.filter((d) => d.meeting_id === lm.id) : [];
  const navTab = tab === 'zoeken' ? '' : tab;

  return (
    <div className="shell">
      <a className="skip" href="#main">Naar de inhoud</a>
      <header className="topbar">
        <button className="avatarbtn" onClick={() => setMenuOpen(true)} aria-haspopup="dialog" aria-label={`Menu van ${meMember.name}: foto, uitleg, ander gezicht kiezen`}>
          <Avatar m={meMember} size={38} />
        </button>
        <div className="grow">
          <h1 className="title">{meMember.name}</h1>
          <div className="sub">{clubName}</div>
        </div>
        <button className={`iconbtn ${tab === 'zoeken' ? 'on' : ''}`} onClick={() => go('zoeken')} title="Zoeken" aria-label="Zoeken" aria-pressed={tab === 'zoeken'}><Icon name="search" /></button>
        <button className="iconbtn" onClick={gear} title="Beheer (voorzitter)" aria-label="Beheer (voorzitter)"><Icon name="gear" /></button>
      </header>

      <main id="main">
      {tab === 'home' && <Banner me={me} data={data} onGo={go} />}
      {tab !== 'home' && tab !== 'acties' && (
        <div className="section" style={{ paddingTop: 12 }}><Banner me={me} data={data} onGo={go} slim /></div>
      )}

      {tab === 'home' && (
        <>
          <div className="section">
            <MeetingCard meeting={nm} agenda={agendaNext} clubName={clubName} />
            <AttendanceBar meeting={nm} data={data} me={me} act={act} />
          </div>

          <div className="section">
            <h2>Mijn open punten {myOpen.length + myTasks.length > 0 && <span className="count">{myOpen.length + myTasks.length}</span>}</h2>
            {myOpen.length === 0 && myTasks.length === 0 && (
              <div className="card empty">
                Je hebt niets openstaan.
                <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
                  <button className="btn ghost small" onClick={() => go('agenda')}>Draag een agendapunt aan</button>
                </div>
              </div>
            )}
            {myOpen.map((a) => (
              <ActionCard key={a.id} a={a} data={data} me={me} act={act} showAssignee={false} />
            ))}
          </div>

          {myTasks.length > 0 && (
            <div className="section">
              <h2>Mijn taken bij activiteiten</h2>
              {myTasks.map((t) => {
                const a = data.activities.find((x) => x.id === t.activity_id);
                return (
                  <div className={`card ${isTaskLate(t) ? 'mark-late' : isSoon(t.deadline) ? 'mark-soon' : ''}`} key={t.id}>
                    <div className="check">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={(e) => act('activity_item_toggle', { actorId: me, id: t.id, done: e.target.checked })}
                        aria-label={`Taak ${t.title} afvinken`}
                      />
                      <div className="grow">
                        <div>{t.title}</div>
                        <div className="small muted">
                          {a?.title}
                          {t.deadline && !isTaskLate(t) && ` · deadline ${deadlineLabel(t.deadline)}`}
                          {isTaskLate(t) && <b style={{ color: 'var(--red)' }}> · {deadlineLabel(t.deadline)}</b>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button className="linkbtn" onClick={() => go('activiteiten')}>Naar alle activiteiten</button>
            </div>
          )}

          {doneMonth > 0 && (
            <div className="section" style={{ paddingTop: 4 }}>
              <div className="small muted">
                Je hebt deze maand {doneMonth} {doneMonth === 1 ? 'punt' : 'punten'} afgerond.
              </div>
            </div>
          )}

          <NewSince items={newItems} onGo={go} onRead={markRead} />

          {lm && (
          <div className="section">
            <h2>Vorige vergadering · {fmtDate(lm.meeting_date, { day: 'numeric', month: 'long' })}</h2>
            {(
              <div className="card">
                {lmDecisions.length > 0 && (
                  <>
                    <b>Besluiten</b>
                    <ul style={{ margin: '4px 0 10px 18px', padding: 0 }}>
                      {lmDecisions.map((d) => <li key={d.id}>{d.text}</li>)}
                    </ul>
                  </>
                )}
                {lm.notes ? <div className="notes">{lm.notes}</div> : <div className="muted small">Geen notulen ingevuld.</div>}
                <button className="linkbtn" onClick={() => go('archief')}>Alle vergaderingen bekijken</button>
              </div>
            )}
          </div>
          )}

          <InstallHint />
        </>
      )}

      {tab === 'acties' && <ActionsTab data={data} me={me} act={act} />}

      {tab === 'activiteiten' && (
        <div className="section">
          {data.activities.length === 0 && <div className="card empty">Er zijn nog geen activiteiten.</div>}
          {sortActivities(data.activities.filter((a) => a.status !== 'afgerond')).map((a) => (
            <ActivityCard key={a.id} activity={a} data={data} me={me} act={act} />
          ))}
          {data.activities.some((a) => a.status === 'afgerond') && (
            <>
              <h2 style={{ marginTop: 20 }}>Afgerond</h2>
              {sortActivities(data.activities.filter((a) => a.status === 'afgerond')).reverse().map((a) => (
                <ActivityCard key={a.id} activity={a} data={data} me={me} act={act} />
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'agenda' && (
        <>
          <div className="section" style={{ paddingBottom: 0 }}>
            <div className="row wrap">
              <button className={`chip ${agendaSub === 'volgende' ? 'on' : ''}`} aria-pressed={agendaSub === 'volgende'} onClick={() => setAgendaSub('volgende')}>Volgende vergadering</button>
              <button className={`chip ${agendaSub === 'besluiten' ? 'on' : ''}`} aria-pressed={agendaSub === 'besluiten'} onClick={() => setAgendaSub('besluiten')}>Besluiten</button>
              <button className={`chip ${agendaSub === 'archief' ? 'on' : ''}`} aria-pressed={agendaSub === 'archief'} onClick={() => setAgendaSub('archief')}>Archief</button>
            </div>
          </div>
          {agendaSub === 'volgende' && (
            <div className="section">
              <MeetingCard meeting={nm} agenda={agendaNext} clubName={clubName} />
              <AttendanceBar meeting={nm} data={data} me={me} act={act} />
              <h2 style={{ marginTop: 6 }}>Agenda</h2>
              {agendaMain.length === 0 && <div className="card empty">Nog geen agendapunten. Draag er zelf een aan.</div>}
              {agendaMain.map((it) => <AgendaCard key={it.id} item={it} data={data} me={me} act={act} />)}
              <AddAgenda me={me} act={act} />
              <h2 style={{ marginTop: 22 }}>Rondvraag</h2>
              {rondvraag.length === 0 && <div className="small muted" style={{ marginBottom: 8 }}>Nog geen vragen voor de rondvraag.</div>}
              {rondvraag.map((it) => <AgendaCard key={it.id} item={it} data={data} me={me} act={act} />)}
              <AddAgenda me={me} act={act} presetKind="rondvraag" label="Ik heb een rondvraag" ghost />
            </div>
          )}
          {agendaSub === 'besluiten' && <DecisionsTab data={data} />}
          {agendaSub === 'archief' && <ArchiveTab data={data} />}
        </>
      )}

      {tab === 'wist' && <WistTab data={data} me={me} act={act} />}

      {tab === 'zoeken' && <SearchPanel data={data} onGo={go} />}
      </main>

      <nav className="tabs" aria-label="Hoofdmenu">
        <div className="inner">
          {[['home', 'Home'], ['acties', 'Acties'], ['activiteiten', 'Activiteiten'], ['agenda', 'Agenda'], ['wist', 'Wist u dat']].map(([k, l]) => (
            <button key={k} className={`tab ${navTab === k ? 'on' : ''}`} aria-current={navTab === k ? 'page' : undefined} onClick={() => go(k)}>
              <Icon name={k} />
              <span>{l}</span>
            </button>
          ))}
        </div>
      </nav>
      {modal}
      {welcome && <WelcomeModal name={meMember.name} clubName={clubName} onClose={() => setWelcome(false)} />}
      {photoOpen && <PhotoModal member={meMember} me={me} act={act} onClose={() => setPhotoOpen(false)} />}
      {menuOpen && (
        <ProfileMenu
          member={meMember}
          onClose={() => setMenuOpen(false)}
          onPhoto={() => { setMenuOpen(false); setPhotoOpen(true); }}
          onHelp={() => { setMenuOpen(false); setWelcome(true); }}
          onSwitch={() => { setMenuOpen(false); switchUser(); }}
        />
      )}
      {toastEl}
    </div>
  );
}
