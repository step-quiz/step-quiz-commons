# step-quiz-commons

Els fitxers que comparteixen els webs de Step Quiz: els cursos de programació (LogoCat,
KarelCat, KarelCat-P, PyCat, JSCat, HTMLCat i GeoCat) i, des d'octubre de 2026, també els webs de
geometria que fan servir el **GeoMotor** (Figures d'examen i Teoremes que no t'esperes) i, des de
novembre de 2026, Localitza l'errada (`errades`), que reaprofita mòduls d'Operacions. Cada
fitxer és aquí **una sola vegada**: els webs en tenen una còpia que es posa al dia sola. Així,
per exemple, canviar el text del peu de pàgina és un sol canvi en lloc de cinc.

## Què hi ha

| Fitxer (a `fitxers/`) | Què és | El reben |
|---|---|---|
| `LICENSE`, `LLICENCIA.md` | Llicència (contingut CC BY-NC-SA 4.0, codi MIT) | tots els cursos |
| `img/*.svg` | Icones de la família (selector «EXPLORA») | logocat, karelcat, pycat, jscat, htmlcat |
| `family.js` | Selector «EXPLORA» dels projectes germans (5 icones) | logocat, karelcat, pycat, jscat |
| `footer.js` | Peu de pàgina (autoria i llicència) | logocat, karelcat, karelcat-p, pycat, jscat |
| `kbd-accessory.js` | Barra de tecles per a pantalles tàctils | karelcat, karelcat-p, pycat, jscat |
| `progress.js` | Exercicis i reptes superats (localStorage) | pycat, jscat, ggcat |
| `certificat.js` | Certificat en acabar el curs i enllaç al curs següent (KarelCat → PyCat → JSCat) | karelcat, pycat, jscat |
| `geo-motor.js` | GeoMotor: el motor de geometria dinàmica (construccions, interseccions amb branques, serialització). Va a `js/motor/geo-motor.js` | figures, teoremes, compas |
| `peces.js` | Peces: el motor de les peces que l'alumne arrossega, gira i encaixa (tangram, poliòminos, regletes, fitxes d'àlgebra), solapaments i validació d'un repte. Pur, sense DOM. Va a `js/motor/peces.js` | demostra, geopla, mosaics, peces |
| `peces-svg.js`, `peces.css` | El taulell de peces a la pantalla: arrossegar, tocar per girar, teclat, desfer i refer. Van a `js/ui/` i `css/` | demostra, geopla, mosaics, peces |
| `gest.js` | La mà que fa el gest: un dit que ensenya què es pot arrossegar i se'n va al primer toc. Va a `js/ui/gest.js` | demostra, peces |
| `esm/punts.js` | La regla dels punts de cada pregunta: 10, i 2 menys per cada error, fins a 0. Mòdul ES, ve d'Operacions. Va a `js/comu/punts.js` | errades |
| `esm/seguent.js`, `seguent.css` | La franja del final de cada pregunta («Molt bé! +8 punts») amb el botó «Següent». Mòdul ES, ve d'Operacions. Van a `js/comu/` i `css/` | errades |

[`comuns.json`](comuns.json) diu, per a cada web, **quins fitxers rep, on van i amb quina
configuració**. Allà hi ha tot el que és diferent d'un web a l'altre: quin és el projecte
actual del selector, si el peu és fix, quines tecles té la barra, la clau del progrés…

## Mòduls ES (`fitxers/esm/`)

Els fitxers de `fitxers/esm/` són mòduls ES (`import`/`export`), com els d'Operacions. El
`package.json` d'aquesta carpeta (`"type": "module"`) només serveix perquè Node els llegeixi així a
les proves; no es copia a cap web. El pas «Sintaxi» de les proves de GitHub només mira
`fitxers/*.js` (scripts clàssics); aquests mòduls els prova `tests/prova.mjs`, que els importa.

**Operacions encara té la seva pròpia còpia** de `punts.js`, `seguent.js` i `seguent.css`: si en canvies
un, canvia'l també allà (o, millor, passa Operacions a rebre'ls d'aquí, que és una decisió a part).

## El certificat i la cadena de cursos

`certificat.js` posa, a l'índex de cada curs (`<section id="certificat">`), el progrés cap al
certificat i, quan s'han superat tots els capítols, el certificat (amb el nom que hi escriu
l'alumne i la data) i l'enllaç al curs següent. La cadena és **KarelCat → PyCat → JSCat**:
l'HTML (HTMLCat), el LOGO (LogoCat) i el GeoGebra (GeoCat) hi van a part: no tenen certificat. A `comuns.json` es diu, per a cada curs,
fins a quin capítol compta (els posteriors són extres), si s'hi compten els reptes i quin és el
curs següent. Les proves comproven que la cadena sigui aquesta.

## Webs sense peticions a tercers

LogoCat no fa cap petició fora del seu domini (l'alumnat és menor d'edat; el web té una prova
que ho comprova). Per això la seva configuració de `family.js` porta `"fontExterna": false`: la
paraula «EXPLORA» surt amb la lletra de reserva en lloc de la Josefin Sans de Google Fonts. Els
altres webs no porten l'opció i continuen carregant-la.

## Les peces i el gest (novembre de 2026)

Són les idees de Polypad i Mathigon aprovades a la revisió de novembre de 2026, fetes aquí
mateix (sense incrustar Polypad: els webs no fan cap petició a internet). L'especificació
completa, per a una IA, és a [`docs/PECES.md`](docs/PECES.md) (en anglès), amb les decisions D1–D3 i el pla per lots.

- **Prova-ho a mà:** obre [`eines/peces-prova.html`](eines/peces-prova.html) amb doble clic. Hi ha tres reptes
  (Pitàgores, el tangram i les fitxes d'àlgebra de (x + 1)²). Arrossega una peça; toca-la sense
  moure-la i gira; amb el teclat, Tab, fletxes, R, F, Ctrl+Z.
- **Les reben demostra** (des del lot 2, per a l'esglaó «Munta-ho»), **geopla** (des del lot 3, per a
  «Retalla i recompon») i **mosaics** (des del lot 4, per a «Omple el pla»); geopla i mosaics no fan servir
  `gest.js`. Per rebre-les, un web ha de tenir una entrada a `comuns.json` i el workflow `comuns.yml`.
- **Ancoratges** (lot 4): `PecesSVG.munta(svg, { ancoratges: [[0, 0]] })` fa que els vèrtexs de les peces
  s'enganxin també a aquests punts (mosaics hi envolta un vèrtex).
- La capçalera de cada fitxer diu el camí que té **al web** (`FITXER: js/motor/peces.js`), com el GeoMotor, i
  cap no porta cap adreça `http`: els tests dels webs ho comproven.

## Com arriben als webs

Cada web té el workflow `.github/workflows/comuns.yml` (plantilla a
[`plantilles/comuns.yml`](plantilles/comuns.yml)). Cada dia, i també a mà, baixa aquest
repositori, executa `sincronitza.py` i, si algun fitxer ha canviat, en fa un commit (Cloudflare
el publica) i llança les comprovacions del web.

Als webs, aquests fitxers porten a dalt «FITXER COMÚ… No l'editis aquí». Si s'hi editen, el
canvi es perd l'endemà.

## Canviar un fitxer comú

1. Edita'l aquí: el fitxer de `fitxers/` si el canvi és per a tots els webs, o `comuns.json` si és
   només per a un.
2. Passa les proves (vegeu més avall). GitHub les passa soles a cada canvi (pestanya Actions,
   «Tests»).
3. Els webs se l'emporten l'endemà de matinada. Si el vols veure ja en un web: al repositori
   d'aquell web, **Actions → «Fitxers comuns» → Run workflow → Run workflow**.

## Afegir un web nou (p. ex. un curs nou de la família)

1. Afegeix-lo a `comuns.json`, amb els fitxers que rep i la seva configuració.
2. Si ha de sortir al selector «EXPLORA», afegeix-lo a `CAT_PROJECTS` de `fitxers/family.js` i la
   seva icona a `fitxers/img/`. (HTMLCat té el seu propi `family.js`, amb mòduls ES:
   `site/js/family/family.js`; cal afegir-l'hi també.)
3. Copia `plantilles/comuns.yml` a `.github/workflows/comuns.yml` del web nou.

## Proves

```
npm install --no-save jsdom      # només la primera vegada
node tests/prova.mjs
```

Per a cada web, genera els fitxers tal com els rebrà i els executa en un navegador simulat (el
GeoMotor, a més, té els seus propis tests sense dependències, `node tests/geo-motor.test.js`, que
`prova.mjs` també executa: interseccions contra les solucions analítiques, cada tipus de
conveniència igual que la seva construcció amb primitives, continuïtat de les branques i
serialització byte a byte; i les peces, `tests/peces.test.js` i `tests/peces-dom.test.mjs`):
el selector té les cinc icones (i cada icona existeix al web), els punts de tall del web, i la lletra de Google només si el web la vol, el peu és fix o no, el progrés es
desa amb la clau de sempre (si canviés, l'alumnat el perdria) i la barra de tecles escriu a
l'editor.

Per comprovar a mà si un web està al dia, des d'una carpeta on hi hagi tots dos repositoris:

```
python3 step-quiz-commons/sincronitza.py pycat pycat --comprova
```

## Auditoria d'accessibilitat

[`eines/auditoria-a11y.mjs`](eines/auditoria-a11y.mjs) passa axe-core (WCAG 2.1 A i AA) i una prova
de teclat a les pàgines que li diguis de qualsevol web. No és una dependència dels webs: cal
instal·lar Playwright i axe-core a part. L'auditoria d'octubre de 2026, què es va arreglar i què
queda: [`docs/auditoria-accessibilitat-2026-10.md`](docs/auditoria-accessibilitat-2026-10.md).
El que es va mesurar i millorar del pes de les pàgines (Chromebooks i mòbils):
[`docs/rendiment-2026-10.md`](docs/rendiment-2026-10.md).

## Què no és aquí, i per què

- **El progrés de KarelCat i KarelCat-P** (`curs/progress.js`, `KProgress`): desa també
  l'empremta del codi de cada món dels reptes, una cosa que els altres cursos no tenen.
- **HTMLCat** fa servir mòduls ES i té les seves pròpies regles (sense variables globals, estils a
  fitxers CSS, tipografies servides des del mateix web): només en rep la llicència i les icones.
