/**
 * ============================================================================
 * PROJECTE: step-quiz-commons (Step Quiz)
 * FITXER: tests/peces.test.js
 * ROL: Tests del motor de peces (fitxers/peces.js):
 *   1. Formes: àrees (quadrat, polígon regular, tangram = 16), contorn dels
 *      poliòminos (L, T, quadrat 2 × 2), sentit antihorari.
 *   2. Transformacions: quatre girs de 90° i dos miralls tornen a l'inici;
 *      girar i reflectir no mouen el centre de la peça.
 *   3. Encaix: a la xarxa, a un vèrtex d'una altra peça, i res fora de la tolerància.
 *   4. Solapaments: tocar-se per una vora no compta; encavalcar-se sí;
 *      peces còncaves (una L i un quadrat al seu racó).
 *   5. Validar reptes: el puzle de Pitàgores (c² i a² + b²) i el tangram.
 *   6. Estat canònic: no depèn de l'ordre ni de les simetries de cada peça.
 *   7. Serialització (anada i tornada idèntica byte a byte; la lectura
 *      descarta el que no és vàlid) i historial (desfer, refer, límit).
 *   Sense dependències (només Node). L'executa també tests/prova.mjs.
 * ÚS: node tests/peces.test.js
 * ============================================================================
 */
'use strict';
const P = require('../fitxers/peces.js');

let oks = 0,
    errors = [],
    actual = '';
const suite = nom => {
    actual = nom;
    console.log('\n▶ ' + nom);
};
const ok = (nom, cond, detall) => {
    if (cond) {
        oks++;
        console.log('  ✓ ' + nom);
    } else {
        errors.push(actual + ' › ' + nom);
        console.log('  ✗ ' + nom + (detall ? '\n      → ' + detall : ''));
    }
};
const eq = (nom, rebut, esperat) => ok(nom, JSON.stringify(rebut) === JSON.stringify(esperat), `esperat ${JSON.stringify(esperat)}, rebut ${JSON.stringify(rebut)}`);
const prop = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

suite('1. Formes');
{
    ok('quadrat de costat 3: àrea 9', prop(P.area(P.FORMES.quadrat(3)), 9));
    const hex = P.FORMES['poligon-regular'](6, 1);
    ok('hexàgon regular de costat 1: àrea 3√3/2', prop(P.area(hex), (3 * Math.sqrt(3)) / 2, 1e-9));
    ok('hexàgon: té el costat de baix horitzontal i a y = 0', prop(hex[0][1], 0) && prop(hex[1][1], 0) && prop(hex[1][0] - hex[0][0], 1));
    const T = P.tangram();
    eq('tangram: 7 peces', T.length, 7);
    eq('tangram: àrees 4, 4, 2, 2, 1, 1, 2', T.map(t => P.area(t.forma)), [4, 4, 2, 2, 1, 1, 2]);
    ok('tangram: sumen 16 (el quadrat de costat 4)', prop(T.reduce((s, t) => s + P.area(t.forma), 0), 16));
    const tp = T.map(t => P.peca(t.forma));
    ok('tangram: cap parella de peces se solapa', P.solapades(tp).length === 0);
    ok('tangram: cobreixen exactament el quadrat 4 × 4', P.compara(tp, [P.FORMES.quadrat(4)]).exacte);
    const L = P.FORMES.poliomino([[0, 0], [1, 0], [2, 0], [0, 1]]);
    ok('poliòmino L: àrea 4 i 6 vèrtexs', prop(P.area(L), 4) && L.length === 6, JSON.stringify(L));
    const Q = P.FORMES.poliomino([[0, 0], [1, 0], [0, 1], [1, 1]]);
    ok('poliòmino 2 × 2: és un quadrat (4 vèrtexs)', Q.length === 4 && prop(P.area(Q), 4), JSON.stringify(Q));
    const Tt = P.FORMES.poliomino([[0, 1], [1, 1], [2, 1], [1, 0]]);
    ok('poliòmino T: àrea 4 i 8 vèrtexs', prop(P.area(Tt), 4) && Tt.length === 8, JSON.stringify(Tt));
    ok('tota peça es desa en sentit antihorari', P.areaSignada(P.peca([[0, 0], [0, 1], [1, 0]]).forma) > 0);
    ok('fitxa x²: x × x', prop(P.area(P.FORMES.fitxa('x2', 2.5)), 6.25) && prop(P.area(P.FORMES.fitxa('x', 2.5)), 2.5) && prop(P.area(P.FORMES.fitxa('1')), 1));
    ok('normalitza treu els vèrtexs alineats', P.normalitza([[0, 0], [1, 0], [2, 0], [2, 2], [0, 2]]).length === 4);
}

suite('2. Transformacions');
{
    const p = P.peca([[0, 0], [4, 0], [0, 3]], { x: 2, y: 1 });
    const V0 = JSON.stringify(P.vertexs(p));
    const c0 = P.centre(P.vertexs(p));
    for (let k = 0; k < 4; k++) P.gira(p, 90);
    eq('quatre girs de 90°: el gir torna a 0', p.gir, 0);
    ok('quatre girs de 90°: els mateixos vèrtexs', JSON.stringify(P.vertexs(p)) === V0);
    P.gira(p, 90);
    const c1 = P.centre(P.vertexs(p));
    ok('girar no mou el centre de la peça', prop(c0[0], c1[0]) && prop(c0[1], c1[1]));
    ok('gir de 90°: vèrtexs exactes (terços, pel centre de masses)', P.vertexs(p).every(v => prop(v[0] * 3, Math.round(v[0] * 3), 1e-9) && prop(v[1] * 3, Math.round(v[1] * 3), 1e-9)));
    P.gira(p, -90);
    P.reflecteix(p);
    const c2 = P.centre(P.vertexs(p));
    ok('reflectir no mou el centre', prop(c0[0], c2[0]) && prop(c0[1], c2[1]));
    ok('reflectir manté el sentit antihorari', P.areaSignada(P.vertexs(p)) > 0);
    P.reflecteix(p);
    ok('dos miralls: com al principi', JSON.stringify(P.vertexs(p)) === V0);
    const q = P.peca([[0, 0], [4, 0], [0, 3]]);
    P.gira(q, 30);
    P.reflecteix(q);
    const r = P.peca([[0, 0], [4, 0], [0, 3]], { mirall: true });
    P.gira(r, -30);
    ok('girar 30° i reflectir = reflectir i girar −30°', P.iguals([q], [r]));
    eq('gir normalitzat a [0, 360)', P.gira(P.peca([[0, 0], [1, 0], [0, 1]]), -90).gir, 270);
    const s = P.peca(P.FORMES.quadrat(2), { x: -3, y: 9 });
    P.limita(s, { x0: 0, y0: 0, x1: 10, y1: 10 });
    eq('limita: la porta dins de la caixa', [s.x, s.y], [0, 8]);
}

suite('3. Encaix');
{
    const a = P.peca(P.FORMES.quadrat(1), { x: 2.2, y: 2.9 });
    const d = P.encaixa([a], 0, { xarxa: 1, tol: 0.3 });
    eq('a la xarxa: el vèrtex més proper cau en un punt', [a.x, a.y], [2, 3]);
    ok('torna el desplaçament', d && prop(d.dx, -0.2) && prop(d.dy, 0.1));
    const b = P.peca(P.FORMES.quadrat(1), { x: 5.45, y: 5.45 });
    ok('fora de la tolerància: no encaixa', P.encaixa([b], 0, { xarxa: 1, tol: 0.3 }) === null && b.x === 5.45);
    const fix = P.peca(P.FORMES['triangle-rectangle'](1, 1), { x: 0.5, y: 0.5 }); // vèrtexs a (0,5; 0,5), (1,5; 0,5), (0,5; 1,5)
    const m = P.peca(P.FORMES.quadrat(1), { x: 1.6, y: 0.4 });
    P.encaixa([fix, m], 1, { xarxa: 0, tol: 0.3 });
    eq('al vèrtex d\'una altra peça (sense xarxa)', [m.x, m.y], [1.5, 0.5]);
    const m2 = P.peca(P.FORMES.quadrat(1), { x: 1.6, y: 0.4 });
    P.encaixa([fix, m2], 1, { xarxa: 1, vertexs: false, tol: 0.6 });
    eq('vertexs: false → només la xarxa', [m2.x, m2.y], [2, 0]);
    const m3 = P.peca(P.FORMES.quadrat(1), { x: 0.2, y: 0.25 });
    P.encaixa([m3], 0, { xarxa: 0, punts: [[Math.SQRT2 / 10, 0.3]], tol: 0.3 });
    ok('a un punt d\'ancoratge (sense xarxa)', Math.abs(m3.x - Math.SQRT2 / 10) < 1e-12 && Math.abs(m3.y - 0.3) < 1e-12);
    const t = P.peca([[0, 0], [4, 0], [0, 3]], { x: 2, y: 1 });
    P.gira(t, 90);
    P.encaixa([t], 0, { xarxa: 1, tol: 0.75 });
    ok('un triangle girat 90° torna a tenir els vèrtexs a la xarxa (tol 0,75, la de peces-svg)', P.vertexs(t).every(v => Number.isInteger(v[0]) && Number.isInteger(v[1])), JSON.stringify(P.vertexs(t)));
}

suite('4. Solapaments');
{
    const sumaT = pol => P.triangula(pol).reduce((s, t) => s + P.area(t), 0);
    const concaus = [
        P.FORMES.poliomino([[0, 0], [1, 0], [0, 1]]),
        P.FORMES.poliomino([[0, 1], [1, 1], [2, 1], [1, 0]]),
        P.FORMES.poliomino([[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2]]), // una C
        [[0, 0], [4, 0], [4, 4], [2, 1], [0, 4]], // una punta cap endins
    ];
    ok('la triangulació d\'un polígon còncau té la seva àrea', concaus.every(p => prop(sumaT(p), P.area(p), 1e-9)), concaus.map(p => sumaT(p) + '/' + P.area(p)).join(' '));
    const q = (x, y, c = 1) => P.peca(P.FORMES.quadrat(c), { x, y });
    ok('dos quadrats que comparteixen una vora: no', !P.solapen(q(0, 0), q(1, 0)));
    ok('dos quadrats que es toquen en un vèrtex: no', !P.solapen(q(0, 0), q(1, 1)));
    ok('dos quadrats encavalcats: sí', P.solapen(q(0, 0), q(0.5, 0.5)));
    ok('dos quadrats iguals al mateix lloc: sí', P.solapen(q(0, 0), q(0, 0)));
    ok('un quadrat dins d\'un altre: sí', P.solapen(q(0, 0, 3), q(1, 1)));
    const L = P.peca(P.FORMES.poliomino([[0, 0], [1, 0], [0, 1]]));
    ok('L i un quadrat al seu racó: no', !P.solapen(L, q(1, 1)));
    ok('L i un quadrat a sobre del braç: sí', P.solapen(L, q(0.5, 0)));
    const t1 = P.peca([[0, 0], [2, 0], [0, 2]]),
        t2 = P.peca([[2, 0], [2, 2], [0, 2]]);
    ok('dos triangles que fan un quadrat (diagonal compartida): no', !P.solapen(t1, t2));
    eq('solapades: els ids', P.solapades([q(0, 0), q(5, 5), q(0.5, 0)].map((p, i) => ((p.id = 'k' + i), p))).sort(), ['k0', 'k2']);
    const rot = P.peca(P.FORMES.quadrat(2), { x: 0, y: 0 });
    P.gira(rot, 45);
    ok('un quadrat girat 45° i un de petit al centre: sí', P.solapen(rot, q(0.75, 0.75, 0.5)));
}

suite('5. Validar reptes');
{
    // Pitàgores: marc 7 × 7 i 4 triangles de catets 4 i 3 (el model és y cap amunt)
    const c2 = [[[0, 0], [4, 0], [0, 3]], [[7, 0], [7, 4], [4, 0]], [[7, 7], [3, 7], [7, 4]], [[0, 7], [0, 3], [3, 7]]].map(f => P.peca(f));
    const marc = P.FORMES.quadrat(7);
    const forat = [[4, 0], [7, 4], [3, 7], [0, 3]]; // el quadrat c², inclinat
    ok('configuració c²: cap solapament', P.solapades(c2).length === 0);
    // L'objectiu: el marc sense el quadrat c² = 4 triangles; es comprova amb la cobertura del marc
    const r1 = P.compara(c2, [marc], { mostres: 8 });
    ok('configuració c²: falta exactament l\'àrea 25 (el forat)', prop(r1.buits / 64, 25, 0.6) && r1.fora === 0 && r1.solapats === 0, JSON.stringify(r1));
    ok('el forat és el quadrat c²: les peces i el forat omplen el marc', P.compara(c2.concat([P.peca(forat)]), [marc]).exacte);
    // a² + b²: dos rectangles 3 × 4 partits per la diagonal
    const ab = [
        P.peca([[4, 7], [7, 7], [7, 3]]),
        P.peca([[4, 7], [4, 3], [7, 3]]),
        P.peca([[0, 3], [4, 3], [0, 0]]),
        P.peca([[4, 3], [4, 0], [0, 0]]),
    ];
    const objectiuAB = [[[4, 3], [7, 3], [7, 7], [4, 7]], [[0, 0], [4, 0], [4, 3], [0, 3]]];
    ok('configuració a² + b²: les peces cobreixen exactament els dos rectangles', P.compara(ab, objectiuAB).exacte);
    const ab2 = ab.map(P.copia);
    P.gira(ab2[0], 180); // ara el triangle de dalt s'encavalca amb el seu company
    const r2 = P.compara(ab2, objectiuAB);
    ok('una peça mal posada: no és exacte i hi ha solapaments i buits', !r2.exacte && r2.solapats > 0 && r2.buits > 0, JSON.stringify(r2));
    const ab3 = ab.map(P.copia);
    P.mou(ab3[3], 0, -1);
    const r3 = P.compara(ab3, objectiuAB);
    ok('una peça fora de l\'objectiu: fora > 0', r3.fora > 0 && !r3.exacte, JSON.stringify(r3));
}

suite('6. Estat canònic');
{
    const a = [P.peca(P.FORMES.quadrat(1), { id: 'x', x: 0, y: 0 }), P.peca([[0, 0], [2, 0], [0, 1]], { id: 'y', x: 3, y: 0 })];
    const b = [P.copia(a[1]), P.copia(a[0])];
    b[0].id = 'z';
    ok('no depèn de l\'ordre ni dels ids', P.iguals(a, b));
    const c = a.map(P.copia);
    P.gira(c[0], 90);
    ok('un quadrat girat 90° és la mateixa disposició', P.iguals(a, c));
    const d = a.map(P.copia);
    P.gira(d[1], 90);
    ok('un triangle girat 90° no ho és', !P.iguals(a, d));
    const e = a.map(P.copia);
    P.mou(e[0], 1e-9, 0);
    ok('les diferències de coma flotant no compten', P.iguals(a, e));
}

suite('7. Serialització i historial');
{
    const a = [
        P.peca(P.FORMES.quadrat(1), { id: 'q', x: 1, y: 2, classe: 'b' }),
        P.peca(P.tangram()[6].forma, { id: 'par', gir: 45, mirall: true, nom: 'paral·lelogram', fixa: true }),
    ];
    const s = P.serialitza(a);
    const l = P.llegeix(s);
    eq('anada i tornada: les mateixes peces', l.peces.length, 2);
    ok('anada i tornada: idèntica byte a byte', P.serialitza(l.peces) === s);
    ok('conserva gir, mirall, classe, fixa i nom', l.peces[1].gir === 45 && l.peces[1].mirall && l.peces[1].fixa && l.peces[1].nom === 'paral·lelogram' && l.peces[0].classe === 'b');
    const brut = JSON.stringify({
        versio: 1,
        peces: [
            { id: 'bo', forma: [[0, 0], [1, 0], [0, 1]], x: 0, y: 0, gir: 0 },
            { id: 'bo', forma: [[0, 0], [1, 0], [0, 1]], x: 0, y: 0, gir: 0 },
            { id: 'pla', forma: [[0, 0], [1, 0], [2, 0]], x: 0, y: 0, gir: 0 },
            { id: 'nan', forma: [[0, 0], [1, 0], [0, 1]], x: NaN, y: 0, gir: 0 },
            { forma: [[0, 0], [1, 0], [0, 1]], x: 0, y: 0, gir: 0 },
            null,
        ],
    });
    const r = P.llegeix(brut);
    ok('descarta ids repetits, peces planes, valors no numèrics, sense id', r.peces.length === 1 && r.descartades === 5, JSON.stringify(r));
    ok('una altra versió: no llegeix res', P.llegeix('{"versio":2,"peces":[]}').error === 'versio');
    ok('JSON trencat: no llegeix res', P.llegeix('{').error === 'JSON');
    const h = P.historial(3);
    ['a', 'b', 'c', 'd', 'e'].forEach(x => h.desa(x));
    eq('desfer fins al límit (3 estats enrere)', [h.desfes(), h.desfes(), h.desfes(), h.desfes()], ['d', 'c', 'b', null]);
    eq('refer', [h.refes(), h.refes()], ['c', 'd']);
    h.desa('x');
    ok('desar després de desfer esborra el futur', !h.potRefer() && h.refes() === null);
    ok('desar el mateix estat no compta', h.desa('x') === false);
}

console.log(`\nPECES: ${oks} correctes, ${errors.length} errors`);
errors.forEach(e => console.log('  ✗ ' + e));
process.exit(errors.length ? 1 : 0);
