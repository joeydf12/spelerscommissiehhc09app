# Ontwerprapport spelersraad-omgeving

## Wat is gemeten (voor en na)
Gemeten met een script in een echte browser op 390 px (telefoon), 360 px (smal), licht en donker, plus 1280 px (laptop) voor beheer.

| Onderdeel | Voor | Na |
|---|---|---|
| Tikdoelen kleiner dan 44 px (telefoon, per scherm) | 11 tot 32 | 0 (alleen vinkvakjes: 28 px) |
| Velden zonder label (beheer, per scherm) | tot 4 | 0 |
| Tekstcontrast onder 4,5:1 | 0 | 0 (ook in donker thema) |
| Horizontaal scrollen op 360 px | 2 px in beheer | 0 |
| Tabbalk en beheermenu: huidige pagina herkenbaar voor schermlezer | nee | ja |
| Pop-ups: Escape, focus, schermlezer-rol | nee | ja |
| Systeemvensters (confirm, prompt, alert) | 14 | 0 |
| Donker thema | nee | ja (volgt de telefoon) |
| Tekst op clubkleur leesbaar bij elke gekozen kleur | nee | ja (automatisch wit of donker) |

## Wat is aangepast
- Home: melding met knop "Naar mijn punten", vergadering en aanwezigheid direct eronder, "Nieuw sinds je laatste bezoek" daarna. Op andere tabbladen een compacte regel, op Acties geen melding.
- Tabbalk met iconen; bovenaan een zoek- en instellingen-icoon als tekening in plaats van emoji.
- Alle knoppen, keuzes en velden minimaal 44 px hoog op telefoon.
- Verwijderen en afronden: bevestiging in de knop zelf ("Zeker weten?"), geen systeemvenster.
- Status "Wacht": invoerveld in de pagina in plaats van een systeemvenster.
- Reacties, statusknoppen en filters melden hun stand ("ingedrukt") aan schermlezers.
- Donker thema, minder beweging respecteren, veilige randen, sneller naar de inhoud (skip-link).
- Clubkleur: alleen de hoofdkleur wordt ingesteld, de rest wordt daaruit afgeleid.

## Eerlijk over de 250 principes
- 28 principes zijn meetbaar en zijn gemeten (zie tag [M]).
- De overige 222 zijn oordelen (tag [H]). Die heb ik beoordeeld aan de hand van de schermen en de code, niet elk afzonderlijk uitgebreid getest.
- Niet gedaan: testen met een echte schermlezer of op een echte telefoon, vinkvakjes op 44 px (nu 28 px, voldoet aan WCAG 2.2 AA), en de echte app tegen de echte database (daar heb ik geen sleutel voor). De echte app is getest met nagebootste gegevens.
- Veldlabels in de echte app worden deels automatisch aangevuld (lib/a11y.js). Dat werkt, maar explicieter labelen per veld is netter als jullie er later op doorbouwen.

# 250 UX/UI-principes voor de spelersraad-omgeving

Bron: samengesteld uit de 30 design-skills (Nielsen, Krug, Refactoring UI, WCAG, iOS HIG, Material 3, Vercel Web Design Guidelines, Bencium, Swiss, motion-skills, e.a.).
Tag: [M] = meetbaar met een script, [H] = handmatig beoordelen.

## A. Overzicht en hiërarchie (1-25)
1. [H] Elk scherm heeft één duidelijke hoofdtaak.
2. [H] Eén primaire knop per scherm of kaart.
3. [H] Belangrijkste informatie staat bovenaan.
4. [H] Hiërarchie door grootte, gewicht en contrast, niet door kleur alleen.
5. [H] Maximaal drie lettergroottes per kaart.
6. [H] Groepeer wat bij elkaar hoort (nabijheid).
7. [H] Scheid groepen met witruimte, niet met lijnen.
8. [H] Koppen beschrijven de inhoud eronder.
9. [H] Secundaire informatie is zichtbaar lichter.
10. [H] Vermijd lege kaarten zonder uitleg.
11. [H] Een lege toestand zegt wat je kunt doen.
12. [H] Toon eerst wat open staat, het afgeronde is secundair.
13. [H] Beperk het aantal keuzes per scherm (Hick).
14. [H] Progressive disclosure: details pas op verzoek.
15. [H] Standaard dichtgeklapt wat zelden nodig is.
16. [H] Lijsten hebben een logische volgorde (deadline, prioriteit).
17. [H] Toon aantallen bij samenvattingen ("3 open").
18. [H] Datum en tijd altijd in leesbare vorm.
19. [H] Relatieve tijd ("over 4 dagen") naast de datum.
20. [H] Vermijd afkortingen die niet vanzelf spreken.
21. [H] Geen jargon, gewone taal.
22. [H] Eén term per begrip, overal hetzelfde.
23. [H] Acties onder elkaar in dezelfde volgorde.
24. [H] Belangrijkste actie rechtsonder of onderaan op de telefoon.
25. [H] Verwijderacties zijn nooit de opvallendste knop.

## B. Navigatie en oriëntatie (26-50)
26. [M] Onderaan maximaal vijf tabs.
27. [H] Actieve tab is duidelijk herkenbaar.
28. [H] Tabs hebben korte labels.
29. [H] Je ziet altijd waar je bent.
30. [H] Terug werkt zoals verwacht.
31. [H] Geen dode einden.
32. [H] Zoeken is vanaf elk scherm bereikbaar.
33. [H] Zoekresultaten tonen waar ze vandaan komen.
34. [H] Een resultaat brengt je naar de juiste plek.
35. [H] Beheer is gescheiden van lidgebruik.
36. [H] Beheerder kan terug naar de ledenweergave.
37. [H] Wissel van gebruiker is vindbaar.
38. [H] Uitloggen is vindbaar.
39. [H] Primaire navigatie verandert niet tussen schermen.
40. [H] Tabs behouden hun scrollpositie of beginnen netjes bovenaan.
41. [H] Diepe navigatie vermijden, maximaal twee niveaus.
42. [H] Beheertabs staan in een logische volgorde van gebruik.
43. [H] Beheertabs wrappen op smal scherm.
44. [H] Dezelfde functie heeft overal dezelfde plek.
45. [H] Iconen hebben tekstlabels.
46. [M] Iconknoppen hebben een toegankelijke naam.
47. [H] Terugkerende acties hebben snelkoppelingen.
48. [H] Een melding leidt naar het punt waar je iets mee kunt doen.
49. [H] "Nieuw sinds je laatste bezoek" is klikbaar.
50. [H] Links zien er klikbaar uit.

## C. Typografie (51-80)
51. [M] Lopende tekst minimaal 16px op telefoon.
52. [M] Kleinste tekst nooit onder 12px.
53. [M] Regelhoogte 1,4 tot 1,6 voor lopende tekst.
54. [H] Regellengte maximaal circa 65 tekens.
55. [H] Koppen met text-wrap: balance.
56. [H] Maximaal twee lettertypefamilies.
57. [H] Een vaste typeschaal.
58. [H] Hoofdletterlabels met lichte letterspatiëring.
59. [H] Vetgedrukt spaarzaam gebruiken.
60. [H] Cursief alleen voor nadruk.
61. [H] Geen volledige tekst in hoofdletters.
62. [H] Tekst links uitgelijnd, niet gecentreerd bij lange tekst.
63. [H] Getallen in tabellen gelijk uitgelijnd (tabular-nums).
64. [H] Koppen kleiner dan op een website, passend bij telefoon.
65. [H] Tekstdikte 400 en 600 volstaat.
66. [H] Geen tekst op drukke achtergronden.
67. [H] Fallback-lettertypen zijn gedefinieerd.
68. [H] Lange woorden breken netjes (overflow-wrap).
69. [H] Knopteksten zijn werkwoorden.
70. [H] Knopteksten maximaal drie woorden.
71. [H] Plaatshouders zijn voorbeelden, geen labels.
72. [H] Labels staan boven het veld.
73. [H] Foutmeldingen in gewone taal.
74. [H] Aanspreekvorm consistent (je, jij).
75. [H] Zinnen beginnen met het belangrijkste.
76. [H] Aantallen met juiste enkelvoud en meervoud.
77. [H] Datumnotatie in het Nederlands.
78. [H] Geen afgekapte tekst zonder manier om alles te lezen.
79. [H] Afbreken met ellipsis alleen waar het past.
80. [H] Tekengrootte volgt systeeminstellingen waar mogelijk.

## D. Kleur en contrast (81-110)
81. [M] Tekstcontrast minimaal 4,5:1.
82. [M] Grote tekst minimaal 3:1.
83. [M] Randen van invoervelden minimaal 3:1.
84. [H] Kleur is nooit het enige signaal.
85. [H] Eén accentkleur, de clubkleur.
86. [H] Rood alleen voor te laat en gevaar.
87. [H] Oranje voor aandacht, groen voor goed.
88. [H] Neutrale grijzen met een lichte tint van het accent.
89. [H] Zowel licht als donker thema.
90. [M] Donker thema heeft eigen contrastwaarden.
91. [H] Kleurtokens, geen losse hexwaarden.
92. [H] Schaduwen subtiel.
93. [H] Achtergrond en kaart zijn te onderscheiden.
94. [H] Statuskleuren zijn consistent in de hele app.
95. [H] Kleurenblindvriendelijke combinaties.
96. [H] Hoofdknop heeft hoogste contrast.
97. [H] Uitgeschakelde elementen herkenbaar maar niet verdwenen.
98. [H] Hover- en actieve toestanden zichtbaar.
99. [H] Gebruik transparantie spaarzaam.
100. [H] Overlay verduistert de achtergrond genoeg.
101. [H] Clubkleur bepaalt kop en knoppen, niet de tekst.
102. [M] Witte tekst op clubkleur haalt 4,5:1 (anders automatisch donker).
103. [H] Een gekozen clubkleur kan geen onleesbare combinatie opleveren.
104. [H] Rustig kleurgebruik op kaarten.
105. [H] Avatarkleuren hebben genoeg contrast met witte letters.
106. [H] Kleur ondersteunt, niet decoreert.
107. [H] Geen felle verzadigde vlakken groter dan nodig.
108. [H] Gelijke statussen krijgen gelijke kleur in lijst en detail.
109. [H] Link- en knopkleur verschillen van gewone tekst.
110. [H] Toetsenbordfocus heeft eigen kleur.

## E. Ruimte en layout (111-140)
111. [H] Spacing volgt een vaste schaal (4 of 8 px).
112. [H] Minstens 16px zijmarge.
113. [M] Geen horizontale scroll op 360px.
114. [H] Gelijke ruimte tussen gelijke elementen.
115. [H] Kaarten hebben gelijke binnenmarge.
116. [H] Ruimte tussen groepen is groter dan binnen groepen.
117. [H] Raster: één kolom op telefoon, twee op breed beheer.
118. [H] Maximale breedte op grote schermen.
119. [H] Beheer gebruikt de breedte van een laptop.
120. [H] Geen zwevende elementen die inhoud bedekken.
121. [H] Vaste tabbalk laat ruimte onderaan de pagina.
122. [M] Veilige randen (safe-area) gerespecteerd.
123. [H] Sticky kop neemt weinig hoogte.
124. [H] Kaarten krimpen mee met inhoud.
125. [H] Uitlijning links consistent.
126. [H] Randen of schaduw, niet beide.
127. [H] Afgeronde hoeken overal gelijk.
128. [H] Iconen hebben gelijke grootte.
129. [H] Verticaal ritme.
130. [H] Formulierrijen wrappen op smal scherm.
131. [H] Knoppen naast elkaar hebben gelijke hoogte.
132. [H] Lange namen breken netjes.
133. [H] Geen overlappende elementen.
134. [H] Beeldverhoudingen vast.
135. [H] Afbeeldingen schalen mee.
136. [H] Tabellen scrollen in eigen vak.
137. [H] Gelijke breedte voor gelijke velden.
138. [H] Witruimte als structuur.
139. [H] Geen decoratieve lijnen zonder functie.
140. [H] Visuele dichtheid past bij gebruik.

## F. Interactie en tikdoelen (141-175)
141. [M] Tikdoelen minimaal 44x44 px.
142. [M] Minstens 8px tussen tikdoelen.
143. [H] Tikdoelen in de duimzone voor primaire acties.
144. [H] Directe feedback binnen 100 ms.
145. [H] Laden toont een voortgangsindicatie.
146. [H] Knoppen worden uitgeschakeld tijdens verzenden.
147. [H] Dubbele verzending voorkomen.
148. [H] Succes wordt bevestigd.
149. [H] Fout wordt uitgelegd met oplossing.
150. [H] Foutmelding staat bij het veld.
151. [H] Verwijderen vraagt bevestiging.
152. [H] Bevestiging in het scherm, niet in een systeemvenster.
153. [H] Terugdraaien waar mogelijk.
154. [H] Niet-opgeslagen invoer gaat niet verloren.
155. [H] Invoer blijft behouden bij herladen van gegevens.
156. [H] Autoherladen verstoort typen niet.
157. [H] Enter verstuurt waar logisch.
158. [H] Juiste toetsenbordtypes (nummer, tekst).
159. [H] Autocomplete uit waar het hindert.
160. [H] Focus gaat naar het eerste veld in een pop-up.
161. [H] Pop-up sluit met Escape en buiten tikken.
162. [M] Pop-up vangt focus.
163. [H] Gestures hebben een knopalternatief.
164. [H] Geen hover-afhankelijke functies.
165. [H] Dubbeltikken niet nodig.
166. [H] Lang indrukken niet nodig.
167. [H] Scroll behouden na actie.
168. [H] Optimistische updates waar veilig.
169. [H] Statuswissel met één tik.
170. [H] Emoji-reacties met één tik.
171. [H] Keuzes herkenbaar als aangetikt.
172. [H] Checkboxen groot genoeg.
173. [H] Selectievelden nette opties.
174. [H] Datumvelden gebruiken systeemkiezer.
175. [H] Bestandskeuze toont de gekozen naam.

## G. Formulieren en invoer (176-195)
176. [M] Elk veld heeft een label.
177. [H] Verplichte velden duidelijk.
178. [H] Minimum aan verplichte velden.
179. [H] Standaardwaarden slim ingevuld.
180. [H] Validatie na verlaten van veld, niet tijdens typen.
181. [H] Tekstvakken groeien mee of zijn ruim.
182. [H] Tekenlimieten zichtbaar waar relevant.
183. [H] Uploadlimieten vooraf genoemd.
184. [H] Foto's verkleinen automatisch.
185. [H] Meerdere stappen splitsen in delen.
186. [H] Formulier in logische volgorde.
187. [H] Groepeer verwante velden.
188. [H] Hulptekst kort en onder het veld.
189. [H] Knop "Annuleren" naast de hoofdactie.
190. [H] Primaire knop beschrijft het resultaat.
191. [H] Enkele-regelveld voor korte tekst.
192. [H] Keuzelijst bij vaste opties.
193. [H] Chips bij meerkeuze.
194. [H] Leegmaken na verzenden.
195. [H] Focus terug op een zinnig punt na verzenden.

## H. Toegankelijkheid (196-225)
196. [M] Semantische knoppen en links.
197. [M] Alt-tekst bij afbeeldingen.
198. [M] Iconknoppen met aria-label.
199. [M] Zichtbare focusring.
200. [H] Volledig te bedienen met toetsenbord.
201. [M] Logische koppenstructuur (h1, h2, h3).
202. [M] Taal van de pagina ingesteld.
203. [H] Pop-ups met role=dialog.
204. [H] Statuswijzigingen voor schermlezers (aria-live).
205. [M] Pagina kan worden vergroot tot 200%.
206. [H] Geen tekst als afbeelding.
207. [H] Link- en knoplabels duidelijk buiten context.
208. [M] Checkboxen gekoppeld aan label.
209. [H] Geen informatie alleen via geluid of kleur.
210. [H] Voorkeur voor minder beweging gerespecteerd.
211. [H] Geen knipperende elementen.
212. [H] Tijdslimieten vermijden.
213. [H] Toegankelijke foutmeldingen.
214. [H] Titel van pagina is beschrijvend.
215. [H] Skip-link of directe route naar inhoud.
216. [M] Geen tabindex groter dan 0.
217. [H] Formulieren in logische tabvolgorde.
218. [H] Tabs hebben role en toestand (aria-selected of aria-current).
219. [M] Lijsten als lijst gemarkeerd.
220. [H] Tabellen met kopcellen.
221. [H] Voldoende tikruimte voor motorische beperking.
222. [H] Eenvoudige taal (B1).
223. [H] Emoji's niet als enige betekenis.
224. [H] Donker thema voor lichtgevoeligheid.
225. [H] Kleur-onafhankelijke status (tekst in pill).

## I. Feedback, toestanden en betrouwbaarheid (226-240)
226. [H] Laadtoestand voor eerste inhoud.
227. [H] Lege toestand met uitleg en actie.
228. [H] Foutstaat met "probeer opnieuw".
229. [H] Offline of geen verbinding wordt gemeld.
230. [H] Succestoast verdwijnt vanzelf.
231. [H] Toasts hinderen de tabbalk niet.
232. [H] Kritieke fouten blijven staan.
233. [H] Statusindicatoren zijn actueel.
234. [H] Tijdstempels tonen bij berichten.
235. [H] Wie heeft wat gedaan is zichtbaar.
236. [H] Wijzigingen zijn terug te vinden (logboek).
237. [H] Geen verrassende automatische acties zonder melding.
238. [H] Doorgeschoven punten worden uitgelegd.
239. [H] Herhalende acties worden uitgelegd.
240. [H] Back-ups zichtbaar en testbaar.

## J. Beweging, prestaties en vertrouwen (241-250)
241. [H] Overgangen 150 tot 300 ms.
242. [H] Beweging legt iets uit.
243. [H] Reduced-motion gerespecteerd.
244. [M] Eerste weergave snel (geen onnodige scripts).
245. [H] Afbeeldingen verkleind.
246. [H] Geen layoutverspringing bij laden.
247. [H] Terugkerende bezoekers zien direct inhoud.
248. [H] Privacy: toon alleen wat nodig is.
249. [H] Beheergegevens niet zichtbaar voor leden.
250. [H] Eerste keer: korte uitleg, daarna niet meer storen.
