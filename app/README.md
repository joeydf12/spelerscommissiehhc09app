# Spelersraad HHC'09

Omgeving voor de maandelijkse spelersraad.

- **Leden (8):** tikken op hun naam, geen pincode. Bij de eerste keer krijgen ze uitleg.
- **Beheerder:** tandwiel rechtsboven (of "Beheer" op het keuzescherm) en dan de pincode.
- **Gegevens:** Supabase, project **HHCdatabase**, in tabellen met het voorvoegsel `sr_`. De bestaande tabellen van de andere app zijn niet aangepast. Foto's en bijlagen staan in de opslagmap `sr-files`, back-ups in `sr-backups`.

## Wat zit erin

**Leden:** Home met melding en "nieuw sinds je laatste bezoek", actiepunten (open, bezig, wacht, klaar) met updates, stappen en foto's, activiteiten met schema en taken ("Ik help mee"), agenda met rondvraag en aan- of afmelden, wist-u-datjes, zoeken, archief, eigen foto kiezen.

**Beheerder:** vergaderingen met notulen, bijlagen, besluiten, aanwezigheid en agenda (type en tijd per punt, niet-besproken punten schuiven door), actiepunten (prioriteit, meerdere personen, herhaling, besluit gekoppeld), activiteiten (ook over te nemen uit de clubagenda), herinneringen per persoon, ledenbeheer, instellingen (clubnaam, logo, clubkleur), back-ups en het logboek.

## Handig om te weten

- **Leden:** tik op je eigen foto bovenin voor foto aanpassen, uitleg of een ander gezicht kiezen. De melding bovenaan verschijnt alleen als iets dringend is (te laat, binnen twee dagen, of nog niet doorgegeven of je komt). Na *Klaar* kun je een paar seconden *Ongedaan maken*. Met *Zet in je agenda* komt de vergadering in de agenda van je telefoon. Eigen agendapunten kun je intrekken zolang ze niet besproken zijn. Onder Agenda staan ook alle besluiten.
- **Beheer** opent op *Overzicht*: wanneer de volgende vergadering is, wie komt, wat te laat is, wie nog geen taak heeft en wie de site nog niet heeft geopend, met een WhatsApp-bericht per groep. Bij *Vergadering* plan je met één tik de volgende over vier weken.

## Database-schema

Het schema staat in `supabase/migrations/` (dezelfde migraties als in het Supabase-project, inclusief de 8 leden als startgegevens). Voor een nieuw project: draai de bestanden op volgorde in de SQL-editor van Supabase, of gebruik `supabase db push`.

## Iedereen een taak

Een nieuw lid (Beheer > Leden > Lid toevoegen) krijgt automatisch een eerste taak: "Vertel wat je wilt dat de raad dit seizoen doet" (deadline over 14 dagen). In Beheer > Herinneringen staat wie nog geen taak heeft, met per persoon een knop **Geef eerste taak**.

## Online zetten met Vercel

1. Zet deze map in een GitHub-repository (of importeer hem rechtstreeks in Vercel).
2. Maak in Vercel een nieuw project op basis van die repository. Framework: Next.js (wordt vanzelf herkend).
3. Ga naar **Settings > Environment Variables** en voeg toe:

| Naam | Waarde |
| --- | --- |
| `SUPABASE_URL` | `https://kvgymwsasbklkgmrykgv.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Project Settings > API Keys > de **secret / service_role** sleutel |
| `ADMIN_PIN` | De pincode van de beheerder (bijv. 6 cijfers) |
| `SESSION_SECRET` | Een lange willekeurige tekst, minimaal 32 tekens |
| `CRON_SECRET` | Een andere lange willekeurige tekst, voor de automatische back-up |

4. Klik op **Deploy**. Stuur de link naar de 8 leden.

De service_role sleutel geeft volledige toegang tot de database. Zet hem alleen in Vercel, nooit in de code, een chat of een appje.

## Automatische back-up

`vercel.json` laat Vercel elke zondag om 03:00 (UTC) een back-up maken van alle gegevens. De laatste 12 blijven bewaard. Dat werkt alleen als `CRON_SECRET` is ingesteld. In Beheer > Instellingen kun je ook zelf een back-up maken en downloaden. Foto's en bijlagen zitten niet in de back-up (die staan in de opslag van Supabase).

## Pincode van de beheerder wijzigen of resetten

De pincode staat niet in de database maar in de variabele `ADMIN_PIN` in Vercel. Pas hem daar aan en deploy opnieuw (Deployments > ... > Redeploy). Wie al ingelogd was, blijft maximaal 12 uur ingelogd.
Na 8 foute pogingen in 10 minuten (alle apparaten samen) is inloggen tijdelijk geblokkeerd.

## Clubkleur, logo en foto's

Alles in Beheer > Instellingen en Beheer > Leden. Leden kunnen hun eigen foto aanpassen door op hun foto bovenin te tikken. Bestanden mogen maximaal 4 MB zijn (foto's worden op de telefoon automatisch verkleind). Het pictogram voor op het beginscherm staat in `app/icon.png`, `app/apple-icon.png` en `public/icon-*.png`; vervang die door het clublogo zodra je dat hebt.

## Clubagenda

Bij Beheer > Activiteiten kun je een evenement uit de bestaande tabel `events` overnemen. We lezen daar alleen uit mee en schrijven er niets in.

## Lokaal draaien

```
cp .env.example .env.local   # vul de waarden in
npm install
npm run dev
```
