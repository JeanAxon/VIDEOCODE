// Muestra «De cerca»: noche de lluvia, colores vivos con contorno, y la reacción de ella y su perro.
import { cam, g, mz, sv, golpe, parpadea, temblor, actor, cuerpo, primerPlano, borroso, brillo, fondoFijo, alaCabeza, caido, llevar } from '@libreria/personajes2d/index.js';
import { ambiente, camara, clima } from '@libreria/escenarios2d/index.js';
import { ella, perro, destello, rayo, conteo, brazoCorrea, RELAMPAGO, TRUENO } from '../../comun/tormenta.js';

const CAM = { alto: 1.25, horizonte: 660, foco: 1250 };
const lugar = (hora) => fondoFijo({ hora, clima: 'nublado', suelo: { tipo: 'pasto', color: '#4F9468' }, montanas: { capas: 2, nieve: false }, camara: CAM, cielo: { semilla: 3, nubes: 0.8 }, cosas: [
  { tipo: 'casa', x: 5.4, z: 42, ancho: 7, color: '#E3B98A', colorTecho: '#7A4A5E', chimenea: true }, { tipo: 'arbol', especie: 'pino', x: 8.6, z: 24, alto: 520 }, { tipo: 'arbol', especie: 'pino', x: 0.6, z: 34, alto: 560 },
  { tipo: 'arbol', x: -0.85, z: 5.3, alto: 560, semilla: 2 }, { tipo: 'flores', x: 0.95, z: 5.6 }] });
const LLUVIA = ambiente('noche', 'lluvia'), C = camara(CAM);
const lluvia = (t) => clima(LLUVIA, C, t);
/** Noche que el relámpago aclara un instante. */
const paisaje = (tb) => { const f = destello(tb); return lugar('noche') + (f > 0.01 ? `<g opacity="${(f * 0.85).toFixed(3)}">${lugar('dia')}</g>` : ''); };

/** Se le cayó la correa del susto. */
const correaSuelta = ['#0B0D18', '#F2552C'].map((c, i) => `<path d="M505 880Q470 985 415 1000T330 1010" fill="none" stroke="${c}" stroke-width="${i ? 5 : 11}" stroke-linecap="round"/>`).join('');

export const PLANOS = {
  beat_01: [
    // Los dos bajo el árbol; el rayo cae lejos, detrás de los cerros.
    { en: 'inicio', svg: (t, v) => {
      const f = destello(v.tBeat), ve = sv(t, RELAMPAGO, RELAMPAGO + 0.35);
      return paisaje(v.tBeat) + (f > 0.02 ? `<g opacity="${Math.min(1, f * 1.3).toFixed(3)}">${brillo(610, 380, 330, 0.9)}${actor('rayo', rayo(622, 80, 668, 505, 15))}</g>` : '')
        + actor('ella', cuerpo(ella, { guinada: 24 + 14 * ve, brazos: [{}, brazoCorrea(228, 152)], cabeza: { gira: 26 * ve, cabecea: -8 * ve, ojo: mz(1, 1.25, ve) * parpadea(t, 1.5), ceja: 0.7 * ve, boca: ['calma', 'abierta', ve * 0.6] } }, { x: 250, y: 990, e: 0.62, t }))
        + actor('perro', cuerpo(perro, { guinada: 48, sentado: 1, cola: Math.sin(t * 7) * 0.5, cabeza: { gira: 10, cabecea: -10 * ve, ojo: parpadea(t, 1.1) } }, { x: 455, y: 1000, e: 0.62 }))
        + lluvia(t) + conteo(v.tBeat, 590, 250, 230);
    } },
    // El perro ladea la cabeza y mira hacia donde cayó.
    { en: 'árbol', svg: (t, v) => borroso(lugar('noche'), 6) + borroso(cuerpo(ella, { guinada: 20, brazos: [{}, brazoCorrea(62, 42, 20)] }, { x: 120, y: 1265, e: 2.2, sombra: false }), 2)
      + actor('perro', g(420, 1215, 2.15, perro.dibuja({ guinada: 26, sentado: 1, cola: Math.sin(t * 8) * 0.7, cabeza: { gira: mz(-8, 22, sv(t, 0.2, 0.6)), cabecea: mz(4, -12, sv(t, 0.2, 0.6)), ojo: parpadea(t, 0.9), boca: 0 } })))
      + lluvia(v.tBeat) + conteo(v.tBeat, 590, 190, 230) },
    // Ella cuenta con quien mira.
    { en: 'Cuenta', svg: (t, v) => {
      const n = v.tBeat - RELAMPAGO, dice = Math.max(0, Math.sin((n % 1) * Math.PI)) ** 2;
      return borroso(lugar('noche'), 14) + primerPlano(ella, { gira: -10, cabecea: -2, mx: 0.05, ojo: parpadea(t, 1.0) * 1.05, ceja: 0.5, boca: ['calma', 'abierta', dice * 0.6] }, { x: 262, y: 510, e: 2.4, giro: mz(-3, 1, v.p), nombre: 'ella' }) + lluvia(v.tBeat) + conteo(v.tBeat, 605, 190, 250);
    } },
    // Llega el trueno: el susto de los dos.
    { en: 'suene', svg: (t, v) => {
      const T = TRUENO - (v.tBeat - t), s = golpe(t, T, 0.22), u = Math.min(1, s), salto = Math.sin(Math.min(1, Math.max(0, (t - T) / 0.34)) * Math.PI) * 26, k = s * (1 - sv(t, T + 0.1, T + 0.8)), ya = v.tBeat >= TRUENO - 0.03;
      return cam(paisaje(0) + actor('ella', cuerpo(ella, { guinada: mz(20, 4, s), incl: 4 * s, brazos: u > 0 ? [-1, 1].map((l) => llevar(l, caido(l), alaCabeza(l), u)) : [caido(-1), brazoCorrea(285, 165)], cabeza: { cabecea: 6 * s, ojo: mz(1, 1.4, s), ceja: 1, boca: ['seria', 'dientes', u] } }, { x: 265, y: 990 - salto, e: 0.8, t }))
        + (u > 0 ? correaSuelta : '') + actor('perro', cuerpo(perro, { guinada: mz(48, -40, u), sentado: 1 - u, cola: -0.8, cabeza: { ojo: mz(1, 1.35, s), cabecea: 10 * s } }, { x: 520, y: 1000 - salto * 1.5, e: 0.74 })), 1.02 + 0.05 * k, 360, 700, temblor(t, 11 * k), temblor(t + 3, 9 * k))
        + lluvia(v.tBeat) + conteo(v.tBeat, 560, 260, 330, ya ? { color: '#F2552C', borde: '#FFFFFF' } : {});
    } },
  ],
};
