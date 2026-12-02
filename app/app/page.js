'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WelcomeModal } from './components/ui';
import { ArchiveTab, DecisionsTab, PhotoModal, WistTab, computeNew } from './components/Member';
import {
  ActionDetail,
  ActionsScreen,
  ActivitiesScreen,
  ActivityDetail,
  AgendaScreen,
  HomeScreen,
  MeetingDetail,
  MoreScreen,
  NotificationsSheet,
  PinScreen,
  SearchScreen,
  StartScreen,
  SubPage,
  useAlerts,
} from './components/Screens';
import Admin from './components/Admin';
import { useAutoLabel } from '@/lib/a11y';
import { Icon } from '@/lib/icons';
import { brandShades, ctaShades } from '@/lib/format';

const ME_KEY = 'sr_me';
const LAST_KEY = 'sr_last'; // wie op dit apparaat het laatst is gekozen (blijft na "Ik ben iemand anders")
const THEME_KEY = 'sr_theme'; // auto | licht | donker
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
const TABS = [['home', 'Home'], ['acties', 'Acties'], ['activiteiten', 'Activiteiten'], ['agenda', 'Agenda'], ['meer', 'Meer']];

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
  const [view, setView] = useState('member'); // member | admin | pin
  const [tab, setTab] = useState('home');
  const [screen, setScreen] = useState(null); // detailpagina boven het tabblad: { name, id }
  const [welcome, setWelcome] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [theme, setThemeState] = useState('auto');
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
      const th = localStorage.getItem(THEME_KEY);
      if (th === 'licht' || th === 'donker') setThemeState(th);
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

  // Thema: automatisch (volgt de telefoon), licht of donker.
  useEffect(() => {
    const el = document.documentElement;
    if (theme === 'licht') el.dataset.theme = 'light';
    else if (theme === 'donker') el.dataset.theme = 'dark';
    else delete el.dataset.theme;
  }, [theme]);
  function setTheme(t) {
    setThemeState(t);
    try { if (t === 'auto') localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, t); } catch {}
  }

  // Clubkleuren uit de instellingen toepassen.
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
  useEffect(() => { document.title = clubName; }, [clubName]);

  // Een opgeslagen profiel dat niet meer bestaat of niet meer actief is, wissen we.
  useEffect(() => {
    if (data && me && !data.members.some((m) => m.id === me && m.active)) {
      setMe(null);
      try { localStorage.removeItem(ME_KEY); } catch {}
    }
  }, [data, me]);

  // Bij elk ander scherm bovenaan beginnen.
  useEffect(() => { window.scrollTo(0, 0); }, [me, tab, screen]);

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
    if (!me) return undefined;
    const ping = () => {
      if (document.visibilityState !== 'visible') return;
      fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'member_seen', actorId: me }) }).catch(() => {});
    };
    ping();
    document.addEventListener('visibilitychange', ping);
    return () => document.removeEventListener('visibilitychange', ping);
  }, [me]);

  const [busyCount, setBusyCount] = useState(0);
  const inflight = useRef(new Set());
  const toastMs = useRef(3500);
  const [toastAction, setToastAction] = useState(null); // { label, run } voor "Ongedaan maken"
  const say = useCallback((msg, ms = 3500, action = null) => {
    toastMs.current = ms;
    setToastAction(action);
    setToast(msg);
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), toastMs.current);
    return () => clearTimeout(t);
  }, [toast]);
  const actRef = useRef(null);

  const act = useCallback(
    async (type, payload = {}) => {
      // Dezelfde handeling die nog loopt negeren we (voorkomt dubbel verzenden bij dubbel tikken).
      const key = type + JSON.stringify(payload);
      if (inflight.current.has(key)) return null;
      inflight.current.add(key);
      setBusyCount((n) => n + 1);
      try {
        const r = await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type, ...payload }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) {
          say(j.error || 'Dat is niet gelukt. Probeer het opnieuw.', 6500);
          if (r.status === 401) setAdmin(false);
          return null;
        }
        await reload();
        if (j.spawned) say('Klaar. De volgende ronde van dit herhalende actiepunt is aangemaakt.', 5000);
        else if (type === 'action_status' && payload.status === 'klaar' && payload.prev && payload.prev !== 'klaar') {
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
    setScreen(null);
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
    setScreen(null);
    try { localStorage.removeItem(ME_KEY); } catch {}
  }
  function toAdmin() {
    if (admin) setView('admin');
    else setView('pin');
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
    setBellOpen(false);
  }

  // Navigatie: een tabblad kiezen of een detailpagina openen.
  const nav = useMemo(() => ({
    tab: (t) => { setScreen(null); setTab(t === 'wist' ? 'meer' : t === 'archief' ? 'agenda' : t); if (t === 'wist') setScreen({ name: 'wist' }); if (t === 'archief') setScreen({ name: 'archief' }); },
    open: (name, id = null) => setScreen({ name, id }),
  }), []);

  const newItems = useMemo(() => (data && me ? computeNew(data, me, seen) : []), [data, me, seen]);
  const alerts = useAlerts(data || { actions: [], activity_items: [], activities: [], meetings: [], attendance: [], people: [] }, me, newItems);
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
  if (view === 'pin' || (view === 'admin' && !admin)) {
    return (
      <>
        <PinScreen logoSrc={logoSrc} onBack={() => setView('member')} onSuccess={() => { setAdmin(true); setView('admin'); reload(); }} />
        {toastEl}
      </>
    );
  }

  // ---------- Start: lid of voorzitter ----------
  const members = data.members.filter((m) => m.active);
  const meMember = members.find((m) => m.id === me);
  if (!meMember) {
    let last = null;
    try { last = localStorage.getItem(LAST_KEY); } catch {}
    return (
      <>
        <StartScreen clubName={clubName} logoSrc={logoSrc} members={members} last={last} onPick={pick} onAdmin={toAdmin} />
        {toastEl}
      </>
    );
  }

  // ---------- Ledenomgeving ----------
  const back = () => setScreen(null);
  let content;
  if (screen) {
    const { name, id } = screen;
    if (name === 'actie') content = <ActionDetail data={data} me={me} act={act} id={id} onBack={back} />;
    else if (name === 'activiteit') content = <ActivityDetail data={data} me={me} act={act} id={id} onBack={back} />;
    else if (name === 'vergadering') content = <MeetingDetail data={data} me={me} act={act} id={id} clubName={clubName} onBack={back} />;
    else if (name === 'zoeken') content = <SearchScreen data={data} nav={nav} onBack={back} />;
    else if (name === 'wist') content = <SubPage title="Wist u dat" onBack={back}><WistTab data={data} me={me} act={act} /></SubPage>;
    else if (name === 'besluiten') content = <SubPage title="Besluiten" onBack={back}><DecisionsTab data={data} /></SubPage>;
    else if (name === 'archief') content = <SubPage title="Archief" onBack={back}><ArchiveTab data={data} /></SubPage>;
  } else if (tab === 'home') {
    content = <HomeScreen data={data} me={me} meMember={meMember} act={act} nav={nav} alertCount={alerts.count} onBell={() => setBellOpen(true)} />;
  } else if (tab === 'acties') {
    content = <ActionsScreen data={data} me={me} nav={nav} />;
  } else if (tab === 'activiteiten') {
    content = <ActivitiesScreen data={data} nav={nav} />;
  } else if (tab === 'agenda') {
    content = <AgendaScreen data={data} nav={nav} />;
  } else {
    content = (
      <MoreScreen
        meMember={meMember}
        alertCount={alerts.count}
        theme={theme}
        setTheme={setTheme}
        nav={nav}
        onPhoto={() => setPhotoOpen(true)}
        onHelp={() => setWelcome(true)}
        onBell={() => setBellOpen(true)}
        onAdmin={toAdmin}
        onSwitch={switchUser}
      />
    );
  }

  return (
    <div className={`shell ${tab === 'home' && !screen ? 'wide-home' : ''}`}>
      <a className="skip" href="#main">Naar de inhoud</a>
      <main id="main">{content}</main>

      <nav className="tabs" aria-label="Hoofdmenu">
        <div className="inner">
          {TABS.map(([k, l]) => {
            const on = tab === k;
            return (
              <button key={k} className={`tab ${on ? 'on' : ''}`} aria-current={on && !screen ? 'page' : undefined} onClick={() => nav.tab(k)}>
                <span className="tabicon"><Icon name={k === 'home' && on ? 'homeFilled' : k} /></span>
                <span>{l}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {welcome && <WelcomeModal name={meMember.name} clubName={clubName} onClose={() => setWelcome(false)} />}
      {photoOpen && <PhotoModal member={meMember} me={me} act={act} onClose={() => setPhotoOpen(false)} />}
      {bellOpen && (
        <NotificationsSheet
          alerts={alerts}
          newItems={newItems}
          onRead={markRead}
          onClose={() => setBellOpen(false)}
          onGo={(t) => { setBellOpen(false); nav.tab(t); }}
        />
      )}
      {toastEl}
    </div>
  );
}
