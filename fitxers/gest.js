/**
 * ============================================================================
 * PROJECTE: step-quiz-commons (Step Quiz, vanilla JS)
 * FITXER: js/ui/gest.js   (a step-quiz-commons: fitxers/gest.js)
 *
 * FITXER COMÚ: ve de step-quiz/step-quiz-commons i se sobreescriu sol cada dia
 * (workflow «Fitxers comuns»). No l'editis al web: canvia'l a step-quiz-commons
 * (fitxers/gest.js) i passa'n els tests (tests/peces-dom.test.mjs).
 *
 * ROL: La mà que fa el gest: sobre una figura SVG que es pot moure, un dit
 *      (un cercle) va d'un punt a un altre unes quantes vegades, per ensenyar
 *      què es pot arrossegar. Sense «a», el dit fa un toc (polsa) al punt «de».
 *      Se'n va sol al primer toc o tecla dins de l'SVG.
 *      Amb prefers-reduced-motion: res no es mou; queda una fletxa
 *      discontínua de «de» a «a» (o un anell al punt), fins al primer toc.
 * ARQUITECTURA: Script clàssic. Compatible amb la CSP dels webs: cap atribut
 *      style; l'animació canvia els atributs transform i opacity de l'SVG amb
 *      requestAnimationFrame. Colors per defecte amb atributs de presentació
 *      (el CSS del web els pot canviar: .gest-dit, .gest-anell, .gest-fletxa).
 *   Gest.mostra(svg, op) → { atura() } o null (si op.clau ja s'havia vist).
 *     op: { de: [x, y], a: [x, y], pare: element on dibuixar (per defecte,
 *           l'svg; coordenades d'aquell element), radi, vegades (2), ms (1600),
 *           clau: si hi és, només es mostra una vegada per navegador
 *           (localStorage, dins de try/catch) }
 *   Gest.amaga(svg): treu el gest d'aquest svg (ho fa peces-svg.js en tocar).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var actius = []; // { svg, atura }

    // L'espai de noms es pren de l'svg (cap adreça http al codi)
    function el(tag, at, pare) {
        var e = document.createElementNS(pare.namespaceURI, tag);
        for (var k in at) if (Object.prototype.hasOwnProperty.call(at, k)) e.setAttribute(k, at[k]);
        if (pare) pare.appendChild(e);
        return e;
    }
    var num = function (v) {
        return String(Math.round(v * 1e4) / 1e4);
    };
    function menysMoviment() {
        try {
            return !!(arrel.matchMedia && arrel.matchMedia('(prefers-reduced-motion: reduce)').matches);
        } catch (e) {
            return false;
        }
    }
    function jaVist(clau) {
        try {
            return arrel.localStorage.getItem(clau) === '1';
        } catch (e) {
            return false;
        }
    }
    function marcaVist(clau) {
        try {
            arrel.localStorage.setItem(clau, '1');
        } catch (e) {}
    }

    function mostra(svg, op) {
        op = op || {};
        if (!svg || !op.de) return null;
        if (op.clau && jaVist(op.clau)) return null;
        if (op.clau) marcaVist(op.clau);
        amaga(svg);
        var pare = op.pare || svg,
            de = op.de,
            a = op.a || null;
        var r = op.radi || 0.3,
            vegades = op.vegades || 2,
            ms = op.ms || 1600;
        var g = el('g', { class: 'gest', 'pointer-events': 'none', 'aria-hidden': 'true' }, pare);
        var raf = null,
            viu = true;

        if (menysMoviment()) {
            if (a) {
                el(
                    'line',
                    {
                        class: 'gest-fletxa',
                        x1: num(de[0]),
                        y1: num(de[1]),
                        x2: num(a[0]),
                        y2: num(a[1]),
                        fill: 'none',
                        stroke: '#e4572e',
                        'stroke-width': '3',
                        'stroke-dasharray': '6 5',
                        'vector-effect': 'non-scaling-stroke',
                    },
                    g
                );
                el('circle', { class: 'gest-anell', cx: num(a[0]), cy: num(a[1]), r: num(r * 0.5), fill: '#e4572e' }, g);
            }
            el(
                'circle',
                {
                    class: 'gest-anell',
                    cx: num(de[0]),
                    cy: num(de[1]),
                    r: num(r),
                    fill: 'none',
                    stroke: '#e4572e',
                    'stroke-width': '3',
                    'vector-effect': 'non-scaling-stroke',
                },
                g
            );
        } else {
            var anell = el(
                'circle',
                {
                    class: 'gest-anell',
                    r: num(r),
                    fill: 'none',
                    stroke: '#14213d',
                    'stroke-width': '2',
                    'vector-effect': 'non-scaling-stroke',
                    opacity: '0',
                },
                g
            );
            var dit = el(
                'circle',
                {
                    class: 'gest-dit',
                    r: num(r * 0.7),
                    fill: '#f2c230',
                    stroke: '#14213d',
                    'stroke-width': '2',
                    'vector-effect': 'non-scaling-stroke',
                    opacity: '0',
                },
                g
            );
            var t0 = null;
            var suau = function (s) {
                return s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
            };
            var frame = function (t) {
                if (!viu) return;
                if (t0 === null) t0 = t;
                var u = (t - t0) / ms,
                    k = Math.floor(u),
                    s = u - k;
                if (k >= vegades) {
                    atura();
                    return;
                }
                // 0–0,15 apareix i prem · 0,15–0,7 es mou · 0,7–1 s'aixeca i s'esvaeix
                var op1 = s < 0.15 ? s / 0.15 : s < 0.7 ? 1 : Math.max(0, 1 - (s - 0.7) / 0.3);
                var m = a ? suau(Math.min(1, Math.max(0, (s - 0.15) / 0.55))) : 0;
                var x = de[0] + (a ? (a[0] - de[0]) * m : 0),
                    y = de[1] + (a ? (a[1] - de[1]) * m : 0);
                var tr = 'translate(' + num(x) + ',' + num(y) + ')';
                dit.setAttribute('transform', tr);
                dit.setAttribute('opacity', num(op1));
                var pols = a ? (s < 0.7 ? 1 : 0) : Math.sin(Math.min(1, s / 0.7) * Math.PI);
                anell.setAttribute('transform', tr + ' scale(' + num(1 + (a ? 0 : 0.6 * pols)) + ')');
                anell.setAttribute('opacity', num(op1 * (a ? 0.8 : 1 - 0.5 * pols)));
                raf = arrel.requestAnimationFrame(frame);
            };
            if (arrel.requestAnimationFrame) raf = arrel.requestAnimationFrame(frame);
        }

        var tocat = function () {
            atura();
        };
        svg.addEventListener('pointerdown', tocat);
        svg.addEventListener('keydown', tocat);
        function atura() {
            if (!viu) return;
            viu = false;
            if (raf && arrel.cancelAnimationFrame) arrel.cancelAnimationFrame(raf);
            svg.removeEventListener('pointerdown', tocat);
            svg.removeEventListener('keydown', tocat);
            if (g.parentNode) g.parentNode.removeChild(g);
            actius = actius.filter(function (x) {
                return x.atura !== atura;
            });
        }
        actius.push({ svg: svg, atura: atura });
        return { atura: atura };
    }

    function amaga(svg) {
        actius
            .filter(function (x) {
                return x.svg === svg;
            })
            .forEach(function (x) {
                x.atura();
            });
    }

    arrel.Gest = { mostra: mostra, amaga: amaga };
})(typeof self !== 'undefined' ? self : this);
