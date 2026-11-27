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
import { Icon } from '@/lib/icons';
import {
  brandShades,
  ctaShades,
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
    return (
      <div className="banner warn" role="status">
        <Icon name="megaphone" />
        <span className="grow">
          <b>Volgende vergadering {countdownLabel(nm.meeting_date)}</b>
          <br />
          <span className="cap">{fmtDate(nm.meeting_date)}</span>. Laat even weten of je komt.
        </span>
      </div>
    );
  }
  if (!msg) return null;
  const kind = late > 0 ? 'late' : 'warn';
  if (slim) {
    return (
      <button className={`banner ${kind}`} onClick={() => onGo(go)}>
        <Icon name="megaphone" />
        <span className="grow">{msg}</span>
        <Icon name="chevron" />
      </button>
    );
  }
  return (
    <div className={`banner ${kind}`} role="status">
      <Icon name="megaphone" />
      <span className="grow">{msg}</span>
      <div className="cta">
        <button className="btn small" onClick={() => onGo(go)}>{cta}</button>
      </div>
    </div>
  );
}

// Deadline als kort label rechts in een lijstregel: rood als te laat of vandaag, blauw binnen een week.
function DueLabel({ d, late }) {
  if (!d) return null;
  const n = daysUntil(d);
  const text = deadlineLabel(d);
  const cls = late || n === 0 ? 'late' : n <= 7 ? 'soon' : '';
  return <span className={`due ${cls}`}>{text.charAt(0).toUpperCase() + text.slice(1)}</span>;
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
  const [focusId, setFocusId] = useState(null);
  const [showDoneInit, setShowDoneInit] = useState(false);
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
    if (meta) meta.setAttribute('content', shades?.brand || '#1e3a8a');
  }, [settings?.brand_color]);

  // Tweede clubkleur (oranje actieknoppen en tellers).
  useEffect(() => {
    const c = ctaShades(settings?.accent_color);
    const root = document.documentElement.style;
    if (c) {
      root.setProperty('--cta', c.cta);
      root.setProperty('--cta-ink', c.ink);
    } else {
      ['--cta', '--cta-ink'].forEach((k) => root.removeProperty(k));
    }
  }, [settings?.accent_color]);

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
  // focus: id van een actiepunt dat op de tab Acties moet oplichten; done: ook afgeronde tonen.
  function go(t, focus = null, done = false) {
    if (t === 'archief') { setTab('agenda'); setAgendaSub('archief'); }
    else { setTab(t); if (t === 'agenda') setAgendaSub('volgende'); }
    setFocusId(focus);
    setShowDoneInit(done);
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
          {/* "Spelersraad HHC'09" wordt "HHC'09" groot met "Spelersraad" eronder, zoals in het ontwerp. */}
          {(() => {
            const m = /^spelersraad\s+(.+)$/i.exec(clubName);
            return m ? (
              <>
                <h1>{m[1]}</h1>
                <p className="clubsub">Spelersraad</p>
              </>
            ) : (
              <h1>{clubName}</h1>
            );
          })()}
          <p className="intro">
            Tik op jouw gezicht om je omgeving te openen.
            <br />
            <span className="muted small">Een wachtwoord is niet nodig.</span>
          </p>
          <div className="faces">
            {members.map((m) => (
              <button key={m.id} className={`face ${m.id === last ? 'last' : ''}`} onClick={() => pick(m.id)}>
                <Avatar m={m} size={64} />
                {m.name}
                {m.id === last && <span className="lastnote">Vorige keer</span>}
              </button>
            ))}
          </div>
          <button className="adminbtn" onClick={gear}><Icon name="gear" /> Beheer</button>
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
    <div className={`shell ${tab === 'home' ? 'wide-home' : ''}`}>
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
      {tab !== 'home' && tab !== 'acties' && (
        <div className="section" style={{ paddingTop: 12 }}><Banner me={me} data={data} onGo={go} slim /></div>
      )}

      {tab === 'home' && (
        <div className="homegrid">
          {/* Links: melding, vergadering en "Kom je?" */}
          <div>
            <Banner me={me} data={data} onGo={go} />
            <div className="section">
              <MeetingCard meeting={nm} agenda={agendaNext} clubName={clubName} />
              <AttendanceBar meeting={nm} data={data} me={me} act={act} />
            </div>
          </div>

          {/* Rechts (of eronder op de telefoon): compacte lijsten */}
          <div className="section">
            <section className="card listcard" aria-labelledby="h_mine">
              <div className="lhead">
                <h2 id="h_mine">Mijn open actiepunten</h2>
                {myOpen.length > 0 && <span className="badge" aria-label={`${myOpen.length} open`}>{myOpen.length}</span>}
              </div>
              {myOpen.length === 0 && (
                <div style={{ padding: '4px 18px 14px' }}>
                  <div className="muted">Je hebt geen actiepunten openstaan.</div>
                  <button className="btn ghost small" style={{ marginTop: 10 }} onClick={() => go('agenda')}>Draag een agendapunt aan</button>
                </div>
              )}
              {myOpen.map((a) => (
                <button key={a.id} className="lrow" onClick={() => go('acties', a.id)}>
                  <Icon name="dot" className="bullet" />
                  <span className="grow">{a.title}</span>
                  <DueLabel d={a.deadline} late={isLate(a)} />
                  <Icon name="chevron" className="chev" />
                </button>
              ))}
            </section>

            {myTasks.length > 0 && (
              <section className="card listcard" aria-labelledby="h_tasks">
                <div className="lhead">
                  <h2 id="h_tasks">Mijn taken bij activiteiten</h2>
                  <span className="badge" aria-label={`${myTasks.length} open`}>{myTasks.length}</span>
                </div>
                {myTasks.map((t) => {
                  const a = data.activities.find((x) => x.id === t.activity_id);
                  return (
                    <button key={t.id} className="lrow" onClick={() => go('activiteiten')}>
                      <span className="grow">
                        {t.title}
                        <span className="lsub">
                          {a?.title}
                          {a?.activity_date && <> · <span className="cap">{fmtDate(a.activity_date)}</span></>}
                        </span>
                      </span>
                      <DueLabel d={t.deadline} late={isTaskLate(t)} />
                      <Icon name="chevron" className="chev" />
                    </button>
                  );
                })}
              </section>
            )}

            {doneMonth > 0 && (
              <button className="card linkcard" onClick={() => go('acties', null, true)}>
                <Icon name="checkCircle" className="lead green" />
                <span className="grow">
                  <span className="ltitle">Deze maand afgerond</span>
                  <span className="lsub">{doneMonth} van {doneMonth + myOpen.length + myTasks.length}</span>
                </span>
                <Icon name="chevron" className="chev" />
              </button>
            )}

            <NewSince items={newItems} onGo={go} onRead={markRead} />

            {lm && (
              <button className="card linkcard" onClick={() => go('archief')}>
                <Icon name="agenda" className="lead blue" />
                <span className="grow">
                  <span className="ltitle">Vorige vergadering</span>
                  <span className="lsub">
                    {fmtDate(lm.meeting_date, { day: 'numeric', month: 'long' })}
                    {lmDecisions.length > 0 && ` · ${lmDecisions.length} ${lmDecisions.length === 1 ? 'besluit' : 'besluiten'}`}
                  </span>
                </span>
                <Icon name="chevron" className="chev" />
              </button>
            )}

            <InstallHint />
          </div>
        </div>
      )}

      {tab === 'acties' && <ActionsTab data={data} me={me} act={act} focusId={focusId} showDoneInit={showDoneInit} onFocused={() => setFocusId(null)} />}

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
              <Icon name={k === 'home' && navTab === 'home' ? 'homeFilled' : k} />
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
