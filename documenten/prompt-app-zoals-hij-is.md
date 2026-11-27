# Prompt: bouw de spelersraad-app van HHC'09 precies zoals hij is

Kopieer alles onder de streep in een AI-codeertool (Claude Code, Cursor, Lovable, v0 of vergelijkbaar). Deze prompt beschrijft de app zoals die op 27 november 2026 werkt en eruitziet: schermen, teksten, kleuren, maten, gedrag en datamodel. Bouw hem exact na; verzin niets extra's.

---

## 1. Wat het is

Een kleine webapp voor de maandelijkse spelersraad van voetbalclub HHC'09 (8 leden: Jan, Johan, Jeffrey, Remco, Stef, Nancy, Naomi, Joey). Leden openen hem via een link in WhatsApp, tikken op hun eigen gezicht en zien binnen 10 seconden wat er voor hen openstaat. De voorzitter (Joey) beheert vergaderingen, actiepunten, activiteiten, leden en herinneringen. De app verstuurt zelf niets: berichten gaan via WhatsApp-links die de voorzitter zelf verstuurt.

Alles in het Nederlands, in gewone woorden, met "je/jij". Eén term per begrip: actiepunt, taak (bij een activiteit), agendapunt, rondvraag, besluit, vergadering, activiteit, wist-u-dat.

## 2. Alle schermen

Overzicht van elk scherm, elk tabblad en elke dialoog. Hoe ze eruitzien staat verderop in de secties 7, 8 en 9.

### Voor iedereen (vóór het kiezen)
| # | Scherm | Wat je ziet | Bereikbaar via |
|---|---|---|---|
| 1 | **Laadskelet** | Kop in clubkleur en drie grijze kaartvormen | Bij het openen van de site |
| 2 | **Kon niet laden** | "Kon de gegevens niet laden." met de foutmelding en de knop "Opnieuw proberen" | Als de server niet antwoordt |
| 3 | **Kiesscherm** | Logo, clubnaam, uitleg en een raster met gezichten ("Vorige keer"), plus de link "Beheer" | De link uit WhatsApp; "Ik ben iemand anders" |
| 4 | **Pincode beheerder** (dialoog) | "Beheerder", het veld "Pincode", "Annuleren" en "Inloggen" | "Beheer" op het kiesscherm of het tandwiel in de kop |

### Ledenomgeving (na het kiezen van je gezicht)
Vaste elementen op elk ledenscherm: de kop (avatar, naam, Zoeken, Beheer) en de tabbalk onderaan met 5 tabs.

| # | Scherm | Onderdelen | Bereikbaar via |
|---|---|---|---|
| 5 | **Welkomstkaart** (dialoog) | Korte uitleg in 3 punten, "Meer uitleg" en "Aan de slag" | Automatisch de eerste keer; profielmenu → "Uitleg bekijken" |
| 6 | **Profielmenu** (paneel van onderen) | "Foto aanpassen", "Uitleg bekijken", "Ik ben iemand anders" en "Sluiten" | Tik op je eigen avatar in de kop |
| 7 | **Jouw foto** (dialoog) | Grote avatar, "Foto kiezen of maken", "Foto verwijderen" en "Sluiten" | Profielmenu → "Foto aanpassen" |
| 8 | **Home** (tab 1) | Melding, vergaderkaart, "Kom je?", Mijn open punten, Mijn taken bij activiteiten, "deze maand afgerond", Nieuw sinds je laatste bezoek, Vorige vergadering en de tip "Zet op je beginscherm" | Tab Home; standaard na het kiezen |
| 9 | **Acties** (tab 2) | Chips (Alleen mijn punten, Bekijk wat iedereen doet, Toon ook afgeronde) en groepen (Te laat, Deze week, Later, Zonder deadline, Afgerond, of per persoon) met actiepuntkaarten | Tab Acties; "Bekijk wat te laat is" |
| 10 | ↳ **Actiepunt uitgeklapt** | Stappen, updates en reacties, en het invoerveld "Waar wacht je op?" bij Wacht | "Stappen, updates en reacties (n)" op een kaart |
| 11 | **Activiteiten** (tab 3) | Activiteitkaarten (voortgang, Hulp gevraagd met "Ik help mee") en daaronder "Afgerond" | Tab Activiteiten |
| 12 | ↳ **Activiteit uitgeklapt** | Omschrijving, Schema, Taken (vinkjes, plekken, "Ik help mee" of "Toch niet meedoen") en Reacties | "Bekijk schema, taken en reacties" |
| 13 | **Agenda: Volgende vergadering** (tab 4) | Vergaderkaart ("Zet in je agenda"), "Kom je?", Agenda, "+ Punt aandragen", Rondvraag en "Ik heb een rondvraag" | Tab Agenda (standaard) |
| 14 | ↳ **Punt aandragen** (formulier in de pagina) | "Waar wil je het over hebben?" of "Wat is je rondvraag?", de soort, de toelichting, "Annuleren" en "Op de agenda zetten" | "+ Punt aandragen" of "Ik heb een rondvraag" |
| 15 | **Agenda: Besluiten** | Per vergadering de besluiten met de status van de bijbehorende acties | Chip "Besluiten" |
| 16 | **Agenda: Archief** | Uitklapbare blokken per afgeronde vergadering | Chip "Archief"; "Alle vergaderingen bekijken" op Home |
| 17 | **Wist u dat** (tab 5) | Invoerkaart (0/500, "Plaatsen") en alle berichten met reacties | Tab Wist u dat |
| 18 | **Zoeken** | Zoekveld, aantal resultaten en resultaatkaarten die naar de juiste tab gaan | Vergrootglas in de kop |

### Beheer (na de pincode)
Vaste elementen: de kop (logo, "Beheer", clubnaam, "Terug" en "Uitloggen") en een rij chips met 10 tabs.

| # | Scherm (tab) | Onderdelen |
|---|---|---|
| 19 | **Overzicht** (start) | 4 cijferkaarten, Volgende vergadering (wie nog niet reageerde, met WhatsApp-bericht), Te laat, Nog geen taak en Gebruik |
| 20 | **Vergadering** | Nieuwe vergadering plannen ("Over 4 weken"), keuze van de vergadering, Gegevens en notulen, Bijlagen, Besluiten, Aanwezigheid, Afronden of Heropenen en Verwijderen, Agenda en Actiepunten uit deze vergadering |
| 21 | **Actiepunten** | Nieuw actiepunt, filters (Openstaand, Alles, per persoon) en een compacte lijst met "Bewerken" (klapt het volledige formulier open) |
| 22 | **Activiteiten** | Nieuwe activiteit, Overnemen uit clubagenda, en per activiteit Gegevens, Schema, Checklist en taakverdeling, en Reacties |
| 23 | **Wist u dat** | Hetzelfde als bij leden; elk bericht kan worden verwijderd |
| 24 | **Herinneringen** | Bericht aan iedereen, Nog geen taak ("Geef eerste taak"), Nog niet doorgegeven of ze komen, en Per persoon (Kopieer en WhatsApp) |
| 25 | **Leden** | Wie gebruikt de omgeving? (laatst gezien en uitnodigen), een kaart per lid (naam, kleur, foto, actief) en Lid toevoegen |
| 26 | **Zoeken** | Hetzelfde als bij leden; een resultaat opent de juiste beheertab |
| 27 | **Instellingen** | Clubnaam en logo, Clubkleur en Back-ups |
| 28 | **Logboek** | Een tabel (Wanneer, Wie, Wat, Details) met "Vernieuwen" |

### Altijd aanwezig (bovenop elk scherm)
| # | Element | Wanneer |
|---|---|---|
| 29 | **Melding onderaan** (toast, soms met "Ongedaan maken") | Na elke opslagactie of fout |
| 30 | **Voortgangsbalk bovenaan** | Tijdens het opslaan |
| 31 | **Rode balk "Geen verbinding"** | Als het verversen mislukt |
| 32 | **Skip-link "Naar de inhoud"** | Bij Tab-navigatie met het toetsenbord |

### Navigatieschema
```
WhatsApp-link
   └─ Kiesscherm ──(tik op gezicht)──► Home ◄─┐
        │                                     │
        └─ Beheer ─► Pincode ─► Overzicht      │
                                  │ "Terug"────┘
Ledenomgeving: tabbalk Home · Acties · Activiteiten · Agenda (Volgende | Besluiten | Archief) · Wist u dat
               kop: avatar → profielmenu (Foto · Uitleg · Ander gezicht) · vergrootglas → Zoeken · tandwiel → Beheer
Beheer:        Overzicht · Vergadering · Actiepunten · Activiteiten · Wist u dat · Herinneringen · Leden · Zoeken · Instellingen · Logboek
```

## 3. Techniek

- Next.js 15 (App Router), React 19, JavaScript (geen TypeScript), gehost op Vercel. Eén pagina (`app/page.js`, client component) die op basis van state het kiesscherm, de ledenomgeving of beheer toont.
- Supabase (Postgres) via `@supabase/supabase-js`, alleen server-side met de service-role-sleutel. Alle tabellen met prefix `sr_`, RLS aan zonder policies.
- `GET /api/state` geeft alle leesdata in één keer. `POST /api/act` is één dispatcher voor alle schrijfacties (`{ type, ...velden }`). Daarnaast `/api/admin/login`, `/api/admin/logout`, `/api/admin/log`, `/api/admin/backups`, `/api/admin/events`, `/api/upload`, `/api/cron/backup`.
- Geen CSS-framework: één `globals.css` met CSS-variabelen. Systeemlettertype. Geen andere libraries.
- PWA: manifest, `icon.png`, `apple-icon.png`, eenvoudige service worker (`/sw.js`).
- Omgevingsvariabelen: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `SESSION_SECRET`, optioneel `CRON_SECRET`.

## 4. Datamodel

- `sr_members`: id, name (uniek), color (hex), active, sort, photo_url, first_seen, last_seen, visit_count, created_at.
- `sr_meetings`: id, meeting_date, title (standaard "Spelersraad overleg"), status (`gepland` | `afgerond`), notes, created_at, updated_at.
- `sr_attendance`: meeting_id + member_id (samen sleutel), status (`komt` | `misschien` | `komt_niet`).
- `sr_agenda_items`: id, meeting_id (mag leeg), title, description, kind (`info` | `bespreken` | `besluit` | `rondvraag`), duration_min, discussed, carried_count, created_by, created_by_name.
- `sr_decisions`: id, meeting_id, text, sort.
- `sr_actions`: id, title, description, assignee_id, meeting_id, decision_id, deadline, priority (`hoog` | `normaal` | `laag`), status (`open` | `bezig` | `wacht` | `klaar`), waiting_on, recurrence (`geen` | `wekelijks` | `maandelijks`), done_at.
- `sr_action_subtasks` ("stappen"): action_id, title, done, sort.
- `sr_people` ("samen met" en vrijwilligers): target_type (`action` | `activity_item`), target_id, member_id.
- `sr_activities`: id, title, description, activity_date, start_time, location, status (`idee` | `gepland` | `afgerond`), event_id.
- `sr_activity_schedule`: activity_id, time_label, description, sort.
- `sr_activity_items` (taken): activity_id, title, assignee_id, deadline, done, done_at, needed (aantal plekken).
- `sr_comments`: target_type (`agenda` | `action` | `activity`), target_id, kind (`update` als de schrijver betrokken is bij het actiepunt, anders `reactie`), author_id, author_name, body.
- `sr_reactions`: target_type (`comment` | `agenda` | `action` | `activity` | `wist`), target_id, member_id, emoji (👍 ❤️ 😂 👏 🔥).
- `sr_attachments`: target_type (`meeting` | `comment`), url, name, mime, size.
- `sr_wist`: body (max 500), author_id, author_name.
- `sr_log`: actor, action, details, created_at (logboek; nooit een regel voor "lid gezien").
- `sr_settings`: key/value (`club_name`, `brand_color`, `logo_url`).
- Opslag: bucket `sr-files` (openbaar, foto's en pdf, max 4 MB) en `sr-backups` (privé).
- Seed: de 8 leden met kleuren #166534, #1d4ed8, #b45309, #7e22ce, #be123c, #0f766e, #c2410c, #475569.

## 5. Toegang en privacy

- Leden: geen wachtwoord. Tik op je gezicht; de keuze staat in `localStorage` (`sr_me`), plus `sr_last` voor "Vorige keer". Elke schrijfactie stuurt `actorId` mee; de server controleert dat het lid bestaat en actief is.
- Beheerder: tandwielknop → dialoog met pincode (`ADMIN_PIN`). Sessie in een HMAC-ondertekende cookie `sr_admin` (httpOnly, sameSite lax, secure in productie, 12 uur). Na 8 foute pogingen in 10 minuten tijdelijk geblokkeerd.
- Leden krijgen `first_seen`, `last_seen` en `visit_count` nooit mee in `/api/state`; alleen de beheerder ziet ze.
- `member_seen` wordt bij openen van de app gestuurd en hooguit eens per 30 minuten opgeslagen.

## 6. Ontwerp

Rustig en gecontroleerd: neutrale grijsgroene tinten, één accent in de clubkleur, witruimte in plaats van lijnen. Hiërarchie door grootte en gewicht, nooit alleen door kleur.

### Kleuren (CSS-variabelen)

Licht:
```
--brand: #166534 (clubkleur, instelbaar)   --brand-ink: #ffffff (tekst op clubkleur, automatisch wit of #111111)
--bg: #f3f5f3   --card: #ffffff   --card2: #f6f8f6
--text: #17211c   --muted: #55655d   --line: #dde5e0   --line-strong: #75857d (randen van velden, ≥3:1)
--red: #b42318   --amber: #9a5b00   --violet: #5b3fb3   --blue: #2f4cc4
--*-soft: de kleur 11–13% gemengd met --card (achtergrond van labels en meldingen)
--brand-soft: clubkleur 12% met --card   --radius: 14px
```
Donker (`prefers-color-scheme: dark`):
```
--bg: #0f1511   --card: #172019   --card2: #1c271f   --text: #e8efe9   --muted: #9db0a4
--line: #2a3830   --line-strong: #5f7167   --red: #f08a80   --amber: #f0b75c   --violet: #b9a6f5   --blue: #9db0ff
```
`--accent` (links, actieve tab, tekst in clubkleur) wordt uit de clubkleur afgeleid: net zo lang mengen met zwart (licht) of wit (donker) tot het contrast op de kaart minstens 5,2:1 is. Zo werken ook geel (#ffd200) en rood.

### Typografie en maten

- Systeemlettertype (`system-ui, -apple-system, Segoe UI, Roboto`), lopende tekst 16 px, regelhoogte 1,45. Kleine tekst 13 px, nooit kleiner dan 12 px.
- Sectiekoppen (h2): 13 px, hoofdletters, letterafstand .06em, grijs, met een telbolletje ernaast.
- Kaarttitels (h3): 17 px vet. Datum op de vergaderkaart: 22 px, gewicht 800.
- Alle tikdoelen minimaal 44×44 px (ook vinkjes, chips en emoji-knoppen). Afgeronde hoeken 10 px (knoppen, velden), 14 px (kaarten), 999 px (chips en labels).
- Ruimte: secties 18 px boven en 16 px opzij; kaarten 14 px binnen en 10 px ertussen.
- Beweging 150–300 ms; uit bij `prefers-reduced-motion`. Hover-effecten alleen binnen `@media (hover: hover)`.
- Geen horizontale scroll vanaf 320 px.

### Onderdelen

- **Kop** (plakt bovenaan): achtergrond clubkleur, tekst brand-ink. Links de ronde avatar (38 px, met een lichte rand), daarnaast de naam van het lid (17 px vet) en de clubnaam (13 px, verborgen onder 420 px breed). Rechts twee vierkante knoppen (44 px, halfdoorzichtige brand-ink-achtergrond): vergrootglas (Zoeken) en tandwiel (Beheer). Focusrand in de kop is brand-ink.
- **Tabbalk** (vast onderaan, wit, bovenrand): 5 knoppen met lijn-icoon (22 px) en label (12 px): Home, Acties, Activiteiten, Agenda, Wist u dat. Actief: accentkleur, een balkje van 3 px in clubkleur bovenaan en `aria-current="page"`. Rekening houden met de safe-area onderaan.
- **Kaart**: wit, rand 1 px `--line`, hoek 14 px. Een dringende kaart krijgt links een rand van 5 px: rood als iets te laat is, oranje als het binnen twee dagen moet.
- **Knoppen**: primair is een vlak in clubkleur met vette tekst; `ghost` is wit met een rand en tekst in de accentkleur; `danger` heeft een rode rand. Klein: 14 px tekst. Een uitgeschakelde knop heeft 50% dekking.
- **Chips** (filters): pilvorm, rand `--line-strong`, 14 px vet grijs. Actief: gevuld met clubkleur en `aria-pressed`.
- **Labels** (pills): 12 px vet, pilvorm. Open is blauw, Bezig oranje, Wacht paars, Klaar groen in clubkleur, Te laat rood. Neutraal: grijs met een rand.
- **Statusknoppen**: een rij van vier gelijke knoppen (Open, Bezig, Wacht, Klaar); de actieve is gevuld met clubkleur.
- **Vinkje**: eigen stijl, een vak van 24 px in een tikvlak van 44 px. Aangevinkt: gevuld met clubkleur en een wit vinkje. Mag het lid het niet wijzigen en is het niet aangevinkt, dan een gestippelde rand.
- **Melding (toast)**: donker (#17211c), wit, onderaan boven de tabbalk, 15 px, eventueel met een actieknop in lichtgroen ("Ongedaan maken"). In een `role="status"`-regio. Succes staat 3,5 s in beeld, een fout 6,5 s.
- **Voortgangsbalk** van 3 px bovenaan zolang er iets wordt opgeslagen. Rode balk bovenaan met `role="alert"` als er geen verbinding is: "Geen verbinding met de server. Wat je ziet kan verouderd zijn."
- **Dialogen**: `role="dialog"` en `aria-modal`; Escape sluit, de focus blijft binnen de dialoog en gaat daarna terug naar de knop. Op de telefoon schuift het profielmenu als een paneel van onderen in beeld.
- **Verwijderen** gebeurt altijd in twee stappen: de knop verandert 4 seconden in "Zeker weten?" (rood). Nooit `alert`, `confirm` of `prompt`.
- **Laden**: een skelet met de kop in clubkleur en drie grijze kaartvormen die zacht pulseren.
- **Skip-link** "Naar de inhoud", één `<h1>` per scherm, `<main>`, `<nav aria-label>`. Velden zonder zichtbaar label krijgen automatisch een `aria-label` (uit het label erboven, de plaatshouder of de kaartkop).

## 7. Kiesscherm

Gecentreerd: het clublogo (64 px hoog; zonder logo het app-icoon), de clubnaam als h1 (26 px), daaronder in het grijs: "Hier zie je jouw actiepunten, de volgende vergadering en wat er speelt." en vet: "**Tik op je eigen gezicht.** Een wachtwoord is niet nodig."
Daaronder een raster van 2 kolommen met kaarten per actief lid: een avatar van 72 px (foto, of de eerste letter in de kleur van het lid) en de naam (17 px vet). Het lid dat op dit apparaat het laatst is gekozen krijgt een rand van 2 px in accentkleur en de tekst "Vorige keer". Onderaan een onderstreepte grijze link "Beheer".
Bij de eerste keer verschijnt de welkomstkaart. Na het kiezen begint Home altijd bovenaan.

**Welkomstkaart** (dialoog): "Welkom Joey!", één zin "Hier vind je alles van Spelersraad HHC'09 op één plek, in plaats van in de groepsapp." en drie punten: "**Home** laat zien wat er voor jou openstaat.", "Geef met één tik door of je naar de vergadering komt.", "Klaar met een punt? Tik op **Klaar**." Uitklapbaar "Meer uitleg" met een korte regel per tab. Knop "Aan de slag".

**Profielmenu** (tik op je eigen avatar in de kop): avatar (48 px) en naam, daaronder drie grote menuknoppen: "Foto aanpassen", "Uitleg bekijken", "Ik ben iemand anders", en onderaan "Sluiten".

## 8. Ledenschermen

### Home (in deze volgorde)
1. **Melding**, alleen als er iets dringends is, met maximaal één knop:
   - iets is te laat (rood): "Je hebt **1** punt dat te laat is." met de knop "Bekijk wat te laat is";
   - anders iets binnen twee dagen (oranje): "**2** punten moeten binnen twee dagen af.";
   - anders de vergadering binnen 7 dagen en je hebt nog niet gereageerd: "De vergadering is over 4 dagen. Laat even weten of je komt." (zonder knop).

   Op de andere tabs (behalve Acties) verschijnt dezelfde melding als smalle, klikbare balk met een pijl.
2. **Vergaderkaart**, gevuld in clubkleur: klein "Volgende vergadering", groot "Donderdag 26 november" (alleen de eerste letter een hoofdletter), daaronder "over 6 dagen · titel · agenda ca. 45 min". Knop "Zet in je agenda" (halfdoorzichtig op de clubkleur) downloadt een .ics-bestand voor die hele dag. Zonder vergadering: "Nog niet gepland – De voorzitter plant de datum zodra die bekend is."
3. **"Kom je?"**: drie knoppen "Ik kom", "Misschien", "Ik kan niet"; één tik is genoeg en je keuze wordt gevuld weergegeven. Daaronder overlappende mini-avatars en "Jan, Stef en jij komen", en in het grijs "1 misschien · 0 kunnen niet · 4 nog niet doorgegeven".
4. **MIJN OPEN PUNTEN (3)**: actiepuntkaarten (zie Acties). Is er niets: "Je hebt niets openstaan." met de knop "Draag een agendapunt aan".
5. **MIJN TAKEN BIJ ACTIVITEITEN**: kaarten met een vinkje, de taaknaam en in het grijs "Kerstbingo · deadline over 5 dagen" (te laat in rood vet), plus de link "Naar alle activiteiten".
6. Kleine grijze regel, alleen als het getal boven 0 is: "Je hebt deze maand 2 punten afgerond."
7. **Nieuw sinds je laatste bezoek** (zachtgroene kaart): klikbare regels zoals "1 nieuw actiepunt voor jou" en "2 nieuwe wist-u-datjes", en de knop "Alles gelezen".
8. **VORIGE VERGADERING · 24 OKTOBER**, alleen als die bestaat: de besluiten als opsomming, de notulen in een grijs blok en de link "Alle vergaderingen bekijken".
9. Kaart "Zet de app op je beginscherm" met uitleg voor iPhone of Android, de knop "Installeren" (Android) en "Niet meer tonen".

### Acties
- Chips: "Alleen mijn punten" (standaard), "Bekijk wat iedereen doet", "Toon ook afgeronde".
- Mijn punten in groepen met h2 en een teller: **Te laat** (rode kop), **Deze week**, **Later**, **Zonder deadline**. Met "Toon ook afgeronde" komt onderaan **Afgerond**.
- Bij iedereen: groepen per persoon (kop met een mini-avatar, "Jij" of de naam, en een teller); punten zonder verantwoordelijke staan onder "Nog niemand".
- Sortering binnen een groep: eerst op deadline, dan op prioriteit.
- **Actiepuntkaart**:
  - de titel (h3, doorgestreept als het klaar is);
  - een regel met "Samen met Jeffrey", de status, "Hoge prioriteit" of "Lage prioriteit", de deadline in gewone woorden ("Deadline morgen", "Deadline over 5 dagen", "Deadline 19 dec", "Te laat: 3 dagen"), "Komt elke maand terug" en "1/3 stappen";
  - eventueel "Voortkomend uit besluit: '…'" en de beschrijving;
  - voor betrokkenen de vier statusknoppen. Bij **Wacht** verschijnt eronder een invoerveld "Waar wacht je op? (niet verplicht)" met "Opslaan". Na **Klaar** verschijnt de melding "Klaar. Goed gedaan!" met "Ongedaan maken" (7 s). Bij een herhalend punt meldt de server dat het volgende exemplaar is aangemaakt.
  - **Reacties**: alleen de emoji's die al gegeven zijn (met aantal), plus een pilknop "☺ Reageer" die de vijf emoji's openklapt;
  - link "Stappen, updates en reacties (2)": klapt de stappen open (met vinkje, "weg" en een veld "Nieuwe stap") en de berichten. Berichten zijn ballonnen met avatar, naam, het label "Update" of "Reactie", de tijd, bijlagen, reacties en "verwijder" bij je eigen bericht. Onderaan een tekstveld ("Plaats een update over dit punt…" of "Schrijf een reactie…"), de knop "📷 Foto of pdf" en "Update plaatsen" of "Reactie plaatsen".

### Activiteiten
Kaarten van komende activiteiten, oplopend op datum; daaronder "Afgerond".
- **Kaart**:
  - titel met een statuslabel (Idee, Gepland of Afgerond);
  - een grijze regel "Dinsdag 15 december · 19:30 · Kantine · over 25 dagen";
  - een dunne voortgangsbalk en "1 van 2 taken klaar", plus "Jij hebt 1 taak";
  - het blok **Hulp gevraagd** (zachtgroen): per taak met vrije plekken "Zaal versieren · nog 3 plekken" en de knop "Ik help mee";
  - reacties, en de link "Bekijk schema, taken en reacties".
- **Uitgeklapt**: de omschrijving, dan de kop **Schema** (tijd vet in de accentkleur, gevolgd door de omschrijving, gesorteerd op tijd) en de kop **Taken**: een vinkje, de taak, avatars met namen ("Nog niemand"), "1 van 3 plekken", de deadline, en "Ik help mee" of "Toch niet meedoen". Tot slot de kop **Reacties** met een berichtendraad.

### Agenda
- Chips: "Volgende vergadering", "Besluiten", "Archief".
- **Volgende vergadering**:
  - de vergaderkaart en "Kom je?";
  - **AGENDA**: kaarten met de titel, een soortlabel ("Ter info", "Bespreken", "Besluit nodig", "Rondvraag"), "⏱ 15 min", "Doorgeschoven (2×)", "Aangedragen door Johan", reacties, "Reacties (0)" en bij je eigen niet-besproken punt "Intrekken" (dan "Zeker intrekken?");
  - de knop "+ Punt aandragen" opent een formulier met "Waar wil je het over hebben?" (met teller x/200), "Wat voor punt is het?", "Toelichting (niet verplicht)", "Annuleren" en "Op de agenda zetten";
  - **RONDVRAAG**: de rondvraagpunten (of "Nog geen vragen voor de rondvraag.") en de omlijnde knop "Ik heb een rondvraag" (het formulier vraagt "Wat is je rondvraag?").
- **Besluiten**: per vergadering (nieuwste eerst) een kaart met de datum en titel en de besluiten als opsomming, met eronder "Actie: … (loopt/klaar)".
- **Archief**: uitklapbare blokken per afgeronde vergadering met besluiten, agenda, notulen, bijlagen, actiepunten en aanwezigheid.

### Wist u dat
Kaart "Wist u dat…" met "Iedereen mag hier altijd iets plaatsen. Hou het gezellig.", een tekstveld, de teller "0/500" en de knop "Plaatsen". Daaronder de berichten: avatar, naam · tijd, de tekst die begint met "Wist u dat", reacties en "verwijder" bij je eigen bericht.

### Zoeken
Een veld "Zoek in alles: notulen, besluiten, acties, berichten…", het aantal resultaten, en resultaatkaarten met een label (Vergadering, Besluit, Agendapunt, Actiepunt, Stap, Activiteit, Taak, Schema, Wist u dat, Bericht) die naar de juiste tab gaan.

## 9. Beheer

Breder (tot 1040 px). Kop in clubkleur met logo, "Beheer" en de clubnaam, en rechts "Terug" (naar de ledenweergave) en "Uitloggen". Daaronder chips die naar een nieuwe regel doorlopen: **Overzicht**, Vergadering, Actiepunten, Activiteiten, Wist u dat, Herinneringen, Leden, Zoeken, Instellingen, Logboek. Beheer opent op Overzicht. Op de laptop staan kaarten in 2 kolommen.

- **Overzicht**:
  - vier cijferkaarten (28 px vet): "over 6 dagen" (volgende vergadering), "1/8" (komen), "1" (te laat, in rood) en "4" (zonder taak);
  - de kaart **Volgende vergadering**: de datum, "Nog niet doorgegeven: Jan, Johan en Naomi", en "Kopieer" plus "Vraag het in WhatsApp" (bericht: "Hoi …! Komen jullie donderdag 26 november naar de spelersraad? Geef het even door met één tik: [link]");
  - de kaart **Te laat** (een lijst met de persoon en "3 dagen te laat", en de link "Naar herinneringen");
  - de kaart **Nog geen taak** (namen en de link "Geef een eerste taak");
  - de kaart **Gebruik** ("Nog nooit geweest: …", "Langer dan 2 weken niet: …" en de link "Stuur een uitnodiging").
- **Vergadering**:
  - de kaart "Nieuwe vergadering plannen" met de uitleg "De spelersraad vergadert maandelijks…", een chip "Over 4 weken: do 24 dec" die de datum invult, een datumveld, een titelveld en "Aanmaken";
  - een keuzelijst met alle vergaderingen;
  - links: **Gegevens en notulen** (titel, datum, notulen en "Opslaan"), **Bijlagen** (foto's en pdf tot 4 MB, "+ Bijlage toevoegen"), **Besluiten** (bewerkbare regels en "Nieuw besluit"), **Aanwezigheid** (per lid een keuzelijst), en de knoppen "Vergadering afronden" (twee stappen; niet-besproken punten schuiven door naar de volgende vergadering) of "Heropenen", en "Verwijderen";
  - rechts: **Agenda** met "Totaal ca. 45 min" (per punt een vinkje Besproken, de soort, de minuten en "verwijder", plus een regel om toe te voegen) en **Actiepunten uit deze vergadering** (een lijst en het formulier voor een nieuw actiepunt).
- **Actiepunten**:
  - de kaart "Nieuw actiepunt": "Wat moet er gebeuren?", verantwoordelijke, deadline, "Samen met (niet verplicht)" als chips met namen, prioriteit, herhaling (Eenmalig, Elke week of Elke maand), eventueel een besluit, en "Actiepunt toevoegen";
  - filters "Openstaand" en "Alles" plus een keuzelijst per persoon;
  - een compacte lijst in één kaart: per regel een avatar, de titel, de naam, de status, de deadline, "Hoog" en de herhaling, met rechts "Bewerken". Dat klapt een grijs blok open met alle velden, de "Samen met"-chips, "Opslaan", de draad en "Verwijderen".
- **Activiteiten**:
  - "Nieuwe activiteit" (naam en "Aanmaken"), "Overnemen uit clubagenda" (leest de bestaande tabel `events`, schrijft daar niets in) en per activiteit een editor;
  - de editor bevat **Gegevens** (naam, datum, aanvang, locatie, omschrijving en status), **Schema of tijdlijn** (tijd en "Wat gebeurt er?"), **Checklist en taakverdeling** (taak, persoon, deadline en aantal plekken; "De laatste is het aantal personen dat nodig is.") en **Reacties**.
- **Wist u dat**: hetzelfde scherm als bij leden; de beheerder kan elk bericht verwijderen.
- **Herinneringen**:
  - de kaart **Bericht aan iedereen** met de tekst "Hoi allemaal! Check even je punten op de spelersraad-site: [link]\nTik op je eigen gezicht, dan zie je direct wat voor jou openstaat.\nVolgende vergadering: [datum]. Laat ook even weten of je er bent." in een grijs blok, met "Kopieer" en "Open in WhatsApp" (`https://wa.me/?text=…`). Lukt kopiëren niet, dan verschijnt een tekstveld om handmatig te kopiëren;
  - de kaart **Nog geen taak: Johan, Remco, Stef en Naomi** met per persoon "Geef eerste taak" (maakt "Vertel wat je wilt dat de raad dit seizoen doet" aan, deadline over 14 dagen), of "Iedereen heeft een taak.";
  - de kaart **Nog niet doorgegeven of ze komen**, met een bericht;
  - **PER PERSOON**: alleen leden met open punten, wie iets te laat heeft bovenaan (rode rand). Per kaart de avatar, de naam, "3 open · 1 te laat", "Kopieer" en "WhatsApp", en de punten als opsomming met hun deadline. Het persoonlijke bericht noemt de punten en de link.
- **Leden**:
  - de kaart **Wie gebruikt de omgeving?** met de uitleg, "6 van 8 leden zijn de afgelopen week geweest", en per lid een avatar, de naam, "10× geopend" en een label met "zojuist (20 nov, 08:28)", "3 dagen geleden (…)" of "Nog nooit geweest" (groen deze week, oranje 3–7 dagen, rood een week of langer). Wie 14 dagen of langer weg is of nog nooit kwam, krijgt "Kopieer" en "Uitnodigen via WhatsApp";
  - per lid een kaart met naam, kleur, "Foto kiezen", "Foto verwijderen" en "Op niet-actief zetten"; daaronder "Lid toevoegen" (een nieuw lid krijgt automatisch de eerste taak).
- **Zoeken**: hetzelfde scherm als bij leden; een resultaat opent de juiste beheertab.
- **Instellingen**:
  - **Clubnaam en logo** ("Naam bovenin de app", logo uploaden of verwijderen);
  - **Clubkleur** ("Bepaalt de kleur van de kop, knoppen en accenten voor iedereen.", een kleurkiezer en hexveld, "Opslaan" en "Terug naar standaard");
  - **Back-ups** (lijst, "Downloaden", zelf maken; een cron maakt er elke zondag om 03:00 één aan en bewaart de laatste 12).
- **Logboek**: een tabel "Wanneer / Wie / Wat / Details" met "Vernieuwen" (alleen beheerdersacties en belangrijke wijzigingen).

## 10. Gedrag en regels in de server (`/api/act`)

- Elke invoer wordt gecontroleerd: lengtes worden afgekapt (titel 200, beschrijving 2000, besluit 500, wist-u-dat 500, notulen 20000), keuzes worden tegen vaste lijsten gecontroleerd, datums als JJJJ-MM-DD, en verwezen ids moeten bestaan.
- Leden mogen alleen hun eigen actiepunten bijwerken (als verantwoordelijke of "samen met"), alleen hun eigen taken afvinken, alleen hun eigen berichten verwijderen en alleen hun eigen niet-besproken agendapunten intrekken. Al het andere is voor de beheerder (401 of 403 met een Nederlandse foutzin).
- **Klaar bij een herhalend punt**: de server maakt een nieuw exemplaar met dezelfde titel, persoon, prioriteit, "samen met" en stappen, met de deadline +1 week of +1 maand (tot in de toekomst). Het oude punt verliest zijn herhaling en het antwoord bevat `spawned: true`.
- Een nieuw agendapunt hangt aan de eerstvolgende geplande vergadering, of zonder vergadering aan niets (bij het plannen van een vergadering worden losse punten eraan gekoppeld).
- Elke schrijfactie in de app: dubbel tikken wordt genegeerd zolang dezelfde actie nog loopt, de voortgangsbalk verschijnt, daarna wordt alles herladen en volgt een melding ("Opgeslagen.", "Verwijderd.", "Doorgegeven.", "Op de agenda gezet.", "Bedankt, je helpt mee.", "Ingetrokken.").
- De app herlaadt elke 60 seconden en bij terugkeer naar het tabblad.
- Datums altijd in het Nederlands ("donderdag 26 november", "26 nov") met een relatieve tijd ("over 6 dagen", "morgen", "gisteren"). Tijdzone Europe/Amsterdam.
- Foto's worden in de browser verkleind (max ca. 800 px) voor het uploaden; bestandsnaam en grootte zijn zichtbaar.

## 11. Niet doen

Geen inlog met wachtwoord of registratie voor leden, geen pushmeldingen, geen automatische WhatsApp-berichten of e-mails, geen ranglijsten of druk, geen systeemdialogen, geen placeholdertekst in plaats van echte Nederlandse voorbeelden.

## 12. Klaar als

- Een lid tikt op zijn of haar gezicht en ziet binnen 10 seconden de open punten en "Kom je?". Aanwezigheid doorgeven kost één tik.
- De beheerder opent Herinneringen, tikt "Open in WhatsApp" en heeft het groepsbericht met de link klaar; hij of zij ziet direct wie nog geen taak heeft en wanneer elk lid voor het laatst is geweest. Leden zien dat van elkaar niet.
- Klaar op een herhalend punt maakt het volgende exemplaar aan.
- Geen horizontale scroll op 360 px, alle tikdoelen minstens 44 px, tekstcontrast minstens 4,5:1 en randen minstens 3:1, in licht en donker, met een groene, gele (#ffd200) en rode clubkleur.
