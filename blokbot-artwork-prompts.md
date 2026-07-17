# Blokbot — Groter Geheel: robot-evolutie, nieuwe mechanics & artwork-prompts

Bron-document voor het uitbreiden van Blokbot tot een groter geheel, plus een kant-en-klare
prompt-bibliotheek voor **Claude Design** (claude.ai/design) om het bijbehorende artwork te maken
in exact dezelfde voxel-stijl.

Referentie-artwork: `Artwork.zip` → `Artwork Levels en Robots.dc.html`.

---

## Deel 1 — De Visie: "Blokbot Academy"

Eén robot die je adopteert en helpt opgroeien van een klungelig speelgoed-botje tot een geavanceerde
zwevende AI, dwars door drie werelden. De drie tiers wórden de drie werelden, verbonden op één
isometrische wereldkaart (de hub). De speler groeit mee (4–12 jaar): begint icoon-simpel in Tier 1 en
krijgt geleidelijk loops, functies en condities in latere werelden.

### 1a. Robot-evolutie (vaste stadia × modules)

**Vaste evolutie-stadia** (verhaallijn, gekoppeld aan werelden):

| Stadium | Naam | Wereld/stijl | Karakter |
|---|---|---|---|
| S0 | **Bouwdoos-bot** | pre-Tier 1 | losse blokken/onderdelen in een kist die je in elkaar zet (onboarding) |
| S1 | **Speelgoed-bot** | Tier 1 Plastic & Hout | rupsen, rode romp, gele kop, antenne. Klungelig, schattig |
| S2 | **Circuit-bot** | Tier 2 Neon | slanker metaal, cyaan glow, betere sensoren, gearticuleerde poten |
| S3 | **Kern-bot / Hover-bot** | Tier 3 Zwevend | zweeft, aura-ring, kristal-kern, geavanceerde AI |
| S4 | **Ascended-bot** | endgame | aspirationele mega-vorm; beloning na alles uitspelen |

**Modules (unlockbaar binnen elk stadium)** — de mix-and-match laag, geassembleerd in de werkplaats:

- **Voortbeweging:** Rupsen → Poten → Wielen → Hover-thrusters (hover kan later water/gaten oversteken).
- **Kop/Sensor:** Basis-oog → Scanner-vizier → Radar-dome → Kristal-kern (unlockt sensor/conditie-vermogen).
- **Armen/Tools:** geen → Grijper (sleutels/cellen oppakken) → Magneet → Booster.
- **Chassis/Body:** bepaalt kleur/skin + energie-capaciteit.
- **Rug-module:** Jetpack (extra spring), Loop-core, Schild.
- **Cosmetics:** stickers, verf, hoedjes, patronen — puur plezier (belangrijk voor de jonge groep).

### 1b. Nieuwe spelmechanics (progressief geïntroduceerd)

- **Verzamelen & poorten** (Tier 1 →): energie-cellen/sterren, sleutels & gekleurde deuren (vereist
  Grijper-arm), schakelaars/knoppen, bewegende platforms, teleporter-paren, laadstation.
- **Loops & functies** (Tier 2 →): **Herhaal-blok** (repeat ×2/×3, beugel om commando's), **Functie-chips**
  (F1/F2 — zelf een subroutine samenstellen en aanroepen). Vraagt nieuwe tijdlijn/palet-UI.
- **Sensoren & condities** (Tier 2/3): **Als/dan-blok** ("als muur vooruit → draai"), kleur-sensor-tegels,
  knoppen die dingen activeren. Vereist het Scanner-vizier.
- **Vijanden & timing** (alle tiers, oplopend): patrouille-bots / roest-monsters, bewegende zagen / lasers /
  stoomventielen met timing-vensters, en een **boss-mecha per wereld**.

### 1c. Overkoepelende wereld & schermen (de "wereldkaart"-uitbreiding)

Titelscherm → **Wereldkaart/hub** (3 verbonden biome-eilanden, level-nodes, locked/unlocked, robot-avatar)
→ level-select per wereld (node-pad met sterren) → **Robot-werkplaats/garage** (modules assembleren op
roterende robot-preview) → **Voortgang/unlock-scherm** (evolutie-meter, badges, sterren).

---

## Deel 2 — Prompt-bibliotheek voor Claude Design

**Werkwijze:** plak eerst **Prompt 0 (Stijl-DNA)** in een nieuw design, daarna telkens één genummerde
prompt. Elke prompt bouwt voort op Prompt 0 maar herhaalt de kern-look kort. Alle labels in de output
moeten Nederlands zijn.

### Prompt 0 — Stijl-DNA (altijd eerst plakken)

```
Je maakt artwork voor het isometrische voxel/speelgoed-coding-spel "Blokbot". Houd je strak
aan deze visuele regels voor ALLES wat je tekent:

VOXEL-LOOK
- Isometrische kubussen: teken elke tegel/blok met transform: rotateX(55deg) rotateZ(-45deg).
  Basis 56x56px, variabele hoogte. Elke kubus = een bovenvlak + een rechter- en een onder-zijvlak.
- Kleurtinten per materiaal: bovenvlak = lichtste tint, zijvlakken trapsgewijs donkerder (3 tinten).
  Platte kleurvlakken, GEEN gradients.
- Dikke egale outlines (3-6px) in de lijnkleur van de tier. Op het bovenvlak border:3px solid <lijn>.
- Chunky drop-shadow op panelen/kaarten: box-shadow: 0 12px 0 rgba(0,0,0,.3), ZONDER blur
  (speelgoed/sticker-gevoel).

TYPOGRAFIE & CANVAS
- Titels/labels in font 'Bungee' (blokletters, hoofdletters). UI-tekst in 'Fredoka'.
- Canvas-achtergrond: zacht hemelsblauw #7ec8dd. Alle teksten in het NEDERLANDS.

DRIE TIER-STIJLEN (kleurwerelden)
- Tier 1 "Plastic & Hout": warm, lijnkleur #1d3557, palet #ef4646 #ffd23f #57b845 #2f8fdd #e8c170.
- Tier 2 "Neon-Blokken": donker #15171c/#2a3038, cyaan glow #35f0ff + groen #54ff9f;
  gebruik box-shadow neon-glow en een zachte pulserende glow-animatie.
- Tier 3 "Zwevende Blokken": donkerpaars #140b26/#5a2d91, magenta #e040dd, wit; platforms
  zweven (zachte op-en-neer animatie) met een langzaam roterende aura-ring eromheen.

ROBOT-ANATOMIE (basis, Tier 1) — gestapelde voxel-lagen van onder naar boven:
1) rupsband-onderstel (donkergrijs #4a4a55 met zwarte wielgaten)
2) romp (rood #f05045 met knopjes/lampjes)
3) kop (geel #ffd23f, donkerblauw vizier #1d3557, twee cyaan oogjes #7ff0ff)
4) korte nekpin (grijs)
5) antenne met rood topblokje.

Bevestig kort dat je deze stijl aanhoudt en wacht op mijn volgende prompt.
```

### A. Robot-evolutie

#### Prompt 1 — Evolutie-tijdlijn (alle stadia naast elkaar)

```
Maak één breed artwork-vel: de EVOLUTIE-TIJDLIJN van de Blokbot-robot, 5 stadia naast elkaar,
verbonden met dikke voxel-pijlen ertussen. Elk stadium staat op een eigen podium-blok met een
naamlabel (Bungee) eronder. Houd de isometrische voxel-stijl aan.

1) "BOUWDOOS-BOT" — losse voxel-onderdelen die uit een open kist komen; nog niet in elkaar. Neutraal/plastic.
2) "SPEELGOED-BOT" — de basis-robot in Tier 1-stijl (rupsen, rode romp, gele kop, antenne).
3) "CIRCUIT-BOT" — slanker, metallic, Tier 2 neon-stijl: donker metaal met cyaan glow-lijnen,
   gearticuleerde poten i.p.v. rupsen, scanner-vizier.
4) "KERN-BOT" — Tier 3 zwevend: paars/wit lichaam met kristal-kern die gloeit magenta, roterende
   aura-ring, geen wielen (hovert), zweeft boven zijn podium.
5) "ASCENDED-BOT" — mega-eindvorm: groter, combineert cyaan + magenta glow, extra vleugel-/schild-
   elementen, imposant maar nog steeds knuffelig-voxel.

Toon boven de rij een dunne voortgangsbalk met sterren die per stadium voller wordt.
```

#### Prompt 2 — Module-catalogus (de mix-and-match onderdelen)

```
Maak een OVERZICHTSVEL van alle robot-modules als losse voxel-onderdelen, netjes op houten/metalen
plankjes gegroepeerd per slot. Elk onderdeel apart getekend in isometrische voxel-stijl, met een klein
Nederlands label en een klein slot-icoon. Toon per slot 3-4 varianten die oplopen in "tier-gevoel"
(plastic -> neon -> zwevend/kristal).

SLOTS EN VARIANTEN:
- VOORTBEWEGING: Rupsen, Poten, Wielen, Hover-thrusters (met kleine blauwe vlam-blokjes).
- KOP / SENSOR: Basis-oog, Scanner-vizier (cyaan streep-ogen), Radar-dome, Kristal-kern (magenta gloed).
- ARMEN / TOOLS: Geen, Grijper-klauw, Magneet (rood/wit hoefijzer-voxel), Booster-arm.
- CHASSIS: drie kleurskins per tier (rood/plastic, donker metaal/neon, paars/kristal).
- RUG-MODULE: Jetpack, Loop-core (blauwe spiraal-blok), Schild-generator.

Rechtsonder een klein rijtje COSMETICS: stickers, verfpotjes, een hoedje, een patroon-swatch.
Elk onderdeel heeft de chunky drop-shadow en dikke outline.
```

#### Prompt 3 — Robot-werkplaats / garage (bouw-scherm)

```
Ontwerp het WERKPLAATS/GARAGE-scherm (mobiel staand, ~9:16) waarin de speler zijn robot bouwt.
Isometrische voxel-stijl, warme Tier 1-werkplaats-sfeer met wat neon-accenten.

LAYOUT:
- Bovenaan een header met titel "WERKPLAATS" (Bungee) en een terug-pijl-knop.
- Groot midden-podium met de robot in isometrisch aanzicht op een draaiplateau (toon een subtiele
  "draai"-pijl-indicator rondom). Om de robot heen zweven 5 module-slot-markers (voortbeweging, kop,
  armen, chassis, rug) met een dun lijntje naar het betreffende lichaamsdeel.
- Rechts/onder een inventaris-lade met scrollbare voxel-onderdelen (zoals in de module-catalogus),
  waarvan sommige "vergrendeld" (grijs met slotje) en andere gekleurd/beschikbaar.
- Onderaan een grote groene "BEVESTIG"-knop met vinkje en een energie-/stats-balkje dat verandert
  per gekozen module.
- Chunky knoppen met dikke #1d3557 outline en 0 12px 0 drop-shadow.
```

### B. Wereld & progressie

#### Prompt 4 — Titelscherm + logo

```
Maak een TITELSCHERM (mobiel staand ~9:16). Groot "BLOKBOT"-logo in Bungee, gestapeld als voxel-
blokletters met dikke #1d3557 outline en 0 12px 0 drop-shadow, in de Tier 1-kleuren (rood/geel/groen/
blauw per letter). Ondertitel in Fredoka: "Programmeer je robot!".

Onder het logo de basis-Speelgoed-bot in isometrisch aanzicht die vrolijk op een klein grasblok-eilandje
staat, met een paar zwevende command-blok-icoontjes (pijl-vooruit, draai, spring) eromheen. Grote gele
"SPELEN"-knop met play-driehoek. Achtergrond hemelsblauw #7ec8dd met een paar zwevende voxel-wolkjes.
```

#### Prompt 5 — Wereldkaart / hub (het grotere geheel)

```
Ontwerp de WERELDKAART/HUB — het overkoepelende scherm dat het "grotere geheel" laat zien. Eén grote
isometrische voxel-wereld die uit DRIE verbonden biome-eilanden bestaat, met een kronkelend voxel-pad
van level-nodes dat van eiland naar eiland loopt.

EILANDEN (elk in zijn tier-stijl):
- Eiland 1 "PLASTIC & HOUT": groene grasblokken, zandpaadjes, water, bomen, warm. (Tier 1-palet)
- Eiland 2 "NEON-STAD": donkere metalen blokken met cyaan glow-randen, zwevend in schemer. (Tier 2)
- Eiland 3 "ZWEVENDE KERN": paarse zwevende platforms met magenta aura's, hoog in de lucht. (Tier 3)

Verbind de eilanden met bruggen/paden. Op het pad staan ronde level-nodes: sommige met een ster-rating
(1-3 sterren), de huidige node gemarkeerd met de robot-avatar erop, verderop vergrendelde nodes (grijs,
slotje). Aan het eind van elk eiland een grotere BOSS-node met een dreigend voxel-mecha-silhouet.
Bovenin een dunne balk met totaal-sterren en het huidige robot-evolutiestadium (klein icoon).
```

#### Prompt 6 — Level-select binnen een wereld

```
Maak het LEVEL-SELECT-scherm voor één wereld (neem Tier 1 "Plastic & Hout"). Een verticaal kronkelend
voxel-pad met ~9 level-nodes (isometrisch), van onder naar boven oplopend. Elke node = een chunky ronde/
vierkante voxel-knop met levelnummer (Bungee).

Statussen tonen: voltooid (met 1-3 gouden sterren erboven), huidige (robot-avatar staat erop, licht
bobbend), en vergrendeld (grijs met hangslotje). Tussen nodes kleine decoraties (boompje, energie-cel).
Bovenaan een header met wereldnaam + terug-knop; onderaan de voortgang "5/9 voltooid" met sterren-teller.
```

#### Prompt 7 — Voortgang / unlock-scherm

```
Ontwerp een VOORTGANG/UNLOCK-scherm dat het grotere geheel samenvat. Bovenaan een grote EVOLUTIE-METER:
een horizontale voxel-balk met de 5 robot-stadia als mijlpaal-iconen; de bereikte stadia gekleurd, de
rest grijs, met een "voortgangsstip" op de huidige positie.

Daaronder een raster van BADGES/PRESTATIES als voxel-medailles (bijv. "Eerste sleutel", "10 sterren",
"Boss verslagen", "Loop-meester", "Zonder fouten"): behaalde badges kleurrijk, nog-te-behalen grijs met
silhouet. Rechtsboven een teller totaal-sterren en aantal ontgrendelde modules. Warme Tier 1-basis met
subtiele neon/magenta accenten voor hogere prestaties.
```

### C. Nieuwe mechanic-objecten

#### Prompt 8 — Object-sheet: verzamelen & poorten

```
Maak een OBJECT-SHEET met alle "verzamelen & poorten"-spelobjecten als losse isometrische voxel-objecten
op een raster, elk met een klein Nederlands label. Teken elk object in Tier 1-stijl EN geef een klein
"neon-variant"-miniatuurtje ernaast (Tier 2-kleuren) waar dat logisch is.

OBJECTEN:
- Energie-cel (gloeiend geel kristal-blokje) en Ster (verzamelbaar).
- Sleutel (3 kleuren: rood/blauw/geel) + bijpassende Deur/poort-blok met kleurslot.
- Schakelaar/knop-tegel (omhoog vs. ingedrukt-staat, beide tonen).
- Bewegende platform-tegel (met richtingspijltjes die de baan aangeven).
- Teleporter-paar (twee ringen met een swirl, verbonden met stippellijn).
- Laadstation (een dok waar de robot energie bijlaadt, met batterij-icoon).
Elk object chunky met dikke outline en 0 12px 0 drop-shadow.
```

#### Prompt 9 — Object-sheet: sensoren & condities

```
Maak een OBJECT-SHEET voor "sensoren & condities", isometrische voxel-stijl, elk met Nederlands label.
Focus op Tier 2/3-look (donker + glow) want dit is later-spel-materiaal.

OBJECTEN:
- Kleur-sensor-vloertegels: 3 varianten (rood/blauw/groen glow-tegels) die een conditie triggeren.
- Druk-knop (grote ronde voxel-knop, toon los + ingedrukt) die iets in de wereld activeert.
- Als/dan-poort in de wereld: een diamant/oog-vormig voxel-blok dat gloeit; toon een "aan"- en "uit"-staat.
- Een klein diagram-tegeltje dat laat zien: sensor -> vertakking (twee paden), puur visueel met pijlen.
Gebruik cyaan #35f0ff en magenta #e040dd glows om "slim/sensor" over te brengen.
```

#### Prompt 10 — Vijanden & boss-mecha

```
Maak een VIJANDEN-vel in isometrische voxel-stijl. Bovenste rij kleine vijanden (elk met Nederlands
label), onderste helft een grote BOSS.

KLEINE VIJANDEN:
- Patrouille-bot: klein grijs-rood voxel-botje met boze oogjes en richtingspijltjes voor zijn patrouille-baan.
- Roest-monster: bruinig/oranje brokkelig voxel-wezen.
- Bewegende zaag (grijs tandwiel-voxel), Laserstraal-emitter (met rode glow-lijn), Stoomventiel (met witte stoom-blokjes) — als timing-gevaren.

BOSS (per wereld, teken er één groot): een imposante voxel-mecha, 3-4x zo groot als de speler-robot,
met dikke pantser-blokken, gloeiende ogen, en één duidelijk "zwak punt"-paneel dat oplicht. Geef 'm de
Tier 2 neon-uitstraling (donker metaal + cyaan/rode glow). Dreigend maar nog steeds speelgoed-charmant.
```

### D. Coding-UI blokken

#### Prompt 11 — Uitgebreid blok-palet (command-chips)

```
Ontwerp het uitgebreide COMMAND-BLOK-PALET als een rij chunky voxel-knoppen (zoals de bestaande
actieknoppen), elk met een duidelijk wit icoon en een klein Nederlands label eronder. Behoud de kleur-
codering en dikke outlines.

BESTAAND (opnieuw tekenen voor consistentie):
- VOORUIT (groen #57b845, pijl-omhoog), LINKS (blauw #2f8fdd, bocht-pijl), RECHTS (blauw, gespiegeld),
  SPRING (oranje #f77f00, spring-pijl met pootjes).

NIEUW:
- HERHAAL-LUS: een beugel/haak-vorm (paars) met een klein "x2/x3"-tellertje — toont dat er commando's
  binnen de lus genest kunnen worden.
- FUNCTIE-CHIP: een inklikbare cartridge/chip (cyaan) met label "F1" / "F2".
- ALS/DAN: een diamant-vormige knop (magenta) met een oog/sensor-icoon.
- WACHT/TIMING: een knop (grijs) met een klok/zandloper-icoon.

Toon ze zowel in "actief" (fel, klikbaar) als "inactief/uitgegrijsd" staat.
```

#### Prompt 12 — Programmeer-paneel met loops & functies

```
Ontwerp het PROGRAMMEER-PANEEL (de tijdlijn) in de nieuwe, rijkere vorm. Onderin een mobiel spel-scherm:
een horizontale/gewikkelde rij command-slots waarin de speler blokken heeft geplaatst.

TOON CONCREET:
- Een reeks gevulde slots: VOORUIT, VOORUIT, dan een HERHAAL-LUS-beugel die visueel OM twee geneste
  commando's (LINKS, VOORUIT) heen zit met een "x3"-teller.
- Daarna een FUNCTIE-CHIP "F1" in de rij, plus een apart klein "F1 ="-mini-paneeltje dat laat zien welke
  blokken in de functie zitten.
- Eén leeg/gestippeld slot dat de volgende plek aangeeft, en het huidige-uitvoering-slot met witte rand.
Links de dobbelsteen-knop (energie), rechts een grote groene START-knop met play-driehoek en een rode
prullenbak-knop. Alles chunky voxel/speelgoed met dikke outlines en drop-shadows. Labels in het Nederlands.
```

### E. Extra sfeer / juice

#### Prompt 13 — Level-complete scherm (sterren-rating)

```
Maak het LEVEL-VOLTOOID-scherm (mobiel staand). Groot vrolijk paneel met "GOED ZO!" (Bungee) en drie
grote gouden sterren-voxels bovenaan (toon 2 van 3 gevuld, 1 leeg-omlijnd) met confetti-blokjes die
vallen in de spelkleuren (#ef4646 #ffd23f #57b845 #2f8fdd #f77f00).

Midden: de robot die juicht op een doel-blok. Onder de sterren een kleine "evolutie +"-indicator die
laat zien dat de evolutie-meter een stukje vult. Knoppenrij onderaan: "OPNIEUW" (herhaal-pijl), "VOLGENDE"
(groene pijl-vooruit), "KAART" (kaart-icoon). Chunky knoppen, dikke outlines, 0 12px 0 drop-shadow.
```

#### Prompt 14 — Beloningen & cosmetics-sheet

```
Maak een vrolijk BELONINGEN/COSMETICS-vel in isometrische voxel-stijl: alle leuke, niet-functionele
spullen waarmee kinderen hun robot personaliseren. Raster van losse voxel-items met Nederlands label.

INCLUDEER:
- Verfpotjes/kleurskins (rijtje kleur-swatches als blikjes).
- Stickers (ster, bliksem, hartje, vlam) als platte voxel-plaatjes.
- Hoedjes/accessoires (kroontje, helm, propeller-petje, cowboyhoed) — allemaal voxel.
- Patronen (stippen, camo, strepen) als swatch-blokjes.
- Een paar "zeldzame" glow-items in Tier 2/3-stijl (cyaan/magenta) om progressie te belonen.
Toon elk item met de chunky drop-shadow; markeer 2-3 items als "vergrendeld" (slotje) voor de meta-progressie.
```

---

## Zo gebruik je dit in Claude Design

1. Open claude.ai/design, nieuw project. Plak **Prompt 0** → controleer dat de bevestiging de stijl klopt.
2. Plak dan per keer één genummerde prompt. Begin met **Prompt 1** (evolutie) en **Prompt 5** (wereldkaart):
   die laten het "grotere geheel" het sterkst zien.
3. Itereer met korte bijstuur-instructies ("meer glow op Tier 2", "labels groter", enz.).
4. Vergelijk met de bestaande `Artwork Levels en Robots.dc.html` zodat nieuw artwork naadloos aansluit.
