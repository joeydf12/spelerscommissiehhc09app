# 1000 verbeteringen voor de spelersraad-omgeving

Tien onderdelen met elk 100 ideeën. Wat al in de app zit (ook de 30 verbeteringen van november 2026) staat er niet in.
Alles past binnen de uitgangspunten: geen wachtwoord voor leden, geen pushmeldingen of automatische berichten, geen ranglijsten of druk, WhatsApp blijft het kanaal.

**Labels:** ⚡ = snel te bouwen (minder dan een uur) · ★ = grootste winst voor het doel ("iedereen ziet binnen 10 seconden wat voor hem of haar openstaat, en iedereen heeft een taak").

## Onderdelen

1. Home en eerste indruk
2. Actiepunten
3. Vergaderingen, agenda en notulen
4. Activiteiten
5. Wist u dat, reacties en onderling contact
6. Beheer en de werkstroom van de voorzitter
7. Herinneringen, WhatsApp en betrokkenheid
8. Design, huisstijl en toegankelijkheid
9. Techniek, snelheid en betrouwbaarheid
10. Privacy, veiligheid en gegevensbeheer

## Begin hier: de beste 20

| # | Verbetering | Onderdeel |
|---|---|---|
| 1 | Persoonlijke link per lid in WhatsApp, zodat het juiste gezicht al gekozen is | 7.1 |
| 2 | Directe link naar één actiepunt in een herinnering | 7.2 |
| 3 | Tijd en locatie van de vergadering | 3.1 |
| 4 | Melding op Home als de vergaderdatum is verplaatst | 1.21 |
| 5 | Vergadermodus voor de voorzitter: agenda afwerken op één scherm | 3.11 |
| 6 | Actiepunt maken vanuit een agendapunt met één tik | 3.15 |
| 7 | Notulen-sjabloon dat zich vult met agenda, besluiten en aanwezigen | 3.21 |
| 8 | Samenvatting na de vergadering als WhatsApp-bericht | 7.11 |
| 9 | Lid kan zelf een actiepunt voorstellen, voorzitter keurt goed | 2.1 |
| 10 | "Ik pak dit op" bij punten zonder verantwoordelijke | 2.2 |
| 11 | Deadline verzetten door het lid zelf, met reden | 2.6 |
| 12 | Wekelijks overzicht voor de voorzitter in één scherm | 6.1 |
| 13 | Ideeënbus naast Wist u dat | 5.1 |
| 14 | Taken bij activiteiten in tijdvakken (bardienst 19-20 uur) | 4.1 |
| 15 | Activiteit kopiëren als sjabloon | 4.11 |
| 16 | Snellere eerste weergave met server-rendering van de leesdata | 9.1 |
| 17 | Werkt offline met de laatst geladen gegevens | 9.11 |
| 18 | Automatische test bij elke wijziging (de Playwright-controle in CI) | 9.21 |
| 19 | Rate-limit op alle schrijfacties van leden | 10.1 |
| 20 | Leden kunnen alleen acties uitvoeren met een geheim per apparaat | 10.2 |

## 1. Home en eerste indruk

1. ⚡ Begroeting met dagdeel: "Goedemorgen, Joey".
2. ★ Eén samenvattende zin bovenaan: "Je hebt 2 punten open en donderdag is de vergadering."
3. ⚡ Label "Vandaag" op punten met deadline vandaag, en die punten bovenaan.
4. Rustige lijntekening bij de lege toestand als alles af is.
5. ⚡ "Vorige vergadering" standaard ingeklapt als die langer dan 7 dagen geleden is.
6. ★ Drie dagen na een vergadering bovenaan Home: "Dit is er besloten" met de besluiten.
7. Na het kiezen van je gezicht kort de bevestiging "Je bent Joey. Niet jij? Kies opnieuw."
8. ⚡ Kiesscherm op een tablet in 3 of 4 kolommen.
9. Kiesscherm: zoekveld zodra er meer dan 12 leden zijn.
10. ⚡ Tip "Zet op je beginscherm" pas tonen vanaf het tweede bezoek.
11. Die tip met plaatjes van de stappen op iPhone en Android.
12. Welkomstkaart: optie "Laat me rondleiden" met drie korte aanwijzingen bij de tabs.
13. Eenmalige kaart bij een nieuwe functie ("Nieuw: zet de vergadering in je agenda").
14. ⚡ "Nieuw sinds je laatste bezoek" met de datum per regel.
15. "Alles gelezen" vanzelf na twee dagen.
16. ⚡ Nieuwe besluiten ook in "Nieuw sinds je laatste bezoek".
17. Reacties op agendapunten die jij hebt aangedragen ook in "Nieuw sinds".
18. Nieuwe wist-u-datjes als één regel met de naam van de schrijver.
19. ⚡ Melding als je als "samen met" aan een actiepunt bent toegevoegd.
20. Melding als je verantwoordelijke wordt van een punt dat eerst bij iemand anders lag.
21. ★ Melding op Home als de vergaderdatum is verplaatst ("Let op: nu op dinsdag 2 december").
22. Melding als een agendapunt van jou is besproken, met het besluit erbij.
23. ⚡ Melding als iemand "Ik help mee" zegt bij een taak waar jij ook bij staat.
24. Op de dag van de vergadering een opvallende kaart "Vanavond vergadering".
25. Na de vergaderdatum maar vóór de notulen: "Notulen volgen".
26. ⚡ Telling "1 van 8 heeft al gereageerd" verbergen als nog niemand heeft gereageerd.
27. Je eigen keuze bij "Kom je?" ook tonen als zin: "Je hebt gezegd dat je komt."
28. ⚡ "Kom je?" verbergen voor vergaderingen in het verleden.
29. "Kom je?" voor de vergadering daarna al tonen als je de eerste al hebt beantwoord.
30. Korte reden bij "Ik kan niet" (niet verplicht), alleen zichtbaar voor de voorzitter.
31. Home-onderdelen inklapbaar; je keuze wordt onthouden op dit apparaat.
32. ⚡ Aantal open punten in de titel van het tabblad ("(2) Spelersraad").
33. Aantal open punten als badge op het app-icoon (Badging API, geen pushmelding).
34. Een terugkerend lid ziet eerst wat er sinds de vorige keer is veranderd.
35. ⚡ "Mijn open punten" met een link "Alles bekijken" naar de tab Acties.
36. Op Home maximaal 5 punten tonen, met "Nog 3 meer".
37. Taken bij activiteiten en actiepunten in één lijst, met een label ervoor.
38. Vegen naar rechts op een punt is "Klaar", met knop als alternatief.
39. Lang indrukken op een punt opent een korte menukeuze.
40. Persoonlijke notitie bij een punt, alleen voor jezelf zichtbaar (op dit apparaat).
41. ⚡ Kaart "Je hebt niets openstaan" met een knop naar activiteiten waar hulp nodig is.
42. ★ Bij een lege lijst een concreet voorstel: "Help mee bij Kerstbingo, nog 2 plekken."
43. Home toont een korte quote of mededeling van de voorzitter (één regel).
44. Mededeling met een einddatum, zodat die vanzelf verdwijnt.
45. ⚡ Mededeling wegklikken per lid ("Gelezen").
46. Toon het clubseizoen ("Seizoen 2026-2027") onder de clubnaam.
47. Verjaardagen van leden op de dag zelf, als een lid dat zelf aanzet.
48. Weergave voor een smal scherm (320 px) zonder afgebroken knoppen.
49. Landschapsweergave op de telefoon met twee kolommen.
50. ⚡ Het vergrootglas ook bereikbaar met de toets "/" op een laptop.
51. Toetsenbord: 1 tot 5 wisselen van tab op een laptop.
52. ⚡ Bij terugkomen in de app de laatst gebruikte tab openen (binnen een uur).
53. Trekken naar beneden om te verversen.
54. ⚡ Tekst "Bijgewerkt om 20:14" onderaan Home.
55. Bij langzame verbinding eerst de opgeslagen gegevens tonen, daarna verversen.
56. ⚡ Datum van de vergadering ook als "do 26 nov" in de kop als je naar beneden scrolt.
57. Zwevende knop "Kom je?" als je nog niet hebt gereageerd en naar beneden scrolt.
58. Animatie van één keer bij Klaar (een vinkje), uit bij minder beweging.
59. ⚡ Klaar-melding met de naam van het punt: "Kantinerooster is klaar."
60. Een week geen open punten: korte felicitatie, alleen voor jezelf.
61. Overzicht "Wat ik dit seizoen heb gedaan", alleen voor jezelf.
62. Je eigen geschiedenis van aanwezigheid, alleen voor jezelf.
63. ⚡ Link "Wat doet de spelersraad?" met een korte uitleg voor nieuwe leden.
64. Pagina "Wie zitten er in de raad" met foto en rol (voorzitter, secretaris).
65. Rol onder de naam in het kiesscherm ("Voorzitter").
66. Lid kan een korte zin over zichzelf toevoegen ("Speelt in Heren 2").
67. ⚡ Contactknop "App de voorzitter" (opent WhatsApp met het nummer, als dat is ingesteld).
68. QR-code van de site op het kiesscherm om door te geven aan een nieuw lid.
69. Kiesscherm toont een melding als je link verouderd is ("Deze site is verhuisd").
70. ⚡ Een lid dat niet actief is ziet "Je staat op niet-actief, vraag de voorzitter".
71. Proeflid of gast: alleen-lezen-gezicht "Gast" voor iemand die meekijkt.
72. Bezoek van een niet-lid via de link: duidelijke uitleg dat de site voor de raad is.
73. ⚡ Logo en clubnaam ook op het laadskelet.
74. Kies-animatie: het gekozen gezicht vergroot kort en gaat over in de kop.
75. Home voor de beheerder als lid: knop "Naar beheer" op Home zelf.
76. Seizoensafsluiting: in juni een terugblik "Dit hebben we samen gedaan".
77. Toon hoeveel punten de hele raad deze maand heeft afgerond (zonder namen).
78. ⚡ "Mijn open punten" sorteren met de knop "Deadline" of "Prioriteit".
79. Filter op Home: "Alleen wat te laat is".
80. Herinnering op het apparaat zelf (Kalender-melding via .ics met alarm), niet via push.
81. Optie "Zet al mijn deadlines in mijn agenda" als één agenda-abonnement.
82. Persoonlijke agendafeed (webcal-link) met vergaderingen en jouw deadlines.
83. ⚡ Het gekozen gezicht ook bewaren als cookie, voor browsers die localStorage wissen.
84. Waarschuwing in privé-browsen: "Je keuze wordt hier niet onthouden".
85. Werken in WhatsApp's ingebouwde browser: test en uitleg "Open in je browser".
86. ⚡ Link openen in de app als die op het beginscherm staat (scope en start_url).
87. Startscherm (splash) in clubkleur bij openen als app.
88. Snelkoppelingen in het app-icoon (lang indrukken): "Mijn punten", "Agenda".
89. Delen naar de app vanuit een andere app (Share Target) als agendapunt of wist-u-dat.
90. Home werkt ook zonder JavaScript met een eenvoudige lijst (noodweergave).
91. ⚡ De vraag "Kom je?" ook als link die werkt zonder de app te openen (vooraf ingevuld).
92. Lid kan Home in grote letters zetten (eigen schuifje, los van het systeem).
93. Eenvoudige modus met alleen Home en Acties voor wie het overzichtelijker wil.
94. ⚡ Duidelijke zin bij geen verbinding: "Je ziet de stand van 20:14."
95. Vergaderkaart toont het aantal agendapunten.
96. Vergaderkaart toont wie de vergadering leidt en wie notuleert.
97. Op Home één knop "Draag iets aan" die vraagt: agendapunt, rondvraag of wist-u-dat?
98. ⚡ Vergaderkaart toont de eerste drie agendapunten als voorproefje.
99. Maandelijks thema of focus van de raad bovenaan ("Deze maand: kantine").
100. Na een half jaar gebruik een korte vraag "Wat mist je nog?" (één tekstveld).

## 2. Actiepunten

1. ★ Lid kan zelf een actiepunt voorstellen; de voorzitter keurt het goed of past het aan.
2. ★ Knop "Ik pak dit op" bij punten zonder verantwoordelijke.
3. ⚡ Punten zonder verantwoordelijke krijgen een eigen groep "Nog niemand" bovenaan bij Iedereen.
4. Lid kan iemand voorstellen om mee te helpen ("Vraag Stef erbij"), de ander bevestigt.
5. Lid kan zichzelf als "samen met" toevoegen of eraf halen.
6. ★ Lid kan de deadline zelf verzetten, met een korte reden die in de updates verschijnt.
7. ⚡ Bij deadline verzetten de keuzes "+1 week", "+2 weken", "Andere datum".
8. Teller "Al 2 keer verzet" alleen zichtbaar voor de voorzitter.
9. Overdragen aan iemand anders, met bevestiging door de ontvanger.
10. ⚡ Status "Wacht" toont hoe lang het al wacht ("wacht sinds 5 dagen").
11. "Wacht op" kan naar een lid verwijzen, dan ziet dat lid het in zijn lijst.
12. ⚡ Bij "Klaar" optioneel een korte afsluitzin ("Gebeld, levering in januari").
13. Bij "Klaar" een foto als bewijs toevoegen (bijvoorbeeld de bestelbon).
14. Stappen herschikken met slepen of pijltjes.
15. ⚡ Voortgangsbalk op basis van de stappen.
16. Stap met een eigen deadline.
17. Stap toewijzen aan een ander lid.
18. Stappen afvinken direct vanaf de kaart, zonder uitklappen.
19. ⚡ Laatste update (één regel) zichtbaar op de dichte kaart.
20. "Laatst bijgewerkt 3 dagen geleden" op de kaart.
21. Kaarten zonder update in 14 dagen subtiel markeren, alleen voor de voorzitter.
22. ⚡ Beschrijving inkorten tot 3 regels met "Lees meer".
23. Links in beschrijving en updates klikbaar maken.
24. Telefoonnummers en e-mailadressen in tekst klikbaar maken.
25. Opmaak in updates: vet, opsomming (eenvoudige markdown).
26. Iemand noemen met @naam in een update; die ziet het in "Nieuw sinds".
27. ⚡ Update bewerken binnen 10 minuten na plaatsen.
28. Bericht "Bewerkt" bij aangepaste updates.
29. Spraakbericht als update (opnemen, maximaal 1 minuut).
30. Spraak naar tekst bij het typen van een update (systeemtoetsenbord, uitleg in het veld).
31. Meerdere foto's tegelijk toevoegen.
32. Foto bekijken in groot formaat in de app, met vegen naar de volgende.
33. ⚡ Pdf-bijlage met paginatelling en bestandsgrootte.
34. Bijlage toevoegen aan het actiepunt zelf, niet alleen aan een update.
35. Actiepunt koppelen aan een agendapunt van de volgende vergadering ("Bespreken op 26 nov").
36. ⚡ Knop "Zet op de agenda" bij een actiepunt dat besproken moet worden.
37. Actiepunt koppelen aan een activiteit.
38. Labels of thema's (Kantine, Sponsoring, Jeugd) met filter.
39. ⚡ Filter op status in de tab Acties (Open, Bezig, Wacht).
40. Zoeken binnen actiepunten met een eigen zoekveld bovenaan de tab.
41. Sorteren op "Laatst bijgewerkt".
42. Weergave "Bord": kolommen Open, Bezig, Wacht, Klaar (op laptop).
43. Slepen tussen kolommen op het bord.
44. ⚡ Afgeronde punten ouder dan 3 maanden standaard verbergen, met "Toon ouder".
45. Archief van afgeronde punten per seizoen.
46. Herhaling "elke 2 weken" en "elk kwartaal".
47. Herhaling op een vaste dag ("elke eerste maandag van de maand").
48. Herhaling stoppen per datum ("tot einde seizoen").
49. ⚡ Bij herhalende punten de volgende datum tonen ("Volgende ronde: 19 januari").
50. Herhaling die rouleert tussen leden (bijvoorbeeld wie de notulen maakt).
51. ★ Rooster-actiepunt: één punt dat elke week bij een volgend lid ligt.
52. Prioriteit uitleggen met een korte tekst bij "Hoog".
53. ⚡ Prioriteit "Hoog" alleen tonen als de deadline binnen 14 dagen is, anders als stip.
54. Inschatting van tijd ("± 30 minuten") zodat leden kleine taken herkennen.
55. ★ Filter "Kleine klusjes" voor taken onder de 30 minuten.
56. Punt markeren als "Kan iedereen doen" en zo tonen bij leden zonder taak.
57. ⚡ Bij "Iedereen" de groepen per persoon inklapbaar, met het aantal te late punten in de kop.
58. Mijn punten exporteren als lijst om te delen in WhatsApp.
59. ⚡ Knop "Deel dit punt" die een WhatsApp-bericht met de link maakt.
60. Afdrukweergave van alle open actiepunten (voor de vergadering op papier).
61. Pdf-export van de actielijst met datum.
62. ⚡ Duidelijke tekst als een punt verwijderd is terwijl je het open had.
63. Waarschuwing als twee mensen tegelijk dezelfde status wijzigen.
64. Geschiedenis per punt: wie wat wanneer veranderde.
65. Herstellen van een verwijderd actiepunt binnen 30 dagen (prullenbak).
66. Dupliceren van een actiepunt.
67. Actiepunt omzetten in een activiteit en andersom.
68. Subtaak omzetten in een eigen actiepunt.
69. ⚡ Maximaal aantal open punten per lid als waarschuwing voor de voorzitter (niet blokkerend).
70. Hulpvraag bij een punt: "Ik heb hulp nodig" verschijnt bij de voorzitter.
71. ★ "Vastgelopen?"-knop die een kant-en-klaar bericht aan de voorzitter maakt.
72. Lid kan een punt teruggeven ("Lukt me niet") met reden; het komt bij de voorzitter.
73. Bedankknop voor een ander lid bij een afgerond punt (geen telling, alleen een berichtje).
74. ⚡ Afgerond punt toont wie het heeft afgerond en wanneer.
75. Afgeronde punten van de raad in een rustige lijst "Recent afgerond" onder Iedereen.
76. Relatie "eerst dit, dan dat" tussen twee punten.
77. Geblokkeerd-label als een punt wacht op een ander punt.
78. Mijlpalen voor grote projecten (sponsoractie in fases).
79. Projectgroepering: meerdere actiepunten onder één project met voortgang.
80. ⚡ Snelle invoer van de titel met Enter om op te slaan.
81. Bij het aanmaken voorstellen tonen op basis van eerdere titels.
82. Titel minimaal 3 woorden als tip ("Wat moet er concreet gebeuren?").
83. Sjablonen voor terugkerende soorten punten ("Sponsor benaderen" met standaardstappen).
84. Checklijst met standaardstappen voor bekende klussen.
85. ⚡ Deadline-keuze met snelknoppen "Over 1 week", "Voor de volgende vergadering".
86. Deadline "voor de volgende vergadering" die meeschuift als de datum verandert.
87. Waarschuwing bij een deadline in het weekend of op een feestdag (instelbaar).
88. Herinneringstijdstip per punt dat de voorzitter in Herinneringen ziet.
89. Statuswijziging via de link in een herinneringsbericht (één tik "Klaar").
90. Leesbevestiging: de voorzitter ziet of een lid een nieuw punt heeft geopend.
91. ⚡ Nieuw punt krijgt een label "Nieuw" tot het lid het heeft geopend.
92. Kaart toont uit welke vergadering het punt komt ("uit vergadering 24 okt").
93. Besluit bij het punt klikbaar naar het besluitenoverzicht.
94. Punt koppelen aan een sponsor of contactpersoon met naam en nummer.
95. Kosten of budget bij een punt, met totaal per maand.
96. Bonnetje toevoegen en markeren als "Te declareren".
97. ⚡ Lege toestand bij Iedereen: "Niemand heeft iets open. Tijd voor iets nieuws?"
98. Punten die 30 dagen op "Open" staan zonder update: zachte vraag "Is dit nog actueel?"
99. Optie "Niet meer nodig" naast Klaar, zodat de lijst eerlijk blijft.
100. Evaluatievraag na Klaar: "Was dit de moeite waard?" (alleen zichtbaar voor de voorzitter).

## 3. Vergaderingen, agenda en notulen

1. ★ Tijd en locatie bij een vergadering (begin- en eindtijd, adres of "Kantine").
2. ⚡ Tijd en locatie ook in het agendabestand (.ics) in plaats van een hele dag.
3. Online vergaderen: veld voor een videolink (Teams, Meet), klikbaar op de dag zelf.
4. Vaste vergaderinstellingen (dag, tijd, plek) die elke nieuwe vergadering overneemt.
5. ⚡ Bij het plannen waarschuwen als er al een vergadering in dezelfde week is.
6. Datumprikker: voorzitter stelt 3 data voor, leden tikken wat past.
7. Uitslag van de datumprikker met één tik omzetten in een vergadering.
8. Vergadering afgelast: status "Afgelast" met reden, zichtbaar op Home.
9. ⚡ Verplaatsen bewaart de aanwezigheid en vraagt leden opnieuw te bevestigen.
10. Rolverdeling per vergadering: voorzitter, notulist, tijdbewaker.
11. ★ Vergadermodus voor de voorzitter: agenda op één scherm, punt voor punt afvinken.
12. Timer per agendapunt in de vergadermodus, met zachte kleurwissel bij overschrijding.
13. ⚡ Totale tijd van de agenda tegenover de geplande eindtijd.
14. Agendapunten slepen om de volgorde te bepalen.
15. ★ Tijdens de vergadering met één tik een actiepunt maken vanuit een agendapunt.
16. Besluit vastleggen direct bij het agendapunt in de vergadermodus.
17. ⚡ Aanwezigheid afvinken aan het begin van de vergadering (wie is er echt).
18. Notities per agendapunt die samen de notulen vormen.
19. Notulen tijdelijk opslaan tijdens het typen, zodat niets verloren gaat.
20. ⚡ Waarschuwing bij verlaten van de pagina met niet-opgeslagen notulen.
21. ★ Notulen-sjabloon dat zich vult met datum, aanwezigen, agenda, besluiten en actiepunten.
22. Notulen eerst als concept, pas zichtbaar voor leden na "Publiceren".
23. Leden kunnen op concept-notulen reageren voordat ze definitief zijn.
24. "Notulen goedgekeurd" in de volgende vergadering als vast agendapunt.
25. ⚡ Notulen met opmaak (kopjes, opsomming).
26. Notulen als pdf downloaden met clubkop.
27. Notulen delen als WhatsApp-tekst (ingekort met link naar het geheel).
28. Notulen voorlezen (spraak) voor wie liever luistert.
29. Agenda als pdf of afdruk voor op tafel.
30. ⚡ Vaste agendapunten (Opening, Notulen vorige keer, Rondvraag, Sluiting) automatisch.
31. Sjabloonagenda per soort vergadering (gewone vergadering, seizoensstart, evaluatie).
32. Agendapunt met een eigenaar die het inleidt.
33. Agendapunt met bijlage (voorstel, offerte) die leden vooraf kunnen lezen.
34. ⚡ Label "Lees vooraf" bij agendapunten met een bijlage.
35. Voorbereidingsvraag bij een agendapunt ("Denk na over 2 ideeën").
36. Peiling bij een agendapunt vóór de vergadering (ja/nee/weet niet).
37. Anonieme peiling voor gevoelige onderwerpen.
38. Uitslag van een peiling zichtbaar pas na het sluiten.
39. ⚡ Deadline voor het aandragen van agendapunten ("tot 2 dagen voor de vergadering").
40. Te laat aangedragen punten gaan automatisch naar de vergadering daarna.
41. Voorzitter kan een aangedragen punt samenvoegen met een ander punt.
42. Voorzitter kan een punt doorschuiven met reden die de indiener ziet.
43. ⚡ Indiener ziet de status van zijn punt: aangedragen, op agenda, besproken, doorgeschoven.
44. Agendapunt markeren als "Vertrouwelijk", niet zichtbaar in het archief voor iedereen.
45. Agendapunt "Ter info" kan ook zonder bespreking worden afgevinkt.
46. Bij "Besluit nodig" het voorstel en de opties apart invoeren.
47. Stemming tijdens de vergadering vastleggen (voor, tegen, onthouding).
48. ⚡ Besluit met datum en wie het uitvoert.
49. Besluit met een "evalueren op"-datum die terugkomt op de agenda.
50. Besluiten met labels (Kantine, Financiën) en filter in het overzicht.
51. Besluit intrekken of wijzigen met verwijzing naar het oude besluit.
52. ⚡ Zoeken in besluiten met een eigen zoekveld.
53. Besluitenlijst exporteren als pdf (besluitenregister).
54. Archief met filter per seizoen en zoekveld.
55. ⚡ Archief toont het aantal besluiten en actiepunten per vergadering in de titel.
56. Jaaroverzicht: alle vergaderingen, opkomst en besluiten van het seizoen.
57. Opkomstoverzicht per lid voor de voorzitter (geen ranglijst voor leden).
58. Aanwezigheid ook "later" of "eerder weg" als keuze.
59. ⚡ Afmelden met een korte toelichting die alleen de voorzitter ziet.
60. Lid kan een vervanger of inbreng doorgeven bij afmelden ("Mijn punt: …").
61. Inbreng vooraf bij een agendapunt van wie niet kan komen.
62. ⚡ Tellingen van aanwezigheid tonen op de vergaderkaart in beheer.
63. Uitnodigingstekst voor de vergadering als WhatsApp-bericht met agenda.
64. Vergadering met gast (bijvoorbeeld bestuurslid) als extra naam op de aanwezigheid.
65. Gastsprekers met eigen agendapunt.
66. ⚡ Locatie met kaartlink (Google Maps of Apple Kaarten).
67. Weersverwachting op de dag zelf bij een buitenlocatie.
68. Vergaderingen over meerdere dagen (trainingskamp, uitje).
69. Jaarplanning: alle vergaderingen van het seizoen in één lijst.
70. Jaarplanning met één tik vullen (elke derde dinsdag van de maand).
71. ⚡ Feestdagen en schoolvakanties zichtbaar bij het plannen.
72. Clubagenda (events) naast de vergaderdata om botsingen te zien.
73. Vergadering koppelen aan een activiteit (bijvoorbeeld voorbespreking).
74. Notulen vergelijken met vorige versie (wat is gewijzigd).
75. Herinnering voor de notulist om de notulen te publiceren (in Herinneringen).
76. ⚡ Leeftijd van open notulen zichtbaar: "Notulen nog niet gepubliceerd (3 dagen)".
77. Actiepunten uit de notulen automatisch herkennen ("Actie: Jan belt sponsor").
78. Spraakopname van de vergadering koppelen (met toestemming) voor de notulist.
79. Samenvatting van lange notulen in drie zinnen (handmatig veld "Kort samengevat").
80. ⚡ "Kort samengevat" bovenaan de notulen op Home.
81. Onderwerpen die vaak terugkomen zichtbaar maken (bijvoorbeeld 4× kantine dit seizoen).
82. Doorgeschoven punten na 3 keer markeren voor de voorzitter.
83. ⚡ Agenda vergrendelen na de vergadering, zodat niets meer verschuift.
84. Heropenen met reden die in het logboek komt.
85. Vergadering dupliceren met dezelfde agenda-opzet.
86. Evaluatie na de vergadering: één vraag "Hoe was het?" (duim op/neer, anoniem).
87. Uitkomst van evaluaties per seizoen voor de voorzitter.
88. Gedeelde parkeerlijst van onderwerpen voor "ooit".
89. ⚡ Parkeerlijst-onderwerp met één tik op de volgende agenda zetten.
90. Rondvraag ook anoniem kunnen indienen.
91. Rondvraag-vragen die tijdens de vergadering binnenkomen (via telefoon) live zichtbaar.
92. Beamerweergave van de agenda (groot lettertype, donkere achtergrond).
93. Beamerweergave van besluiten en actiepunten aan het eind van de vergadering.
94. ⚡ Sneltoetsen in de vergadermodus (pijltje = volgend punt).
95. Vergaderverslag automatisch in het archief na afronden, ook zonder notulen.
96. Link naar vorige en volgende vergadering in het archief.
97. Verwijzing tussen vergaderingen ("vervolg van 24 oktober").
98. Statistiek "gemiddelde opkomst" voor de voorzitter.
99. ⚡ Besluitenoverzicht met de status van gekoppelde acties als gekleurd label met tekst.
100. Halfjaarlijkse check: "Zijn alle besluiten uitgevoerd?" als vast agendapunt.

## 4. Activiteiten

1. ★ Taken in tijdvakken (bardienst 19:00-20:00, 20:00-21:00), elk met eigen plekken.
2. ⚡ Bij een tijdvak de tijd vooraan in de taak tonen.
3. Rooster-weergave: tijdvakken als tabel met namen (op laptop).
4. Lid kan ruilen: "Ik ruil mijn tijdvak", een ander neemt het over.
5. ⚡ "Toch niet meedoen" vraagt bevestiging als de activiteit binnen 2 dagen is.
6. Wachtlijst als alle plekken vol zijn.
7. Vrije plekken worden aangeboden aan wie op de wachtlijst staat (zichtbaar in "Nieuw sinds").
8. Taak met benodigde spullen ("Neem mee: verlengsnoer").
9. ⚡ Paklijst per activiteit: wie neemt wat mee.
10. Inkooplijst met bedragen en wie het voorschiet.
11. ★ Activiteit kopiëren als sjabloon (Kerstbingo 2027 uit Kerstbingo 2026).
12. Sjablonen voor vaste activiteiten (Sinterklaas, Seizoensafsluiting, Toernooi).
13. Terugkerende activiteit (elke maand een klusdag).
14. ⚡ Status "Idee" met een knop "Leuk idee" voor leden (zonder telling op naam).
15. Idee omzetten naar "Gepland" met datum, door de voorzitter.
16. Leden kunnen zelf een activiteit-idee indienen.
17. Peiling bij een idee: "Welke datum past?" (datumprikker).
18. Peiling bij een idee: "Doe je mee?" (aantal deelnemers schatten).
19. ⚡ Doelgroep van de activiteit tonen (jeugd, senioren, iedereen).
20. Verwacht aantal bezoekers en budget bij de activiteit.
21. Budget versus werkelijke kosten na afloop.
22. Bonnetjes per activiteit verzamelen.
23. Taakverdeling naar ervaring: "Deed dit vorig jaar: Stef" als tip.
24. ⚡ Contactpersoon per activiteit (wie trekt het).
25. Externe contacten per activiteit (DJ, catering) met telefoonnummer.
26. Draaiboek: schema met wie wat doet per tijdstip.
27. ⚡ Schema met eindtijden ("19:30-20:15").
28. Schema afdrukken als draaiboek voor op de dag zelf.
29. Dag-van-weergave: op de dag zelf alleen het schema en jouw taken, groot.
30. "Nu bezig"-markering in het schema op de dag zelf.
31. ⚡ Activiteit op de dag zelf bovenaan Home.
32. Locatie met kaartlink en routebeschrijving.
33. Foto's na afloop verzamelen in een album bij de activiteit.
34. Album delen als link (alleen-lezen) met de club.
35. ⚡ Evaluatievraag na afloop: "Wat ging goed, wat kan beter?" (tekstvelden).
36. Evaluatie wordt automatisch een tip in het sjabloon voor volgend jaar.
37. Activiteit-overzicht per seizoen met het aantal vrijwilligers.
38. Bedankbericht aan alle helpers als kant-en-klaar WhatsApp-tekst.
39. ⚡ Knop "Deel deze activiteit" voor de clubgroep (titel, datum, link).
40. Poster maken met titel, datum en logo (afdrukbaar A4).
41. Koppeling met de clubagenda: wijzigingen daar zichtbaar als melding.
42. Twee kanten op: een activiteit ook in de clubagenda zetten (na bevestiging).
43. ⚡ Taak met deadline vóór de activiteit krijgt standaard "1 week ervoor".
44. Taken groeperen in fases: voorbereiding, op de dag, opruimen.
45. ⚡ Fase "Opruimen" altijd als standaardtaak.
46. Taak voor een niet-lid (ouder, vrijwilliger) met alleen een naam.
47. Vrijwilligers van buiten de raad kunnen via een aparte link een tijdvak kiezen.
48. Die link vraagt alleen een naam, zonder account.
49. Overzicht van externe vrijwilligers met telefoonnummer voor de voorzitter.
50. ⚡ Bij "Ik help mee" direct tonen wanneer en waar je verwacht wordt.
51. Taak "Kan iedereen doen" als label.
52. Minimum aantal helpers met waarschuwing als dat niet gehaald wordt.
53. ⚡ Telling "Nog 4 helpers nodig" op de dichte kaart.
54. Activiteit afgelast: status met reden en melding.
55. Activiteit verplaatst: melding op Home.
56. Weersafhankelijke activiteit met slechtweeroptie in het draaiboek.
57. Checklist veiligheid (EHBO, BHV aanwezig) als vaste taken.
58. Vergunningen en meldingen (gemeente) als taak met deadline.
59. ⚡ Aanmeldformulier voor deelnemers (aantal personen) los van helpers.
60. Inschrijvingen exporteren als lijst.
61. Betaalverzoek-tekst voor deelnemers (Tikkie-link invullen door de voorzitter).
62. Prijzen of loten bijhouden voor een bingo of verloting.
63. Wie heeft de sleutel: sleutelbeheer bij een activiteit.
64. ⚡ Materiaal reserveren (tent, geluid) als taak met "geregeld"-vinkje.
65. Gedeelde materialenlijst van de club met waar het ligt.
66. Activiteit met meerdere locaties of velden.
67. Kalenderweergave van alle activiteiten (maand).
68. ⚡ Lijstweergave sorteren op "Binnenkort" of "Hulp nodig".
69. Filter "Waar ik bij help".
70. Afgeronde activiteiten met foto en korte terugblik.
71. Teller "Zoveel mensen hebben dit seizoen meegeholpen" (zonder namen).
72. Persoonlijk overzicht "Waar ik dit seizoen hielp" (alleen voor jezelf).
73. ⚡ Duidelijke tekst als je de enige helper bent ("Jij staat er alleen voor, vraag iemand erbij").
74. Knop "Vraag iemand erbij" maakt een WhatsApp-bericht met de taak.
75. Activiteit met een beginvraag "Wat is het doel?" in de beschrijving.
76. Doelen meten: bezoekers, opbrengst, tevredenheid.
77. Opbrengst na afloop invullen en tonen.
78. ⚡ Opbrengst als nette zin: "De bingo bracht € 412 op voor de jeugd."
79. Sponsor koppelen aan een activiteit, met logo in de poster.
80. Draaiboek-versies vergelijken tussen jaren.
81. Activiteit koppelen aan een agendapunt voor de voorbespreking.
82. ⚡ Bij een nieuwe activiteit vragen "Zet ook op de agenda?".
83. Activiteit privé (alleen raad) of openbaar (deelbaar met de club).
84. Openbare pagina per activiteit zonder namen van helpers.
85. QR-code naar de openbare pagina voor op een poster.
86. Bezoekersteller op de dag (handmatig +1).
87. ⚡ Taken per persoon samengevat bij de activiteit ("Remco: 2 taken").
88. Taken toewijzen door slepen van een gezicht (laptop).
89. Automatische verdeling: taken eerlijk verdelen over wie nog weinig heeft (voorstel, niet verplicht).
90. Herinnering aan helpers de dag ervoor via de Herinneringen-pagina.
91. ⚡ Bericht "Morgen ben je ingedeeld voor…" als kant-en-klare tekst.
92. Annuleren van een tijdvak meldt de voorzitter (in Overzicht).
93. Taak met foto als uitleg ("Zo hangen de slingers").
94. Instructievideo-link bij een taak.
95. ⚡ Notities voor volgend jaar per taak ("Begin eerder met prijzen").
96. Archief van draaiboeken als kennisbank.
97. Zoeken in oude activiteiten op trefwoord.
98. Leeftijdscategorie en kosten op de openbare pagina.
99. ⚡ Activiteit zonder datum toont "Datum volgt" en staat onderaan.
100. Seizoenskalender als pdf met alle activiteiten voor de club.

## 5. Wist u dat, reacties en onderling contact

1. ★ Ideeënbus naast Wist u dat: leden dienen ideeën in, de voorzitter zet ze op de agenda.
2. ⚡ Ideeën met status: nieuw, op de agenda, uitgevoerd, niet nu.
3. Ideeën anoniem kunnen indienen.
4. Steun voor een idee met "Goed idee" (telling zonder namen).
5. ⚡ Wist-u-dat met foto.
6. Wist-u-dat bewerken binnen 10 minuten.
7. Wist-u-dat vastpinnen bovenaan (door de voorzitter).
8. ⚡ Wist-u-dat met categorie (Club, Team, Grappig, Mijlpaal).
9. Filter op categorie.
10. "Wist u dat" van de week: de voorzitter kiest er één voor op Home.
11. ⚡ Wist-u-datjes ouder dan 3 maanden ingeklapt.
12. Wist-u-dat delen als WhatsApp-tekst met de clubgroep.
13. Wist-u-datjes verzamelen in een maandelijkse nieuwsbrief-tekst.
14. Nieuwsbrief als pdf of tekst om door te sturen naar de club.
15. ⚡ Teller x/500 kleurt rustig mee als je de grens nadert.
16. Voorbeelden onder het veld voor wie niet weet wat te schrijven.
17. Ingebouwde voorbeeldzinnen die rouleren ("Wist u dat ons jongste lid…").
18. Moderatie: de voorzitter kan een wist-u-dat verbergen met reden.
19. ⚡ Melding aan de schrijver als een bericht is verborgen.
20. Meldknop "Dit klopt niet" bij een bericht, komt bij de voorzitter.
21. Emoji-reacties: wie reageerde zichtbaar via een tik (in plaats van alleen bij hover).
22. ⚡ Reactielijst als pop-up met namen, ook op de telefoon.
23. Eigen emoji-set kiezen door de beheerder (binnen 5).
24. Reageren met een korte tekst onder een wist-u-dat.
25. Draadjes: antwoord op een bericht in een update.
26. ⚡ Citeren van een bericht in een antwoord.
27. Berichten bij een actiepunt nieuwste bovenaan of onderaan, instelbaar.
28. Ongelezen berichten markeren per kaart.
29. ⚡ Aantal ongelezen reacties op de knop "Stappen, updates en reacties".
30. Berichten zoeken op persoon.
31. Iemand noemen met @naam in elk tekstveld.
32. Overzicht "Waar ben ik genoemd".
33. ⚡ Lange berichten inkorten met "Lees meer".
34. Link-voorbeeld (titel en plaatje) bij geplakte links.
35. GIF's uit een kleine ingebouwde set (zonder externe dienst).
36. Stickers met het clublogo.
37. ⚡ Verjaardagsfelicitatie als kant-en-klare reactie.
38. Mijlpalen van de club (100 leden, kampioenschap) als speciaal bericht.
39. Bedankmuur: korte bedankjes aan elkaar.
40. Bedankje koppelen aan een afgerond actiepunt of activiteit.
41. ⚡ Bedankjes van de maand zichtbaar op Home, zonder telling per persoon.
42. Fotomuur van de raad (teamfoto's, uitjes).
43. Albums per seizoen.
44. Foto's met toestemming: lid geeft aan of eigen foto gedeeld mag worden.
45. ⚡ Profielfoto bijsnijden in de app (vierkant).
46. Profielfoto met clubkader (rand in clubkleur).
47. Initialen-avatar met twee letters (voornaam en achternaam).
48. ⚡ Eigen kleur van de initialen-avatar kiezen door het lid.
49. Status van een lid: "Op vakantie tot 4 januari", zichtbaar voor de raad.
50. Afwezigheid plannen: tijdens vakantie geen herinneringen en niet als "zonder taak".
51. ⚡ Afwezigheid zichtbaar in Herinneringen en Overzicht.
52. Vervanger aanwijzen tijdens afwezigheid.
53. Contactgegevens van leden (telefoon) alleen zichtbaar als het lid dat aanzet.
54. Knop "App …" naast een naam opent WhatsApp met dat lid.
55. ⚡ Ledenlijst met rol en sinds wanneer in de raad.
56. Korte introductie van een nieuw lid als wist-u-dat-kaart.
57. Afscheid van een lid met een bedankbericht van de raad.
58. Oud-leden zichtbaar in het archief met naam bij hun bijdragen.
59. ⚡ Gedeelde links-pagina: clubsite, reglement, contactlijst bestuur.
60. Documentenmap: reglementen, notulen ALV, sponsorcontracten (alleen-lezen).
61. Versiebeheer van documenten (nieuwste bovenaan).
62. ⚡ Veelgestelde vragen van de raad (wat doet de raad, hoe dien je iets in).
63. Kennisbank: hoe regel je een activiteit, wie is wie in het bestuur.
64. Vragenrubriek: een lid stelt een vraag, iedereen kan antwoorden.
65. Beste antwoord markeren door de vrager.
66. ⚡ Peiling als los bericht ("Welke avond past beter?").
67. Peiling met einddatum en uitslag als nette zin.
68. Peiling met meerdere keuzes.
69. Anonieme peiling.
70. ⚡ Peiling-uitslag delen als WhatsApp-tekst.
71. Enquête aan het eind van het seizoen (vijf vragen) voor de raad.
72. Enquête-uitslag als overzicht voor de voorzitter.
73. Suggestie aan het bestuur: bericht dat de voorzitter kan doorsturen.
74. ⚡ Vaste plek "Vraag aan het bestuur" met status (gesteld, beantwoord).
75. Antwoord van het bestuur terugkoppelen aan de raad.
76. Mededelingen van het bestuur (door de voorzitter geplaatst) apart van wist-u-dat.
77. ⚡ Mededeling als "Belangrijk" markeren (rood label met tekst).
78. Leesbevestiging bij belangrijke mededelingen ("Gelezen" knop), alleen zichtbaar voor de voorzitter.
79. Reacties bij een agendapunt sluiten na de vergadering, met een link naar de notulen.
80. Overzicht "Gesprekken": alle draden met nieuwste bericht bovenaan.
81. ⚡ Draad volgen of dempen per lid.
82. Concepten van berichten bewaren als je de app sluit.
83. Bericht inplannen (wordt geplaatst op een datum), alleen in de app zelf.
84. ⚡ Tekstvelden die meegroeien en niet onder het toetsenbord verdwijnen op iPhone.
85. Emoji-kiezer bij tekstvelden (ingebouwd, klein).
86. Typfouten: spellingscontrole in het Nederlands aanzetten (lang="nl" op velden).
87. ⚡ Bericht plaatsen met Ctrl+Enter op een laptop.
88. Voorbeeldweergave van opmaak voor het plaatsen.
89. Bijlage slepen naar het tekstveld op een laptop.
90. Plakken van een screenshot uit het klembord als bijlage.
91. ⚡ Grootte van een foto na verkleinen tonen ("1,2 MB → 180 KB").
92. Video's (kort) als bijlage met maximum van 30 seconden.
93. Spraakbericht als reactie.
94. Taalvereenvoudiging: tip als een bericht erg lang is ("Kun je het korter?").
95. ⚡ Waarschuwing bij een bericht in hoofdletters ("Weet je zeker dat je wilt roepen?").
96. Gedragscode van de raad zichtbaar bij het plaatsen (één zin).
97. Berichten van een verwijderd lid blijven staan met de naam.
98. ⚡ Datum van een bericht als "gisteren 20:14" in plaats van alleen datum.
99. Maandoverzicht van alle wist-u-datjes als terugblik.
100. Jaarboekje van de raad: wist-u-datjes, foto's en mijlpalen als pdf.

## 6. Beheer en de werkstroom van de voorzitter

1. ★ Weekoverzicht in één scherm: wat is deze week veranderd, afgerond, nieuw en te laat.
2. ⚡ Overzicht-kaarten klikbaar naar de juiste lijst met het filter al gezet.
3. Takenlijst voor de voorzitter zelf ("Notulen publiceren", "Agenda vaststellen").
4. Stappenplan per vergadering: 7 dagen ervoor agenda, 2 dagen ervoor herinnering, erna notulen.
5. ⚡ Afvinklijst "Voor de vergadering" in Overzicht.
6. Beheer op de telefoon met een eigen onderbalk (Overzicht, Vergadering, Acties, Leden).
7. Snelle invoer: één veld "Jan belt sponsor voor vrijdag" wordt een actiepunt met naam en datum.
8. ⚡ Bij een nieuw actiepunt de verantwoordelijke kiezen met gezichten in plaats van een keuzelijst.
9. Meerdere actiepunten tegelijk invoeren (één per regel).
10. Bulkbewerking: meerdere punten selecteren en een nieuwe deadline of persoon geven.
11. ⚡ Bulk "Markeer als klaar" voor oude punten.
12. Filter in beheer op project, label, status en vergadering tegelijk.
13. Bewaarde filters ("Alles te laat van Jeffrey").
14. Tabelweergave van actiepunten met sorteerbare kolommen (laptop).
15. ⚡ Export van actiepunten naar Excel (csv).
16. Import van actiepunten uit csv.
17. Werkdruk per lid: aantal open punten en tijdsinschatting naast elkaar.
18. ★ Voorstel wie een nieuw punt kan krijgen: wie het minst openstaan heeft.
19. Waarschuwing bij toewijzen aan iemand die op vakantie is.
20. ⚡ Lid op "pauze" zetten (bijvoorbeeld blessure of drukte) zonder te deactiveren.
21. Rollen in de raad (voorzitter, secretaris, penningmeester) met eigen rechten.
22. Secretaris mag notulen beheren zonder volledige beheerrechten.
23. Tweede beheerder met eigen pincode, zichtbaar in het logboek.
24. ⚡ Logboek met filter op persoon en soort actie.
25. Logboek zoeken op trefwoord.
26. Logboek exporteren als csv.
27. Ongedaan maken van de laatste beheeractie (5 minuten).
28. ⚡ Prullenbak voor verwijderde vergaderingen, actiepunten en activiteiten (30 dagen).
29. Bevestigingsscherm met wat er meegaat bij verwijderen ("Ook 3 agendapunten en 12 reacties").
30. Archiveren in plaats van verwijderen als standaard.
31. ⚡ Lid toevoegen met foto in één stap.
32. Lid uitnodigen: na toevoegen direct het uitnodigingsbericht tonen.
33. Lid verwijderen met keuze: punten overdragen aan iemand anders.
34. ⚡ Leden herschikken (volgorde op het kiesscherm).
35. Leden importeren uit de ledenlijst van de club (alleen naam).
36. Seizoenswissel: leden die stoppen in één keer op niet-actief.
37. Seizoensovergang: open punten meenemen of afsluiten met één scherm.
38. ⚡ Seizoensrapport: aantal vergaderingen, besluiten, afgeronde punten en activiteiten.
39. Jaarverslag van de raad als tekst om aan het bestuur te sturen.
40. Rapport per lid voor een persoonlijk gesprek (alleen voor de voorzitter).
41. ⚡ Dashboard-blok "Wie heeft deze maand nog niets gedaan" zonder oordeel, als hulp.
42. Notitie per lid voor de voorzitter ("Wil graag iets met jeugd doen").
43. Interesses per lid, door het lid zelf ingevuld (sponsoring, evenementen, jeugd).
44. ★ Bij een nieuw punt leden met passende interesse bovenaan voorstellen.
45. ⚡ Instelling: zichtbaarheid van andermans actiepunten (aan of uit) voor leden.
46. Instelling: welke tabs leden zien (bijvoorbeeld Wist u dat uitzetten).
47. Instelling: tekst van de welkomstkaart aanpassen.
48. ⚡ Instelling: standaard herinneringstekst aanpassen.
49. Instelling: vergaderritme (maandelijks, elke 4 weken, tweewekelijks).
50. Instelling: eerste taak voor nieuwe leden aanpassen.
51. ⚡ Instelling: emoji-set en of reacties aan staan.
52. Instelling: taal van datums (Nederlands, Fries, Engels).
53. Instelling: tweede kleur voor accenten naast de clubkleur.
54. ⚡ Voorbeeldweergave van de clubkleur op een mini-Home voordat je opslaat.
55. Contrastwaarschuwing als een gekozen clubkleur slecht leesbaar is.
56. Logo uploaden met automatisch bijsnijden en transparante achtergrond.
57. ⚡ Favicon en app-icoon automatisch uit het logo maken.
58. Clubnaam en raadnaam apart ("HHC'09" en "Spelersraad").
59. Meerdere raden of commissies in één omgeving (jeugdcommissie, kantinecommissie).
60. Wisselen tussen commissies voor wie in meerdere zit.
61. ⚡ Bekijk als lid: de voorzitter ziet Home zoals een gekozen lid het ziet.
62. Testmodus: wijzigingen niet opslaan, om uit te leggen tijdens een vergadering.
63. Demo-data laden voor een uitlegsessie en daarna weer wissen.
64. ⚡ Snelkoppeling van beheer naar het lid-scherm van een specifiek punt.
65. Zoeken in beheer over alles inclusief logboek.
66. Opmerkingen bij een vergadering alleen voor beheer (voorbereiding).
67. ⚡ Concept-agenda delen met de secretaris vóór publicatie.
68. Agenda publiceren als moment, daarna zien leden hem pas.
69. Mededeling plaatsen op Home voor alle leden met einddatum.
70. ⚡ Mededeling vooraf bekijken zoals leden hem zien.
71. Notulen-editor met grote invoer en focusmodus (alles behalve het veld verborgen).
72. Sjablonen voor herinneringsberichten (vriendelijk, kort, formeel).
73. ⚡ Kopieerknop bij elk sjabloonbericht.
74. Berichtgeschiedenis: welke herinnering is wanneer gekopieerd of geopend in WhatsApp.
75. Opmerking bij een lid "Herinnerd op 20 nov" zodat je niet dubbel stuurt.
76. ⚡ Datum van de laatste herinnering per lid in Herinneringen.
77. Taken voor de voorzitter automatisch: "Jeffrey wacht al 10 dagen op de sponsor".
78. Signalering van punten die vaak verzet worden.
79. Signalering van leden met veel te late punten (voor een gesprek, niet zichtbaar voor leden).
80. ⚡ Overzicht van alle "Wacht op"-redenen bij elkaar.
81. Overzicht van alle hulpvragen van leden.
82. Statistieken over tijd: open punten per maand als lijngrafiek.
83. Gemiddelde doorlooptijd van een actiepunt.
84. ⚡ Aantal actieve gebruikers per week als kleine grafiek.
85. Opkomst per vergadering als staafgrafiek.
86. Vergelijking met vorig seizoen.
87. Rapportages afdrukbaar.
88. ⚡ Sneltoetsen in beheer (n = nieuw actiepunt, / = zoeken).
89. Beheer in donker thema getest en verfijnd voor laptop.
90. Brede tabellen met vaste kopregel bij scrollen.
91. ⚡ Bevestiging "Opgeslagen" naast het veld in plaats van alleen onderaan.
92. Automatisch opslaan van velden (titel, datum) zonder Opslaan-knop.
93. Wijzigingen ongedaan maken met Ctrl+Z in tekstvelden met geschiedenis.
94. ⚡ Waarschuwing bij uitloggen met niet-opgeslagen wijzigingen.
95. Sessieduur van beheer instelbaar (12 uur, 7 dagen op eigen apparaat).
96. Beheer vergrendelen na 15 minuten zonder gebruik op een gedeelde laptop.
97. ⚡ Duidelijk label "Beheer" in de kop in een andere kleur, zodat je weet waar je bent.
98. Hulppagina voor de beheerder met korte uitleg per tab.
99. Overdrachtsdocument voor een nieuwe voorzitter (automatisch uit instellingen en logboek).
100. Voorzitterschap overdragen: nieuwe pincode instellen via een stappenplan.

## 7. Herinneringen, WhatsApp en betrokkenheid

1. ★ Persoonlijke link per lid (?voor=jan) in WhatsApp-berichten, zodat het juiste gezicht al gekozen is.
2. ★ Directe link naar één actiepunt in een herinnering (opent het punt uitgeklapt).
3. ⚡ Link naar "Kom je?" in het groepsbericht die direct naar de vraag scrolt.
4. Kortere links (eigen domein, bijvoorbeeld raad.hhc09.nl).
5. ⚡ Link-voorbeeld in WhatsApp met clublogo en titel (Open Graph-afbeelding).
6. Link-voorbeeld per vergadering ("Vergadering do 26 nov") via dynamische OG-afbeelding.
7. ⚡ WhatsApp-bericht opent op de computer in WhatsApp Web of de desktopapp.
8. Kant-en-klaar bericht kiezen uit drie toonsoorten (vriendelijk, kort, met humor).
9. ⚡ Berichten met emoji als structuur (📅 vergadering, ✅ jouw punten).
10. Bericht voor de groep met per lid één regel ("Jan: 1 punt, Stef: niets").
11. ★ Samenvatting na de vergadering als WhatsApp-bericht: besluiten en wie wat doet.
12. Agenda vooraf als WhatsApp-bericht met de link om punten aan te dragen.
13. ⚡ Bericht "Morgen vergadering" als sjabloon op de dag ervoor.
14. Bericht "Bedankt voor vanavond" met de link naar de notulen.
15. Herinneringskalender: wanneer welk bericht klaarstaat, de voorzitter verstuurt zelf.
16. ⚡ Overzicht op de dag zelf: "Vandaag klaar om te versturen: 2 berichten".
17. Na het versturen markeren als "Verstuurd" zodat het van de lijst verdwijnt.
18. Herinnering pas voorstellen 3 dagen voor de deadline en op de dag zelf.
19. ⚡ Niet herinneren bij leden die op vakantie of pauze staan.
20. Herinnering niet vaker dan één keer per week per lid voorstellen.
21. ★ Positief bericht als iemand alles af heeft ("Top, Jan! Alles is afgerond.").
22. Bedankbericht na een activiteit aan alle helpers als één bericht.
23. ⚡ Persoonlijk bericht met naam van het punt en de deadline in gewone woorden.
24. Berichten in de "je"-vorm en zonder verwijt (vaste schrijfregels in de sjablonen).
25. Bericht aan een nieuw lid met uitleg en de eerste taak.
26. ⚡ Bericht aan wie nog nooit is geweest, met een andere toon dan aan wie al lang niet kwam.
27. Bericht aan wie zich heeft afgemeld: "Jammer, wil je iets inbrengen?"
28. Bericht aan de notulist als de notulen nog niet zijn gepubliceerd.
29. ⚡ Bericht aan helpers van een activiteit de dag ervoor.
30. Bericht aan wie op de wachtlijst staat als er plek is.
31. Korte trilling bij kopiëren op Android als bevestiging.
32. ⚡ Na kopiëren een melding "Gekopieerd, plak het in WhatsApp".
33. Delen via het deelmenu van de telefoon (Web Share API) naast WhatsApp.
34. Delen via Signal of e-mail via het deelmenu, voor wie geen WhatsApp gebruikt.
35. ⚡ Telefoonnummer per lid (optioneel) zodat de WhatsApp-link direct naar dat lid gaat.
36. Groepslink van de raadsgroep in instellingen, zodat "Open in WhatsApp" de groep opent.
37. Maandelijks overzicht voor het bestuur als kant-en-klaar bericht.
38. ⚡ Bericht met datum van de volgende vergadering onderaan elk sjabloon.
39. Betrokkenheid zichtbaar voor de voorzitter: wie reageert, wie helpt, wie is stil.
40. ★ Signaal "Al 6 weken geen taak gehad" voor de voorzitter.
41. Rotatie van taken: suggestie om een lid iets anders te geven dan vorige keer.
42. Interesses van leden gebruiken bij het voorstellen van taken.
43. ⚡ Kleine instaptaken markeren voor nieuwe of stille leden.
44. "Maatje": een nieuw lid krijgt een ervaren lid als aanspreekpunt.
45. Inwerkchecklist voor nieuwe leden (rondleiding, eerste vergadering, eerste taak).
46. ⚡ Welkomstbericht op Home bij de eerste vergadering van een nieuw lid.
47. Waardering zonder ranglijst: maandelijks noemt de voorzitter iemand in een mededeling.
48. Persoonlijke terugblik per seizoen voor elk lid ("Jij hielp bij 3 activiteiten").
49. ⚡ Terugblik delen kan, maar alleen door het lid zelf.
50. Vrijwilligersuren bijhouden (optioneel) voor een bedankje van de club.
51. Kudos-knop bij afgeronde punten, zichtbaar voor de ontvanger, zonder telling.
52. ⚡ "Iemand heeft je bedankt" in "Nieuw sinds je laatste bezoek".
53. Feedbackvraag na 3 maanden lidmaatschap van de raad (alleen voor de voorzitter).
54. Anonieme feedback aan de voorzitter ("Wat kan beter?").
55. ⚡ Vragenlijst "Hoeveel tijd heb je deze maand?" (weinig, gemiddeld, veel) voor taakverdeling.
56. Beschikbaarheid per maand zichtbaar voor de voorzitter.
57. Leden kunnen zelf aangeven "Ik heb ruimte voor een taak".
58. ★ Dat signaal staat bovenaan in Herinneringen bij "Nog geen taak".
59. Leden kunnen aangeven "Ik heb het te druk", tijdelijk minder taken.
60. ⚡ Overzicht van wie ruimte heeft en wie het druk heeft in één regel.
61. Twee leden koppelen aan grote taken (samen is minder zwaar).
62. Voorstel "Doe het samen met …" bij een nieuw punt.
63. Uitnodiging voor een activiteit aan de hele club via kant-en-klaar bericht.
64. ⚡ Opkomstbericht na de vergadering: "Fijn dat 7 van de 8 er waren."
65. Herinneringsritme per lid instelbaar door de voorzitter (vaker of minder vaak).
66. Leden kiezen zelf: "Herinner me liever wel/niet" (de voorzitter ziet de voorkeur).
67. ⚡ Voorkeur zichtbaar naast de naam in Herinneringen.
68. Stille periode (vakanties, winterstop): geen herinneringen voorstellen.
69. Seizoensstart-campagne: berichten voor de eerste vergadering van het seizoen.
70. ⚡ Bericht aan de groep bij een nieuwe activiteit waar hulp nodig is.
71. Bericht aan de groep bij een nieuw idee in de ideeënbus.
72. Bericht aan de groep bij een nieuwe peiling.
73. Wekelijkse "Wat speelt er"-tekst met nieuwe dingen uit de afgelopen week.
74. ⚡ Die tekst automatisch samengesteld, de voorzitter past aan en verstuurt.
75. Berichten in het logboek: wie kreeg welke herinnering.
76. ⚡ Tellen hoe vaak een link uit WhatsApp is geopend (zonder persoonsgegevens).
77. Effect zichtbaar: na een groepsbericht X leden binnen een dag geweest.
78. Beste moment om te sturen tonen (wanneer leden meestal kijken).
79. Lid dat een herinnering opent ziet bovenaan precies dat punt (via de link).
80. ⚡ Na een tik vanuit een herinnering de vraag "Gelukt? Tik op Klaar".
81. Herinnering met één-tik-antwoord in de link (Bezig, Wacht, Klaar) zonder verder zoeken.
82. Bevestigingspagina na zo'n tik ("Dank je, je punt staat op Klaar").
83. ⚡ Ongedaan maken op die bevestigingspagina.
84. Link verloopt na 14 dagen voor veiligheid.
85. Vriendelijke pagina als een link verlopen is ("Kies je gezicht").
86. ⚡ Groepsbericht met een emoji per lid als visueel overzicht (alleen aantallen, geen te-laat).
87. Bericht voor de agenda-oproep ("Wat wil jij bespreken?") met directe link naar het formulier.
88. Oproep voor rondvraag-punten de dag voor de vergadering.
89. ⚡ Sjabloon "Wie neemt de notulen?" met een link naar de rolverdeling.
90. Kalenderuitnodiging (.ics) mee in het groepsbericht als link.
91. Persoonlijke agendafeed-link meesturen bij het welkomstbericht.
92. ⚡ Hulpbericht voor wie niet weet hoe de site werkt (drie stappen).
93. Uitlegvideo van 30 seconden om mee te sturen.
94. QR-code van de site om in de kantine op te hangen.
95. ⚡ Afdrukbare flyer "Zo werkt de spelersraad-site" voor de eerste vergadering.
96. Betrokkenheidsdoel van de raad (iedereen 1 taak per maand) als stil overzicht voor de voorzitter.
97. ⚡ Overzicht "Taken per lid per maand" als tabel zonder kleuren of ranking.
98. Jaarlijkse bedankavond-lijst met bijdragen per lid (voor de voorzitter).
99. Persoonlijke bedankkaart (pdf) per lid aan het eind van het seizoen.
100. Evaluatie van de site zelf na het seizoen ("Wat gebruik je, wat niet?").

## 8. Design, huisstijl en toegankelijkheid

1. ★ Eigen lettertype (Inter) zelf gehost voor een consistenter beeld op alle telefoons.
2. ⚡ Typeschaal vastleggen in variabelen (12, 14, 16, 18, 22, 28).
3. Ruimteschaal vastleggen in variabelen (4, 8, 12, 16, 24, 32).
4. ⚡ Inline-stijlen in de code vervangen door klassen.
5. Eén set iconen (lijn-iconen) voor alles, in plaats van emoji in de uitleg.
6. ⚡ Emoji in knoppen (📷, 📄) vervangen door iconen met tekst.
7. Eigen illustraties voor lege toestanden in clubkleur.
8. Clubkleur subtiel in de achtergrond van de vergaderkaart (verloop van twee tinten).
9. ⚡ Schaduw op kaarten in plaats van alleen een rand, heel licht.
10. Tweede accentkleur voor positieve meldingen (groen) los van de clubkleur.
11. Kleuren van statuslabels afstemmen op de clubkleur (zelfde verzadiging).
12. ⚡ Statuslabels met een klein icoon (klok bij Wacht, vinkje bij Klaar).
13. Prioriteit "Hoog" als icoon met tekst in plaats van rood label.
14. Te laat: rode rand plus icoon, zodat het ook zonder kleur herkenbaar is.
15. ⚡ Kleurenblind-test (deuteranopie, protanopie) op alle labels.
16. Hoog-contrastmodus via `prefers-contrast: more`.
17. Geforceerde kleuren (Windows hoog contrast) via `forced-colors`.
18. ⚡ Focusvolgorde controleren in elk dialoogvenster.
19. Schermlezertest met VoiceOver (iPhone) en TalkBack (Android).
20. Koppenstructuur controleren met een schermlezer (h1 → h2 → h3).
21. ⚡ Alle lijsten als echte `ul`/`li` voor schermlezers.
22. Live-regio's alleen voor belangrijke meldingen, niet voor elke kleine wijziging.
23. Statusknoppen als radiogroep met pijltjestoetsen.
24. ⚡ `aria-describedby` bij velden met een uitleg of foutmelding.
25. Foutmelding direct bij het veld in plaats van alleen in de melding onderaan.
26. Verplichte velden aangeven met tekst "(verplicht)".
27. ⚡ Datumvelden met een zichtbaar voorbeeld ("dd-mm-jjjj") als label.
28. Eigen datumkiezer met grote tikdoelen en Nederlandse dagnamen.
29. Tijdkiezer met kwartieren.
30. ⚡ Invoervelden met de juiste `inputmode` en `autocomplete`.
31. Tekstvelden met `enterkeyhint` ("versturen", "volgende").
32. Toetsenbord sluit na versturen op de telefoon.
33. ⚡ Velden niet onder het toetsenbord laten verdwijnen (scroll in beeld).
34. Onderbalk verbergen als het toetsenbord open is.
35. Tabbalk met een duidelijkere actieve staat (gevulde vorm achter het icoon).
36. ⚡ Tabbalk-iconen gevuld als ze actief zijn.
37. Aantal open punten als badge op de tab Acties.
38. ⚡ Badge "nieuw" op de tab Wist u dat bij nieuwe berichten.
39. Kop krimpt bij naar beneden scrollen (meer ruimte voor inhoud).
40. Terug-naar-boven-knop op lange lijsten.
41. ⚡ Lange lijsten met plakkende groepskoppen (Te laat, Deze week).
42. Kaarten met een rustiger hiërarchie: titel groter, metadata kleiner en grijzer.
43. Maximaal drie labels per kaart, de rest achter "+2".
44. ⚡ Witruimte tussen kaarten iets groter op tablet en laptop.
45. Laptopweergave voor leden met twee kolommen (lijst en details).
46. Detailpaneel voor een actiepunt in plaats van uitklappen op de laptop.
47. ⚡ Maximale breedte van tekst op de laptop (65 tekens per regel).
48. Tabletweergave getest (iPad staand en liggend).
49. Opvouwbare telefoons getest (smalle en brede stand).
50. ⚡ Afbeeldingen met vaste beeldverhouding zodat de pagina niet verspringt.
51. Bewegingen tussen schermen (tab-wissel) met korte vervaging, uit bij minder beweging.
52. Uitklappen van kaarten met een vloeiende hoogte-animatie.
53. ⚡ Knopstaat "Bezig…" met een kleine draaier in de knop zelf.
54. Succesanimatie in de knop ("✓ Opgeslagen") in plaats van alleen een melding.
55. Lege knoppen (uitgeschakeld) met uitleg waarom ("Vul eerst een titel in").
56. ⚡ Uitgeschakelde knop niet doorzichtig maar grijs met leesbare tekst (contrast).
57. Tweestaps-verwijderknop met aftelbalk van 4 seconden.
58. Melding onderaan met een sluitknop.
59. ⚡ Meldingen stapelen als er meerdere tegelijk zijn.
60. Foutmeldingen met een oplossing ("Geen verbinding. Probeer opnieuw" + knop).
61. Offline-balk met "Opnieuw proberen".
62. ⚡ Donker thema: kaarten iets lichter dan de achtergrond voor meer diepte.
63. Donker thema: clubkleur in de kop iets gedempt 's avonds.
64. Thema handmatig kiezen (licht, donker, automatisch) per apparaat.
65. ⚡ Themakleur van de browserbalk ook in donker thema goed.
66. Logo in donker thema met een lichte variant.
67. Clubkleur-presets van bekende clubs in de regio (alleen kleuren, geen logo's).
68. ⚡ Twee clubkleuren (primair en secundair) voor clubs met tweekleurig tenue.
69. Achtergrondpatroon van het clubtenue (strepen) heel subtiel in de kop.
70. Seizoensthema's (kerst, oranje bij EK) als optie van de beheerder.
71. ⚡ Profielfoto's rond met een dunne rand in clubkleur.
72. Groepsfoto's met gezichten in een rij (overlap) bij "wie komt" en "wie helpt".
73. Naamlabels onder avatars bij overlap via een tik.
74. ⚡ Avatars met twee letters bij gelijke voorletters (Jan, Johan, Jeffrey).
75. Automatisch verschillende avatarkleuren voor gelijke voorletters.
76. ⚡ Duidelijk onderscheid tussen links (onderstreept) en knoppen.
77. Linkknoppen als echte knoppen met een rand op belangrijke plekken.
78. Primaire knop altijd rechtsonder op de telefoon (duimbereik).
79. ⚡ Belangrijkste knop per kaart altijd volle kleur, de rest omlijnd.
80. Vergaderkaart: knoppen "Ik kom" in de kaart zelf in plaats van een aparte kaart.
81. ⚡ Datumweergave consistent: "do 26 nov" in lijsten, "donderdag 26 november" in koppen.
82. Tijden in 24-uursnotatie met "uur" waar het om een tijdstip gaat.
83. ⚡ Getallen en bedragen in Nederlandse notatie (€ 1.234,50).
84. Spelling en stijl van alle teksten nalopen (één woordenlijst).
85. ⚡ Woordenlijst in de code (één plek voor alle termen) zodat ze overal gelijk zijn.
86. Taalniveau B1 controleren met een leesbaarheidstool.
87. ⚡ Knopteksten maximaal drie woorden, overal nagelopen.
88. Uitlegteksten korter maken (maximaal twee zinnen).
89. Tooltips vervangen door zichtbare uitleg waar het belangrijk is.
90. ⚡ Lettergrootte meeschalen met de systeeminstelling van de telefoon (rem-eenheden).
91. Inzoomen tot 200% zonder dat iets wegvalt (getest).
92. Weergave bij 400% zoom (reflow) getest.
93. ⚡ Minimale tikafstand van 8 px tussen knoppen.
94. Duimbereik-check: belangrijke knoppen niet bovenin.
95. Eenhandig gebruik: zoeken ook onderaan bereikbaar.
96. ⚡ Afdrukstijl voor alle pagina's (geen tabbalk, zwart op wit).
97. Ontwerpsysteem-pagina (alleen in ontwikkeling) met alle onderdelen.
98. Visuele regressietests (screenshots vergelijken bij wijzigingen).
99. ⚡ Eén afrondingsmaat per soort element (kaart, knop, veld, label) als variabele.
100. Gebruikerstest met drie leden die het nooit gezien hebben, en hun eerste 10 seconden filmen (met toestemming).

## 9. Techniek, snelheid en betrouwbaarheid

1. ★ Eerste weergave sneller: leesdata al op de server ophalen en meesturen met de pagina.
2. ⚡ `/api/state` comprimeren en alleen velden versturen die het scherm gebruikt.
3. Gedeeltelijk laden: eerst Home-gegevens, de rest daarna.
4. Na een schrijfactie alleen het gewijzigde deel verversen in plaats van alles.
5. ⚡ Optimistische weergave: status direct tonen, terugdraaien als de server weigert.
6. Live bijwerken via Supabase Realtime in plaats van elke 60 seconden verversen.
7. ⚡ Verversen stoppen zolang er geen verbinding is en direct hervatten zodra die terug is.
8. ETag of versienummer zodat ongewijzigde data niet opnieuw wordt verstuurd.
9. Database-views of één RPC-functie voor de leesdata in plaats van 16 losse queries.
10. ⚡ Indexen controleren op alle kolommen waarop wordt gefilterd.
11. ★ Werkt offline met de laatst geladen gegevens (service worker met cache).
12. Schrijfacties offline in een wachtrij, versturen zodra er weer verbinding is.
13. ⚡ Duidelijke melding welke acties nog in de wachtrij staan.
14. Service worker met versiebeheer zodat een nieuwe versie direct actief wordt.
15. ⚡ Melding "Nieuwe versie beschikbaar, tik om te verversen".
16. Afbeeldingen via een beeldservice met de juiste grootte per scherm.
17. ⚡ Afbeeldingen lazy laden en met `width`/`height`.
18. Foto's als WebP of AVIF opslaan na verkleinen.
19. Avatars als kleine miniatuur (96 px) apart opslaan.
20. ⚡ Bundelgrootte meten en onder 150 kB houden.
21. ★ Automatische tests bij elke wijziging (de Playwright-controle in GitHub Actions).
22. Unit-tests voor de rekenfuncties (deadlines, herhaling, groepering).
23. ⚡ API-tests (de 40 tests) als vast script in de repository.
24. Testdatabase (Supabase-branch of lokaal) zodat tests de echte data niet raken.
25. Seed-script dat een volledige demo-omgeving vult met Nederlandse voorbeelddata.
26. ⚡ Opruimscript voor testdata.
27. Lint en opmaak (ESLint, Prettier) met vaste regels.
28. TypeScript of JSDoc-types voor de datamodellen.
29. ⚡ De grote bestanden (Admin.js, route.js) opsplitsen per onderdeel.
30. Schrijfacties in de API per domein in aparte bestanden.
31. Invoervalidatie met een schema (bijvoorbeeld zod) op één plek.
32. ⚡ Eén lijst met toegestane waarden (statussen, soorten) gedeeld tussen server en app.
33. Database-constraints voor alle lengtes (titels, berichten), niet alleen in de code.
34. Foreign keys en cascades nalopen voor reacties en bijlagen (nu via code).
35. ⚡ Transacties voor acties die meerdere tabellen raken (verwijderen, herhalen).
36. Database-functie voor "herhalend punt klaar" zodat het nooit half gebeurt.
37. Dubbele herhaling voorkomen als twee mensen tegelijk op Klaar tikken.
38. ⚡ Een dubbele "samen met" of reactie netjes afvangen met een melding in plaats van een databasefout.
39. Concurrentie: versienummer per record om overschrijven te voorkomen.
40. Migraties via de Supabase CLI in de repository (nu handmatig toegevoegd).
41. ⚡ Migratie voor de nieuwe velden (tijd, locatie, rollen) volgens de lijst hierboven.
42. Omgevingen: ontwikkeling, test en productie met elk een eigen database.
43. Preview-deploys op Vercel met een testdatabase.
44. ⚡ Foutmonitoring (Sentry of Vercel-logs) met meldingen bij fouten.
45. Gestructureerde logs van de server met een verzoek-id.
46. Gezondheidscheck-route (/api/health) voor monitoring.
47. ⚡ Uptime-monitor die elke 5 minuten de site controleert.
48. Prestatiemeting in de browser (Web Vitals) zonder persoonsgegevens.
49. Foutgrenzen in React zodat één kapot onderdeel niet de hele pagina breekt.
50. ⚡ Vriendelijke foutpagina met "Opnieuw proberen".
51. Back-up dagelijks in plaats van wekelijks.
52. Back-up ook van bestanden (foto's en bijlagen) in de opslag.
53. ⚡ Terugzetten van een back-up vanuit beheer (met bevestiging).
54. Test van het terugzetten elk kwartaal (draaiboek).
55. Back-up ook buiten Supabase bewaren (bijvoorbeeld versleuteld in een andere opslag).
56. ⚡ Melding in beheer als de laatste back-up ouder is dan 8 dagen.
57. Export van alle gegevens als zip (json en bestanden).
58. Import van een export voor een nieuwe omgeving.
59. ⚡ Cron-route beveiligd en getest met een verkeerd geheim.
60. Tijdzone overal expliciet (Europe/Amsterdam), ook in de database.
61. Zomertijd-wissel testen bij deadlines en herhalingen.
62. ⚡ Datumvergelijkingen centraal in één hulpfunctie.
63. Schrikkeljaar en maandeinde testen bij maandelijkse herhaling (31 januari).
64. ⚡ Herhaling "maandelijks" op de 31e corrigeren naar de laatste dag van de maand.
65. Upload in stukken voor grote bestanden met voortgangsbalk.
66. Uploads hervatten na een onderbreking.
67. ⚡ Bestandstype controleren op de inhoud, niet alleen op de extensie.
68. Virusscan op geüploade pdf's.
69. Verwijderde bijlagen ook uit de opslag halen (geen wezen).
70. ⚡ Opruimtaak voor bestanden zonder koppeling.
71. Afbeeldingen zonder EXIF-gegevens opslaan (locatie eruit).
72. ⚡ Maximale opslag per maand bewaken.
73. Kosten van Supabase en Vercel zichtbaar in beheer (gebruik deze maand).
74. Rate-limit en caching aan de rand (Vercel Edge) voor leesverzoeken.
75. ⚡ Cache-headers voor statische bestanden (iconen, manifest).
76. Vooraf laden van de tab die waarschijnlijk wordt geopend.
77. ⚡ Lettertypen vooraf laden.
78. Kritische CSS inline voor de eerste weergave.
79. React Server Components voor delen die niet interactief zijn.
80. ⚡ Next.js en afhankelijkheden automatisch bijwerken (Dependabot).
81. Beveiligingsupdates binnen een week doorvoeren.
82. Afhankelijkheden minimaal houden (nu alleen supabase-js).
83. ⚡ Lighthouse-score bijhouden per release.
84. Toegankelijkheidstest (axe) in de automatische tests.
85. Visuele vergelijking van schermen per release.
86. ⚡ Wijzigingslog (changelog) in de repository.
87. Versienummer zichtbaar onderaan in beheer.
88. Feature-vlaggen om nieuwe functies eerst voor de voorzitter aan te zetten.
89. ⚡ README met architectuurplaatje (app, API, database).
90. Technische documentatie van alle schrijfacties in /api/act.
91. Code-commentaar in het Nederlands consequent houden.
92. ⚡ Git-repository aanmaken met de eerste commit (er is nu geen versiebeheer).
93. Branch-regels: geen directe wijziging op main.
94. Automatische deploy alleen na geslaagde tests.
95. ⚡ Terugrollen naar de vorige versie in Vercel als draaiboek.
96. Belastingtest met 50 gelijktijdige gebruikers (ruim boven 8 leden).
97. Gedrag bij Supabase-storing: alleen-lezen modus met opgeslagen data.
98. ⚡ Time-outs op alle externe verzoeken (8 seconden).
99. Nieuwe pogingen met wachttijd bij tijdelijke fouten.
100. Jaarlijkse technische check: afhankelijkheden, back-ups, kosten en sleutels.

## 10. Privacy, veiligheid en gegevensbeheer

1. ★ Rate-limit op alle schrijfacties van leden (bijvoorbeeld 60 per minuut per apparaat).
2. ★ Geheim per apparaat: bij het kiezen van een gezicht krijgt het apparaat een ondertekende cookie; schrijfacties vereisen die.
3. ⚡ Het kiezen van een gezicht vastleggen per apparaat zodat de voorzitter ongewone wissels ziet.
4. Optionele pincode van 4 cijfers per lid voor wie dat wil (niet verplicht).
5. Beheerder kan een apparaat van een lid "uitloggen" (cookie ongeldig maken).
6. ⚡ De site afschermen met een gedeelde clubcode in de link (?c=…), zonder wachtwoord per lid.
7. Zonder geldige link alleen het kiesscherm met uitleg, geen gegevens.
8. ⚡ `/api/state` niet leesbaar zonder die clubcode.
9. Zoekmachines weren (`robots.txt` en `noindex`).
10. ⚡ Geen namen of foto's in het link-voorbeeld van WhatsApp.
11. Pincode van de beheerder minimaal 6 cijfers afdwingen bij het opstarten.
12. Tweede factor voor de beheerder (code via authenticator-app) als optie.
13. ⚡ Blokkade na mislukte pincodes per IP-adres in plaats van voor iedereen samen.
14. Melding in beheer na mislukte inlogpogingen.
15. Sessie van de beheerder koppelen aan het apparaat (user-agent en IP-bereik).
16. ⚡ Uitloggen op alle apparaten (geheim vernieuwen) met één knop.
17. Sessiecookie met `__Host-`-prefix.
18. CSRF-bescherming: Origin-header controleren bij alle POST-verzoeken.
19. ⚡ Content-Security-Policy-header (alleen eigen domein en Supabase-opslag).
20. Andere beveiligingsheaders: HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.
21. ⚡ Frame-ancestors op 'none' (niet insluiten in een andere site).
22. Geüploade bestanden via een eigen domein of met `Content-Disposition` om scripts te voorkomen.
23. SVG-uploads weigeren (kunnen scripts bevatten).
24. ⚡ Maximale aanvraaggrootte op de API.
25. Invoer opschonen tegen onzichtbare tekens en extreem lange woorden.
26. Bestandsnamen opschonen bij upload.
27. ⚡ Opslagmap niet openbaar maar met tijdelijke ondertekende links.
28. Foto's van leden alleen zichtbaar met geldige clubcode.
29. ⚡ Supabase-sleutels roteren en het draaiboek daarvoor in de README.
30. Overstap naar de nieuwe Supabase "secret keys" (vervangen van de oude service_role-sleutel).
31. Service-role-sleutel alleen in Vercel, met een herinnering om die jaarlijks te vernieuwen.
32. ⚡ Controle in de build dat er geen geheimen in de clientcode zitten.
33. Supabase-adviezen (security advisor) elke maand nalopen.
34. RLS-tests: met de anon-sleutel mag niets leesbaar zijn (automatisch getest).
35. ⚡ De tabellen van de andere app in hetzelfde project apart houden met een eigen schema (bijvoorbeeld `raad`).
36. Database-rol met alleen rechten op `sr_`-tabellen in plaats van de volledige service-role.
37. Logboek onveranderbaar (alleen toevoegen, niet bewerken of verwijderen).
38. ⚡ Logboek bewaren voor 2 jaar, daarna automatisch opschonen.
39. Privacyverklaring in gewone taal: wat wordt bewaard, waarom en hoe lang.
40. ⚡ Link naar de privacyverklaring op het kiesscherm.
41. Toestemming voor het gebruik van een profielfoto, vastgelegd bij uploaden.
42. Lid kan eigen gegevens inzien (wat staat er over mij).
43. ⚡ Lid kan eigen gegevens downloaden.
44. Lid kan verzoeken om verwijdering; de voorzitter voert het uit met één knop.
45. Verwijderen van een lid anonimiseert berichten ("Oud-lid") in plaats van ze te wissen.
46. ⚡ "Laatst gezien" alleen in grove vorm bewaren (dag in plaats van minuut).
47. Bezoekgegevens na een seizoen automatisch wissen.
48. ⚡ Leden informeren dat de voorzitter ziet wanneer ze voor het laatst kwamen.
49. Notulen met gevoelige punten markeren als "Alleen raad" en uitsluiten van exports.
50. Vertrouwelijke agendapunten niet in zoekresultaten voor iedereen.
51. ⚡ Telefoonnummers van leden alleen met toestemming en alleen zichtbaar voor de raad.
52. Bewaartermijnen per soort gegevens instellen in beheer.
53. Verwerkersregister (Supabase, Vercel) als kort document voor het bestuur.
54. ⚡ Datalocatie controleren (Supabase eu-central-1 staat goed) en vastleggen.
55. Vercel-regio in de EU zetten voor de serverfuncties.
56. Back-ups versleuteld bewaren.
57. ⚡ Toegang tot back-ups alleen voor de beheerder, met logregel bij downloaden.
58. Back-ups ouder dan een jaar automatisch verwijderen.
59. Gegevenslek-draaiboek: wie doet wat, binnen 72 uur melden.
60. ⚡ Contactpersoon voor privacyvragen in de instellingen.
61. Minderjarigen: geen foto's of namen van jeugdleden in wist-u-datjes zonder toestemming (regel in de gedragscode).
62. Waarschuwing bij uploaden van een foto met meerdere personen.
63. ⚡ EXIF-locatie uit foto's verwijderen vóór upload (in de browser).
64. Automatisch vervagen van gezichten op foto's als optie.
65. Melding bij het plaatsen van een telefoonnummer of adres in een openbaar bericht.
66. ⚡ Openbare activiteitpagina's zonder namen van helpers (standaard).
67. Delen van een openbare link vereist bevestiging van de voorzitter.
68. Inloggen voor beheer niet via een gedeeld apparaat in de kantine (waarschuwing).
69. ⚡ Beheersessie korter op apparaten die niet "vertrouwd" zijn gemarkeerd.
70. Logboek toont het apparaat (browser en besturingssysteem) bij beheeracties.
71. Waarschuwing bij beheerlogin vanaf een nieuw apparaat.
72. ⚡ Pincode niet in de browser laten opslaan (`autocomplete="off"` blijft, plus uitleg).
73. Wachtwoordmanager-vriendelijk alternatief voor de beheerder (passkey).
74. Passkey voor de beheerder in plaats van pincode.
75. ⚡ Noodtoegang: herstelcode voor de beheerder bij verlies van het apparaat.
76. Penetratietest-checklist (OWASP top 10) één keer per jaar doorlopen.
77. Afhankelijkheden scannen op kwetsbaarheden (npm audit in CI).
78. ⚡ Geheimen scannen in de repository (bijvoorbeeld gitleaks) vóór elke commit.
79. `.env.local` nooit committen (staat in .gitignore) en controleren in CI.
80. Beheerdersacties met een reden ("Waarom verwijder je dit?") bij gevoelige acties.
81. ⚡ Bevestiging bij het deactiveren van een lid met uitleg wat er gebeurt.
82. Overzicht voor leden: "Wie kan wat zien" in gewone taal.
83. Leden zien niet wie een anonieme peiling of idee instuurde, ook de voorzitter niet.
84. ⚡ Anonimiteit technisch waarborgen (geen auteur-id opslaan bij anoniem).
85. Spam- en misbruikbescherming op de openbare vrijwilligerslink (captcha-vrij, met limiet).
86. Openbare formulieren met een verborgen veld tegen bots.
87. ⚡ Limiet op het aantal uploads per lid per dag.
88. Limiet op het aantal berichten per minuut.
89. Detectie van ongewoon gedrag (honderden acties) met melding aan de beheerder.
90. ⚡ Alleen-lezen-modus voor de hele site met één schakelaar (bij misbruik of onderhoud).
91. Onderhoudsmelding met tijd ("Vanavond 22:00 kort niet beschikbaar").
92. Toegangslog van de opslag (wie haalde welke bijlage op) voor gevoelige stukken.
93. ⚡ Bijlagen van vertrouwelijke notulen alleen voor de raad.
94. Watermerk met naam bij het downloaden van vertrouwelijke pdf's.
95. Export van notulen voor het bestuur zonder privé-opmerkingen.
96. ⚡ Automatische test dat logboek en "laatst gezien" nooit via de API bij leden komen.
97. Periodieke controle: wie heeft beheertoegang, wie zou het niet meer moeten hebben.
98. Overdrachtsprocedure bij een nieuwe voorzitter: pincode, sleutels en back-ups wisselen.
99. ⚡ Datum van de laatste sleutelwissel zichtbaar in beheer.
100. Jaarlijkse privacy- en veiligheidscheck met deze lijst als checklist.

