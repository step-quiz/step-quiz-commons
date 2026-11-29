# CLAUDE.md — step-quiz-commons

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## Aquest repositori

**step-quiz-commons.** Llegeix primer:

- [`README.md`](README.md)
- [`comuns.json`](comuns.json)

Proves (des de l'arrel del repositori):

```
npm install --no-save jsdom   # només la primera vegada
node tests/prova.mjs
```

Els webs reben aquests fitxers cada dia (workflow `comuns.yml` de cada web). Als webs no s'editen: es canvien aquí.

**GeoMotor** (`fitxers/geo-motor.js`): el fan servir figures i teoremes (a `js/motor/geo-motor.js`). És pur, sense DOM;
qualsevol canvi ha de passar `node tests/geo-motor.test.js` i no pot trencar les construccions desades (format
`versio: 1`): si cal un canvi incompatible, s'augmenta la versió i `llegeix()` ha de continuar llegint la 1.

**Peces i gest** (`fitxers/peces.js`, `peces-svg.js`, `gest.js`, `peces.css`): llegeix [`docs/PECES.md`](docs/PECES.md)
abans de tocar-los. `peces.js` és pur (tests: `node tests/peces.test.js`); la vista i el gest es proven amb jsdom
(`node tests/peces-dom.test.mjs`) i, el ratolí, amb Playwright sobre `eines/peces-prova.html`. Cap atribut `style` (CSP).
Les decisions D1–D3 (no incrustar Polypad, què es pot agafar de Mathigon, el veredicte als reptes) hi són i manen.
