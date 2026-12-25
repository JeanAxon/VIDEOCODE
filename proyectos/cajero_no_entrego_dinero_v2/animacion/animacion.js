// Los 20 segundos animados: `cuadro(t)` devuelve el SVG de cualquier instante (determinista, sin estado).
import { escenario } from '../../_pruebas/escenarios_base/indice.js';
import { K, DEFS, g, txt, billete, cajero, muro } from './dibujo.js';
import { crear, caminar, mezclar } from '../../_pruebas/personajes_base/indice.js';
export const DURA = 20.2, FPS = 30;
const heroe = crear('hombre'), ladron = crear('encapuchado');
const mz = (a, b, p) => a + (b - a) * p, lim = (v) => Math.min(1, Math.max(0, v));
/** Avance 0..1 entre dos instantes: suave, con golpe (rebasa y vuelve) o de salida rápida. */
const sv = (t, a, b) => { const p = lim((t - a) / (b - a)); return p * p * (3 - 2 * p); };
const golpe = (t, a, d = 0.32) => { const p = lim((t - a) / d); return p === 0 ? 0 : 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2; };
const ida = (t, a, b, c, d) => sv(t, a, b) * (1 - sv(t, c, d));
/** Parpadeo: 1 abierto, cae a 0 en el instante k. */
const parpadea = (t, ...ks) => ks.reduce((v, k) => Math.min(v, lim(Math.abs(t - k) / 0.075)), 1);
const temblor = (t, amp, f = 11) => amp * (Math.sin(t * f * 6.283) * 0.6 + Math.sin(t * f * 1.73 * 6.283 + 1) * 0.4);
const elipse = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const rect = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
const lin = `stroke="${K.tinta}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const farol = (x, y, w, h) => `<path d="M ${x - 30} ${y} L ${x + 30} ${y} L ${x + w} ${y + h} L ${x - w} ${y + h} Z" fill="url(#gFarol)"/>`;
const sombra = (x, y, w) => elipse(x.toFixed(1), y, w, w * 0.12, '#05060D', 'opacity=".6"');
const vin = rect(-10, -10, 740, 1300, 'url(#gVin)');
/** Calle nocturna del molde de escenarios. `h` = altura en pantalla donde se apoyan las fachadas. Es fija, así que se guarda. */
const CALLES = new Map();
const calle = (h, luna = {}) => { const k = h + JSON.stringify(luna); if (!CALLES.has(k)) CALLES.set(k, g(-200, 0, 1, rect(-10, -200, 1140, 210, '#060919') + escenario({ hora: 'noche', cielo: { luna: luna && { x: 0.72, y: 0.11, r: 36, ...luna }, nubes: 0.2, estrellas: 0.7, semilla: 5 }, suelo: { tipo: 'calle', calzada: [8.4, 13.6] }, camara: { ancho: 1120, largo: 1500, alto: 1.6, foco: 900, horizonte: h - 90 }, cosas: [
  { tipo: 'edificio', x: -8.4, z: 16, ancho: 6, plantas: 2, color: '#B5645A', ventana: 'arco', local: 'toldo', letrero: 'BAR', semilla: 3 }, { tipo: 'edificio', x: -2, z: 16, ancho: 6.2, plantas: 1, color: '#D9A86C', ventana: 'balcon', local: 'toldo', letrero: 'PAN', toldo: '#1F9A60', semilla: 5 }, { tipo: 'edificio', x: 4.3, z: 16, ancho: 6, plantas: 2, color: '#9A8494', local: 'liso', letrero: 'LIBROS', toldo: '#7A5BC4', semilla: 9 }, { tipo: 'edificio', x: 10.4, z: 16, ancho: 5.6, plantas: 1, color: '#C98A7A', semilla: 11 },
  { tipo: 'edificio', x: -4, z: 34, ancho: 9, plantas: 6, color: '#7C93C9', ventana: 'vidrio', techo: 'antena', semilla: 13 }, { tipo: 'edificio', x: 8, z: 38, ancho: 10, plantas: 7, color: '#8A7FC0', ventana: 'franja', semilla: 14 }, { tipo: 'arbol', x: 1.2, z: 14.4, alto: 330, semilla: 4 }, { tipo: 'farola', x: 7.2, z: 14.4 }, { tipo: 'farola', x: -5.3, z: 14.4 }] }) + rect(-10, -200, 1140, 1800, '#0A0E26', 'opacity=".44"'))); return CALLES.get(k); };
const edificios = calle(860);
const pared = g(-150, -60, 1, muro());
/** Cámara: acerca `z` hacia el punto (x, y) del cuadro, con desplazamiento y giro. */
const cam = (c, z, x = 360, y = 560, dx = 0, dy = 0, rot = 0) => `<g transform="translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${z.toFixed(4)}) translate(${-x} ${-y})">${c}</g>`;
const borroso = (c, f = 'd6') => `<g filter="url(#${f})">${c}</g>`;
/** Pose de brazo caído expresada como meta, para poder mezclarla con un gesto. */
const caido = (l) => ({ meta: [l * 86, 6, 26], polo: [l * 0.5, 0.1, -1], mano: { dir: [l * 0.05, 1, 0.12], pulgar: [-l * 0.3, 0, 1], cierre: 0.4, abre: 0.2 } });
const alaCabeza = (l) => ({ meta: [l * 92, -362, -6], polo: [l, 0.15, 0.35], mano: { dir: [-l * 0.5, -0.8, 0.3], pulgar: [0, -0.2, -1], cierre: 0.3, abre: 0.8 } });
const malo = (sonrisa, x = {}) => ({ ojo: 0.8, parpado: 0.8, ceja: -1, luz: 0.15, boca: ['media', 'sonrisa', sonrisa], ...x });
const busto = (color, osc, y = 0) => `<path d="M -320 ${420 + y} C -300 ${90 + y} -170 ${40 + y} 0 ${40 + y} C 170 ${40 + y} 300 ${90 + y} 320 ${420 + y} Z" fill="${color}" ${lin}/><path d="M -320 ${420 + y} C -300 ${90 + y} -170 ${40 + y} -90 ${44 + y} L -130 ${420 + y} Z" fill="${osc}"/>`;
const cuello = (s) => `<g transform="scale(${s})"><path d="M -36 -50 L -40 34 Q 0 56 40 34 L 36 -50 Z" fill="${K.pielOsc}" stroke="${K.tinta}" stroke-width="4"/><path d="M -62 40 Q -44 14 -40 24 Q 0 62 40 24 Q 44 14 62 40 Q 0 84 -62 40 Z" fill="${K.ambarOsc}" stroke="${K.tinta}" stroke-width="4"/></g>`;

export const PLANOS = [
  // 1. Confiado: mira el saldo, baja la mano a la ranura y espera.
  { ini: 0, fin: 1.66, svg: (t) => {
    const baja = sv(t, 0.68, 1.12), mano = golpe(t, 0.1, 0.5), mira = sv(t, 1.0, 1.35), saldo = Math.round(mz(480, 380, baja) / 5) * 5;
    const alza = 1 - mano, b0 = { meta: [-158 + alza * 70, -128 + alza * 105 + temblor(t, 1, 0.7), -20 + alza * 30], mundo: true, polo: [-0.5, 0.9, -0.3], mano: { cierre: 0.06 + alza * 0.3, abre: 1 - alza * 0.6, pulgar: [0, -1, 0.3] } };
    const caja = g(222, 110, 1.02, cajero({ saldo: `$${saldo}` }) + (t > 0.7 ? `<g transform="translate(-60 308) scale(${(0.4 + 0.6 * golpe(t, 0.7)).toFixed(3)})">${txt('-$100', -78, 16, 46, '#FF7A55')}</g>` : ''));
    const p = heroe.dibuja({ guinada: -58, incl: 3 + mira * 4 + Math.sin(t * 2.4) * 0.6, brazos: [b0, { flex: -6 + Math.sin(t * 2) * 2, dobla: 22 }], cabeza: { gira: mz(-6, 4, mira), cabecea: mz(-6, 17, mira), mx: -0.5, my: mz(-0.3, 0.7, mira), ojo: parpadea(t, 0.45), luz: 1, boca: ['calma', 'seria', sv(t, 1.25, 1.6)] } });
    return cam(pared + farol(560, -60, 330, 1200) + elipse(230, 330, 330, 330, 'url(#gPant)', `opacity="${(0.85 + baja * 0.15 * Math.cos(t * 40)).toFixed(2)}"`) + caja + g(566, 1236, 1.15, p), mz(1, 1.09, sv(t, 0, 1.7)), 300, 420);
  } },
  // 2. Cae en cuenta: los ojos bajan a la ranura vacía, la boca se abre y la cámara entra.
  { ini: 1.66, fin: 3.34, svg: (t) => {
    const cae = sv(t, 1.86, 2.08), panico = golpe(t, 2.4, 0.3), sube = sv(t, 2.98, 3.2), z = 1 + 0.05 * sv(t, 1.66, 2.4) + 0.13 * sv(t, 2.38, 2.6);
    const c = { gira: mz(-20, -4, cae), cabecea: mz(-9, 13, cae) - panico * 5 - sube * 9, mx: mz(-0.7, 0, cae), my: mz(-0.6, 1, cae) - sube * 1.1, ojo: mz(1, 1.42, panico) * parpadea(t, 1.98), ceja: mz(0.1, 1, panico), boca: ['calma', 'abierta', lim(panico) * mz(0.8, 1, 0.5 + 0.5 * Math.sin(t * 16))], sudor: sv(t, 2.5, 3.3) * 0.8, luz: 1 };
    return cam(borroso(pared + farol(620, -100, 300, 1300)) + elipse(360, 1000, 620, 560, 'url(#gPant)') + g(360, 880 + Math.sin(t * 5) * 3 - panico * 6, 1.12, busto(K.ambar, K.ambarOsc)) + g(360, 860, 3.1, cuello(1)) + g(360, 480 - panico * 14, 3.1, heroe.cabeza(c), -3 + panico * 2), z, 360, 470, temblor(t, 3 * panico), temblor(t + 5, 3 * panico));
  } },
  // 3. Lejos: busca a los lados, está solo. El ladrón entra en primer término.
  { ini: 3.34, fin: 4.58, svg: (t) => {
    const mira = Math.sin((t - 3.34) * 5.2), entra = sv(t, 3.36, 4.1);
    const casa = rect(330, 380, 330, 422, '#222A55', lin) + rect(318, 360, 354, 34, K.azulOsc, lin) + farol(540, 394, 220, 470) + elipse(450, 640, 190, 190, 'url(#gPant)') + g(446, 520, 0.4, cajero()) + sombra(574, 818, 70);
    const p = heroe.dibuja({ guinada: 200 + mira * 8, torsion: mira * 12, brazos: [{ ...caido(-1), meta: [-104, -96 + mira * 10, 74], mano: { cierre: 0.1, abre: 0.9 } }, { ...caido(1), meta: [104, -96 - mira * 10, 74], mano: { cierre: 0.1, abre: 0.9 } }], cabeza: { gira: mira * 42, cabecea: 8, ojo: 1.3, ceja: 0.9, boca: 'seria' } });
    const l = ladron.dibuja({ guinada: 156, incl: 5, brazos: [{}, {}], cabeza: { gira: mz(22, 6, entra), cabecea: 4 } });
    return cam(calle(800) + casa + g(574, 818, 0.42, p), mz(1, 1.07, sv(t, 3.34, 4.6)), 540, 640) + borroso(g(mz(-190, 95, entra), 2010 + Math.sin(t * 3) * 5, 2.15, l), 'd2');
  } },
  // 4. El ladrón gira hacia cámara, entorna los ojos y sonríe en «llevárselos».
  { ini: 4.58, fin: 6.08, svg: (t) => {
    const gira = sv(t, 4.6, 5.02), rie = sv(t, 5.1, 5.5), c = malo(rie, { gira: mz(66, -6, gira), cabecea: mz(-2, 8, gira) - rie * 4, mx: mz(0.6, 0.1, gira), my: -0.35, parpado: mz(0.55, 0.92, rie), ojo: 0.85 * parpadea(t, 4.86) });
    return cam(borroso(edificios + farol(140, 0, 300, 1200) + elipse(600, 640, 200, 260, 'url(#gPant)'), 'd14') + g(360, 880 - rie * 8 + Math.sin(t * 3) * 3, 1.25, busto(K.capucha, K.capuchaOsc)) + g(360, 545 - rie * 6, 2.7, ladron.cabeza(c), mz(-2, 4, rie)), mz(1, 1.14, sv(t, 4.58, 6.1)), 360, 520);
  } },
  // 5. Desde dentro: los billetes pasan uno a uno mientras su mirada busca por la ranura.
  { ini: 6.08, fin: 10.0, svg: (t) => {
    const caen = [6.84, 7.24, 7.64, 8.14, 8.72, 9.28], gira = (t - 6.08) * 200, lado = Math.sin((t - 6.1) * 2.3), cerca = sv(t, 8.4, 9.9);
    const cara = heroe.cabeza({ gira: lado * 13, cabecea: 6 + cerca * 4, mx: lado * 0.9, my: 0.55, ojo: 1.15 * parpadea(t, 6.5, 7.9, 9.55), ceja: 0.6 + cerca * 0.4, boca: 'seria', luz: 0.3 });
    const rueda = (x, i) => g(x, 610, 1, `<circle r="46" fill="${K.metal}" ${lin}/><circle r="17" fill="${K.tinta}"/><path d="M 0 -40 V -22 M 35 20 L 19 11 M -35 20 L -19 11" stroke="${K.tinta}" stroke-width="7" stroke-linecap="round"/>`, gira * (i % 2 ? -1 : 1) + i * 23);
    const bs = caen.map((k, i) => { const p = lim((t - k) / 0.34), q = p * p; if (!p) return ''; const x1 = [250, 470, 330, 420, 290, 385][i], r1 = [-7, 8, -3, 5, -5, 2][i], y1 = 850 - i * 15; return billete(mz(360, x1, p), mz(664, y1, q) - (p < 1 ? 0 : 7 * Math.exp(-(t - k - 0.34) * 9) * Math.abs(Math.sin((t - k) * 18))), 1.6, mz(0, r1, p)); }).join('');
    const pasa = `<clipPath id="bajo"><rect x="-10" y="664" width="740" height="700"/></clipPath><g clip-path="url(#bajo)">${bs}</g>`;
    return cam(rect(-20, -20, 760, 1320, '#0A0C1A') + `<clipPath id="ran"><rect x="70" y="230" width="580" height="270" rx="26"/></clipPath><g clip-path="url(#ran)">${pared}${elipse(360, 380, 420, 300, 'url(#gFarol)')}${g(360 + lado * 22, 385, 2.7 + cerca * 0.35, cara, lado * 2)}</g><rect x="70" y="230" width="580" height="270" rx="26" fill="none" stroke="url(#gMetal)" stroke-width="26"/>` + rect(60, 905, 600, 26, K.metal, lin) + pasa + [110, 235, 360, 485, 610].map(rueda).join('') + rect(-20, 652, 760, 24, K.metalOsc, lin), mz(1.07, 1, sv(t, 6.08, 7)) + cerca * 0.06, 360, 420, 0, Math.sin(t * 38) * (t < 9.4 ? 0.9 : 0));
  } },
  // 6. Detalle: la mano llega, tantea a los lados y cierra los dedos sobre nada.
  { ini: 10.0, fin: 11.36, svg: (t) => {
    const llega = golpe(t, 10.0, 0.34), busca = Math.sin((t - 10.2) * 9) * sv(t, 10.25, 10.45), nada = sv(t, 10.98, 11.2), y = mz(1000, 560, llega) + nada * 34 + temblor(t, 2 + nada * 2);
    const m = heroe.antebrazo({ lado: -1, codo: [26, 190, 40], muneca: [busca * 11, 0, 0], dir: [busca * 0.1, -1, -0.1], pulgar: [-1, -0.1, 0.1], cierre: 0.04 + 0.12 * Math.abs(Math.sin(t * 13)) + nada * 0.5, abre: 1 - nada * 0.6, dedos: 1.45 });
    return cam(rect(-40, -40, 800, 1360, K.metal) + rect(-40, -40, 800, 160, K.metalOsc) + txt('BILLETES', 360, 210, 66, K.blanco, 'text-anchor="middle" letter-spacing="5"') + `<rect x="50" y="260" width="620" height="270" rx="34" fill="url(#gMetal)" ${lin}/><rect x="105" y="320" width="510" height="130" rx="22" fill="#04050B" stroke="${K.tinta}" stroke-width="8"/>` + elipse(360, 390, 330, 150, 'url(#gPant)', 'opacity=".5"') + `<clipPath id="ranM"><rect x="-40" y="326" width="800" height="1000"/></clipPath><g clip-path="url(#ranM)">${g(360, y, 4.6, m)}</g><linearGradient id="gRan" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#04050B"/><stop offset="1" stop-color="#04050B" stop-opacity="0"/></linearGradient><rect x="110" y="325" width="500" height="100" fill="url(#gRan)"/>`, mz(1, 1.1, sv(t, 10, 11.36)), 360, 400, busca * -5, 0, busca * 0.4);
  } },
  // 7. Lo comprende: el descuento aparece reflejado en los lentes.
  { ini: 11.36, fin: 13.78, svg: (t) => {
    const ve = t > 12.5, golpea = golpe(t, 12.5, 0.3), c = { cabecea: mz(12, -2, sv(t, 11.5, 12.3)), gira: mz(9, 0, sv(t, 11.5, 12.3)), my: mz(1, -0.1, sv(t, 11.6, 12.2)), ojo: mz(1, 1.3, golpea) * parpadea(t, 11.95), ceja: mz(0.4, 1, sv(t, 12.4, 13)), boca: ['seria', 'abierta', ida(t, 13.0, 13.2, 13.5, 13.8) * 0.45], sudor: sv(t, 11.4, 13.7), luz: ve ? 1.3 : 1, reflejo: ve ? (t > 12.98 ? '-$100' : '$380') : '' };
    return cam(borroso(pared) + elipse(360, 1120, 700, 620, 'url(#gPant)') + g(360, 960 + Math.sin(t * 4) * 3, 1.35, busto(K.ambar, K.ambarOsc)) + g(360, 940, 3.75, cuello(1)) + g(360, 500, 3.6, heroe.cabeza(c), mz(-3, 2, sv(t, 11.4, 13.6))), mz(1, 1.13, sv(t, 11.36, 13.8)) + 0.03 * ida(t, 12.98, 13.04, 13.06, 13.3), 360, 480);
  } },
  // 8. Desesperación: golpea la máquina con la mirada, se lleva las manos a la cabeza y se encoge.
  { ini: 13.78, fin: 15.98, svg: (t) => {
    const sube = sv(t, 14.3, 14.78), hunde = sv(t, 14.7, 15.2), sac = sv(t, 15.46, 15.56) * (1 - sv(t, 15.7, 15.98)), niega = Math.sin((t - 14.7) * 9) * hunde;
    const p = heroe.dibuja({ guinada: mz(-48, -18, sube), incl: mz(2, 9, hunde) + temblor(t, 0.5), torsion: niega * 4, brazos: [-1, 1].map((l) => { const b = mezclar(caido(l), alaCabeza(l), sube), arco = Math.sin(sube * Math.PI); b.meta = [b.meta[0] + l * 95 * arco, b.meta[1], b.meta[2] + 95 * arco]; return b; }), piernas: [{ flex: mz(3, 22, hunde), dobla: mz(5, 40, hunde), abd: 8 }, { flex: mz(1, 12, hunde), dobla: mz(4, 34, hunde), abd: 9 }], cabeza: { gira: niega * 9, cabecea: mz(-4, 10, hunde), mx: -0.4, my: mz(-0.4, 0.2, hunde), ojo: mz(1.1, 1.3, sube) * parpadea(t, 14.36, 15.3), ceja: 1, boca: ['seria', 'dientes', sv(t, 14.5, 14.8)], sudor: sv(t, 14, 15.8) } });
    return cam(pared + farol(470, -60, 330, 1000) + calle(880) + elipse(190, 420, 280, 300, 'url(#gPant)', `opacity="${sac > 0.1 && Math.sin(t * 70) > 0 ? 0.35 : 1}"`) + g(170 + temblor(t, 6 * sac), 190, 0.96, cajero()) + sombra(530, 906, 150) + g(530, 905, 0.95, p), mz(1.02, 1.12, sv(t, 13.8, 15.9)), 480, 480);
  } },
  // 9. Se marcha furioso hacia cámara; detrás, el ladrón asoma y lo sigue con la mirada.
  { ini: 15.98, fin: 17.6, svg: (t) => {
    const u = lim((t - 15.98) / 1.62), fase = (t - 15.98) * 1.25 + 0.05, asoma = sv(t, 16.5, 17.0), e = mz(0.82, 1.42, u * u * 0.6 + u * 0.4), y = mz(1010, 1330, u * u * 0.6 + u * 0.4), x = mz(500, 530, u);
    const p = heroe.dibuja({ ...caminar(fase, { guinada: 20, enojo: 1 }), cabeza: { gira: -8 + Math.sin(t * 6) * 3, cabecea: 8, my: 0.05, ojo: 0.85 * parpadea(t, 16.7), parpado: 0.6, ceja: -1, boca: ['seria', 'dientes', sv(t, 16.7, 17)], luz: 0.3 } });
    const l = ladron.dibuja({ guinada: 32, incl: 4, ladeo: mz(-4, 5, asoma), cabeza: malo(sv(t, 17, 17.4), { gira: mz(-10, 22, asoma), mx: 0.8 }) });
    return cam(calle(740) + farol(200, 250, 230, 560) + sombra(mz(-90, 92, asoma), 822, 66) + borroso(elipse(250, 520, 210, 210, 'url(#gPant)') + g(290, 440, 0.5, cajero()), 'd2') + g(mz(-90, 92, asoma), 822, 0.62, l) + sombra(x, y - 8, 150 * e) + g(x, y, e, p), 1, 360, 560, Math.sin(fase * 12.566) * 3, Math.abs(Math.sin(fase * 6.283)) * -4);
  } },
  // 10. Sobre el hombro: él se aleja, el ladrón avanza y al final nos mira.
  { ini: 17.6, fin: DURA + 0.01, svg: (t) => {
    const u = lim((t - 17.6) / 2.0), fase = (t - 17.6) * 1.15, avanza = sv(t, 18.3, 19.5), vuelve = sv(t, 19.34, 19.72), brilla = sv(t, 18.4, 18.8) * (0.65 + 0.35 * Math.sin(t * 9)), x = mz(610, 800, u);
    const p = heroe.dibuja({ ...caminar(fase, { guinada: 122, enojo: 1 }), cabeza: { cabecea: 12 } });
    const l = ladron.dibuja({ guinada: 158 - vuelve * 22, incl: 4, torsion: -vuelve * 16, brazos: [{ flex: 8, dobla: 30 }, { flex: 8 + avanza * 14, dobla: 30 + avanza * 30 }], cabeza: malo(sv(t, 19.7, 20), { gira: -vuelve * 62, cabecea: 5, mx: 0.7 }) });
    return cam(calle(760) + farol(446, 200, 230, 640) + elipse(446, 560, 230, 230, 'url(#gPant)') + g(446, 390, 0.52, cajero({ vacia: brilla.toFixed(2) })) + sombra(x, 772, 50) + g(x, 774, mz(0.4, 0.34, u), p), mz(1, 1.16, avanza) + (t - 17.6) * 0.02, 446, 640) + g(mz(60, 165, avanza), 2150 + Math.abs(Math.sin(avanza * 9.4)) * -14 + Math.sin(t * 3) * 4, 2.25 + Math.max(0, t - 19.3) * 0.12, l);
  } },
];
// Subtítulos por palabra: [inicio, palabra]; cada grupo es una línea de lectura.
const V = (o, s) => s.split('|').map((q) => q.trim().split(' ').map((w) => { const [p, k] = w.split('@'); return [o + Number(k), p]; }));
export const VOZ = [...V(0, 'El@0 cajero@.18 te@.58 descontó@.7|el@1.16 dinero@1.24|pero@1.68 nunca@1.84 te@2.14 dio@2.38|los@2.5 billetes@2.64|Si@3.36 te@3.52 vas@3.66|en@3.82 ese@3.96 momento@4.1|otro@4.62 puede@4.82|llevárselos@5.12'), ...V(6.1, 'Escuchaste@.1 cómo@.74|la@1.04 máquina@1.2 contaba@1.56|tus@2.04 billetes@2.18|uno@2.62 por@2.98 uno@3.18|La@3.94 ranura@4.14|no@4.46 soltó@4.74 nada@5.02|y@5.3 aun@5.84 así@5.98|tu@6.28 saldo@6.44 ya@6.8 bajó@6.96'), ...V(13.8, 'Casi@.1 todos@.36 piensan@.58|que@1.04 el@1.16 cajero@1.26|se@1.56 dañó@1.7|y@2.08 se@2.26 marchan@2.36|enojados@2.74|Esa@3.84 reacción@4.1|es@4.46 justo@4.66|la@4.92 que@5.16 espera@5.28|un@5.58 ladrón@5.76'), ...V(0, 'A@20.3 veces@20.48 alguien@20.68|tapó@21.1 la@21.5 ranura@21.6 con@21.98|una@22.18 pieza@22.32 de@22.7|plástico@22.76|Tus@23.82 billetes@23.98 sí@24.38|salieron@24.58 pero@24.98|chocaron@25.18 contra@25.62|esa@25.92 tapa@26.1|Tú@26.97 te@27.13 vas@27.27 a@27.39|reclamar@27.47 a@27.89 otro@27.95|lado@28.11 y@28.35 dejas@28.57 todo@28.87|solo@29.11|Entonces@29.81 el@30.19 ladrón@30.51|vuelve@30.79 y@31.21 arranca@31.31|la@31.65 tapa@31.73 con@31.97 todo@32.21|tu@32.45 dinero@32.61|Por@33.93 eso@34.11 lo@34.31 primero@34.45|es@34.77 quedarte@35.07 frente@35.47|al@35.75 cajero@35.97|No@36.69 repitas@36.91 el@37.35|retiro@37.51 porque@37.91|podrías@38.11 dejar@38.59|atrapados@38.89 todavía@39.47|más@39.81 billetes@40.21|Mira@41.3 la@41.58 ranura@41.74 sin@42.08|forzarla@42.24 y@42.88 busca@43.26|algo@43.5 pegado@43.82 o@44.38|flojo@44.52|Rechaza@45.56 la@46.12 ayuda@46.26|del@46.5 desconocido@46.68|que@47.32 aparece@47.44 justo@47.8|a@48.24 tiempo@48.4|Llama@49.2 desde@49.62 ahí@49.76|mismo@50 al@50.26 número@50.46|que@50.72 está@50.88 detrás@51.06 de@51.46|tu@51.58 tarjeta@51.66|Pide@52.62 que@52.96 te@53.08 den@53.2|un@53.38 número@53.64 de@53.9|reporte@54.06 y@54.62 anótalo@54.74|Otras@55.73 veces@56.07 no@56.27 hay@56.53|ningún@56.63 ladrón@56.89 y@57.37 la@57.69|máquina@57.79|simplemente@58.07 falló@58.53|por@59.11 dentro@59.27|Esos@60.09 billetes@60.45|suelen@60.85 caer@61.13 en@61.53 una@61.69|caja@61.83 interna@62.15 de@62.63|rechazo@62.73|El@63.73 cajero@63.91 también@64.25|guarda@64.47 un@64.89 registro@64.97|interno@65.39 que@65.81 casi@65.95|nadie@66.27 sabe@66.61 pedir@66.87|Ahí@67.99 debería@68.21 quedar@68.59|anotado@68.77 si@69.27 entregó@69.43|los@69.79 billetes@69.93 o@70.45 los@70.69|recogió@70.83|Luego@71.83 alguien@72.15|cuenta@72.57 el@72.95 efectivo@73.03|que@73.57 quedó@73.69 dentro@73.99|del@74.33 cajero@74.59|Si@75.51 no@75.77 te@75.91 entregó@76.01|cien@76.39 entonces@77.07 ahí@77.33|deberían@77.67 sobrar@78.11|cien@78.45|A@79.57 veces@79.77 el@79.95 error@80.15|se@80.33 corrige@80.49 solo@80.85 y@81.21|el@81.47 dinero@81.55 regresa@81.79|en@82.23 días@82.33|Pero@83.11 si@83.39 no@83.53 vuelve@83.67|te@84.05 toca@84.11 reclamar@84.35|por@84.81 escrito@84.93|En@85.77 México@85.99 la@86.45 ley@86.51|te@86.73 da@86.85 noventa@86.99 días@87.47|para@87.89 pedir@88.17 la@88.41|aclaración@88.61|En@89.57 Estados@89.67 Unidos@89.89|son@90.27 sesenta@90.53 desde@91.01|tu@91.37 estado@91.55 de@91.79|cuenta@91.95|No@92.73 escribas@92.97|solamente@93.43 que@93.81 el@94.21|cajero@94.31 se@94.67 quedó@94.79|con@95.05 tu@95.19 dinero@95.29|Pide@96.21 el@96.59 registro@96.67|de@97.13 esa@97.23 operación@97.39 y@97.95|el@98.17 conteo@98.27 de@98.69|efectivo@98.77 de@99.25 la@99.35|máquina@99.45|Agrega@100.4 la@100.88 hora@100.98|exacta@101.16|y@101.94 el@102.12 monto@102.26 y@102.64|la@102.74 dirección@102.82 del@103.24|cajero@103.4|Una@104.22 foto@104.46 de@104.74 la@104.88|pantalla@104.94 ayuda@105.32|mucho@105.68 más@106.16 que@106.48 tu@106.66|enojo@106.78|Mándaselo@107.6|a@108.36 tu@108.48 mamá@108.58 o@109.14|a@109.34 quien@109.44 cobra@109.6 su@109.98|pensión@110.14 en@110.54 cajero@110.64|Que@111.78 sepa@111.88 quedarse@112.18|ahí@112.6 antes@112.84 de@113.24 que@113.42|le@113.5 pase@113.58')];
function subtitulo(t) {
  const i = VOZ.findLastIndex((q) => q[0][0] <= t + 0.04); if (i < 0) return '';
  const q = VOZ[i], corte = PLANOS.find((p) => q.at(-1)[0] < p.fin), a = lim((t + 0.04 - q[0][0]) / 0.12); if (t > (VOZ[i + 1]?.[0][0] ?? 999) || t > q.at(-1)[0] + 1.1 || (corte && t >= corte.fin)) return '';
  const k = q.findLastIndex((w) => w[0] <= t + 0.04);
  return `<g transform="translate(360 1010) scale(${(0.9 + 0.1 * a).toFixed(3)})">${txt(q.map(([, w], j) => `<tspan fill="${j === k ? K.lima : K.blanco}">${w.toUpperCase()}</tspan>`).join(' '), 0, 0, 54, K.blanco, 'text-anchor="middle" stroke="#05060D" stroke-width="11" stroke-linejoin="round" paint-order="stroke"')}</g>`;
}
/** Envuelve un plano con fondo, viñeta, franja y subtítulo. */
export const marco = (dentro, t) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1280" width="720" height="1280">${DEFS}<rect width="720" height="1280" fill="${K.noche}"/>${dentro}${vin}<rect y="820" width="720" height="460" fill="url(#gPie)"/>${subtitulo(t)}</svg>`;
export const cuadro = (t) => marco((PLANOS.find((p) => t < p.fin) || PLANOS.at(-1)).svg(t), t);
export { mz, lim, sv, golpe, ida, parpadea, temblor, elipse, rect, lin, farol, sombra, calle, edificios, pared, cam, borroso, caido, malo, busto, cuello, heroe, ladron };
