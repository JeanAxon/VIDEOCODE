// Muestra «Siluetas»: atardecer plano, figuras en tinta sin contorno y el sonido dibujado como anillos que viajan.
import { cam, g, mz, sv, golpe, temblor, calido, actor, txt, centro, fondoFijo, alaCabeza, caido, llevar } from '@libreria/personajes2d/index.js';
import { nube } from '@libreria/escenarios2d/index.js';
import { ella, perro, destello, rayo, conteo, segundoContado, brazoCorrea, RELAMPAGO, TRUENO } from '../../comun/tormenta.js';

const TINTA = '#1C1036', CREMA = '#FFF1D0', ORO = '#FFD23F', NUBE = { nube: '#5A2F6E', nubeS: '#3A1D54' };
const PLANA = '<defs><filter id="tintaPlana" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix values="0 0 0 0 .11  0 0 0 0 .063  0 0 0 0 .212  0 0 0 1 0"/></filter></defs>';
/** Figura en silueta con los pies en (x, y). */
const figura = (nombre, quien, pose, x, y, e) => actor(nombre, `<g filter="url(#tintaPlana)">${g(x, y, e, quien.dibuja(pose))}</g>`);
const cielo = (h) => fondoFijo({ hora: 'atardecer', clima: 'despejado', suelo: { tipo: 'pasto', color: '#8A4A6A' }, montanas: { capas: 2, nieve: false, color: '#8A4A86' }, camara: { alto: 1.5, horizonte: h, foco: 1000 }, cielo: { nubes: 0, sol: false, semilla: 4 }, cosas: [] });
const loma = (d) => `<path d="${d}V1500H-60Z" fill="${TINTA}"/>`;
const LOMA_CERCA = 'M-60 880Q360 820 800 890';
/** Copa y tronco en tinta, pie en (x, y). */
const arbol = (x, y, e) => g(x, y, e, `<path d="M-20 0C-12 -90 -14 -160 -10 -240H12C14 -160 16 -90 26 0Z" fill="${TINTA}"/><path d="M0 -200L-70 -300M4 -190L74 -292" stroke="${TINTA}" stroke-width="14"/>` + [[-95, -290, 66], [96, -292, 68], [0, -300, 80], [-66, -382, 74], [72, -386, 72], [2, -440, 78]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${TINTA}"/>`).join(''));
function tormentaLejos(x, y, e, tb) {
  const f = destello(tb); let d = '';
  for (let i = 0; i < 16; i += 1) { const a = ((i * 37) % 200) - 100, b = (i * 53 + tb * 150) % 150; d += `M${(a - b * 0.2).toFixed(1)} ${(20 + b).toFixed(1)}l-7 30`; }
  return g(x, y, e, `<path d="${d}" stroke="#FFD9C0" stroke-width="3" opacity=".4" stroke-linecap="round"/>` + (f > 0.02 ? calido(0, 90, 420, f.toFixed(3)) : '') + nube(0, 20, 330, 5, NUBE) + nube(-60, -14, 220, 9, NUBE));
}
/** Frente de sonido: un anillo que avanza sin parar y deja una huella por segundo. */
function anillos(tb, x, y, paso, w = 9) {
  const u = tb - RELAMPAGO; if (u <= 0) return '';
  const uno = (r, o, a) => `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="${CREMA}" stroke-width="${a}" opacity="${o}"/>`;
  let s = ''; for (let i = 1; i <= Math.min(6, Math.floor(u)); i += 1) s += uno(i * paso, 0.34, w * 0.4);
  return s + actor('sonido', uno(Math.min(6.6, u) * paso, 0.95, w));
}

const RAYO = [585, 640], SUELO = 820, PASO = (RAYO[0] - 292) / 6;
function general(tb) {
  const f = destello(tb), n = segundoContado(tb); let marcas = '';
  for (let i = 1; i <= n; i += 1) marcas += txt(i, RAYO[0] - i * PASO, 800, 40, i === n ? ORO : CREMA, centro);
  return PLANA + cielo(660) + anillos(tb, ...RAYO, PASO) + tormentaLejos(570, 330, 0.95, tb) + (f > 0.02 ? `<g opacity="${Math.min(1, f * 1.3).toFixed(3)}">${actor('rayo', rayo(575, 360, ...RAYO, 15, { halo: '#FFE9A8' }))}</g>` : '')
    + loma(`M-60 ${SUELO - 4}C90 ${SUELO - 26} 210 ${SUELO} 330 ${SUELO + 60}S620 ${SUELO + 88} 800 ${SUELO + 50}`) + arbol(80, SUELO - 6, 1.3)
    + figura('ella', ella, { guinada: 80, brazos: [{}, brazoCorrea(228, 195)], cabeza: { cabecea: -6 } }, 178, SUELO - 6, 0.27) + figura('perro', perro, { guinada: 78, sentado: 1, cola: Math.sin(tb * 7) * 0.5, cabeza: { cabecea: -8 } }, 252, SUELO + 10, 0.27) + marcas;
}
const numero = (tb) => conteo(tb, 335, 170, 200, { color: CREMA, borde: TINTA });

export const PLANOS = {
  beat_01: [
    // Todo el paisaje: ellos a un lado, el rayo al otro.
    { en: 'inicio', svg: (t, v) => general(v.tBeat) + numero(v.tBeat) },
    // De espaldas: el sonido viene hacia ellos y hacia nosotros.
    { en: 'árbol', svg: (t, v) => PLANA + cielo(640) + anillos(v.tBeat, 400, 640, 70, 11) + tormentaLejos(400, 480, 0.7, v.tBeat) + loma(LOMA_CERCA) + arbol(-40, 910, 2.6)
      + figura('ella', ella, { guinada: 172, brazos: [brazoCorrea(430, 150, 80, [-96, 10, 20]), {}], cabeza: { gira: -14 } }, 225, 900, 0.62)
      + figura('perro', perro, { guinada: 165, sentado: 1, cola: Math.sin(t * 7) * 0.7, cabeza: { gira: 10 } }, 565, 910, 0.62) + conteo(v.tBeat, 590, 190, 210, { color: CREMA, borde: TINTA }) },
    // Otra vez el paisaje: el anillo ya va por la mitad.
    { en: 'segundos', svg: (t, v) => cam(general(v.tBeat), mz(1, 1.12, sv(t, 0, 1.2)), 200, 700) + numero(v.tBeat) },
    // La onda los alcanza.
    { en: 'suene', svg: (t, v) => {
      const T = TRUENO - (v.tBeat - t), s = Math.min(1, golpe(t, T, 0.22)), salto = Math.sin(Math.min(1, Math.max(0, (t - T) / 0.34)) * Math.PI) * 30, k = s * (1 - sv(t, T + 0.1, T + 0.8)), r = 1000 + (t - T) * 300;
      const onda = [0, 90, 180].map((d, i) => `<circle cx="1330" cy="560" r="${(r - d).toFixed(1)}" fill="none" stroke="${CREMA}" stroke-width="${26 - i * 8}" opacity="${0.95 - i * 0.28}"/>`).join('');
      return cam(PLANA + cielo(660) + actor('sonido', onda) + loma(LOMA_CERCA) + arbol(-50, 900, 2.7)
        + figura('ella', ella, { guinada: 62 - 54 * s, incl: -3 * s, brazos: s > 0 ? [-1, 1].map((l) => llevar(l, caido(l), alaCabeza(l), s)) : [caido(-1), brazoCorrea(278, 195)], cabeza: { boca: 'abierta' } }, 300 - 14 * s, 888 - salto, 0.68)
        + (s > 0 ? `<path d="M560 740Q500 850 430 868T340 880" fill="none" stroke="${TINTA}" stroke-width="7"/>` : '') + figura('perro', perro, { guinada: 74, sentado: 1 - s, cola: -0.6, cabeza: { cabecea: -14 * s } }, 520 - 20 * s, 892 - salto * 1.3, 0.68), 1.02 + 0.05 * k, 360, 700, temblor(t, 11 * k), temblor(t + 3, 9 * k))
        + conteo(v.tBeat, 570, 200, 290, { color: v.tBeat >= TRUENO - 0.03 ? ORO : CREMA, borde: TINTA });
    } },
  ],
};
