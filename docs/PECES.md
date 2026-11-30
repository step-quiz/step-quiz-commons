# PECES — manipulable pieces for Step Quiz (spec, API, decisions)

Audience: an AI agent (or developer) starting cold on any `step-quiz` repo that uses, or is about to use,
the shared pieces engine. Read this before touching `fitxers/peces.js`, `fitxers/peces-svg.js`,
`fitxers/gest.js` or `fitxers/peces.css`, or before wiring them into a web.

Origin: a review (Nov 2026) of Amplify Polypad and the Mathigon textbooks, done for the user (David, maths teacher;
see `CLAUDE.md`). The user approved building Polypad-style manipulation **in-house**; decisions D1–D3 below are binding.

## 1. Files

| File (`fitxers/`) | Destination in a web (convention) | Kind | Role |
|---|---|---|---|
| `peces.js` | `js/motor/peces.js` | classic script, dual export (`window.Peces` / `module.exports`), **pure, no DOM** | geometry + model |
| `peces-svg.js` | `js/ui/peces-svg.js` | classic script, `window.PecesSVG`, needs `window.Peces` | SVG board: draw, pointer, keyboard, undo, animation |
| `gest.js` | `js/ui/gest.js` | classic script, `window.Gest`, no deps | animated "finger" hint (Mathigon `x-gesture` / Polypad `showGesture`) |
| `peces.css` | `css/peces.css` | CSS | default look; theme via `--peces-*` custom properties in the web's own CSS loaded after it |

Load order in a page: `peces.js` → `gest.js` (optional) → `peces-svg.js` → web code. All four carry the
`FITXER COMÚ` banner; never edit them inside a web. The banner's `FITXER:` line states the **destination path in the
web** (e.g. `FITXER: js/motor/peces.js   (a step-quiz-commons: fitxers/peces.js)`), like GeoMotor, because web repo
tests check that every JS header names its own path. **No `http(s)://` string anywhere** in these files (web repo tests
forbid it): the SVG namespace is taken from the element passed in (`svg.namespaceURI` / `parent.namespaceURI`).
`tests/prova.mjs` checks both rules for every web that receives the files.

Test page (not shipped to any web): `eines/peces-prova.html` (+ `.js`, `.css`) — open by double click; same CSP as the
webs; three challenges (Pythagoras rearrangement, tangram, algebra tiles `(x+1)²`).

## 2. Hard constraints (inherited from every step-quiz web)

- Works from `file://` (double click): classic scripts only, no ES modules, no `fetch`, **zero network requests**.
- CSP `default-src 'self'; script-src 'self'; style-src 'self'`: **no `style` attributes, no inline `<script>`/`<style>`**.
  The view only sets classes and SVG presentation attributes (`points`, `transform`, `opacity`, `fill`, `stroke`,
  `vector-effect`). Animation = `requestAnimationFrame` + attribute writes.
- `prefers-reduced-motion: reduce` → no motion: `posa(…, {anima:true})` jumps; `Gest` draws a static dashed arrow.
- Pointer Events + `setPointerCapture`; keyboard parity for everything (WCAG 2.1 AA target, see
  `docs/auditoria-accessibilitat-2026-10.md`).

## 3. Model (`peces.js`)

Units: grid units (1 = one grid step), **y up** (same as GeoMotor and geopla). Angles in degrees, CCW positive.

```
Peca = { id: string, forma: [[x,y],…], x, y, gir, mirall: bool, classe: string, fixa: bool, nom: string }
```

- `forma`: simple polygon in local coords; `peca()` normalises it (CCW, no duplicate/collinear vertices).
- World transform of local point q: `c + (x,y) + R(gir) · M(mirall) · (q − c)` where `c = centre(forma)` (centroid).
  Rotating/mirroring never moves the piece's centroid. `vertexs(p)` returns world vertices, CCW; exact for multiples
  of 90°; coordinates rounded to 1e-12.
- `reflecteix(p)`: world-vertical mirror through the centroid ⇒ `mirall = !mirall; gir = −gir`.

API (all mutate and return the piece unless stated):

| Function | Notes |
|---|---|
| `peca(forma, op)` | new piece; auto id `p1, p2…` if `op.id` absent |
| `copia(p)` | deep copy |
| `vertexs(p)` | world polygon |
| `mou(p,dx,dy)`, `gira(p,graus)`, `reflecteix(p)`, `limita(p,caixa)` | `gir` normalised to [0,360) |
| `encaixa(peces, i, {xarxa, vertexs, punts, tol})` | translate piece i so its closest vertex lands on a grid point (`xarxa` = step, 0 = none), on another piece's vertex, or on an anchor point of `punts`, if within `tol` (default 0.3). Returns `{dx,dy}` or `null` |
| `solapen(a,b)` / `solapades(peces)` | positive-area overlap; shared edges/vertices do **not** count. Ear-clipping triangulation (handles concave pieces; vertices lying on a candidate diagonal invalidate the ear) + SAT with 1e-7 tolerance |
| `compara(peces, objectiu, {mostres})` | validation by sampling: `objectiu` = list of non-overlapping world polygons. k×k samples per unit (k = 8), offset by irrational amounts so no sample lies on a grid line or rational diagonal. Returns `{buits, fora, solapats, mostres, exacte}` (counts of samples). `exacte` ⇔ all three are 0 |
| `clau(peces)` / `iguals(a,b)` | canonical state: multiset of rounded (1e-5) vertex sets. Independent of piece order, ids and each piece's own symmetries (a square turned 90° is equal). Polypad `isEqual` equivalent |
| `serialitza(peces)` / `llegeix(text)` | `{versio:1, peces:[…]}`, numbers rounded 1e-6, fixed key order ⇒ round trip byte-identical. `llegeix` drops invalid pieces (duplicate id, non-numeric, area 0…) and reports `descartades`; wrong version/JSON ⇒ `{peces:[], error}` |
| `historial(max=200)` | undo/redo over serialised states: `desa, desfes, refes, potDesfer, potRefer` |
| Shapes `FORMES.*` | `quadrat(c)`, `rectangle(a,b)`, `'triangle-rectangle'(a,b)`, `'poligon-regular'(n,c)` (bottom edge horizontal, bbox at origin), `regleta(n)`, `poliomino(cells)` (outline of union of unit cells; must be edge-connected, hole-free), `fitxa('x2'|'x'|'1', x=2.5)` |
| `tangram()` | 7 pieces of the 4×4 square: areas 4, 4, 2, 2, 1, 1, 2, all vertices integer |

Choosing a validator for a challenge:
- **Region to fill** (most challenges): `compara(peces, objectiu).exacte`. Several acceptable answers ⇒ several
  objectives, accept if any is exact (see the Pythagoras challenge in `eines/peces-prova.js`: 4 objectives).
- **Exact arrangement** (rare: a given picture): `iguals(peces, solucio)`.
- Pedagogical rule (D3): show a short success sentence only; never numbers, tolerances or sample counts.

## 4. View (`peces-svg.js`)

```
var T = PecesSVG.munta(svgElement, {
  caixa: {x0,y0,x1,y1},      // board in model units; also the drag limit
  peces: [Peca…],             // copied
  xarxa: 1,                   // grid step (0 = none); dots drawn unless punts:false
  gir: 90,                    // degrees per tap / R
  mirall: false,              // allow F
  encaixVertexs: true, tol: 0.35,
  ancoratges: [[x, y], …],    // extra snap points (e.g. the vertex a challenge is built around)
  marcaSolapaments: false,    // adds .solapada to overlapping pieces
  fons: function (g, el) {},  // draw static content (frame, target) in model units into g
  etiqueta: function (p, i) {}, // aria-label
  quanCanvia: function (peces, causa) {} // causa: mou|gira|mirall|desfes|refes|<posa causa>
});
T.peces(); T.posa(peces, {anima, ms, causa}); T.gira(id, g); T.reflecteix(id);
T.desfes(); T.refes(); T.potDesfer(); T.potRefer();
T.grups.{model, fons, peces, sobre}; T.element(tag, attrs, parent); T.destrueix();
```

- DOM: `svg.peces-taulell > g.peces-model[transform=scale(1,-1)] > g.peces-xarxa, g.peces-fons, g.peces-peces, g.peces-sobre`.
  Text drawn inside `g.peces-model` is upside down: give it its own `transform="scale(1,-1)"` and `y = −y`.
- Piece = `polygon.peca[.classe][.fixa][.arrossegant][.solapada][data-id][tabindex=0 role=button]`, `vector-effect=non-scaling-stroke`.
- Focus style is on `.peca:focus` (not only `:focus-visible`): the focused piece *is* the selected one, also after a tap
  (`peces-svg.js` focuses it on pointerdown).
- Interaction: drag (snap on release), tap without moving (> 0.12 units = move) rotates; after a rotation/mirror the snap
  tolerance is raised to `0.75 · xarxa` because rotating a triangle about its centroid leaves vertices at thirds of a step.
  Keyboard on a focused piece: arrows (one grid step), R / Shift+R, F (if `mirall`), Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z.
- Pointer→model uses `g.peces-model.getScreenCTM()`; jsdom has none, so pointer paths are covered only by the Playwright
  run of the test page (see §6).

## 5. Gesture hint (`gest.js`)

`Gest.mostra(svg, {de, a, pare, radi=0.3, vegades=2, ms=1600, clau})` → `{atura()}` or `null` (already seen, if `clau`).
Coordinates are those of `pare` (pass `T.grups.sobre` to use model units). Disappears on the first `pointerdown` or
`keydown` inside the svg, and `peces-svg.js` calls `Gest.amaga(svg)` on any interaction and on `posa()`. `clau` stores
`'1'` in localStorage (try/catch) so a hint shows once per browser. Reduced motion: dashed arrow + ring, no animation.

## 6. Tests

- `node tests/peces.test.js` — pure engine, no deps (shapes, transforms, snapping, overlap incl. concave, validation of
  the Pythagoras/tangram challenges, canonical state, serialisation, history).
- `node tests/peces-dom.test.mjs` — jsdom: drawing, keyboard, snapping after rotation, fixed pieces, clamping, undo/redo,
  `posa`, overlap marking, **no `style` attribute anywhere**, Gest (animated, reduced motion, `clau`, dismissal).
- Both run inside `node tests/prova.mjs` (and in CI). Pointer drag/tap: run Playwright against `eines/peces-prova.html`
  (drag a piece, tap to rotate, undo, "Mostra la solució" ⇒ success text in all three challenges, zero console errors).

## 7. Adopting it in a web

1. In `comuns.json` → `webs.<repo>.fitxers`, add the destinations you need, e.g.
   `"js/motor/peces.js": "peces.js", "js/ui/peces-svg.js": "peces-svg.js", "js/ui/gest.js": "gest.js", "css/peces.css": "peces.css"`.
2. The web must have `.github/workflows/comuns.yml` (copy of `plantilles/comuns.yml`). demostra gets it in batch 2,
   geopla in batch 3, mosaics in batch 4. Workflows can only be added from the GitHub web UI by the user. Until the
   workflow exists, ship the synced copies in the web's ZIP (`python3 sincronitza.py <web> <web-dir>` produces them
   byte-identical, so the first workflow run finds nothing to change).
3. Add the `<script>`/`<link>` tags, bump `?v=` with the web's `tools/versio.py`, add the web's own tests.

## 8. Decisions (approved by the user, Nov 2026)

- **D1 — No Polypad embedding.** The Polypad JS API must be loaded from Amplify's servers, cannot be self-hosted/cached,
  and its branding cannot be hidden; step-quiz webs make zero network requests and run from `file://`. Techniques are
  re-implemented in vanilla JS. Allowed: plain outbound links ("Obre-ho a Polypad") to a board the teacher built.
- **D2 — What may be taken from Mathigon.** `@mathigon/euclid`, `fermat`, `boost` are MIT: consult them as algorithm
  references only (they are TS/ES modules; no build step here). GeoMotor stays the geometry engine. Mathigon textbooks
  are `UNLICENSED`; `mathigon/applications` text is CC BY-SA 4.0, incompatible with step-quiz content (CC BY-NC-SA 4.0):
  **copy no text**; ideas are rewritten from scratch.
- **D3 — Computer verdict.** In *challenges* (build something with pieces or ruler and compass: P1, P2, P3, M1) the web may
  say it is done ("Encaixa!" / "Fet!"), never numbers, tolerances or counts. `teoremes` keeps its rule: no verdict at all.

## 9. Roadmap (user-approved items; status kept in sync with the review artifact)

| Id | Item | Repo | Batch | Status |
|---|---|---|---|---|
| P1 | Shared pieces engine | step-quiz-commons | 1 | **done** (this doc) |
| M3 | Gesture hint | step-quiz-commons | 1 | **done** |
| D1–D3 | Decisions | step-quiz-commons | 1 | **recorded** (§8) |
| M7 | Live numbers in Veure | demostra | 1 | already present: every `js/motor/figures.js` figure prints the current values; no change |
| M1 | "Munta-ho" step (5 puzzles) | demostra | 2 | **done** (see demostra `docs/STATE.md`) |
| M2 | Text ↔ figure highlighting | teoremes | 2 | **done** (teoremes `docs/STATE.md`); geom deferred by the user: its 341 figures are PNG and would need redrawing as SVG |
| P3 | Cut & recompose: phases R1–R4 | geopla | 3 | **done** (see geopla `docs/STATE.md`; integer cut engine `js/motor/retalla.js`) |
| M4 | (a) rubber-band polygon | geopla | 3 | **done** (geopla `js/ui/tauler.js`) |
| M5 | Tessellations + Escher deformation (no wallpaper groups) | mosaics | 4 | **done** (mosaics `docs/STATE.md`; page `pla.html`, engines `js/motor/pla.js`, `js/motor/escher.js`; uses the new `ancoratges` option) |
| P2 | Ruler-and-compass challenges (new web) | compas | 5 | **done** (repo `step-quiz/compas`, `compas.step-quiz.net`: 12 challenges E1–E12 on GeoMotor, verdict = exact match + same ids after moving the givens; see compas `docs/SPEC.md`) |
| M6 | "Fes-ho tu" in pau procedures | pau | — | **rejected** by the user |

### 9.1 New pieces web «Peces» (review artifact "Propostes de peces noves", 2026-11-30)

Artifact `https://claude.ai/artifact/8qUFcPKuGK24AFT8drKtnB` (collections `respostes`, `replica`). New web
`peces.step-quiz.net`, repo `step-quiz/peces` (created by the user). **Lot 1 done 2026-11-30** (bootstrap, G2, G4, T1–T3, P1;
see peces `docs/STATE.md`); **lot 2 (R1), lot 3 (A1, A3) and T4 done 2026-11-30**: every approved item of §9.1 is done.
Known issue: `peces-svg.js` gives fixed pieces an `aria-label` but no role (axe violation); peces draws its fixed bar
as background instead. Add `role="img"` to `.fixa` pieces before any web uses `fixa: true`.

| Id | Item | Decision / lot |
|---|---|---|
| G1 | New web «Peces» (one section per piece set, bootstrapped like compas) | yes |
| G2 | «Taula lliure»: free table with every piece set, no verdict, saved in the browser, download/open as file | yes |
| G3 | Printable piece sheets | **no** |
| G4 | "Find them all" challenges: gallery with empty slots, no numbers (D3); «Aquest ja el tens» for duplicates | yes |
| G5 | Order: lot 1 T1–T3 + P1; lot 2 R1; lot 3 A1 + A3; T4 last | yes |
| T1 | Tangram silhouettes (own drawings, 45° steps, parallelogram mirrors; `compara`) | **done** (lot 1) |
| T2 | Tangram fractions (1/4, 1/8, 1/16) | **done** (lot 1) |
| T3 | Squares with 1–5 and 7 pieces; 6 impossible → «No es pot fer» button | **done** (lot 1) |
| T4 | The 13 convex tangram polygons (gallery) | **done** |
| P1 | Trominoes → tetrominoes → 12 pentominoes (gallery, `clau`/`iguals`) | **done** (lot 1) |
| P2 | Area & perimeter with polyominoes | **dropped**: already in `step-quiz/operacions` (`step-quiz.net/area-perimetre.html`) |
| P3 | Cube nets (folding) | **no** |
| P4 | Pentomino rectangles | **no** |
| R1 | Fractions with rods (1–10) and fraction wall; never the trademark name | **done** (lot 2) |
| R2 | lcm/gcd with rod trains | **no** |
| R3 | Compositions 2^(n−1) | **no** |
| A1 | Algebra tiles: multiply and factorise, slider changes x | **done** (lot 3) |
| A2 | Negative tiles and equations | **no** |
| A3 | Completing the square with tiles | **done** (lot 3) |
