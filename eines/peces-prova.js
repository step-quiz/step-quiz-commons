/**
 * ============================================================================
 * PROJECTE: step-quiz-commons (Step Quiz, vanilla JS)
 * FITXER: eines/peces-prova.js
 * ROL: La pàgina de prova de les peces (eines/peces-prova.html): tres reptes
 *      que fan servir tot el que ofereixen peces.js, peces-svg.js i gest.js
 *      (encaix, girs, mirall, desfer, posa() animat, compara() i el gest).
 *      No va a cap web: és per provar els fitxers comuns a mà i amb
 *      Playwright abans de fer-los servir en un web.
 * DEPENDÈNCIES: Peces, PecesSVG, Gest
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces;
    var $ = function (id) {
        return document.getElementById(id);
    };
    var rect = function (x0, y0, x1, y1) {
        return [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
        ];
    };
    var quadrat = function (x, y, c) {
        return [
            [x, y],
            [x + c, y],
            [x + c, y + c],
            [x, y + c],
        ];
    };

    var REPTES = {
        pitagores: {
            consigna:
                'Dins del marc hi ha 4 triangles; el que queda lliure és el quadrat c². Mou-los perquè el que quedi lliure siguin dos quadrats: a² i b².',
            caixa: { x0: 0, y0: 0, x1: 11, y1: 7 },
            xarxa: 1,
            gir: 90,
            fons: function (g, el) {
                el('polygon', { class: 'objectiu', points: '0,0 7,0 7,7 0,7', 'vector-effect': 'non-scaling-stroke' }, g);
            },
            peces: function () {
                return [
                    P.peca([[0, 0], [4, 0], [0, 3]], { id: 't1' }),
                    P.peca([[7, 0], [7, 4], [4, 0]], { id: 't2', classe: 'b' }),
                    P.peca([[7, 7], [3, 7], [7, 4]], { id: 't3' }),
                    P.peca([[0, 7], [0, 3], [3, 7]], { id: 't4', classe: 'b' }),
                ];
            },
            // Els quadrats a² (3 × 3) i b² (4 × 4) en cantonades oposades: 4 maneres.
            // Cada vegada, les peces han d'omplir els dos rectangles 3 × 4 que queden.
            objectius: [
                [rect(3, 0, 7, 3), rect(0, 3, 3, 7)], // a² a baix a l'esquerra
                [rect(4, 0, 7, 4), rect(0, 4, 4, 7)], // a² a dalt a la dreta
                [rect(0, 0, 3, 4), rect(3, 4, 7, 7)], // a² a dalt a l'esquerra
                [rect(0, 0, 4, 3), rect(4, 3, 7, 7)], // a² a baix a la dreta
            ],
            solucio: function () {
                return [
                    P.peca([[3, 0], [7, 0], [3, 3]], { id: 't1' }),
                    P.peca([[7, 0], [7, 3], [3, 3]], { id: 't2', classe: 'b' }),
                    P.peca([[0, 3], [3, 3], [0, 7]], { id: 't3' }),
                    P.peca([[3, 3], [3, 7], [0, 7]], { id: 't4', classe: 'b' }),
                ];
            },
            fet: 'Fet! El que queda lliure són dos quadrats: a² + b². Les peces i el marc són els mateixos: a² + b² = c².',
        },
        tangram: {
            consigna: 'Torna a fer el quadrat amb les 7 peces del tangram.',
            caixa: { x0: 0, y0: 0, x1: 13, y1: 6 },
            xarxa: 1,
            gir: 90,
            mirall: true,
            fons: function (g, el) {
                el('polygon', { class: 'objectiu', points: '0,1 4,1 4,5 0,5', 'vector-effect': 'non-scaling-stroke' }, g);
            },
            peces: function () {
                // Cada peça, girada, al primer lloc lliure de la dreta (de dalt a baix)
                var girs = [90, 180, 0, 0, 270, 90, 0];
                var cls = ['', 'b', 'c', 'd', 'e', 'c', 'b'];
                var posades = [];
                P.tangram().forEach(function (t, i) {
                    var p = P.peca(t.forma, { id: 'k' + i, nom: t.nom, classe: cls[i], gir: girs[i] });
                    P.encaixa([p], 0, { xarxa: 1, tol: 0.8 });
                    var b = P.caixa(P.vertexs(p)),
                        fet = false;
                    for (var y = 6 - (b.y1 - b.y0); y >= 0 && !fet; y--)
                        for (var x = 5; x + (b.x1 - b.x0) <= 13 && !fet; x++) {
                            var q = P.copia(p);
                            P.mou(q, x - b.x0, y - b.y0);
                            if (
                                !posades.some(function (r) {
                                    return P.solapen(q, r);
                                })
                            ) {
                                posades.push(q);
                                fet = true;
                            }
                        }
                });
                return posades;
            },
            objectius: [[quadrat(0, 1, 4)]],
            solucio: function () {
                var cls = ['', 'b', 'c', 'd', 'e', 'c', 'b'];
                return P.tangram().map(function (t, i) {
                    return P.peca(t.forma, { id: 'k' + i, nom: t.nom, classe: cls[i], y: 1 });
                });
            },
            fet: 'Fet! Les 7 peces tornen a fer el quadrat.',
        },
        algebra: {
            consigna: 'Fes un quadrat amb les fitxes: una x², dues x i una 1. Quant fa de costat? (x no és un nombre: x = 2,5 només per dibuixar-la.)',
            caixa: { x0: 0, y0: 0, x1: 11, y1: 5 },
            xarxa: 0.5,
            gir: 90,
            fons: function (g, el) {
                el('polygon', { class: 'objectiu', points: '0,0 3.5,0 3.5,3.5 0,3.5', 'vector-effect': 'non-scaling-stroke' }, g);
            },
            peces: function () {
                return [
                    P.peca(P.FORMES.fitxa('x2', 2.5), { id: 'x2', x: 5, y: 2, nom: 'x²' }),
                    P.peca(P.FORMES.fitxa('x', 2.5), { id: 'xa', x: 8, y: 3.5, classe: 'c', nom: 'x' }),
                    P.peca(P.FORMES.fitxa('x', 2.5), { id: 'xb', x: 8, y: 1.5, classe: 'c', nom: 'x' }),
                    P.peca(P.FORMES.fitxa('1'), { id: 'u', x: 9.5, y: 0, classe: 'd', nom: '1' }),
                ];
            },
            objectius: [[quadrat(0, 0, 3.5)]],
            solucio: function () {
                var b = P.peca(P.FORMES.fitxa('x', 2.5), { id: 'xb', classe: 'c', nom: 'x', x: 2.5, y: 0 });
                P.gira(b, 90);
                var bb = P.caixa(P.vertexs(b));
                P.mou(b, 2.5 - bb.x0, 0 - bb.y0);
                return [
                    P.peca(P.FORMES.fitxa('x2', 2.5), { id: 'x2', x: 0, y: 0, nom: 'x²' }),
                    P.peca(P.FORMES.fitxa('x', 2.5), { id: 'xa', x: 0, y: 2.5, classe: 'c', nom: 'x' }),
                    b,
                    P.peca(P.FORMES.fitxa('1'), { id: 'u', x: 2.5, y: 2.5, classe: 'd', nom: '1' }),
                ];
            },
            fet: 'Fet! Un quadrat de costat x + 1: (x + 1)² = x² + 2x + 1.',
        },
    };

    var actual = null,
        R = null;
    function comprova(peces) {
        var fet = R.objectius.some(function (o) {
            return P.compara(peces, o).exacte;
        });
        $('estat').textContent = fet ? R.fet : '';
        $('estat').className = fet ? 'fet' : '';
        $('desfes').disabled = !actual.potDesfer();
        $('refes').disabled = !actual.potRefer();
    }
    function carrega(nom) {
        if (actual) actual.destrueix();
        R = REPTES[nom];
        $('consigna').textContent = R.consigna;
        $('taulell').textContent = '';
        actual = window.PecesSVG.munta($('taulell'), {
            caixa: R.caixa,
            xarxa: R.xarxa,
            gir: R.gir,
            mirall: !!R.mirall,
            peces: R.peces(),
            fons: R.fons,
            marcaSolapaments: true,
            quanCanvia: comprova,
        });
        comprova(actual.peces());
        mostraGest();
    }
    // El gest: del centre de la primera peça al centre de la primera regió objectiu
    function mostraGest() {
        var de = P.centre(P.vertexs(actual.peces()[0])),
            a = P.centre(R.objectius[0][0]);
        window.Gest.mostra($('taulell'), { de: de, a: a, pare: actual.grups.sobre, radi: 0.35 });
    }
    $('repte').addEventListener('change', function () {
        carrega($('repte').value);
    });
    $('desfes').addEventListener('click', function () {
        actual.desfes();
    });
    $('refes').addEventListener('click', function () {
        actual.refes();
    });
    var ultimaPeca = null;
    $('taulell').addEventListener('focusin', function (ev) {
        ultimaPeca = ev.target.getAttribute('data-id');
    });
    $('mirall').addEventListener('click', function () {
        if (ultimaPeca) actual.reflecteix(ultimaPeca);
    });
    $('solucio').addEventListener('click', function () {
        actual.posa(R.solucio(), { anima: true, causa: 'solucio' });
    });
    $('gest').addEventListener('click', mostraGest);
    carrega('pitagores');
})();
