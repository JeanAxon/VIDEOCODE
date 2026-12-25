// Gancho «Frente al espejo»: un señor inventado, su foto de joven y un reflejo que se hace el distraído.
import { crear, g, mz, sv, golpe, parpadea, actor, cuerpo, primerPlano as busto, rect, elipse, txt, centro, lin, caido } from '@libreria/personajes2d/index.js';
import { oreja, fondoOreja } from './oreja.js';
import { P2, lin as tinta } from './trazo.js';

const PIEL = { piel: '#C98A62', pielOsc: '#93593A', pielMed: '#BC7B55', pielLuz: '#E2AC84' };
const ROPA = { ropa: '#C8452F', ropaOsc: '#8F2A1B', puno: '#B23A26', pantalon: '#3A4668', pantalonOsc: '#26304C' };
const senor = crear({ base: 'hombre', nombre: 'senor', lentes: false, bigote: true, arrugas: true, peinado: 'calvo', cabeza: 0.86, ojos: 0.92, nariz: 1.2, hombros: 0.98, barriga: 0.35, prenda: 'camiseta', colores: { ...PIEL, pelo: '#B9BCC8', peloLuz: '#F1F2F6', ceja: '#8E92A2', ...ROPA } });
const joven = crear({ base: 'hombre', nombre: 'joven', lentes: false, cabeza: 0.86, ojos: 0.98, nariz: 1.05, prenda: 'camiseta', colores: { ...PIEL, piel: '#D3966C', pelo: '#2A1712', peloLuz: '#6B4334', ceja: '#2A1712', ropa: '#F0A92E', ropaOsc: '#BD7812' } });
const CREMA = '#FFF4DC'; const VERDE = '#8CCFC0';
const DEFS = `<defs><pattern id="ojAz" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#6FB5A6"/><rect x="4" y="4" width="112" height="112" rx="8" fill="${VERDE}"/><path d="M 14 20 H 60" stroke="#B9E6DA" stroke-width="6" stroke-linecap="round"/></pattern>
<radialGradient id="ojLuz" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#FFF3C9" stop-opacity=".55"/><stop offset="1" stop-color="#1D4A52" stop-opacity=".5"/></radialGradient><linearGradient id="ojVid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D7EFF2"/><stop offset="1" stop-color="#9CCBD3"/></linearGradient></defs>`;
const bano = DEFS + rect(-80, -80, 880, 1440, 'url(#ojAz)') + rect(-80, -80, 880, 1440, 'url(#ojLuz)');
const titulo = (s, y = 150, fs = 62, op = 1) => (op <= 0 ? '' : `<g opacity="${op}"><rect x="${360 - s.length * fs * 0.3 - 22}" y="${y - fs * 0.92}" width="${s.length * fs * 0.6 + 44}" height="${fs * 1.34}" rx="14" fill="${CREMA}" ${tinta(6)}/>${txt(s, 360, y, fs, '#3A1712', centro)}</g>`);
const rotulo = (s, x, y, fs = 42) => `<rect x="${x - s.length * fs * 0.34 - 14}" y="${y - fs * 0.95}" width="${s.length * fs * 0.68 + 28}" height="${fs * 1.36}" rx="10" fill="${CREMA}" ${tinta(5)}/>${txt(s, x, y, fs, '#3A1712', centro)}`;
/** Marco del espejo con focos; `dentro` se recorta en el vidrio. */
let nEsp = 0;
const espejo = (x, y, w, h, dentro) => { nEsp = (nEsp + 1) % 9; const id = `ojE${nEsp}`; return rect(x - 26, y - 26, w + 52, h + 52, '#A8693A', `rx="44" ${lin}`) + rect(x - 10, y - 10, w + 20, h + 20, '#D89A5A', 'rx="32"') + `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#${id})">${rect(x, y, w, h, 'url(#ojVid)')}${dentro}<path d="M ${x + 30} ${y + h * 0.42} L ${x + w * 0.34} ${y + 20} M ${x + 34} ${y + h * 0.56} L ${x + w * 0.46} ${y + 20}" stroke="#fff" stroke-width="13" opacity=".35" stroke-linecap="round"/></g>` + rect(x, y, w, h, 'none', `rx="26" ${lin}`); };
/** Alarga el busto de primerPlano hasta salir del cuadro. */
const faldon = (p, x, y, e) => { const w = 0.37 * e * (0.9 + 0.1 * p.ficha.hombros); const y0 = y + 116 * e + 700 * w; return rect(x - 320 * w, y0, 640 * w, 900, p.colores.ropa) + rect(x - 320 * w, y0, 190 * w, 900, p.colores.ropaOsc) + `<path d="M ${x - 320 * w} ${y0} v 900 M ${x + 320 * w} ${y0} v 900" ${lin}/>`; };
/** Mano que pellizca: las yemas caen en (x, y). `l` = lado de la pantalla del que viene el brazo. */
function pellizca(p, x, y, e, l = 1, mas = {}) {
  const q = { lado: -l, codo: [l * 96, 176, 40], muneca: [0, 0, 0], dir: [-l * 0.62, -0.78, 0], pulgar: [-l * 0.3, 0.5, 0.8], cierre: 0.5, abre: 0.25, objeto: { svg: '', agarre: 'pinza' }, ...mas }; const [a, b] = p.punto(q, 'agarre'); return g(x - a * e, y - b * e, e, p.antebrazo(q));
}
/** Costado de la cabeza en detalle: patilla, mejilla y la oreja a tinta. */
const costado = (C, pelo, luz, x, y, e, largo, arrugas) => g(x, y, e, rect(-900, -1000, 1800, 2400, C.piel) + P2([[-900, -1000], [-560, -420], [-250, -330], [-200, -120], [-150, -60], [-128, -200], [-60, -372], [90, -398], [250, -320], [290, -120], [262, 120], [330, 420], [700, 700], [1000, -1000]], true, `fill="${pelo}" ${tinta(9)}`)
  + [[-380, -520, -200, -400], [-120, -560, 60, -470], [160, -540, 330, -400], [330, -300, 380, -80], [340, 60, 380, 260]].map(([a, b, c, d]) => `<path d="M ${a} ${b} Q ${(a + c) / 2 + 20} ${(b + d) / 2 - 30} ${c} ${d}" stroke="${luz}" stroke-width="13" stroke-linecap="round" fill="none" opacity=".8"/>`).join('')
  + `<ellipse cx="60" cy="70" rx="200" ry="330" fill="${C.pielOsc}" opacity=".35"/>` + (arrugas ? P2([[-420, 90], [-330, 180], [-300, 320]], false, `fill="none" stroke="${C.pielOsc}" stroke-width="8" stroke-linecap="round"`) : '') + oreja(C, largo, { arrugas }));
const raya = (x0, x1, y) => `<path d="M ${x0} ${y} H ${x1}" stroke="#3A1712" stroke-width="15" stroke-linecap="round" stroke-dasharray="26 24"/><path d="M ${x0} ${y} H ${x1}" stroke="#FFE066" stroke-width="8" stroke-linecap="round" stroke-dasharray="26 24"/>`;
const lupa = (x, y, r, dentro, id) => `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})">${dentro}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${CREMA}" stroke-width="16"/><circle cx="${x}" cy="${y}" r="${r + 9}" fill="none" ${tinta(5)}/>`;

export const PLANOS = {
  beat_01: [
    { en: 'inicio', svg: (t) => { // en el espejo: se toma la oreja y tira
      const tira = 0.5 - 0.5 * Math.cos(t * 4.2); const e = 2.35; const x = 326; const y = 520; const k = golpe(t, 0.1, 0.3);
      return bano + espejo(48, 214, 624, 900, actor('senor', busto(senor, { gira: -20, cabecea: 2, mx: 0.9, my: 0.15, ojo: 1.08 * parpadea(t, 1.7), ceja: mz(0.3, 0.75, k), boca: ['calma', 'abierta', 0.42] }, { x, y, e, giro: 3 + 1.5 * tira }))
        + pellizca(senor, x + 97 * e, y + 38 * e + 6 * tira, 2.0, 1)) + titulo('TU OREJA CAMBIÓ', 150, 60);
    } },
    { en: 'ya', svg: (t) => { // saca la foto de joven: las dos orejas, a la misma altura
      const k = golpe(t, 0.05, 0.4); const M = golpe(t, 0.5, 0.35); const fx = mz(-260, 200, Math.min(1, k)); const e = 1.4; const eo = 0.33; const yo = 706; const y0 = yo + fondoOreja(0) * eo;
      const foto = g(fx, 400, 1, rect(-150, -168, 300, 372, '#FFFDF6', `rx="8" ${lin}`) + `<clipPath id="ojFo"><rect x="-130" y="-148" width="260" height="290"/></clipPath><g clip-path="url(#ojFo)">${rect(-130, -148, 260, 290, '#F2C879')}${busto(joven, { gira: -24, mx: -0.2, ojo: 1, ceja: 0.2, boca: 'calma' }, { x: -4, y: 6, e: 1.0 })}</g>`, -3);
      const deCerca = (x, p, largo, id) => (M <= 0 ? '' : g(x, 718, M, g(-x, -718, 1, lupa(x, 718, 128, costado(p.colores, p.colores.pelo, p.colores.peloLuz, x - 16, yo, eo, largo, largo > 0), id))));
      return bano + actor('senor', busto(senor, { gira: -24, cabecea: 4, mx: -0.95, my: 0.1, ojo: parpadea(t, 1.3), ceja: 0.8, boca: 'seria' }, { x: 530, y: 424, e })) + faldon(senor, 530, 424, e)
        + actor('foto', foto) + pellizca(senor, fx - 132, 520, 1.5, -1) + deCerca(fx, joven, 0, 'ojL1') + deCerca(534, senor, 1, 'ojL2')
        + (M > 0.9 ? raya(fx - 40, 640, y0 + 3) : '') + rotulo('A LOS 20', fx, 168) + rotulo('HOY', 530, 168);
    } },
  ],
  beat_02: [
    { en: 'inicio', svg: (t, v) => { // detalle: el lóbulo baja de la raya
      const k = sv(t, 0.2, v.s('alargado')); const e = mz(1.0, 1.14, sv(t, 0, 2.4)); const y = mz(424, 398, sv(t, 0, 2.4)); const y0 = y + fondoOreja(0) * e;
      return actor('oreja', costado(senor.colores, senor.colores.pelo, senor.colores.peloLuz, 330, y, e, k, true)) + raya(90, 620, y0 + 6)
        + `<path d="M 580 ${y0 + 26} V ${y0 + 34 + 64 * k} m -24 -24 l 24 26 l 24 -26" fill="none" stroke="#3A1712" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M 580 ${y0 + 26} V ${y0 + 34 + 64 * k} m -24 -24 l 24 26 l 24 -26" fill="none" stroke="#FFE066" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
    } },
    { en: 'y', svg: (t, v) => { // le reclama al espejo; el reflejo mira a otro lado
      const A = golpe(t, v.s('nunca'), 0.35); const enc = 34 * A;
      const reflejo = cuerpo(senor, { guinada: -8, brazos: [-1, 1].map((l) => ({ meta: [l * 122, -128 - enc, 66], polo: [l * 0.8, 0.8, -0.2], mano: { dir: [l * 0.8, -0.35, 0.4], pulgar: [0, -1, 0.2], cierre: 0.1, abre: 0.6 } })), cabeza: { gira: 26, ladea: 8 * A, mx: 1, my: -0.7, ojo: 1.05, ceja: 0.75, boca: 'calma' } }, { x: 452, y: 1290, e: 1.28, t, sombra: false });
      return bano + espejo(214, 236, 452, 640, actor('espejo', reflejo)) + rect(-80, 960, 880, 60, '#F7F5EF', lin) + rect(-80, 1020, 880, 400, '#C9D6DA')
        + actor('senor', cuerpo(senor, { guinada: 160, brazos: [{ meta: [-122, -300, 120], polo: [-1, 0.6, 0], mano: { dir: [-0.5, -0.55, 0.6], pulgar: [0.3, -1, 0], cierre: 0.85, abre: 0.1, senala: 1 } }, caido(1)], cabeza: { gira: -20 } }, { x: 118, y: 1560, e: 1.36, t, fase: 2, sombra: false }))
        + titulo('EL ESPEJO NO TE AVISÓ', 150, 46);
    } },
  ],
};
