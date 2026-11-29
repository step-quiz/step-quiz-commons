// tests/peces-dom.test.mjs — el taulell de peces (fitxers/peces-svg.js) i la mà
// del gest (fitxers/gest.js) en un navegador simulat (jsdom).
//
// Ús:  npm install --no-save jsdom   (només la primera vegada)
//      node tests/peces-dom.test.mjs
//
// jsdom no fa geometria de pantalla (getScreenCTM): el ratolí no es pot simular
// aquí. Es prova tot el que passa pel teclat i per l'API: dibuix, moure, girar,
// encaixar, mirall, desfer i refer, posa(), peces fixes, solapaments marcats,
// cap atribut style (CSP), i el gest (animat, amb moviment reduït, una sola
// vegada amb clau, i se'n va en tocar). L'executa també tests/prova.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const ARREL = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const llegeix = f => fs.readFileSync(path.join(ARREL, 'fitxers', f), 'utf8');
let oks = 0, errors = 0;
const ok = (cond, msg) => { if (cond) { oks++; console.log('  ✓ ' + msg); } else { errors++; console.log('  ✗ ' + msg); } };

function dom({ menysMoviment = false } = {}) {
  const d = new JSDOM('<!doctype html><html><body><svg id="t"></svg></body></html>', { url: 'https://exemple.step-quiz.net/', runScripts: 'outside-only', pretendToBeVisual: true });
  d.window.matchMedia = q => ({ matches: menysMoviment && /reduce/.test(q), addEventListener() {} });
  d.window.eval(llegeix('peces.js') + llegeix('gest.js') + llegeix('peces-svg.js'));
  return d;
}
const tecla = (d, el, key, extra = {}) => el.dispatchEvent(new d.window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));

console.log('▶ peces-svg.js');
{
  const d = dom(), w = d.window, doc = w.document, svg = doc.getElementById('t');
  const P = w.Peces;
  const canvis = [];
  const T = w.PecesSVG.munta(svg, {
    caixa: { x0: 0, y0: 0, x1: 8, y1: 6 },
    peces: [
      P.peca(P.FORMES.quadrat(2), { id: 'q', x: 1, y: 1, classe: 'b', nom: 'quadrat' }),
      P.peca([[0, 0], [2, 0], [0, 1]], { id: 't', x: 5, y: 1 }),
      P.peca(P.FORMES.quadrat(1), { id: 'f', x: 7, y: 5, fixa: true }),
    ],
    mirall: true,
    marcaSolapaments: true,
    quanCanvia: (p, causa) => canvis.push(causa),
  });
  const pol = id => svg.querySelector(`.peca[data-id="${id}"]`);
  ok(svg.querySelectorAll('.peca').length === 3, 'dibuixa les 3 peces');
  ok(svg.querySelectorAll('.peces-punt').length === 9 * 7, 'dibuixa els 63 punts de la xarxa (9 × 7)');
  ok(svg.getAttribute('viewBox') === '-0.5 -6.5 9 7', `viewBox amb marge i l'eix y girat (${svg.getAttribute('viewBox')})`);
  ok(pol('q').getAttribute('class') === 'peca b' && pol('q').getAttribute('aria-label') === 'Peça 1: quadrat', 'classe i etiqueta accessible');
  ok(pol('q').getAttribute('tabindex') === '0' && !pol('f').hasAttribute('tabindex') && pol('f').classList.contains('fixa'), 'les peces fixes no tenen focus');
  ok(!doc.querySelector('[style]'), 'cap atribut style (CSP)');
  tecla(d, pol('q'), 'ArrowRight');
  ok(T.peces()[0].x === 2 && canvis.at(-1) === 'mou', 'fletxa dreta: un pas a la dreta');
  tecla(d, pol('q'), 'ArrowUp');
  ok(T.peces()[0].y === 2, 'fletxa amunt: un pas amunt (y cap amunt)');
  ok(pol('q').getAttribute('points') === '2,2 4,2 4,4 2,4', `els vèrtexs dibuixats (${pol('q').getAttribute('points')})`);
  tecla(d, pol('t'), 'r');
  const t = T.peces()[1];
  ok(t.gir === 90 && canvis.at(-1) === 'gira', 'R: gira 90°');
  ok(P.vertexs(t).every(v => Number.isInteger(v[0]) && Number.isInteger(v[1])), 'després de girar, els vèrtexs tornen a la xarxa');
  tecla(d, pol('t'), 'f');
  ok(T.peces()[1].mirall === true && canvis.at(-1) === 'mirall', 'F: mirall');
  tecla(d, pol('f'), 'ArrowLeft');
  ok(T.peces()[2].x === 7, 'una peça fixa no es mou');
  for (let k = 0; k < 10; k++) tecla(d, pol('q'), 'ArrowRight');
  ok(Math.max(...P.vertexs(T.peces()[0]).map(v => v[0])) === 8, 'no surt de la caixa');
  const abans = P.serialitza(T.peces());
  tecla(d, svg.querySelector('.peca[data-id="q"]'), 'z', { ctrlKey: true });
  ok(P.serialitza(T.peces()) !== abans && canvis.at(-1) === 'desfes', 'Ctrl+Z: desfà');
  tecla(d, svg.querySelector('.peca[data-id="q"]'), 'y', { ctrlKey: true });
  ok(P.serialitza(T.peces()) === abans && canvis.at(-1) === 'refes', 'Ctrl+Y: refà');
  T.posa([P.peca(P.FORMES.quadrat(2), { id: 'q', x: 0, y: 0 }), P.peca(P.FORMES.quadrat(2), { id: 'r', x: 1, y: 1 })]);
  ok(svg.querySelectorAll('.peca').length === 2, 'posa(): canvia totes les peces');
  ok(svg.querySelectorAll('.peca.solapada').length === 2, 'marca les peces que se solapen');
  T.destrueix();
  ok(!svg.querySelector('.peces-model') && !svg.classList.contains('peces-taulell'), 'destrueix(): ho treu tot');
}

console.log('▶ gest.js');
{
  const d = dom(), w = d.window, svg = w.document.getElementById('t');
  const g = w.Gest.mostra(svg, { de: [1, 1], a: [4, 2], radi: 0.3 });
  ok(g && svg.querySelector('.gest .gest-dit') && svg.querySelector('.gest').getAttribute('pointer-events') === 'none', 'dibuixa el dit, sense capturar el ratolí');
  await new Promise(r => setTimeout(r, 120));
  ok(/translate/.test(svg.querySelector('.gest-dit').getAttribute('transform') || ''), "s'anima amb l'atribut transform");
  svg.dispatchEvent(new w.Event('pointerdown'));
  ok(!svg.querySelector('.gest'), "se'n va al primer toc");
  w.Gest.mostra(svg, { de: [1, 1] });
  tecla(d, svg, 'ArrowLeft');
  ok(!svg.querySelector('.gest'), "se'n va amb una tecla");
  ok(w.Gest.mostra(svg, { de: [1, 1], clau: 'prova:gest' }) && w.Gest.mostra(svg, { de: [1, 1], clau: 'prova:gest' }) === null, 'amb clau, només una vegada per navegador');
  w.Gest.amaga(svg);
  ok(!svg.querySelector('.gest'), 'Gest.amaga(svg)');
  ok(!w.document.querySelector('[style]'), 'cap atribut style (CSP)');
}
{
  const d = dom({ menysMoviment: true }), w = d.window, svg = w.document.getElementById('t');
  w.Gest.mostra(svg, { de: [1, 1], a: [4, 2] });
  ok(svg.querySelector('.gest-fletxa') && !svg.querySelector('.gest-dit'), 'moviment reduït: una fletxa quieta, cap dit que es mogui');
}

console.log(`\nPECES-DOM: ${oks} correctes, ${errors} errors`);
process.exit(errors ? 1 : 0);
