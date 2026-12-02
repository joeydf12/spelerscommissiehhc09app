'use client';
// Schermen van de ledenomgeving in het ontwerp van december 2026:
// start, pincode, Home, Acties (+ detail), Activiteiten (+ detail), Agenda (kalender + vergadering), Meer, Zoeken en Meldingen.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar,
  ActionCard,
  ActivityCard,
  AgendaCard,
  AttendanceBar,
  Attachments,
  CalendarButton,
  ConfirmButton,
  Pill,
} from './ui';
import { AddAgenda, InstallHint } from './Member';
import { Icon } from '@/lib/icons';
import { useDialog } from '@/lib/a11y';
import {
  countdownLabel,
  daysUntil,
  deadlineLabel,
  fmtDate,
  fmtTime,
  isLate,
  isSoon,
  isTaskLate,
  isMineAction,
  isMineTask,
  joinNames,
  nextMeeting,
  openActionsFor,
  openTasksFor,
  peopleIds,
  sortActions,
  sortActivities,
  todayStr,
  ATTEND_LABEL,
  KIND_LABEL,
  STATUS_LABEL,
  ACTIVITY_STATUS_LABEL,
  RECURRENCE_PILL,
} from '@/lib/format';

/* =================== Kleine bouwstenen =================== */

// Deadline als kort label: rood als te laat of vandaag, blauw binnen een week.
export function DueLabel({ d, late }) {
  if (!d) return null;
  const n = daysUntil(d);
  const text = deadlineLabel(d);
  const cls = late || n === 0 ? 'late' : n <= 7 ? 'soon' : '';
  return <span className={`due ${cls}`}>{text.charAt(0).toUpperCase() + text.slice(1)}</span>;
}

// Kop van een tabblad: grote titel met icoonknoppen rechts.
function TabHeader({ title, children }) {
  return (
    <header className="pagehead">
      <h1>{title}</h1>
      <div className="row" style={{ gap: 8 }}>{children}</div>
    </header>
  );
}

// Kop van een detailpagina: terugknop en titel.
function DetailHeader({ title, onBack, right }) {
  return (
    <header className="pagehead detail">
      <button className="roundbtn" onClick={onBack} aria-label="Terug"><Icon name="back" /></button>
      <h1 className="grow">{title}</h1>
      {right}
    </header>
  );
}

// Overlappende gezichtjes met een teller.
function FaceStack({ people, max = 4 }) {
  if (!people.length) return null;
  return (
    <span className="facestack" aria-label={joinNames(people.map((p) => p.name))}>
      {people.slice(0, max).map((m) => <Avatar key={m.id} m={m} size={26} />)}
      {people.length > max && <span className="more">+{people.length - max}</span>}
    </span>
  );
}

const PRIO = { hoog: ['Hoog', 'prio-hoog'], normaal: ['Normaal', 'prio-normaal'], laag: ['Laag', 'prio-laag'] };

// Beeld bij een activiteit: geen foto beschikbaar, dus een eigen illustratie die bij het onderwerp past.
export function ActivityArt({ activity, tall = false }) {
  const t = (activity.title || '').toLowerCase();
  const kind = /kroeg|bier|borrel|stap/.test(t) ? 'beer'
    : /dart/.test(t) ? 'target'
    : /quiz|plaatje|raad/.test(t) ? 'quiz'
    : /sint|kerst|dobbel/.test(t) ? 'gift'
    : /bbq|barbecue|eten|diner/.test(t) ? 'flame'
    : 'ball';
  return (
    <div className={`art art-${kind} ${tall ? 'tall' : ''}`} aria-hidden="true">
      <span className="art-sun" />
      <span className="art-wave" />
      <Icon name={kind} className="art-icon" />
    </div>
  );
}

/* =================== Start en pincode =================== */

export function StartScreen({ clubName, logoSrc, members, last, onPick, onAdmin }) {
  const [step, setStep] = useState('start');
  if (step === 'faces') {
    return (
      <div className="shell">
        <main className="facescreen">
          <DetailHeader title="Wie ben jij?" onBack={() => setStep('start')} />
          <p className="muted" style={{ margin: '0 16px 18px' }}>Tik op je eigen gezicht. Een wachtwoord is niet nodig.</p>
          <div className="faces" style={{ padding: '0 16px' }}>
            {members.map((m) => (
              <button key={m.id} className={`face ${m.id === last ? 'last' : ''}`} onClick={() => onPick(m.id)}>
                <Avatar m={m} size={64} />
                {m.name}
                {m.id === last && <span className="lastnote">Vorige keer</span>}
              </button>
            ))}
          </div>
        </main>
      </div>
    );
  }
  return (
    <div className="shell">
      <main className="startscreen">
        <div className="wave-top" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="startlogo" src={logoSrc} alt={`Logo ${clubName}`} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <h1>Welkom bij de Spelersraad</h1>
        <p>Blijf op de hoogte, zie je taken en doe mee!</p>
        <div className="stack startbtns">
          <button className="btn cta" onClick={() => setStep('faces')}>Ik ben lid</button>
          <button className="btn ghost" onClick={onAdmin}><Icon name="lock" />Voorzitter</button>
        </div>
        <div className="wave-bottom" aria-hidden="true" />
      </main>
    </div>
  );
}

export function PinScreen({ logoSrc, onBack, onSuccess }) {
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const pinRef = useRef(pin);
  pinRef.current = pin;

  async function submit() {
    const p = pinRef.current;
    if (!p || busy) return;
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pin: p }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'Inloggen mislukt'); setPin(''); }
      else onSuccess();
    } catch {
      setErr('Geen verbinding. Probeer het opnieuw.');
    }
    setBusy(false);
  }
  const add = (d) => { setErr(''); setPin((p) => (p + d).slice(0, 12)); };
  const del = () => setPin((p) => p.slice(0, -1));

  // Ook typen met een toetsenbord (laptop).
  useEffect(() => {
    function onKey(e) {
      if (/^\d$/.test(e.key)) add(e.key);
      else if (e.key === 'Backspace') del();
      else if (e.key === 'Enter') submit();
      else if (e.key === 'Escape') onBack();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dots = Math.max(4, pin.length);
  return (
    <div className="shell">
      <main className="pinscreen">
        <div className="pagehead detail">
          <button className="roundbtn" onClick={onBack} aria-label="Terug"><Icon name="back" /></button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pinlogo" src={logoSrc} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        <h1>Voer je pincode in</h1>
        <p className="muted">Alleen voor de voorzitter</p>
        <div className="pindots" role="status" aria-live="polite" aria-label={`${pin.length} ${pin.length === 1 ? 'cijfer' : 'cijfers'} ingevoerd`}>
          {Array.from({ length: dots }).map((_, i) => <span key={i} className={i < pin.length ? 'on' : ''} />)}
        </div>
        {err && <div className="err" role="alert">{err}</div>}
        <div className="keypad big">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => <button type="button" key={d} onClick={() => add(d)}>{d}</button>)}
          <button type="button" className="ok" aria-label="Inloggen" disabled={!pin || busy} onClick={submit}>
            {busy ? '…' : <Icon name="check" />}
          </button>
          <button type="button" onClick={() => add('0')}>0</button>
          <button type="button" aria-label="Laatste cijfer wissen" onClick={del}><Icon name="backspace" /></button>
        </div>
        <p className="small muted" style={{ marginTop: 14 }}>Tik op het vinkje om in te loggen.</p>
      </main>
    </div>
  );
}

/* =================== Meldingen =================== */

// Wat er dringend is of nieuw sinds je laatste bezoek, achter de bel op Home.
export function useAlerts(data, me, newItems) {
  return useMemo(() => {
    const acts = openActionsFor(data, me);
    const tasks = openTasksFor(data, me);
    const late = acts.filter(isLate).length + tasks.filter(isTaskLate).length;
    const soon = acts.filter((a) => isSoon(a.deadline)).length + tasks.filter((t) => isSoon(t.deadline)).length;
    const nm = nextMeeting(data.meetings);
    const ask = !!nm && daysUntil(nm.meeting_date) >= 0 && daysUntil(nm.meeting_date) <= 7 && !data.attendance.some((r) => r.meeting_id === nm.id && r.member_id === me);
    const urgent = [];
    if (late) urgent.push({ key: 'late', icon: 'clock', cls: 'late', text: `${late} ${late === 1 ? 'punt is' : 'punten zijn'} te laat`, go: 'acties' });
    if (soon) urgent.push({ key: 'soon', icon: 'clock', cls: 'soon', text: `${soon} ${soon === 1 ? 'punt moet' : 'punten moeten'} binnen twee dagen af`, go: 'acties' });
    if (ask) urgent.push({ key: 'ask', icon: 'megaphone', cls: '', text: `De vergadering is ${countdownLabel(nm.meeting_date)}. Laat even weten of je komt.`, go: 'home' });
    return { urgent, count: urgent.length + newItems.length };
  }, [data, me, newItems]);
}

export function NotificationsSheet({ alerts, newItems, onGo, onRead, onClose }) {
  const dlg = useRef(null);
  useDialog(dlg, onClose);
  const empty = alerts.urgent.length === 0 && newItems.length === 0;
  return (
    <div className="overlay sheet" onClick={onClose}>
      <div className="modal" ref={dlg} role="dialog" aria-modal="true" aria-labelledby="t_meld" onClick={(e) => e.stopPropagation()}>
        <button className="xbtn" onClick={onClose} aria-label="Sluiten"><Icon name="close" /></button>
        <h3 id="t_meld">Meldingen</h3>
        {empty && <p className="muted">Je bent helemaal bij. Er is niets nieuws.</p>}
        <div className="menu">
          {alerts.urgent.map((u) => (
            <button key={u.key} onClick={() => onGo(u.go)}>
              <Icon name={u.icon} className={u.cls === 'late' ? 'red' : 'blue'} />
              <span className="grow">{u.text}</span>
              <Icon name="chevron" className="chev" />
            </button>
          ))}
          {newItems.map((i) => (
            <button key={i.key} onClick={() => onGo(i.tab)}>
              <Icon name="star" className="orange" />
              <span className="grow">{i.text}</span>
              <Icon name="chevron" className="chev" />
            </button>
          ))}
        </div>
        {newItems.length > 0 && <button className="btn ghost block" style={{ marginTop: 12 }} onClick={onRead}>Alles gelezen</button>}
      </div>
    </div>
  );
}

/* =================== Home =================== */

export function HomeScreen({ data, me, meMember, act, nav, alertCount, onBell }) {
  const nm = nextMeeting(data.meetings);
  const mine = data.attendance.find((r) => nm && r.meeting_id === nm.id && r.member_id === me)?.status;
  const acts = sortActions(openActionsFor(data, me));
  const tasks = openTasksFor(data, me);
  const rows = [
    ...acts.map((a) => ({ key: a.id, title: a.title, d: a.deadline, late: isLate(a), go: () => nav.open('actie', a.id) })),
    ...tasks.map((t) => ({ key: t.id, title: t.title, sub: data.activities.find((x) => x.id === t.activity_id)?.title, d: t.deadline, late: isTaskLate(t), go: () => nav.open('activiteit', t.activity_id) })),
  ].sort((a, b) => (a.d || '9999').localeCompare(b.d || '9999'));
  const wist = data.wist[0];
  const time = nm && /(\d{1,2}[:.]\d{2})/.exec(nm.title)?.[1];
  const title = nm ? nm.title.replace(/\s*\(\d{1,2}[:.]\d{2}\)\s*/, '').trim() : '';
  const comingLabel = { komt: 'Je komt', misschien: 'Misschien', komt_niet: 'Je kunt niet' };

  return (
    <>
      <header className="homehead">
        <button className="avatarbtn" onClick={() => nav.tab('meer')} aria-label="Naar je profiel">
          <Avatar m={meMember} size={44} />
        </button>
        <div className="grow">
          <h1>Hoi {meMember.name} <span aria-hidden="true">👋</span></h1>
          <div className="muted">Fijn dat je er bent!</div>
        </div>
        <button className="roundbtn bell" onClick={onBell} aria-label={alertCount ? `Meldingen, ${alertCount} nieuw` : 'Meldingen'}>
          <Icon name="bell" />
          {alertCount > 0 && <span className="dotbadge">{alertCount}</span>}
        </button>
      </header>

      <div className="section homegrid">
        <div>
          {/* Volgende vergadering met "Kom je?" */}
          <section className="meetcard" aria-labelledby="h_meet">
            <button className="meetlink" onClick={() => nm && nav.open('vergadering', nm.id)} disabled={!nm}>
              <span className="meeticon"><Icon name="agenda" /></span>
              <span className="grow">
                <span id="h_meet" className="meetlabel">Volgende vergadering</span>
                {nm ? (
                  <>
                    <span className="meetdate cap">{fmtDate(nm.meeting_date)}</span>
                    <span className="meetsub">{time ? `${time} – ` : ''}{title} · {countdownLabel(nm.meeting_date)}</span>
                  </>
                ) : (
                  <span className="meetdate">Nog niet gepland</span>
                )}
              </span>
              {nm && <Icon name="chevron" />}
            </button>
            {nm && (
              <div className="attendrow">
                <span className="attendq">Kom je?</span>
                <button
                  className={`btn cta block ${mine === 'komt' ? 'chosen' : ''}`}
                  aria-pressed={mine === 'komt'}
                  onClick={() => act('attendance_set', { actorId: me, meetingId: nm.id, status: 'komt' })}
                >
                  <Icon name="check" />{mine === 'komt' ? 'Je komt' : 'Ik kom'}
                </button>
                <div className="attendalt">
                  {['misschien', 'komt_niet'].map((k) => (
                    <button key={k} className={mine === k ? 'on' : ''} aria-pressed={mine === k} onClick={() => act('attendance_set', { actorId: me, meetingId: nm.id, status: k })}>
                      {mine === k && <Icon name="check" />}{k === 'misschien' ? 'Misschien' : 'Ik kan niet'}
                    </button>
                  ))}
                </div>
                {mine && mine !== 'komt' && <span className="sr-only" role="status">Doorgegeven: {comingLabel[mine]}</span>}
              </div>
            )}
          </section>
        </div>

        <div>
          {/* Open actiepunten */}
          <section className="card listcard" aria-labelledby="h_open">
            <div className="lhead">
              <h2 id="h_open"><Icon name="acties" className="blue" /> Open actiepunten</h2>
              {rows.length > 0 && <span className="badge" aria-label={`${rows.length} open`}>{rows.length}</span>}
            </div>
            {rows.length === 0 && (
              <div style={{ padding: '0 18px 16px' }}>
                <p className="muted" style={{ margin: '0 0 10px' }}>Je hebt niets openstaan. Lekker bezig!</p>
                <button className="btn ghost small" onClick={() => nav.tab('activiteiten')}>Kijk waar je kunt helpen</button>
              </div>
            )}
            {rows.slice(0, 5).map((r) => (
              <button key={r.key} className="lrow" onClick={r.go}>
                <span className="odot" aria-hidden="true" />
                <span className="grow">
                  <span className="ltitle2">{r.title}</span>
                  {r.sub && <span className="lsub">Taak bij {r.sub}</span>}
                </span>
                <DueLabel d={r.d} late={r.late} />
                <Icon name="chevron" className="chev" />
              </button>
            ))}
            <button className="morelink" onClick={() => nav.tab('acties')}>Bekijk alle actiepunten <Icon name="arrow" /></button>
          </section>

          {/* Wist u dat */}
          <button className="card wistcard" onClick={() => nav.open('wist')}>
            <Icon name="bulb" className="lead" />
            <span className="grow">
              <span className="ltitle">Wist u dat?</span>
              <span className="lsub clamp2">{wist ? `…${wist.body.replace(/^wist u dat[\s….]*/i, '')}` : 'Nog geen wist-u-datjes. Plaats de eerste!'}</span>
            </span>
            <Icon name="chevron" className="chev" />
          </button>
        </div>
      </div>
    </>
  );
}

/* =================== Acties =================== */

const FILTERS = [
  ['open', 'Open', (a) => a.status === 'open'],
  ['bezig', 'In behandeling', (a) => a.status === 'bezig' || a.status === 'wacht'],
  ['klaar', 'Afgerond', (a) => a.status === 'klaar'],
];

export function ActionsScreen({ data, me, nav }) {
  const [filter, setFilter] = useState('open');
  const [scope, setScope] = useState('mine');
  const [scopeOpen, setScopeOpen] = useState(false);
  const base = data.actions.filter((a) => (scope === 'mine' ? isMineAction(data, a, me) : true));
  const fn = FILTERS.find((f) => f[0] === filter)[2];
  const list = sortActions(base.filter(fn));
  return (
    <>
      <TabHeader title="Acties">
        <button className="roundbtn" onClick={() => nav.open('zoeken')} aria-label="Zoeken"><Icon name="search" /></button>
        <button className={`roundbtn ${scope === 'all' ? 'on' : ''}`} onClick={() => setScopeOpen(!scopeOpen)} aria-expanded={scopeOpen} aria-label="Filter: van wie">
          <Icon name="filter" />
        </button>
      </TabHeader>
      <div className="section" style={{ paddingTop: 4 }}>
        {scopeOpen && (
          <div className="card scopecard">
            <span className="small muted">Laat zien:</span>
            <div className="row wrap" style={{ gap: 8, marginTop: 6 }}>
              <button className={`chip ${scope === 'mine' ? 'on' : ''}`} aria-pressed={scope === 'mine'} onClick={() => { setScope('mine'); setScopeOpen(false); }}>Alleen mijn punten</button>
              <button className={`chip ${scope === 'all' ? 'on' : ''}`} aria-pressed={scope === 'all'} onClick={() => { setScope('all'); setScopeOpen(false); }}>Wat iedereen doet</button>
            </div>
          </div>
        )}
        <div className="chips" role="group" aria-label="Status">
          {FILTERS.map(([k, l, f]) => (
            <button key={k} className={`chip ${filter === k ? 'on' : ''}`} aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {l}{k === 'open' && ` (${base.filter(f).length})`}
            </button>
          ))}
        </div>
        {scope === 'all' && <p className="small muted" style={{ margin: '0 0 8px' }}>Je ziet de punten van iedereen.</p>}
        {list.length === 0 && (
          <div className="card empty">
            {filter === 'open' ? 'Geen open actiepunten.' : filter === 'bezig' ? 'Er wordt nu aan niets gewerkt.' : 'Nog niets afgerond.'}
          </div>
        )}
        {list.map((a) => <ActionRow key={a.id} a={a} data={data} onOpen={() => nav.open('actie', a.id)} />)}
      </div>
    </>
  );
}

function ActionRow({ a, data, onOpen }) {
  const people = [a.assignee_id, ...peopleIds(data, 'action', a.id)].map((id) => data.members.find((m) => m.id === id)).filter(Boolean);
  const late = isLate(a);
  const [pl, pc] = PRIO[a.priority] || PRIO.normaal;
  return (
    <button id={`act-${a.id}`} className={`card actrow ${late ? 'mark-late' : ''}`} onClick={onOpen}>
      <span className="grow">
        <span className={`acttitle ${a.status === 'klaar' ? 'done' : ''}`}>{a.title}</span>
        <span className="actmeta">
          <span className="row" style={{ gap: 6 }}>
            <Icon name="agenda" className="mini" />
            {a.status === 'klaar' ? 'Afgerond' : a.deadline ? <DueLabel d={a.deadline} late={late} /> : 'Geen deadline'}
          </span>
          {a.status === 'wacht' && <Pill kind="wacht">Wacht</Pill>}
          <span className={`prio ${pc}`}>{pl}</span>
        </span>
        {people.length > 0 && (
          <span className="row" style={{ gap: 8, marginTop: 8 }}>
            <FaceStack people={people} />
            {people.length > 1 && <span className="small muted">{people.length} personen</span>}
          </span>
        )}
      </span>
      <Icon name="chevron" className="chev" />
    </button>
  );
}

export function ActionDetail({ data, me, act, id, onBack }) {
  const a = data.actions.find((x) => x.id === id);
  if (!a) {
    return (
      <>
        <DetailHeader title="Actiepunt" onBack={onBack} />
        <div className="section"><div className="card empty">Dit actiepunt bestaat niet meer.</div></div>
      </>
    );
  }
  const meeting = a.meeting_id ? data.meetings.find((m) => m.id === a.meeting_id) : null;
  return (
    <>
      <DetailHeader title="Actiepunt" onBack={onBack} />
      <div className="section">
        <ActionCard a={a} data={data} me={me} act={act} detail />
        {meeting && (
          <p className="small muted">Uit de vergadering van {fmtDate(meeting.meeting_date, { day: 'numeric', month: 'long' })}.</p>
        )}
      </div>
    </>
  );
}

/* =================== Activiteiten =================== */

export function ActivitiesScreen({ data, nav }) {
  const upcoming = sortActivities(data.activities.filter((a) => a.status !== 'afgerond'));
  const done = sortActivities(data.activities.filter((a) => a.status === 'afgerond')).reverse();
  return (
    <>
      <TabHeader title="Activiteiten">
        <button className="roundbtn" onClick={() => nav.open('zoeken')} aria-label="Zoeken"><Icon name="search" /></button>
      </TabHeader>
      <div className="section" style={{ paddingTop: 4 }}>
        {data.activities.length === 0 && <div className="card empty">Er zijn nog geen activiteiten.</div>}
        <div className="actgrid">
          {upcoming.map((a) => <ActivityTile key={a.id} a={a} data={data} onOpen={() => nav.open('activiteit', a.id)} />)}
        </div>
        {done.length > 0 && (
          <>
            <h2 className="subhead">Afgerond</h2>
            <div className="actgrid">
              {done.map((a) => <ActivityTile key={a.id} a={a} data={data} onOpen={() => nav.open('activiteit', a.id)} />)}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function ActivityTile({ a, data, onOpen }) {
  const items = data.activity_items.filter((i) => i.activity_id === a.id);
  return (
    <button className="acttile" onClick={onOpen}>
      <ActivityArt activity={a} />
      <span className="tilebody">
        <span className="grow">
          <span className="tiletitle">{a.title}</span>
          <span className="tilesub">
            {a.activity_date ? <span className="cap">{fmtDate(a.activity_date)}</span> : 'Datum volgt'}
            {a.status === 'idee' && ' · idee'}
            {items.length > 0 && ` · ${items.filter((i) => i.done).length}/${items.length} taken`}
          </span>
        </span>
        <Icon name="chevron" className="chev" />
      </span>
    </button>
  );
}

export function ActivityDetail({ data, me, act, id, onBack }) {
  const a = data.activities.find((x) => x.id === id);
  if (!a) {
    return (
      <>
        <DetailHeader title="Activiteit" onBack={onBack} />
        <div className="section"><div className="card empty">Deze activiteit bestaat niet meer.</div></div>
      </>
    );
  }
  const items = data.activity_items.filter((i) => i.activity_id === a.id);
  const helperIds = [...new Set(items.flatMap((i) => [i.assignee_id, ...peopleIds(data, 'activity_item', i.id)]).filter(Boolean))];
  const helpers = helperIds.map((hid) => data.members.find((m) => m.id === hid)).filter(Boolean);
  const myTask = items.find((i) => isMineTask(data, i, me));
  const open = items.find((i) => !i.done && !isMineTask(data, i, me) && i.needed - ((i.assignee_id ? 1 : 0) + peopleIds(data, 'activity_item', i.id).length) > 0);

  async function share() {
    const text = `${a.title}${a.activity_date ? ` – ${fmtDate(a.activity_date)}` : ''}`;
    const url = window.location.origin;
    try {
      if (navigator.share) { await navigator.share({ title: a.title, text, url }); return; }
    } catch { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
  }

  return (
    <>
      <div className="hero">
        <ActivityArt activity={a} tall />
        <button className="roundbtn onimg back" onClick={onBack} aria-label="Terug"><Icon name="back" /></button>
        <button className="roundbtn onimg share" onClick={share} aria-label="Delen"><Icon name="share" /></button>
      </div>
      <div className="section detailbody">
        <div className="row wrap" style={{ gap: 8 }}>
          <h1 className="grow">{a.title}</h1>
          <Pill kind={a.status === 'afgerond' ? 'klaar' : a.status === 'idee' ? '' : 'open'}>{ACTIVITY_STATUS_LABEL[a.status]}</Pill>
        </div>
        <div className="metarow"><Icon name="agenda" />{a.activity_date ? <span className="cap">{fmtDate(a.activity_date)}{a.start_time && ` · ${a.start_time}`}{a.status !== 'afgerond' && ` · ${countdownLabel(a.activity_date)}`}</span> : 'Datum volgt'}</div>
        {a.location && <div className="metarow"><Icon name="pin" />{a.location}</div>}
        {a.description && <p className="desc">{a.description}</p>}

        {a.status !== 'afgerond' && me && (
          myTask ? (
            <div className="btn cta block chosen" role="status"><Icon name="check" />Jij helpt mee: {myTask.title}</div>
          ) : open ? (
            <button className="btn cta block" onClick={() => act('activity_item_join', { actorId: me, id: open.id, join: true })}>Ik help mee</button>
          ) : null
        )}

        {helpers.length > 0 && (
          <div className="card helpers">
            <b>{helpers.length} {helpers.length === 1 ? 'helper' : 'helpers'}</b>
            <FaceStack people={helpers} max={5} />
          </div>
        )}
        <ActivityCard activity={a} data={data} me={me} act={act} detail />
      </div>
    </>
  );
}

/* =================== Agenda (kalender) =================== */

const DAYS = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
const iso = (d) => d.toLocaleDateString('sv-SE');
const parseIso = (s) => new Date(s + 'T12:00:00');

function eventsOf(data) {
  const ev = [];
  for (const m of data.meetings) {
    ev.push({ key: `m${m.id}`, date: m.meeting_date, kind: 'vergadering', id: m.id, title: m.title.replace(/\s*\(\d{1,2}[:.]\d{2}\)\s*/, ''), time: /(\d{1,2}[:.]\d{2})/.exec(m.title)?.[1] || '' });
  }
  for (const a of data.activities) {
    if (a.activity_date) ev.push({ key: `a${a.id}`, date: a.activity_date, kind: 'activiteit', id: a.id, title: a.title, time: a.start_time || '' });
  }
  return ev.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

export function AgendaScreen({ data, nav }) {
  const today = todayStr();
  const events = useMemo(() => eventsOf(data), [data]);
  const firstUpcoming = events.find((e) => e.date >= today);
  const [mode, setMode] = useState('maand');
  const [sel, setSel] = useState(firstUpcoming?.date || today);
  const [cursor, setCursor] = useState(() => (firstUpcoming?.date || today).slice(0, 7));
  const [showPast, setShowPast] = useState(false);
  const byDate = useMemo(() => {
    const m = {};
    for (const e of events) (m[e.date] ||= []).push(e);
    return m;
  }, [events]);

  function moveMonth(n) {
    const d = parseIso(cursor + '-01');
    d.setMonth(d.getMonth() + n);
    setCursor(iso(d).slice(0, 7));
  }
  function moveWeek(n) {
    const d = parseIso(sel);
    d.setDate(d.getDate() + 7 * n);
    setSel(iso(d));
    setCursor(iso(d).slice(0, 7));
  }

  const monthStart = parseIso(cursor + '-01');
  const offset = (monthStart.getDay() + 6) % 7;
  const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => `${cursor}-${String(i + 1).padStart(2, '0')}`)];
  const weekStart = (() => { const d = parseIso(sel); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return iso(d); });
  const monthName = monthStart.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });

  const Day = ({ d }) => {
    if (!d) return <span />;
    const has = byDate[d];
    const label = `${fmtDate(d)}${has ? `, ${has.length} ${has.length === 1 ? 'afspraak' : 'afspraken'}` : ''}`;
    return (
      <button className={`day ${d === sel ? 'sel' : ''} ${d === today ? 'today' : ''}`} aria-pressed={d === sel} aria-label={label} onClick={() => setSel(d)}>
        {Number(d.slice(8))}
        {has && <span className={`evdot ${has.some((e) => e.kind === 'vergadering') ? 'm' : 'a'}`} />}
      </button>
    );
  };

  const dayEvents = byDate[sel] || [];
  const list = events.filter((e) => (showPast ? e.date < today : e.date >= today));
  const listShown = showPast ? [...list].reverse() : list;

  return (
    <>
      <TabHeader title="Agenda">
        <button className="roundbtn" onClick={() => nav.open('zoeken')} aria-label="Zoeken"><Icon name="search" /></button>
      </TabHeader>
      <div className="section" style={{ paddingTop: 4 }}>
        <div className="segmented" role="group" aria-label="Weergave">
          {[['maand', 'Maand'], ['week', 'Week'], ['lijst', 'Lijst']].map(([k, l]) => (
            <button key={k} className={mode === k ? 'on' : ''} aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>
          ))}
        </div>

        {mode === 'maand' && (
          <div className="card calendar">
            <div className="calhead">
              <button className="roundbtn" onClick={() => moveMonth(-1)} aria-label="Vorige maand"><Icon name="back" /></button>
              <b className="cap">{monthName}</b>
              <button className="roundbtn" onClick={() => moveMonth(1)} aria-label="Volgende maand"><Icon name="chevron" /></button>
            </div>
            <div className="calgrid">
              {DAYS.map((d) => <span key={d} className="dow" aria-hidden="true">{d}</span>)}
              {cells.map((d, i) => <Day key={d || `x${i}`} d={d} />)}
            </div>
          </div>
        )}

        {mode === 'week' && (
          <div className="card calendar">
            <div className="calhead">
              <button className="roundbtn" onClick={() => moveWeek(-1)} aria-label="Vorige week"><Icon name="back" /></button>
              <b>Week van {fmtDate(week[0], { day: 'numeric', month: 'short' })}</b>
              <button className="roundbtn" onClick={() => moveWeek(1)} aria-label="Volgende week"><Icon name="chevron" /></button>
            </div>
            <div className="calgrid">
              {DAYS.map((d) => <span key={d} className="dow" aria-hidden="true">{d}</span>)}
              {week.map((d) => <Day key={d} d={d} />)}
            </div>
          </div>
        )}

        {mode !== 'lijst' && (
          <>
            <h2 className="subhead cap">{fmtDate(sel)}</h2>
            {dayEvents.length === 0 && (
              <div className="card empty" style={{ textAlign: 'left' }}>
                Niets gepland op deze dag.
                {firstUpcoming && firstUpcoming.date !== sel && (
                  <button className="linkbtn" onClick={() => { setSel(firstUpcoming.date); setCursor(firstUpcoming.date.slice(0, 7)); }}>
                    Naar de eerstvolgende afspraak
                  </button>
                )}
              </div>
            )}
            {dayEvents.map((e) => <EventRow key={e.key} e={e} nav={nav} />)}
          </>
        )}

        {mode === 'lijst' && (
          <>
            <div className="row wrap" style={{ gap: 8, marginBottom: 10 }}>
              <button className={`chip ${!showPast ? 'on' : ''}`} aria-pressed={!showPast} onClick={() => setShowPast(false)}>Komend</button>
              <button className={`chip ${showPast ? 'on' : ''}`} aria-pressed={showPast} onClick={() => setShowPast(true)}>Geweest</button>
            </div>
            {listShown.length === 0 && <div className="card empty">{showPast ? 'Nog niets geweest.' : 'Er staat nog niets gepland.'}</div>}
            {listShown.map((e, i) => {
              const month = parseIso(e.date).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });
              const prev = i > 0 ? parseIso(listShown[i - 1].date).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' }) : null;
              return (
                <div key={e.key}>
                  {month !== prev && <h2 className="subhead cap">{month}</h2>}
                  <EventRow e={e} nav={nav} withDate />
                </div>
              );
            })}
          </>
        )}

        <div className="row wrap" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn ghost small" onClick={() => nav.open('besluiten')}><Icon name="gavel" />Besluiten</button>
          <button className="btn ghost small" onClick={() => nav.open('archief')}><Icon name="archive" />Archief</button>
        </div>
      </div>
    </>
  );
}

function EventRow({ e, nav, withDate = false }) {
  return (
    <button className="card eventrow" onClick={() => nav.open(e.kind, e.id)}>
      {(e.time || withDate) && (
        <span className="evtime">{e.time}{withDate && <span className="evday">{fmtDate(e.date, { weekday: 'short', day: 'numeric' })}</span>}</span>
      )}
      <span className={`evicon ${e.kind === 'vergadering' ? 'm' : 'a'}`}><Icon name={e.kind === 'vergadering' ? 'users' : 'activiteiten'} /></span>
      <span className="grow">
        <span className="ltitle1">{e.title}</span>
        <span className="lsub">{e.kind === 'vergadering' ? 'Vergadering' : 'Activiteit'}</span>
      </span>
      <Icon name="chevron" className="chev" />
    </button>
  );
}

export function MeetingDetail({ data, me, act, id, clubName, onBack }) {
  const m = data.meetings.find((x) => x.id === id);
  if (!m) {
    return (
      <>
        <DetailHeader title="Vergadering" onBack={onBack} />
        <div className="section"><div className="card empty">Deze vergadering bestaat niet meer.</div></div>
      </>
    );
  }
  const agenda = data.agenda.filter((a) => a.meeting_id === m.id);
  const main = agenda.filter((a) => a.kind !== 'rondvraag');
  const rond = agenda.filter((a) => a.kind === 'rondvraag');
  const decisions = data.decisions.filter((d) => d.meeting_id === m.id);
  const atts = data.attachments.filter((a) => a.target_type === 'meeting' && a.target_id === m.id);
  const att = data.attendance.filter((r) => r.meeting_id === m.id);
  const names = (st) => att.filter((r) => r.status === st).map((r) => data.members.find((x) => x.id === r.member_id)?.name).filter(Boolean);
  const planned = m.status === 'gepland';
  const total = agenda.reduce((n, a) => n + (a.duration_min || 0), 0);

  return (
    <>
      <DetailHeader title="Vergadering" onBack={onBack} />
      <div className="section">
        <div className="card">
          <div className="small muted">{m.title}</div>
          <div className="bigdate cap">{fmtDate(m.meeting_date)}</div>
          <div className="small muted">{countdownLabel(m.meeting_date)}{total > 0 && ` · agenda ca. ${total} min`}{!planned && ' · afgerond'}</div>
          {planned && <div style={{ marginTop: 12 }}><CalendarButton meeting={m} clubName={clubName} /></div>}
        </div>
        {planned && <AttendanceBar meeting={m} data={data} me={me} act={act} />}

        {!planned && decisions.length > 0 && (
          <div className="card">
            <h2 className="cardtitle">Besluiten</h2>
            <ul className="decisions">{decisions.map((d) => <li key={d.id}>{d.text}</li>)}</ul>
          </div>
        )}
        {!planned && m.notes && (
          <div className="card">
            <h2 className="cardtitle">Notulen</h2>
            <div className="notes">{m.notes}</div>
          </div>
        )}
        {atts.length > 0 && <div className="card"><h2 className="cardtitle">Bijlagen</h2><Attachments list={atts} /></div>}
        {!planned && att.length > 0 && (
          <div className="card small">
            {Object.entries(ATTEND_LABEL).map(([k, l]) => (names(k).length ? <div key={k}><b>{l}:</b> {joinNames(names(k))}</div> : null))}
          </div>
        )}

        <h2 className="subhead">Agenda</h2>
        {main.length === 0 && <div className="card empty">Nog geen agendapunten.{planned && ' Draag er zelf een aan.'}</div>}
        {main.map((it) => <AgendaCard key={it.id} item={it} data={data} me={me} act={act} />)}
        {planned && <AddAgenda me={me} act={act} />}
        {(planned || rond.length > 0) && <h2 className="subhead" style={{ marginTop: 22 }}>Rondvraag</h2>}
        {planned && rond.length === 0 && <div className="small muted" style={{ marginBottom: 8 }}>Nog geen vragen voor de rondvraag.</div>}
        {rond.map((it) => <AgendaCard key={it.id} item={it} data={data} me={me} act={act} />)}
        {planned && <AddAgenda me={me} act={act} presetKind="rondvraag" label="Ik heb een rondvraag" ghost />}
      </div>
    </>
  );
}

/* =================== Meer =================== */

const THEME_LABEL = { auto: 'Automatisch', licht: 'Licht', donker: 'Donker' };

export function MoreScreen({ meMember, alertCount, theme, setTheme, nav, onPhoto, onHelp, onBell, onAdmin, onSwitch }) {
  const [about, setAbout] = useState(false);
  const Row = ({ icon, label, value, onClick, badge }) => (
    <button className="morerow" onClick={onClick}>
      <Icon name={icon} />
      <span className="grow">{label}</span>
      {badge > 0 && <span className="badge">{badge}</span>}
      {value && <span className="muted small">{value}</span>}
      <Icon name="chevron" className="chev" />
    </button>
  );
  return (
    <>
      <div className="profilecard">
        <button className="avatarbtn big" onClick={onPhoto} aria-label="Foto aanpassen"><Avatar m={meMember} size={92} /></button>
        <h1>{meMember.name}</h1>
        <div className="muted">Lid van de Spelersraad</div>
      </div>
      <div className="section">
        <div className="card morelist">
          <Row icon="user" label="Mijn profiel en foto" onClick={onPhoto} />
          <Row icon="bell" label="Meldingen" badge={alertCount} onClick={onBell} />
          <Row icon={theme === 'donker' ? 'moon' : 'sun'} label="Thema" value={THEME_LABEL[theme]} onClick={() => setTheme(theme === 'auto' ? 'licht' : theme === 'licht' ? 'donker' : 'auto')} />
        </div>
        <div className="card morelist">
          <Row icon="wist" label="Wist u dat" onClick={() => nav.open('wist')} />
          <Row icon="gavel" label="Besluiten" onClick={() => nav.open('besluiten')} />
          <Row icon="archive" label="Archief van vergaderingen" onClick={() => nav.open('archief')} />
          <Row icon="search" label="Zoeken" onClick={() => nav.open('zoeken')} />
        </div>
        <div className="card morelist">
          <Row icon="help" label="Uitleg" onClick={onHelp} />
          <Row icon="info" label="Over de app" onClick={() => setAbout(!about)} />
          {about && <p className="small muted" style={{ padding: '0 18px 12px', margin: 0 }}>De omgeving van de spelersraad: actiepunten, vergaderingen, activiteiten en wist-u-datjes op één plek. Je ziet nooit wanneer anderen voor het laatst zijn geweest; alleen de voorzitter ziet dat.</p>}
          <Row icon="gear" label="Beheer (voorzitter)" onClick={onAdmin} />
          <Row icon="login" label="Ik ben iemand anders" onClick={onSwitch} />
        </div>
        <InstallHint />
      </div>
    </>
  );
}

/* =================== Zoeken =================== */

const GROUPS = [
  ['actie', 'Actiepunten', 'acties'],
  ['activiteit', 'Activiteiten', 'activiteiten'],
  ['vergadering', 'Vergaderingen', 'users'],
  ['besluit', 'Besluiten', 'gavel'],
  ['agendapunt', 'Agendapunten', 'agenda'],
  ['wist', 'Wist u dat', 'wist'],
  ['bericht', 'Berichten', 'megaphone'],
];

export function SearchScreen({ data, nav, onBack }) {
  const [q, setQ] = useState('');
  const [all, setAll] = useState({});
  const docs = useMemo(() => {
    const d = [];
    const add = (g, title, text, open) => d.push({ g, title, text: text || '', open, hay: `${title} ${text || ''}`.toLowerCase() });
    data.actions.forEach((a) => add('actie', a.title, `${a.description} ${STATUS_LABEL[a.status]}`, () => nav.open('actie', a.id)));
    data.activities.forEach((a) => add('activiteit', a.title, `${a.description} ${a.location}`, () => nav.open('activiteit', a.id)));
    data.meetings.forEach((m) => add('vergadering', `${m.title} · ${fmtDate(m.meeting_date, { day: 'numeric', month: 'long' })}`, m.notes, () => nav.open('vergadering', m.id)));
    data.decisions.forEach((x) => add('besluit', x.text, '', () => nav.open('vergadering', x.meeting_id)));
    data.agenda.forEach((a) => add('agendapunt', a.title, `${a.description} ${KIND_LABEL[a.kind]}`, () => (a.meeting_id ? nav.open('vergadering', a.meeting_id) : nav.tab('agenda'))));
    data.wist.forEach((w) => add('wist', `Wist u dat ${w.body.replace(/^wist u dat[\s….]*/i, '')}`, w.author_name, () => nav.open('wist')));
    data.comments.forEach((c) => add('bericht', c.body, `${c.author_name} · ${fmtTime(c.created_at)}`, () => {
      if (c.target_type === 'action') nav.open('actie', c.target_id);
      else if (c.target_type === 'activity') nav.open('activiteit', c.target_id);
      else nav.tab('agenda');
    }));
    return d;
  }, [data, nav]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length ? docs.filter((x) => words.every((w) => x.hay.includes(w))) : [];

  return (
    <>
      <DetailHeader title="Zoeken" onBack={onBack} />
      <div className="section" style={{ paddingTop: 4 }}>
        <label className="searchbox">
          <Icon name="search" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Zoek naar acties, activiteiten, besluiten…" aria-label="Zoeken" autoFocus />
        </label>
        {words.length === 0 && <p className="muted small">Typ een woord om te zoeken in alles wat er is besproken.</p>}
        {words.length > 0 && results.length === 0 && <div className="card empty">Niets gevonden voor “{q}”.</div>}
        {GROUPS.map(([g, label, icon]) => {
          const list = results.filter((r) => r.g === g);
          if (!list.length) return null;
          const shown = all[g] ? list : list.slice(0, 4);
          return (
            <section key={g} aria-labelledby={`sg_${g}`}>
              <h2 className="subhead" id={`sg_${g}`}>{label} <span className="count">{list.length}</span></h2>
              <div className="card listcard">
                {shown.map((r, i) => (
                  <button key={i} className="lrow" onClick={r.open}>
                    <span className={`evicon ${g === 'vergadering' || g === 'agendapunt' ? 'm' : 'a'}`}><Icon name={icon} /></span>
                    <span className="grow">
                      <span className="ltitle1">{r.title.slice(0, 140)}</span>
                      {r.text.trim() && <span className="lsub">{r.text.trim().slice(0, 90)}</span>}
                    </span>
                    <Icon name="chevron" className="chev" />
                  </button>
                ))}
                {list.length > shown.length && (
                  <button className="morelink" onClick={() => setAll({ ...all, [g]: true })}>Toon alle {list.length} <Icon name="arrow" /></button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

/* =================== Eenvoudige subpagina's =================== */

export function SubPage({ title, onBack, children }) {
  return (
    <>
      <DetailHeader title={title} onBack={onBack} />
      {children}
    </>
  );
}
