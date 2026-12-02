# Ontwerpbrief: Spelersraad HHC'09-app

Je bent een ervaren UX/UI-ontwerper voor mobiele webapps. Hieronder staat precies wat de app doet, voor wie, welke schermen er zijn en wat erop staat. Maak op basis hiervan een beter, mooier en duidelijker ontwerp. De functies en teksten blijven gelijk; het gaat om vorm, hiërarchie, kleur, typografie, iconen en gevoel.

---

## 1. Wat de app is

Een kleine webapp (werkt als app op de telefoon) voor de **spelersraad van voetbalclub HHC'09**. De raad heeft 8 leden en vergadert ongeveer maandelijks. De app vervangt het heen-en-weer appen over actiepunten, de agenda en activiteiten (kroegentocht, quiz, darttoernooi).

WhatsApp blijft het kanaal: de voorzitter stuurt een link in de groepsapp, leden tikken erop en zien direct wat er voor hen openstaat.

**Doel van het ontwerp:**
1. Een lid ziet **binnen 10 seconden** wat er voor hem of haar openstaat en of er een vergadering aankomt.
2. Doorgeven of je komt kost **één tik**.
3. De voorzitter ziet in één oogopslag wie wat doet, wat te laat is en wie nog geen taak heeft.
4. Niemand hoeft uitleg te krijgen of in te loggen.

## 2. Gebruikers

- **Leden** (8 personen: Jan, Johan, Jeffrey, Remco, Stef, Nancy, Naomi, Joey). Gebruiken het bijna alleen op de telefoon, 1 à 2 minuten per keer, meestal rond een vergadering. Niet technisch. Komen niet vanzelf terug, dus alles moet meteen duidelijk zijn.
- **Voorzitter/beheerder** (Joey). Gebruikt telefoon én laptop. Plant vergaderingen, maakt actiepunten, regelt activiteiten en stuurt herinneringen via WhatsApp.

Taal: Nederlands, gewone woorden, "je/jij".

## 3. Hoe het werkt (gebruikersstroom)

1. Lid tikt op de link in WhatsApp en komt op het **kiesscherm**: een raster met gezichten (foto of initiaal) van alle leden.
2. Tikt op het **eigen gezicht** (geen wachtwoord). De app onthoudt de keuze op dat apparaat.
3. De eerste keer verschijnt een korte **welkomstkaart**.
4. Daarna **Home** met: melding als iets dringend is, de volgende vergadering, "Kom je?" en de eigen open punten.
5. Onderaan een **tabbalk** met 5 tabs: Home, Acties, Activiteiten, Agenda, Wist u dat. Bovenin: je foto (opent een menu), zoeken en een tandwiel naar beheer.
6. De voorzitter tikt op het tandwiel, voert een **pincode** in en komt in **Beheer**.

## 4. Alle schermen en wat erop staat

### Kiesscherm
- Clublogo (rond), "HHC'09" groot, "Spelersraad" eronder.
- "Tik op jouw gezicht om je omgeving te openen." en klein "Een wachtwoord is niet nodig."
- Raster van 8 ronde gezichten met naam eronder. Wie op dit apparaat de vorige keer koos, is gemarkeerd ("Vorige keer").
- Knop "Beheer" met tandwiel.

### Pincode (dialoog)
- Slot-icoon, "Beheerder", "Voer de pincode in om beheer te openen."
- Stippen voor de cijfers, cijfertoetsen 0-9 en een wisknop, knoppen "Annuleren" en "Inloggen".

### Welkomstkaart (dialoog, eerste keer)
- Illustratie, "Welkom bij de Spelersraad!", drie punten met vinkje: "Zie direct wat er voor jou openstaat", "Geef met één tik door of je komt", "Draag zelf punten aan voor de agenda".
- "Meer uitleg" (klapt korte uitleg per tab open), grote knop "Aan de slag".

### Profielmenu (paneel van onderen)
- Grote foto en naam, menu: Foto aanpassen, Uitleg bekijken, Ik ben iemand anders, Sluiten.

### Jouw foto (paneel)
- Grote ronde foto met camera-icoon, "Foto kiezen of maken", "Foto verwijderen", "Sluiten".

### Home
In deze volgorde (op laptop in twee kolommen):
1. **Melding**, alleen als iets dringend is: iets is te laat (rood), iets moet binnen twee dagen af, of de vergadering is binnen een week en je hebt nog niet gezegd of je komt.
2. **Volgende vergadering**: "Woensdag 9 december", titel, "over 7 dagen", grote knop "Zet in je agenda" (downloadt een agenda-afspraak).
3. **Kom je?**: drie knoppen "Ik kom", "Misschien", "Ik kan niet". Daaronder wie er komen (kleine gezichtjes + namen) en "1 misschien · 0 kunnen niet · 4 nog niet doorgegeven".
4. **Mijn open actiepunten** met teller: per regel de titel en de deadline in gewone woorden ("Over 7 dagen", "2 dagen te laat" in rood). Tik op een regel → opent dat punt bij Acties.
5. **Mijn taken bij activiteiten** met teller: taak, activiteit en datum.
6. **Deze maand afgerond** ("2 van 5"), alleen voor jezelf, zonder ranglijst.
7. **Nieuw sinds je laatste bezoek** (klapt open: "1 nieuw actiepunt voor jou", "2 nieuwe wist-u-datjes"… en "Alles gelezen").
8. **Vorige vergadering** ("5 november · 3 besluiten").
9. **Tip**: zet de app op je beginscherm.

### Acties
- Filters: "Alleen mijn punten", "Bekijk wat iedereen doet", "Toon ook afgeronde".
- Mijn punten gegroepeerd: **Te laat**, **Deze week**, **Later**, **Zonder deadline** (en Afgerond). Bij iedereen: gegroepeerd per persoon.
- **Actiepuntkaart**: titel, labels (status Open/Bezig/Wacht/Klaar, "Hoge prioriteit", deadline, "Komt elke maand terug", "1/3 stappen", "Samen met Jeffrey"), beschrijving (lang wordt ingekort met "Lees meer"), vier statusknoppen (Open, Bezig, Wacht, Klaar). Bij Wacht verschijnt "Waar wacht je op?". Na Klaar een melding "Klaar. Goed gedaan!" met "Ongedaan maken".
- Reageren met emoji (👍 ❤️ 😂 👏 🔥) via één knop "Reageer".
- Uitklappen: stappen (afvinken), updates en reacties met foto of pdf.

### Activiteiten
- Kaarten: titel, status (Idee/Gepland/Afgerond), datum, tijd, locatie, "over 25 dagen", voortgangsbalk van de taken, "Hulp gevraagd: Zaal versieren · nog 3 plekken" met knop "Ik help mee".
- Uitgeklapt: schema met tijden (draaiboek), takenlijst met wie wat doet (afvinken, "Ik help mee" / "Toch niet meedoen"), reacties.
- Voorbeelden uit de praktijk: Kroegentocht (Kantine → De Smulploeg met karaoke → Karteltje → Concordia, spellen per kroeg), quiz "Raad je plaatje", Darttoernooi 15 januari, Sinterklaas dobbelen.

### Agenda
- Drie filters: **Volgende vergadering**, **Besluiten**, **Archief**.
- Volgende vergadering: vergaderkaart, "Kom je?", agendapunten (titel, soort: Ter info / Bespreken / Besluit nodig / Rondvraag, "Aangedragen door …", reacties, eigen punt intrekken), knop "+ Punt aandragen", apart blok **Rondvraag** met "Ik heb een rondvraag".
- Besluiten: per vergadering de genomen besluiten met de status van bijbehorende acties.
- Archief: per afgeronde vergadering notulen, besluiten, agenda, aanwezigheid, bijlagen.

### Wist u dat
- Leuke korte berichtjes van leden ("Wist u dat Tim over de ballenzak viel?"). Invoerveld met teller x/500, knop "Plaatsen", lijst met berichten en emoji-reacties.

### Zoeken
- Eén zoekveld over alles (notulen, besluiten, acties, berichten); resultaten met een label en een tik naar de juiste plek.

### Beheer (voorzitter, telefoon én laptop)
Tabs: **Overzicht**, Vergadering, Actiepunten, Activiteiten, Wist u dat, Herinneringen, Leden, Zoeken, Instellingen, Logboek.
- **Overzicht**: vier cijfers (volgende vergadering over x dagen, x/8 komen, te laat, zonder taak) en kaarten: wie nog niet heeft gereageerd (met WhatsApp-bericht), wat te laat is, wie nog geen taak heeft, wie de app nog nooit/lang niet heeft geopend.
- **Vergadering**: nieuwe plannen ("Over 4 weken"), notulen, bijlagen, besluiten, aanwezigheid per lid, agenda (afvinken, minuten, aanpassen, verplaatsen), actiepunten uit de vergadering, afronden.
- **Actiepunten**: nieuw punt (wie, deadline, samen met, prioriteit, herhaling), compacte lijst met filter per persoon en "Bewerken".
- **Activiteiten**: aanmaken, schema, takenlijst met aantal plekken, overnemen uit de clubagenda.
- **Herinneringen**: kant-en-klaar groepsbericht met link ("Kopieer" / "Open in WhatsApp"), wie nog geen taak heeft ("Geef eerste taak"), per persoon een herinneringsbericht.
- **Leden**: wie gebruikt de app (laatst gezien, aantal keer geopend), uitnodigen via WhatsApp, naam/kleur/foto, op niet-actief zetten, verwijderen.
- **Instellingen**: clubnaam, logo, twee clubkleuren, back-ups. **Logboek**: wie deed wat wanneer.

## 5. Huidig ontwerp (startpunt)

- Licht en rustig: lichtgrijze achtergrond (#f4f6fa), witte kaarten met zachte schaduw en afgeronde hoeken (18 px), witte kop met ronde grijze icoonknoppen.
- **Clubkleuren:** HHC-blauw **#1e3a8a** (knoppen, keuzes, actieve tab) en oranje **#f7931e** (grote actieknoppen, tellers, accenten). De voorzitter kan beide kleuren zelf wijzigen.
- Systeemlettertype, tekst 16 px; lijn-iconen.
- Donker thema bestaat ook.

## 6. Harde eisen (niet onderhandelbaar)

- **Mobiel eerst** (390 en 360 px breed), daarna laptop (beheer ook op 1280 px). Geen horizontaal scrollen.
- Alle tikdoelen minstens **44×44 px**.
- Contrast tekst minstens **4,5:1**, randen en bediening minstens **3:1**. Let op: witte tekst op het oranje haalt dat niet; nu staat er donkere tekst op oranje knoppen.
- Werkt in **licht én donker thema**, en blijft mooi als de clubkleur wordt veranderd (bijvoorbeeld naar geel of rood).
- Kleur nooit als enige betekenis (altijd ook tekst of icoon).
- Geen pop-ups van de browser; dialogen en panelen in de app zelf.
- Eén duidelijke hoofdknop per kaart.
- Geen ranglijsten of iets wat druk legt op leden; geen pushmeldingen.
- Geen wachtwoord voor leden.

## 7. Wat ik van je vraag

1. Een **visuele richting** (sfeer, kleurgebruik, typografie, iconen) die past bij een amateurvoetbalclub: warm, sportief, overzichtelijk, niet kinderachtig.
2. **Mockups** van in elk geval: kiesscherm, Home (telefoon en laptop), Acties, een actiepuntkaart uitgeklapt, Activiteiten, Agenda, Wist u dat, het profielmenu en Beheer → Overzicht en Herinneringen.
3. Een korte **stijlgids**: kleuren (licht en donker, met contrastwaarden), lettertypen en -groottes, afstanden, hoeken, schaduwen, knoppen, labels, kaarten, lege toestanden en meldingen.
4. Leg bij elke keuze kort uit **waarom** het de doelen uit sectie 1 beter dient.
