// Planos de la prueba: un corte por palabra. La acción de cada plano usa `t` (segundos desde el corte) y `v.s('palabra')`.
import {
  crear, caminar, mezclar, cam, g, mz, sv, ida, golpe, parpadea, temblor, actor, cuerpo, primerPlano, calleNoche, pared, farol, brillo, borroso,
  cajero, cajeroDePie, panelRanura, enRanura, billete, celular, rect, txt, centro, K, caido, alaCabeza, llevar, amenaza, sostiene, fondoFijo,
} from '@libreria/personajes2d/index.js';

const senor = crear({ base: 'hombre', nombre: 'senor' });
const ladron = crear({ base: 'encapuchado', nombre: 'ladron' });
const mama = crear({ base: 'abuela', nombre: 'mama' });

// La sala sin lámpara colgante: quedaba a la altura de las cabezas.
const sala = (velo) => fondoFijo({ lugar: 'sala', hora: 'noche', cosas: [{ tipo: 'sofa', x: 0.6, z: 4.2 }, { tipo: 'cuadro', x: -0.45, z: 4.55, alto: 190 }, { tipo: 'estante', x: -1.35, z: 4.45 }, { tipo: 'lampara', x: -0.7, z: 4.4 }] }, velo);

export const PLANOS = {
  beat_01: [
    // Retira su tarjeta y levanta la vista cuando la pantalla descuenta.
    { en: 'inicio', svg: (t, v) => {
      const baja = sv(t, v.s('descontó'), v.s('descontó') + 0.3), pide = sv(t, 0.1, 0.6);
      const pose = { guinada: -68, incl: 4 + 3 * pide, brazos: [mezclar(caido(-1), { meta: [-140, -78, 40], mundo: true, polo: [-0.2, 0.9, -0.6], mano: { dir: [-1, 0.2, 0.1], pulgar: [0, -1, 0.2], cierre: 0.7, senala: 1 } }, pide), {}],
        cabeza: { gira: 14, cabecea: mz(14, -10, baja), mx: -0.4, my: mz(0.5, -0.6, baja), ojo: mz(1, 1.3, baja) * parpadea(t, 0.5), ceja: baja * 0.8, boca: ['calma', 'abierta', baja * 0.7] } };
      return calleNoche(860) + farol(420, -40, 300, 1080) + brillo(250, 430, 300) + actor('cajero', cajeroDePie(212, 1000, 1.06, { saldo: baja > 0.5 ? '$380' : '$480', aviso: baja > 0.5 ? '-$100' : '' })) + actor('senor', cuerpo(senor, pose, { x: 520, y: 1016, e: 1.0, t }));
    } },
    // Lo comprende: el descuento se refleja en los lentes.
    { en: 'cien', svg: (t) => borroso(pared, 14) + brillo(360, 1100, 640) + primerPlano(senor, { cabecea: mz(8, -2, sv(t, 0, 0.4)), my: -0.1, ojo: mz(1, 1.3, golpe(t, 0.1)) * parpadea(t, 0.9), ceja: 1, boca: ['seria', 'abierta', ida(t, 0.3, 0.5, 0.9, 1.1) * 0.5], sudor: 1, luz: 1.2, reflejo: '-$100' }, { y: 470, e: 3.3, giro: mz(-3, 2, sv(t, 0, 1.4)), nombre: 'descuento' }) },
    // La mano tantea dentro de la ranura y no encuentra nada.
    { en: 'ranura', svg: (t, v) => {
      const llega = golpe(t, 0.02, 0.34), nada = sv(t, v.s('solo'), v.s('solo') + 0.3), busca = Math.sin(t * 8) * sv(t, 0.3, 0.5) * (1 - nada);
      const mano = senor.antebrazo({ lado: -1, codo: [40, 200, 40], muneca: [0, 0, 0], dir: [busca * 0.12, -1, -0.1], pulgar: [-1, -0.1, 0.1], cierre: 0.06 + 0.1 * Math.abs(Math.sin(t * 12)) + nada * 0.2, abre: 1 - nada * 0.4, dedos: 1.3 });
      return panelRanura(brillo(360, 390, 330, 0.5) + enRanura(g(360 + busca * 60, mz(1100, 640, llega) + nada * 26 + temblor(t, 2), 4.2, mano)), { nombre: 'cajero' });
    } },
    { en: 'Respira', svg: (t) => {
      const sube = 1 - sv(t, 0.5, 1.1);
      return calleNoche(840) + farol(470, -60, 300, 1000) + cajeroDePie(150, 960, 0.94, { saldo: '$380' }) + actor('senor', cuerpo(senor, { guinada: -14, incl: 5 * sube, brazos: [-1, 1].map((l) => llevar(l, caido(l), alaCabeza(l), sube)), piernas: [{ flex: 4, abd: 6 }, { abd: 7 }], cabeza: { cabecea: 6 * sube, ojo: parpadea(t, 0.45, 1.6), ceja: mz(0.2, 1, sube), boca: ['seria', 'dientes', sube], sudor: sube } }, { x: 510, y: 1010, e: 1.02, t }));
    } },
  ],
  // beat_02 no está aquí: lo dibuja el director de Laboratorio 2D con sus objetos.
  beat_03: [
    // Sobre el hombro del ladrón, que lo mira irse.
    { en: 'inicio', svg: (t) => calleNoche(780) + farol(470, 170, 240, 640) + brillo(440, 560, 230) + cajeroDePie(440, 800, 0.52, { saldo: '$380', lejos: true }) + cuerpo(senor, { ...caminar(t * 1.1, { guinada: 118, enojo: 1 }), cabeza: { cabecea: 10 } }, { x: 600 + t * 26, y: 822, e: 0.5 })
      + actor('ladron', cuerpo(ladron, { guinada: 150 - 20 * sv(t, 0.5, 1.2), incl: 4, brazos: [{ flex: 8, dobla: 30 }, { flex: 14, dobla: 44 }], cabeza: amenaza(0, { mx: 0.7 }) }, { x: 170, y: 1690, e: 1.72, t, fase: 2, sombra: false })) },
    // Gira hacia cámara y sonríe.
    { en: 'mirando', svg: (t, v) => { const r = sv(t, v.s('Espera'), v.s('Espera') + 0.4), k = sv(t, 0, 0.4); return borroso(calleNoche(900), 14) + primerPlano(ladron, amenaza(r, { gira: mz(50, -6, k), cabecea: 6 - r * 4, my: -0.3, ojo: 0.85 * parpadea(t, 0.3) }), { y: 480, e: 2.7, giro: 4 * r, nombre: 'ladron' }); } },
    { en: 'Quédate', svg: (t, v) => {
      const cuenta = sv(t, v.s('cuenta'), v.s('cuenta') + 0.4), agarra = { meta: [-70, -92, 104], polo: [-1, 0.6, -0.2], mano: { dir: [0.2, -0.8, 0.5], pulgar: [0.8, -0.3, 0.4], cierre: 0.35 }, objeto: { svg: [-16, 0, 16].map((r) => billete(0, -24, 0.5, 90 + r)).join(''), agarre: 'pinza', plano: 'camara' } };
      return sala(0.2) + actor('mama', cuerpo(mama, { guinada: 18, brazos: [mezclar(caido(-1), agarra, 1), {}], cabeza: { cabecea: 12 * cuenta, my: cuenta * 0.6, ojo: parpadea(t, 0.6, 2.1), boca: 'sonrisa' } }, { x: 230, y: 1010, e: 0.92, t, fase: 3 })) + actor('senor', cuerpo(senor, { guinada: -30, brazos: [{}, {}], cabeza: { gira: -14, cabecea: 8 * cuenta, mx: -0.5, my: 0.3, ojo: parpadea(t, 1.2), boca: 'sonrisa' } }, { x: 500, y: 1020, e: 0.98, t }));
    } },
    { en: 'billetes', svg: (t) => sala(0.55) + sostiene(mama, actor('billetes', [-14, 0, 14].map((r, i) => billete(360 + (i - 1) * 40, 470 + Math.abs(r) * 1.5 + 200 * (1 - golpe(t, i * 0.12)), 2.1, 90 + r)).join('')), { x: 360, y: 620, medio: 120, e: 2.6 }) },
    { en: 'guarda', svg: (t, v) => sala(0.6) + sostiene(senor, actor('celular', g(360, 500, 1.15, celular(g(0, -200, 0.55, cajero({ saldo: '$380', aviso: '-$100', lejos: true })) + (t > v.s('foto') ? g(0, 60, 1, rect(-120, -42, 240, 84, K.lima, 'rx="14"') + txt('PRUEBA', 0, 18, 54, K.tinta, centro), -6) : '')))), { x: 360, y: 640, medio: 172 }) },
  ],
};
