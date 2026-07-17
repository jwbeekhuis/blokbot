# Blokbot

Een isometrisch voxel/speelgoed **coding-spel** voor kinderen (4–12). Programmeer je robot met
blokken, gooi de dobbelsteen voor energie, en loods je robot naar het doel — dwars door drie werelden
terwijl je robot evolueert.

## Spelen

Puur statische site (vanilla HTML/CSS/JS, ES-modules). Draai een lokale server (ES-modules werken niet
via `file://`):

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Wat zit erin

- **Schil & flow** — titelscherm → wereldkaart → level → level-klaar, met voortgang in `localStorage`.
- **Wereldkaart** — 3 verbonden biome-eilanden (Plastic & Hout / Neon-Stad / Zwevende Kern), 12 levels,
  sterren-rating (efficiëntie t.o.v. de optimale route, berekend met BFS) en ontgrendel-slotjes.
- **Robot-evolutie & werkplaats** — de robot evolueert per stadium (plastic → neon → kristal); in de
  werkplaats kies je skin/verf en hoedje. Opgeslagen tussen sessies.
- **Programmeer-blokken** — Vooruit / Links / Rechts / Spring, en per wereld erbij: **Herhaal-lus**
  (×2/×3, genest), **Functie F1**, **Als/dan** (muur-sensor) en **Wacht**. Een kleine interpreter voert
  het programma uit.
- **Spelmechanics** — energie-cellen, sleutels & gekleurde deuren, teleporters, en patrouille-vijanden
  met timing.

## Bestanden

| Bestand | Rol |
|---|---|
| `index.html` | schermcontainers + spel-UI |
| `state.js` | centrale state (EventTarget) |
| `progress.js` | werelden/levels-meta, opslag, evolutie/sterren, skins |
| `levels.js` | 12 levels, mechanics, BFS-oplosser (par + padvorm), bord-rendering |
| `engine.js` | dobbelsteen, programma bouwen, uitvoerings-interpreter, mechanics, navigatie |
| `screens.js` | titel / wereldkaart / werkplaats / level-klaar |
| `main.js` | render-loop, schermrouter, palet + tijdlijn-UI |
| `styles.css` | voxel-stijl, tier-thema's, robot-skins |

Ontworpen in de voxel/speelgoed-stijl (Bungee + Fredoka, chunky outlines, isometrische kubussen).
