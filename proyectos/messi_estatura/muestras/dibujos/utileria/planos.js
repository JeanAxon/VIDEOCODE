// Gancho en dibujos animados: todo se cuenta comparando estaturas. Un corte por idea; `t` = segundos desde el corte.
import { crear, cam, sv, golpe, mz, parpadea, actor, cuerpo, primerPlano, fondoFijo, borroso, silueta, g, rect, elipse, txt, centro, caido, cruzados, K } from '@libreria/personajes2d/index.js';

const equipo = { ropa: '#F2552C', ropaOsc: '#B8391A', puno: '#F7F5EF', pantalon: '#F7F5EF', pantalonOsc: '#C9CBD8' };
const morena = { piel: '#C98A5E', pielOsc: '#97603C', pielMed: '#BD7E53', pielLuz: '#D99C70' };
const hijo = crear({ base: 'nino', nombre: 'hijo', colores: { ...equipo } });
const alto = crear({ base: 'nino', nombre: 'alto', tronco: 0.84, piernas: 0.84, brazos: 0.84, peinado: 'rizado', colores: { ...equipo, ...morena, pelo: '#1F1512', peloLuz: '#5A3B30' } });
const medio = crear({ base: 'nino', nombre: 'medio', tronco: 0.8, piernas: 0.78, brazos: 0.78, colores: { ...equipo, pelo: '#D9A441', peloLuz: '#F5D07A' } });
const otro = crear({ base: 'nino', nombre: 'otro', tronco: 0.76, piernas: 0.74, brazos: 0.75, colores: { ...equipo, ...morena, pelo: '#2A1A14', peloLuz: '#5A3B30' } });
const papa = crear({ base: 'hombre', nombre: 'papa', lentes: false, bigote: true, colores: { ropa: '#3F7F8C', ropaOsc: '#2A5963', puno: '#357080' } });
const leo = crear({ base: 'nino', nombre: 'leo', colores: { pelo: '#4A2A1A', peloLuz: '#7E4E32', ropa: '#8FD3FF', ropaOsc: '#4F9BD0', puno: '#F7F5EF', pantalon: '#2B3350', pantalonOsc: '#1B2138' } });
const adulto = crear({ base: 'hombre', nombre: 'adulto', lentes: false });

const cancha = (velo) => fondoFijo({ lugar: 'parque', hora: 'dia', suelo: { tipo: 'pasto' }, cosas: [{ tipo: 'arbol', x: -3.4, z: 12 }, { tipo: 'arbol', x: 4.2, z: 13, semilla: 4 }, { tipo: 'arbol', x: 0.6, z: 20, semilla: 8 }] }, velo);
const cuarto = fondoFijo({ lugar: 'dormitorio', hora: 'dia', suelo: { tipo: 'cuarto', pared: '#F0C27A', piso: '#B9794A', ventana: null }, cosas: [] }, 0);
const pelota = (x, y, r) => elipse(x, y + r * 0.95, r * 1.1, r * 0.25, '#0B0D18', 'opacity=".35"') + elipse(x, y, r, r, K.blanco, `stroke="${K.tinta}" stroke-width="5"`) + `<path d="M ${x} ${y - r * 0.42} l ${r * 0.4} ${r * 0.29} l ${-r * 0.15} ${r * 0.47} h ${-r * 0.5} l ${-r * 0.15} ${-r * 0.47} Z" fill="${K.tinta}"/>`;

// Pared de medir: el mismo suelo y la misma escala para el niño, la silueta y la marca.
const SUELO = 1000, CM = 4.35; // píxeles por centímetro
const aY = (cm) => SUELO - cm * CM;
const regla = (x) => rect(x, aY(180), 74, 180 * CM, '#F5E3B8', `rx="8" stroke="${K.tinta}" stroke-width="5"`)
  + Array.from({ length: 35 }, (_, i) => rect(x + 4, aY((i + 1) * 5) - 2, i % 2 ? 40 : 22, 4, K.tinta)).join('');
const deFrente = { guinada: 0, brazos: [caido(-1), caido(1)] };

export const PLANOS = {
  beat_01: [
    // El equipo mira hacia abajo, al hijo.
    { en: 'inicio', svg: (t, v) => {
      const mira = sv(t, 0.1, v.s('bajito'));
      const fila = [[alto, 124, 1.08, 0], [medio, 266, 1.06, 1], [otro, 408, 1.04, 2]].map(([p, x, e, f]) => cuerpo(p, { guinada: 8, brazos: f === 1 ? cruzados : [caido(-1), caido(1)], cabeza: { gira: mz(0, 34, mira), cabecea: 8 * mira, mx: 0.5 * mira, my: 0.3 * mira, ojo: parpadea(t, 0.9 + f * 0.2), boca: 'sonrisa' } }, { x, y: 1000, e, t, fase: f })).join('');
      return cancha(0) + fila + actor('hijo', cuerpo(hijo, { guinada: -10, brazos: [caido(-1), caido(1)], cabeza: { gira: -26, cabecea: -14, mx: -0.5, my: -0.5, ceja: 1, boca: 'seria', ojo: parpadea(t, 1.7) } }, { x: 570, y: 1000, e: 0.84, t, fase: 3 })) + pelota(660, 975, 28);
    } },
    // El papá duda, con su hijo detrás.
    { en: 'crees', svg: (t, v) => {
      const duda = sv(t, v.s('no') - 0.1, v.s('no') + 0.25);
      return borroso(cancha(0.1) + cuerpo(hijo, { ...deFrente, cabeza: { cabecea: 16, ceja: 1, boca: 'seria' } }, { x: 590, y: 900, e: 0.75, t }), 6)
        + primerPlano(papa, { gira: mz(24, 12, duda), cabecea: 4 + 6 * duda, mx: 0.5, my: 0.1 + 0.3 * duda, ceja: 1, ojo: parpadea(t, 0.6), boca: 'seria' }, { x: 280, y: 500, e: 2.6, giro: 2 * duda, nombre: 'papa' });
    } },
    // Leo contra la pared de medir.
    { en: 'Messi', svg: (t) => cam(cuarto + regla(48)
      + actor('leo', cuerpo(leo, { ...deFrente, cabeza: { gira: mz(0, -22, sv(t, 0.2, 0.6)), cabecea: mz(0, -14, sv(t, 0.2, 0.6)), mx: -0.4, my: -0.5, ojo: parpadea(t, 0.25, 1.2), boca: 'calma' } }, { x: 250, y: SUELO, e: 1.02, t })), 1.3, 110, 1000) },
    // Su silueta de adulto crece y se frena en 1,60.
    { en: 'mucho', svg: (t, v) => {
      const crece = sv(t, 0.02, v.s('sesenta') - 0.05), marca = golpe(t, v.s('uno') - 0.05), cifra = golpe(t, v.s('sesenta') - 0.08);
      const y = aY(160);
      return cuarto + regla(48) + silueta(cuerpo(adulto, deFrente, { x: 510, y: SUELO, e: mz(0.68, 0.858, crece), sombra: false }), 0.8)
        + actor('leo', cuerpo(leo, { ...deFrente, cabeza: { gira: 24, cabecea: -14, mx: 0.5, my: -0.5, ceja: 0.6, boca: 'seria' } }, { x: 250, y: SUELO, e: 1.02, t }))
        + rect(48, y - 5, 612 * marca, 10, K.naranja, 'rx="5"')
        + actor('medida', g(390, y - 45, Math.max(0.01, cifra), txt('1,60 m', 0, 0, 120, K.blanco, `${centro} stroke="${K.tinta}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"`)));
    } },
  ],
};
