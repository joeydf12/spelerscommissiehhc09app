# Prompt: bouw de spelersraad-omgeving van HHC'09

Kopieer alles hieronder in een AI-codeertool (Claude Code, Cursor, Lovable, v0 of vergelijkbaar). Vul vooraf de stukken tussen [haken] in.

---

## 1. Rol en doel

Je bent een senior full-stack ontwikkelaar en UX-ontwerper. Bouw een kleine, snelle webomgeving voor de maandelijkse spelersraad van voetbalclub HHC'09. De omgeving vervangt het heen-en-weer appen over actiepunten, agenda en activiteiten. WhatsApp blijft het kanaal waarlangs leden worden uitgenodigd; de omgeving is de plek waar ze met één tik zien wat er voor hen openstaat.

Succes betekent niet "veel functies". Succes betekent:
1. Elk lid ziet binnen 10 seconden wat voor hem of haar openstaat.
2. De voorzitter kan met één tik iedereen in WhatsApp oproepen om hun punten te checken.
3. Iedereen heeft een taak, en de voorzitter ziet direct wie er nog geen heeft.
4. Niemand hoeft in te loggen of iets uit te leggen.

## 2. Gebruikers

- **Leden** (8 personen: Jan, Johan, Jeffrey, Remco, Stef, Nancy, Naomi, Joey). Gebruiken het bijna alleen op de telefoon, via een link in WhatsApp, 1 à 2 minuten per keer, meestal rond de vergadering. Niet technisch. Ze komen niet uit zichzelf terug, dus alles moet zelfverklarend zijn.
- **Beheerder/voorzitter** (Joey). Gebruikt telefoon en laptop. Beheert agenda, actiepunten, leden en herinneringen.

Taal: Nederlands, gewone woorden, geen jargon. Eén term per begrip, overal gelijk.

## 3. Toegang en privacy

- Leden: geen wachtwoord of pincode. Op het startscherm tik je op je eigen gezicht (foto of initialen). De keuze wordt onthouden in localStorage (`sr_me`). Eerste keer: één korte welkomstkaart die zegt waar het voor is.
- Beheerder: tandwiel-icoon + pincode uit omgevingsvariabele `ADMIN_PIN`. Sessie via een HMAC-getekende cookie (httpOnly, secure, sameSite=lax).
- Leden zien niet wanneer anderen voor het laatst zijn ingelogd (privacy); alleen de beheerder ziet dat.
- Geen secrets in de client. Supabase service-role key alleen server-side.

## 4. Techniek

- Next.js 15 (App Router, React 19, JavaScript), gehost op Vercel.
- Supabase (Postgres) voor data. Alle tabellen met prefix `sr_`. RLS aan, geen publieke policies; alle toegang via serverroutes met de service-role key.
- Eén dispatcher `POST /api/act` voor alle schrijfacties en `GET /api/state` voor alle leesdata. Server valideert elke invoer (lengtes, enums, bestaan van ids).
- Foto's/bijlagen: client-side verkleinen (max ~800 px) voor upload; toon bestandsnaam en grootte.
- Geen zware libraries. Geen CSS-framework nodig; schrijf zelf schone CSS met variabelen.

## 5. Datamodel (minimaal)

- `sr_members`: id, name, photo_url, active, first_seen, last_seen, visit_count
- `sr_meetings`: id, meeting_date, title, status (`gepland` | `afgerond`), notes
- `sr_attendance`: meeting_id, member_id, status (`komt` | `misschien` | `komt_niet`)
- `sr_agenda_items`: id, meeting_id (nullable), title, kind (`info` | `bespreken` | `besluit` | `rondvraag`), proposed_by, status
- `sr_actions`: id, title, description, assignee_id, deadline, priority (`hoog` | `normaal` | `laag`), status (`open` | `bezig` | `wacht` | `klaar`), waiting_on, recurrence (`geen` | `wekelijks` | `maandelijks`)
- `sr_people`: target_type, target_id, member_id (voor "samen met")
- `sr_activities`: id, title, activity_date, status (`idee` | `gepland` | `afgerond`)
- `sr_activity_schedule`: activity_id, time_label, text, sort
- `sr_activity_items` (checklist): activity_id, title, assignee_id, deadline, done
- `sr_comments`, `sr_reactions` (👍 ❤️ 😂 👏 🔥), `sr_files`
- `sr_wist`: "Wist u dat"-berichten (max 500 tekens)
- `sr_log`: logboek van beheerdersacties
- `sr_settings`: clubnaam, clubkleur (hex), logo

Herhalende actiepunten: bij status `klaar` maakt de server automatisch het volgende exemplaar aan en meldt dat in het antwoord.

## 6. Schermen voor leden (onderaan een tabbalk, 5 tabs)

1. **Home** — drie dingen, in deze volgorde:
   - Banner/melding bovenaan (alleen als er iets nieuws of dringends is), met één knop.
   - Volgende vergadering: datum, "over 4 dagen", en grote knoppen *Ik kom / Misschien / Ik kan niet*. Eén tik is genoeg.
   - "Mijn open punten" (actiepunten en checklist-taken). Daarna "Nieuw sinds je laatste bezoek" met knop *Alles gelezen*.
   - Lege toestand zegt wat je kunt doen, bv. knop *Draag een agendapunt aan*.
2. **Acties** — standaard alleen mijn open punten; knoppen *Bekijk wat iedereen doet* en *Toon ook afgeronde*. Sortering: deadline, dan prioriteit. Status wisselen met vier knoppen (Open/Bezig/Wacht/Klaar). Bij *Wacht* verschijnt een invoerveld "Waar wacht je op?" (geen browser-prompt). Reacties met emoji en korte opmerkingen.
3. **Activiteiten** — lijst met datum, schema (tijden) en checklist met wie wat doet. Taken afvinken met één tik.
4. **Agenda** — komende en afgelopen vergaderingen, agendapunten aandragen, besluiten terugzien.
5. **Wist u dat** — korte leuke berichten van leden, met teller `x/500`.

Plus zoeken (icoon in de header) over acties, agenda, activiteiten en wist-u-dat.

## 7. Beheerderscherm (laptop-vriendelijk, ook op telefoon bruikbaar)

Tabs: Vergadering, Actiepunten, Activiteiten, Wist u dat, **Herinneringen**, Leden, Zoeken, Instellingen, Logboek.

**Herinneringen (belangrijkste scherm voor het doel):**
- Bovenaan kaart *Bericht aan iedereen* met kant-en-klare tekst: "Hoi allemaal! Check even je punten op de spelersraad-site: [link]. Tik op je eigen gezicht, dan zie je direct wat voor jou openstaat. Volgende vergadering: [datum]. Laat ook even weten of je er bent." Knoppen *Kopieer* en *Open in WhatsApp* (`https://wa.me/?text=...`). Valt klembord weg, toon een tekstveld om handmatig te kopiëren.
- Onder het bericht: **"Nog geen taak: [namen]"**, zodat de voorzitter iedereen een taak kan geven.
- Daaronder per lid een kaart: aantal open punten, aantal te laat, lijst met deadlines, en een persoonlijk bericht (Kopieer / WhatsApp).
- De omgeving verstuurt zelf niets; de beheerder verstuurt via WhatsApp.

**Leden:** "Wie gebruikt de omgeving?" met per lid *laatst gezien* (zojuist / 3 dagen geleden / nog nooit geweest), aantal bezoeken, actief/inactief, naam en foto aanpassen.

**Actiepunten:** aanmaken, verantwoordelijke, "samen met", deadline, prioriteit, herhaling, verwijderen met tweestaps-bevestiging.

**Logboek:** wie deed wat wanneer (alleen beheerdersacties en belangrijke wijzigingen; geen logregel voor `member_seen`).

**Instellingen:** clubnaam, clubkleur (hex), logo.

## 8. Betrokkenheid: "iedereen heeft een taak"

- Toon in beheer duidelijk wie 0 open taken heeft.
- Elk nieuw lid krijgt vanaf de start een kleine eerste taak voorgesteld (bv. "Vertel wat je wilt dat de raad dit seizoen doet").
- Laat succes zien: "Je hebt deze maand 3 punten afgerond" — alleen voor het lid zelf, geen ranglijst, geen druk.
- Zichtbaarheid van andermans acties: standaard verborgen achter *Bekijk wat iedereen doet*; maak dit eventueel een instelling.

## 9. Design

Gecontroleerd en rustig, neutrale kleuren met één accent in de clubkleur. Raster en witruimte in plaats van lijnen en decoratie. Hiërarchie door grootte, gewicht en contrast, niet door kleur alleen. Eén primaire knop per kaart.

- Kleuren als CSS-variabelen; lichte én donkere variant via `prefers-color-scheme`.
- Clubkleur leidt af: `--brand`, `--brand-ink` (wit of bijna zwart voor tekst erop, op basis van contrast), tekstaccent met minstens 4,5:1 contrast op de achtergrond. Test met o.a. geel (#ffd200) en rood.
- Lettertype: Inter of systeemfont; minimaal 16 px lopende tekst, nooit onder 12 px.
- Randen van invoervelden minstens 3:1 contrast.
- Tabbalk onderaan met icoon + tekst, actieve tab met `aria-current`, rekening houdend met safe-area (iPhone).
- Beweging 150–300 ms, volledig uit bij `prefers-reduced-motion`.
- Hover-effecten alleen onder `@media (hover:hover)`.

## 10. Toegankelijkheid en bruikbaarheid (harde eisen)

- Alle tikdoelen minimaal 44×44 px (ook checkboxes, chips, reacties).
- Elk invoerveld en elke icoonknop heeft een zichtbaar label of `aria-label`.
- Geen `alert()`, `confirm()` of `prompt()`. Gebruik tweestaps-knop ("Verwijderen" → "Zeker weten?" 4 seconden) en inline velden.
- Dialogen: `role="dialog" aria-modal`, Escape sluit, focus gevangen en terug naar de trigger.
- Skip-link, één `<h1>` per scherm, logische koppen, `<main>`, `<nav aria-label>`.
- Statusmeldingen via een `role="status"` live-regio; fouten 6,5 s zichtbaar; offline-melding met `role="alert"`.
- Geen horizontale scroll bij 360 px breedte.
- Elke schrijfactie geeft duidelijke feedback ("Opgeslagen.", "Verwijderd.") en voorkomt dubbel versturen (in-flight dedupe, voortgangsbalk).
- Lege toestanden zeggen wat je kunt doen.
- Datums leesbaar (`donderdag 4 december`) met relatieve tijd ("over 4 dagen").

## 11. Wat je NIET moet doen

- Geen inlog met e-mail/wachtwoord voor leden, geen registratieflow.
- Geen pushmeldingen, geen automatische WhatsApp-berichten, geen e-mails.
- Geen ranglijsten, geen gamification die druk legt op leden.
- Geen onnodige functies buiten dit document; vraag liever eerst.
- Geen placeholdertekst; gebruik echte Nederlandse voorbeeldgegevens bij de seed.

## 12. Werkwijze

1. Lees dit document en stel maximaal 5 verduidelijkende vragen als iets onduidelijk is.
2. Maak eerst het Supabase-schema (migratie) en seed-data met de 8 leden.
3. Bouw de API (`/api/state`, `/api/act`, admin-login) met validatie.
4. Bouw ledenschermen, dan beheer. Mobiel eerst.
5. Test zelf met Playwright op 390 px, 360 px, donker thema en 1280 px (beheer): geen overloop, geen tikdoelen onder 44 px, geen ongelabelde velden, contrast ≥ 4,5:1 (tekst) en ≥ 3:1 (randen/bediening).
6. Lever op met: uitleg om te deployen op Vercel, benodigde omgevingsvariabelen (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `SESSION_SECRET`), en een korte lijst van wat je getest hebt en wat niet.

## 13. Acceptatiecriteria

- [ ] Lid opent de link, tikt op zijn gezicht en ziet binnen 10 seconden zijn open punten en de vraag "Kom je?".
- [ ] Aanwezigheid melden kost één tik.
- [ ] Beheerder opent Herinneringen, tikt *Open in WhatsApp* en heeft het groepsbericht met link klaar.
- [ ] Beheerder ziet direct wie nog geen taak heeft.
- [ ] Beheerder ziet per lid wanneer die voor het laatst is geweest; leden zien dit van elkaar niet.
- [ ] Status op *Klaar* bij een herhalend actiepunt maakt automatisch het volgende aan.
- [ ] Geen systeemdialogen, geen horizontale scroll, alle tikdoelen ≥ 44 px.
- [ ] Werkt in licht en donker thema en met een gele en een rode clubkleur.

[Eigen aanvullingen: clubnaam, link naar logo, vergaderritme, extra wensen]
